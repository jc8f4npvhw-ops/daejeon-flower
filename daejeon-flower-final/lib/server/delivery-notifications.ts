import { Env, assert, body, json, token } from './types';
import { admin } from './auth';
import { deliveryLink } from './delivery-access';
import { deliveryPayload, sendingReady, solapiRequest, normalizePhone, deliveryChannel, deliveryTemplate, configuredOrigin, checkSolapiConnection } from './solapi';

// Called inside the same D1 batch as the order status update, before releasing its lock.
export function deliveryEventStatement(env: Env, orderId: number, operation: string) {
  return env.DB.prepare(`INSERT OR IGNORE INTO delivery_notification_outbox(id,event_key,order_id,recipient_phone,status)
    SELECT ?, 'DELIVERY_COMPLETE:' || o.id, o.id, o.orderer_phone, ? FROM orders o
    WHERE o.id=? AND o.status='DELIVERED' AND o.payment_status='PAID' AND o.fulfillment_type='DELIVERY'
    AND EXISTS(SELECT 1 FROM order_versions v WHERE v.order_id=o.id AND v.operation_token=?)
    AND EXISTS(SELECT 1 FROM order_media om WHERE om.order_id=o.id AND om.kind='DELIVERY_COMPLETE')
    ON CONFLICT(event_key) DO UPDATE SET status=excluded.status,failure_code=NULL,expires_at=datetime('now','+7 days'),updated_at=CURRENT_TIMESTAMP
    WHERE delivery_notification_outbox.status='CANCELLED' AND delivery_notification_outbox.attempts<5`)
    .bind(token(), sendingReady(env) ? 'PENDING' : 'WAITING_SETUP', orderId, operation);
}

async function setState(env: Env, id: string, from: string, status: string, code: string | null = null) {
  await env.DB.prepare("UPDATE delivery_notification_outbox SET status=?,failure_code=?,updated_at=CURRENT_TIMESTAMP,sent_at=CASE WHEN ?='SENT' THEN CURRENT_TIMESTAMP ELSE sent_at END WHERE id=? AND status=?")
    .bind(status, code, status, id, from).run();
}

async function checkDeliveryResult(env: Env, row: {id:string;status?:string;provider_group_id:string}) {
  const response = await solapiRequest(env, '/messages/v4/groups/' + row.provider_group_id);
  assert(response.ok, 502, '솔라피 결과 조회에 실패했습니다. (HTTP '+response.status+')');
  const data = await response.json() as {dateSent?:string;dateCompleted?:string;count?:{total:number;sentPending:number;sentSuccess:number;sentFailed:number;sentReplacement?:number}};
  const count = data.count;
  // Each group contains one original notification. Only explicit final counts are conclusive.
  let result = row.status || 'ACCEPTED';
  if (result==='ACCEPTED' && count?.total===1 && count.sentPending===0) {
    if (count.sentSuccess===1 && count.sentFailed===0 && !count.sentReplacement) result='SENT';
    else if (count.sentFailed===1 && count.sentSuccess===0) result='FAILED';
  }
  if ((!row.status||row.status==='ACCEPTED') && result!=='ACCEPTED') {
    await setState(env,row.id,'ACCEPTED',result,result==='FAILED'?'PROVIDER_DELIVERY_FAILED':null);
  }
  return {status:result,providerSentAt:data.dateSent||null,providerCompletedAt:data.dateCompleted||null};
}

async function reconcile(env: Env) {
  const rows = await env.DB.prepare("SELECT id,provider_group_id FROM delivery_notification_outbox WHERE status='ACCEPTED' AND provider_group_id IS NOT NULL ORDER BY updated_at,id LIMIT 5").all<{id:string;provider_group_id:string}>();
  for (const row of rows.results) {
    try { await checkDeliveryResult(env,row); }
    catch { /* A lookup error cannot establish the delivery outcome. */ }
    finally {
      // Rotate pending lookups so a few unresolved groups cannot delay the remaining rows.
      await env.DB.prepare("UPDATE delivery_notification_outbox SET updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='ACCEPTED'").bind(row.id).run();
    }
  }
}

export async function runDeliveryJobs(env: Env) {
  if (!sendingReady(env)) return;
  await env.DB.prepare("UPDATE delivery_notification_outbox SET status='UNKNOWN',failure_code='INTERRUPTED_REQUEST',updated_at=CURRENT_TIMESTAMP WHERE status='SENDING' AND updated_at<datetime('now','-5 minutes')").run();
  await reconcile(env);
  const rows = await env.DB.prepare("SELECT * FROM delivery_notification_outbox WHERE status IN ('PENDING','WAITING_SETUP') AND attempts<5 ORDER BY created_at,id LIMIT 5").all<any>();
  for (const row of rows.results) {
    const order: any = await env.DB.prepare("SELECT o.*,EXISTS(SELECT 1 FROM order_media om WHERE om.order_id=o.id AND om.kind='DELIVERY_COMPLETE') AS has_photo FROM orders o WHERE id=?").bind(row.order_id).first();
    const current = row.status;
    if (!order || order.status !== 'DELIVERED' || order.payment_status !== 'PAID' || order.fulfillment_type !== 'DELIVERY' || !order.has_photo || row.expires_at <= new Date().toISOString().replace('T',' ').slice(0,19)) {
      await setState(env, row.id, current, 'CANCELLED', 'ORDER_NO_LONGER_ELIGIBLE'); continue;
    }
    const phone = normalizePhone(row.recipient_phone);
    if (!phone || phone !== normalizePhone(order.orderer_phone)) { await setState(env, row.id, current, 'FAILED', 'INVALID_ORDERER_PHONE'); continue; }
    const claimed = await env.DB.prepare("UPDATE delivery_notification_outbox SET status='SENDING',attempts=attempts+1,failure_code=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('PENDING','WAITING_SETUP') AND attempts<5").bind(row.id).run();
    if (claimed.meta.changes !== 1) continue;
    let payload: unknown;
    try { payload = deliveryPayload(env, phone, order.order_no, await deliveryLink(env, order), row.id); }
    catch { await setState(env, row.id, 'SENDING', 'FAILED', 'PHOTO_LINK_CONFIGURATION'); continue; }
    try {
      const response = await solapiRequest(env, '/messages/v4/send-many/detail', payload);
      if (!response.ok) {
        await setState(env, row.id, 'SENDING', response.status >= 400 && response.status < 500 ? 'FAILED' : 'UNKNOWN', `PROVIDER_HTTP_${response.status}`); continue;
      }
      const result: any = await response.json();
      const group = result.groupInfo?.groupId, message = result.messageList?.[0]?.messageId;
      if (result.failedMessageList?.length || result.groupInfo?.count?.registeredFailed === 1) {
        await setState(env, row.id, 'SENDING', 'FAILED', 'PROVIDER_REJECTED'); continue;
      }
      if (typeof group !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(group) || result.groupInfo?.count?.registeredSuccess !== 1) {
        await setState(env, row.id, 'SENDING', 'UNKNOWN', 'UNCONFIRMED_RESPONSE'); continue;
      }
      await env.DB.prepare("UPDATE delivery_notification_outbox SET status='ACCEPTED',provider_group_id=?,provider_message_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='SENDING'")
        .bind(group, typeof message === 'string' ? message.slice(0,100) : null, row.id).run();
    } catch { await setState(env, row.id, 'SENDING', 'UNKNOWN', 'NETWORK_RESULT_UNKNOWN'); }
  }
}

export async function deliveryNotificationsApi(req: Request, env: Env, path: string): Promise<Response | null> {
  if (!path.startsWith('/admin/delivery-notifications')) return null;
  const user = await admin(req, env, ['OWNER','MANAGER']);
  if (path === '/admin/delivery-notifications/connection-check' && req.method === 'POST') {
    return json(await checkSolapiConnection(env));
  }
  if (path === '/admin/delivery-notifications' && req.method === 'GET') {
    const params = new URL(req.url).searchParams;
    const page = Math.max(1, Math.min(100000, Math.floor(Number(params.get('page')) || 1)));
    const query = (params.get('q')||'').trim().slice(0,100);
    const filter = params.get('status');
    const byStatus = filter==='sent'?"AND n.status='SENT'":filter==='failed'?"AND n.status IN ('FAILED','UNKNOWN','CANCELLED')":filter==='pending'?"AND n.status IN ('PENDING','WAITING_SETUP','SENDING','ACCEPTED')":"";
    const scope = `FROM delivery_notification_outbox n JOIN orders o ON o.id=n.order_id
      WHERE (?='' OR instr(COALESCE(o.orderer_name,''),?)>0 OR instr(lower(o.order_no),lower(?))>0
      OR (length(?)=4 AND substr(replace(n.recipient_phone,'-',''),-4)=?)) ${byStatus}`;
    const args = [query,query,query,query,query];
    const rows = await env.DB.prepare(`SELECT n.id,n.status,n.attempts,n.failure_code,n.created_at,n.updated_at,n.sent_at,n.provider_group_id,n.provider_message_id,n.recipient_phone,o.order_no,o.orderer_name ${scope} ORDER BY n.created_at DESC,n.id DESC LIMIT 25 OFFSET ?`).bind(...args,(page-1)*25).all<any>();
    const count: any = await env.DB.prepare(`SELECT COUNT(*) AS total ${scope}`).bind(...args).first();
    return json({page, total: count.total, config: {ready: sendingReady(env), enabled: env.KAKAO_SENDING_ENABLED === 'true', liveSend: true, originConfigured: !!configuredOrigin(env), keyConfigured: !!env.SOLAPI_API_KEY, secretConfigured: !!env.SOLAPI_API_SECRET, templateId: env.SOLAPI_DELIVERY_TEMPLATE_ID || deliveryTemplate, channelId: env.SOLAPI_CHANNEL_ID || deliveryChannel},
      rows: rows.results.map(r => ({...r, recipient_phone: '끝자리 ' + normalizePhone(r.recipient_phone).slice(-4)}))});
  }
  const resultMatch = path.match(/^\/admin\/delivery-notifications\/([a-f0-9]{64})\/check-result$/);
  if (resultMatch && req.method === 'POST') {
    const row = await env.DB.prepare('SELECT id,status,provider_group_id FROM delivery_notification_outbox WHERE id=?').bind(resultMatch[1]).first<{id:string;status:string;provider_group_id:string|null}>();
    assert(row && ['ACCEPTED','SENT','FAILED'].includes(row.status) && row.provider_group_id,409,'솔라피 접수 기록이 있는 건만 조회할 수 있습니다.');
    assert(env.SOLAPI_API_KEY && env.SOLAPI_API_SECRET,503,'솔라피 API 연결 설정을 확인해주세요.');
    return json(await checkDeliveryResult(env,{id:row.id,status:row.status,provider_group_id:row.provider_group_id}));
  }
  const match = path.match(/^\/admin\/delivery-notifications\/([a-f0-9]{64})\/retry$/);
  if (match && req.method === 'POST') {
    const data = await body(req, 1024);
    assert(data.confirm === true, 400, '재시도 여부를 확인해주세요.');
    const row: any = await env.DB.prepare('SELECT * FROM delivery_notification_outbox WHERE id=?').bind(match[1]).first();
    assert(row && ['FAILED','WAITING_SETUP'].includes(row.status) && row.attempts < 5, 409, '재시도할 수 없는 상태입니다. 발송 내역을 확인해주세요.');
    const results = await env.DB.batch([
      env.DB.prepare("UPDATE delivery_notification_outbox SET status='PENDING',failure_code=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('FAILED','WAITING_SETUP') AND attempts<5").bind(row.id),
      env.DB.prepare("INSERT INTO admin_activity(admin_user_id,action,target_type,target_id) VALUES(?,'배송완료 카카오 알림 재시도','delivery_notification',?)").bind(user.id, row.id)
    ]);
    assert(results[0].meta.changes === 1, 409, '알림 상태가 변경되었습니다. 다시 확인해주세요.');
    return json({ok: true});
  }
  return null;
}
