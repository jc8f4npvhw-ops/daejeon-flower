import {remindUnconfirmed} from './admin-unconfirmed-kakao';
import {admin} from './auth';
import {type Env, HttpError, assert, body, json} from './types';
import {orderPushEndpoint, base64url, decodePushBytes, sendOrderWebPush} from './admin-order-web-push';

type PushEnv = Env & {ADMIN_ORDER_PUSH_JWK?: string};
type Device = {id:number; endpoint:string; p256dh:string; auth_secret:string};
const contact = 'https://xn--js0bx4ezvk5jm1b610k.com/';
const pathPrefix = '/api/admin/order-push/';
function config(env: PushEnv) {
  const key = JSON.parse(env.ADMIN_ORDER_PUSH_JWK ?? '{}') as JsonWebKey;
  assert(key.kty === 'EC' && key.crv === 'P-256' && key.d && key.x && key.y, 503, '주문 푸시 서버 설정이 아직 준비되지 않았습니다.');
  const publicBytes = new Uint8Array(65);
  const x = decodePushBytes(key.x), y = decodePushBytes(key.y);
  assert(x.length === 32 && y.length === 32 && decodePushBytes(key.d).length === 32, 503, '주문 푸시 키를 확인해 주세요.');
  publicBytes[0] = 4; publicBytes.set(x, 1); publicBytes.set(y, 33);
  return {privateKey:key, publicKey:base64url(publicBytes)};
}
type OrderPushDetails = {
  order_id: number;
  fulfillment_at: string | null;
  product_name_snapshot: string | null;
  style_name_snapshot: string | null;
  variant_name_snapshot: string | null;
};
const koreanSchedule = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric',
  weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true,
});
function formatSchedule(value: string | null) {
  if (!value) return '수령 일정 확인 필요';
  const normalized = value.trim().replace(' ', 'T');
  // Order timestamps without an offset are stored in Korean local time.
  const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(normalized)
    ? normalized + '+09:00' : normalized;
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? koreanSchedule.format(date) : '수령 일정 확인 필요';
}
function formatProduct(order: OrderPushDetails) {
  const style = order.style_name_snapshot?.trim();
  const styleLabel = style === '대전꽃백화점 스타일' ? '대전꽃백화점st'
    : style === '바이닐 스타일' ? '바이닐st' : style;
  return [styleLabel, order.variant_name_snapshot?.trim(), order.product_name_snapshot?.trim()]
    .filter(Boolean).join(' ').slice(0, 140) || '새 주문';
}
const push = (device: Device, key: JsonWebKey, order?: OrderPushDetails) => {
  const data = order
    ? {title:formatProduct(order), body:formatSchedule(order.fulfillment_at), tag:'order-'+order.order_id}
    : {title:'테스트 · 대전꽃백화점st M 꽃바구니', body:koreanSchedule.format(new Date()), tag:'order-push-test'};
  return sendOrderWebPush(device.endpoint, device.p256dh, device.auth_secret, key, contact, JSON.stringify(data), data.tag);
};
export async function handleAdminOrderPush(req: Request, env: PushEnv, path: string): Promise<Response> {
  try {
    const action = path.slice(pathPrefix.length);
    const valid = (req.method === 'GET' && action === 'config') ||
      (req.method === 'POST' && ['status','subscribe','unsubscribe','test'].includes(action));
    assert(valid, 404, '요청한 알림 기능을 찾을 수 없습니다.');
    const user = await admin(req,env,['OWNER','MANAGER']);
    const {privateKey, publicKey} = config(env);
    if (action === 'config') {
      assert(await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_order_push_devices'").first(),
        503,'푸시 알림 데이터베이스 설정이 아직 준비되지 않았습니다.');
      return json({publicKey,adminId:user.id});
    }
    const input = await body(req, 4096);
    const url = orderPushEndpoint(input.endpoint);
    assert(url, 400, '이 브라우저의 푸시 연결을 지원하지 않습니다. 갤럭시는 Chrome에서 다시 시도해 주세요.');
    const endpoint = url.toString();
    if (action === 'subscribe') {
      assert(input.expectedAdminId===undefined||input.expectedAdminId===user.id,409,'관리자 계정이 변경됐습니다. 화면을 다시 열어주세요.');
      const k = input.keys;
      assert(typeof k?.p256dh === 'string' && /^[\w-]{87}$/.test(k.p256dh)
        && typeof k?.auth === 'string' && /^[\w-]{22}$/.test(k.auth), 400, '기기 알림 정보를 확인해 주세요.');
      const raw = decodePushBytes(k.p256dh);
      assert(raw.length === 65 && raw[0] === 4 && decodePushBytes(k.auth).length === 16, 400, '기기 알림 정보를 확인해 주세요.');
      try { await crypto.subtle.importKey('raw',raw,{name:'ECDH',namedCurve:'P-256'},false,[]); }
      catch { throw new HttpError(400, '기기 알림 정보를 확인해 주세요.'); }
      const existing = await env.DB.prepare('SELECT id, admin_user_id FROM admin_order_push_devices WHERE endpoint=?').bind(endpoint)
        .first<{id:number; admin_user_id:number}>();
      if (existing?.admin_user_id !== user.id) {
        assert(!existing, 409,'이 브라우저에 다른 관리자 계정의 알림이 이미 연결돼 있습니다.');
        const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM admin_order_push_devices WHERE admin_user_id=?').bind(user.id).first<{n:number}>();
        assert(Number(row?.n ?? 0) < 5, 409, '관리자당 최대 5개의 기기·브라우저를 연결할 수 있습니다.');
      }
      const saved = await env.DB.prepare(`INSERT INTO admin_order_push_devices(admin_user_id,endpoint,p256dh,auth_secret,first_event_after)
        VALUES(?,?,?,?,(SELECT COALESCE((SELECT seq FROM sqlite_sequence WHERE name='admin_order_push_events'),0)))
        ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth_secret=excluded.auth_secret
        WHERE admin_order_push_devices.admin_user_id=excluded.admin_user_id`)
        .bind(user.id,endpoint,k.p256dh,k.auth).run();
      assert(saved.meta.changes === 1,409,'이 브라우저에 다른 관리자 계정의 알림이 이미 연결돼 있습니다.');
      return json({enabled:true});
    }
    if (action === 'status') {
      const found = await env.DB.prepare(`SELECT d.id, EXISTS(
        SELECT 1 FROM admin_order_push_deliveries l
        JOIN admin_order_push_events e ON e.id=l.event_id
        WHERE l.device_id=d.id AND l.done=0 AND l.attempts>=3 AND e.created_at>=unixepoch()-3600
        AND NOT EXISTS(SELECT 1 FROM order_alert_acknowledgements a WHERE a.order_id=e.order_id)
      ) AS delayed FROM admin_order_push_devices d WHERE d.endpoint=? AND d.admin_user_id=?`)
        .bind(endpoint,user.id).first<{id:number;delayed:number}>();
      return json({enabled:Boolean(found),delayed:Boolean(found?.delayed)});
    }
    if (action === 'unsubscribe') {
      await env.DB.prepare('DELETE FROM admin_order_push_devices WHERE endpoint=? AND admin_user_id=?').bind(endpoint,user.id).run();
      return json({enabled:false});
    }
    const device = await env.DB.prepare('SELECT id,endpoint,p256dh,auth_secret FROM admin_order_push_devices WHERE endpoint=? AND admin_user_id=?')
      .bind(endpoint,user.id).first<Device>();
    assert(device, 404, '먼저 이 기기의 주문 푸시를 연결해 주세요.');
    const claim = await env.DB.prepare('UPDATE admin_order_push_devices SET last_test_at=unixepoch() WHERE id=? AND last_test_at<=unixepoch()-15')
      .bind(device.id).run();
    assert(claim.meta.changes === 1,429,'테스트 알림은 15초 뒤 다시 보낼 수 있습니다.');
    const status = await push(device,privateKey);
    if (status === 404 || status === 410) {
      await env.DB.prepare('DELETE FROM admin_order_push_devices WHERE id=?').bind(device.id).run();
      throw new HttpError(410,'이 기기의 푸시 연결이 만료됐습니다. 다시 연결해 주세요.');
    }
    assert(status >= 200 && status < 300, 502, '푸시 서비스가 테스트 알림을 받지 못했습니다. 서버 설정을 확인해 주세요.');
    return json({ok:true});
  } catch (e) {
    return e instanceof HttpError ? json({message:e.message},e.status) : json({message:'주문 푸시를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'},503);
  }
}
export async function dispatchAdminOrderPush(env: PushEnv, cleanup = false) {
  await Promise.all([dispatchDevices(env,cleanup),cleanup ? remindUnconfirmed(env).catch(() => console.error("ADMIN_KAKAO_JOB_FAILED")) : Promise.resolve()]);
}
async function dispatchDevices(env: PushEnv, cleanup:boolean) {
  if (!env.ADMIN_ORDER_PUSH_JWK) return;
  const {privateKey} = config(env);
  const {results} = await env.DB.prepare(`SELECT e.id AS event_id,e.order_id,d.id,d.endpoint,d.p256dh,d.auth_secret,
      o.fulfillment_at,i.product_name_snapshot,i.style_name_snapshot,i.variant_name_snapshot
    FROM admin_order_push_events e
    JOIN orders o ON o.id=e.order_id AND o.payment_status IN ('PAID','PARTIAL_REFUND') AND o.status IN ('NEW','IN_PRODUCTION')
    LEFT JOIN order_items i ON i.id=(SELECT MIN(item.id) FROM order_items item WHERE item.order_id=o.id)
    JOIN admin_order_push_devices d ON d.first_event_after<e.id
    JOIN admin_users u ON u.id=d.admin_user_id AND u.is_active=1 AND u.role IN ('OWNER','MANAGER')
    LEFT JOIN admin_order_push_deliveries l ON l.event_id=e.id AND l.device_id=d.id
    WHERE e.created_at>=unixepoch()-3600
      AND EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.approved_at IS NOT NULL AND COALESCE(p.provider_payment_key,'')<>'')
      AND NOT EXISTS(SELECT 1 FROM order_alert_acknowledgements a WHERE a.order_id=o.id)
      AND (l.event_id IS NULL OR (l.done=0 AND l.attempts<6 AND l.next_at<=unixepoch()))
    ORDER BY e.id,d.id LIMIT 12`).all<Device & OrderPushDetails & {event_id:number}>();
  await Promise.all(results.map(async d => {
    const claim = await env.DB.prepare(`INSERT INTO admin_order_push_deliveries(event_id,device_id,attempts,next_at)
      VALUES(?,?,1,unixepoch()+60) ON CONFLICT(event_id,device_id) DO UPDATE
      SET attempts=attempts+1,next_at=unixepoch()+MIN(600,60*(1 << attempts))
      WHERE done=0 AND attempts<6 AND next_at<=unixepoch()`).bind(d.event_id,d.id).run();
    if (claim.meta.changes !== 1) return;
    let status = 0;
    try { status = await push(d,privateKey,d); } catch {}
    if (status === 404 || status === 410) {
      await env.DB.prepare('DELETE FROM admin_order_push_devices WHERE id=?').bind(d.id).run();
    }
    if ((status >= 200 && status < 300) || status === 404 || status === 410) {
      await env.DB.prepare('UPDATE admin_order_push_deliveries SET done=1 WHERE event_id=? AND device_id=?').bind(d.event_id,d.id).run();
    }
  }));
  if (cleanup) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM admin_order_push_deliveries WHERE event_id IN (SELECT id FROM admin_order_push_events WHERE created_at<unixepoch()-86400)'),
      env.DB.prepare('DELETE FROM admin_order_push_events WHERE created_at<unixepoch()-86400'),
    ]);
  }
}
