import {approvedOrder} from './approved-order';
import {paymentSession} from './orders';
import {hmac} from './solapi';
import {type Env, assert, body, constantEqual, json, sameOrigin} from './types';

const orderNumber = /^[A-Za-z0-9_-]{1,100}$/;
const day = 24 * 60 * 60;
const headers = {'Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'};
const unavailable = '주문 확인 링크가 올바르지 않거나 만료되었습니다. 매장에 문의해주세요.';
function nowSeconds() { return Math.floor(Date.now() / 1000); }
function signature(env: Env, number: string, expires: number) {
  assert(env.SESSION_SECRET?.length >= 32, 503, '주문 확인을 준비 중입니다.');
  return hmac(env.SESSION_SECRET, `guest-order:v1:${number}:${expires}`);
}
async function validToken(env: Env, number: string, value: unknown) {
  if (typeof value !== 'string' || !/^\d{10}\.[a-f0-9]{64}$/.test(value)) return false;
  const [expiry, mac] = value.split('.');
  const expires = Number(expiry);
  return expires > nowSeconds() && constantEqual(mac, await signature(env, number, expires));
}
export async function guestOrderApi(req: Request, env: Env, path: string) {
  if (path === '/order-status/link' && req.method === 'POST') {
    sameOrigin(req);
    const {orderId, token} = await body(req, 2048);
    assert(typeof orderId === 'string' && orderNumber.test(orderId) && typeof token === 'string'
      && /^[a-f0-9]{64}$/.test(token), 403, unavailable);
    const order = await paymentSession(env, orderId, token);
    assert(order.payment_status === 'PAID' && order.provider_payment_key, 403, unavailable);
    const expires = nowSeconds() + 90 * day;
    const access = expires + '.' + await signature(env, order.order_no, expires);
    return json({url:`/order-status?order=${encodeURIComponent(order.order_no)}#access=${access}`}, 200, headers);
  }
  const match = path.match(/^\/order-status\/([A-Za-z0-9_-]{1,100})(?:\/(session|photos\/\d+))?$/);
  if (!match) return null;
  const [,number,action] = match;
  const cookie = '__Secure-dfds_order_link';
  if (action === 'session' && req.method === 'POST') {
    sameOrigin(req);
    const {token} = await body(req, 1024);
    assert(await validToken(env, number, token), 403, unavailable);
    const cookiePath = '/api/order-status/' + number;
    return json({ok:true},200,{...headers,'Set-Cookie':`${cookie}=${token}; Path=${cookiePath}; Secure; HttpOnly; SameSite=Lax; Max-Age=${7 * day}`});
  }
  assert(req.method === 'GET' && action !== 'session',405,'지원하지 않는 요청입니다.');
  const access = (req.headers.get('cookie') || '').split(';').map(value=>value.trim())
    .find(value=>value.startsWith(cookie + '='))?.slice(cookie.length+1);
  assert(await validToken(env, number, access), 403, unavailable);
  const order = await env.DB.prepare(`SELECT o.id,o.order_no,o.status,o.payment_status,o.fulfillment_type,o.fulfillment_at
    FROM orders o WHERE o.order_no=? AND ${approvedOrder}`).bind(number)
    .first<{id:number;order_no:string;status:string;payment_status:string;fulfillment_type:string;fulfillment_at:string|null}>();
  assert(order,404,unavailable);
  const delivered = order.fulfillment_type === 'DELIVERY' && order.status === 'DELIVERED' && ['PAID','PARTIAL_REFUND'].includes(order.payment_status);
  const deliveryMedia = "FROM order_media om JOIN media m ON m.id=om.media_id WHERE om.order_id=? AND om.kind='DELIVERY_COMPLETE'";
  if (action?.startsWith('photos/')) {
    assert(delivered,404,'배송 사진이 없습니다.');
    const media = await env.DB.prepare('SELECT m.r2_key,m.mime_type '+deliveryMedia+' AND m.id=? LIMIT 1')
      .bind(order.id, Number(action.slice(7))).first<{r2_key:string;mime_type:string|null}>();
    assert(media,404,'배송 사진이 없습니다.');
    const object = await env.MEDIA.get(media.r2_key);
    assert(object,404,'배송 사진이 없습니다.');
    const contentType = object.httpMetadata?.contentType || media.mime_type || '';
    assert(/^(image\/jpeg|image\/png|image\/webp)$/.test(contentType),404,'배송 사진을 열 수 없습니다.');
    return new Response(object.body,{headers:{...headers,'Cache-Control':'private, no-store',
      'Content-Type':contentType,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
  }
  const items = await env.DB.prepare('SELECT product_name_snapshot,style_name_snapshot,variant_name_snapshot,quantity FROM order_items WHERE order_id=? ORDER BY id').bind(order.id).all();
  const photos = delivered ? await env.DB.prepare('SELECT DISTINCT m.id '+deliveryMedia+' ORDER BY m.id DESC').bind(order.id).all<{id:number}>() : {results:[]};
  return json({orderNo:order.order_no,status:order.status,paymentStatus:order.payment_status,
    fulfillmentType:order.fulfillment_type,fulfillmentAt:order.fulfillment_at,items:items.results,
    photos:photos.results.map(({id})=>`/api/order-status/${number}/photos/${id}`)},200,headers);
}
