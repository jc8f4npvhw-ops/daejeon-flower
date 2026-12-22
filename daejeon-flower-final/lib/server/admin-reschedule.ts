import {admin} from './auth';
import {approvedOrder} from './approved-order';
import {loadContent} from './content';
import {Env,assert,body,json,sameOrigin,token} from './types';
import {shopDate,reservationTimeUnavailable} from '../../src/frontend/reservation-time';

// Same local Seoul timestamp and version lock as checkout and orderStatus.
const prefix='예약 일정 변경 | ';
export const movedSql="o.id IN (SELECT CAST(target_id AS INTEGER) FROM admin_activity WHERE target_type='order' AND action LIKE '예약 일정 변경 | %')";
const reasons=['','고객 요청','배송 일정 조정','매장 사정','기타'];
function validDate(d:string){
 return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
}
const constraints=`SELECT
 EXISTS(SELECT 1 FROM store_closures WHERE closure_date=?1 AND is_closed=1) holiday,
 EXISTS(SELECT 1 FROM daily_capacity WHERE capacity_date=?1 AND
  (is_accepting_orders=0 OR (max_orders>0 AND max_orders<=(SELECT count(*) FROM orders WHERE id<>?2 AND substr(fulfillment_at,1,10)=?1 AND status IN ('NEW','IN_PRODUCTION','PENDING_PAYMENT'))))) at_limit`;
export async function reschedule(req:Request,env:Env,id:number){
 const save=req.method==='PATCH';
 assert(save||req.method==='GET',405,'요청 방식을 확인해주세요.');
 if(save)sameOrigin(req);
 const user=await admin(req,env,['OWNER','MANAGER']);
 const db=env.DB;
 const order:any=await db.prepare(`SELECT o.*,coalesce(v.version,0) version FROM orders o LEFT JOIN order_versions v ON o.id=v.order_id WHERE o.id=? AND ${approvedOrder}`).bind(id).first();
 assert(order,404,'주문을 찾지 못했습니다.');
 const allowed=order.payment_status==='PAID'&&['NEW','IN_PRODUCTION'].includes(order.status)&&['PICKUP','DELIVERY'].includes(order.fulfillment_type)&&!!order.fulfillment_at;
 const b=save?await body(req,2048):{date:new URL(req.url).searchParams.get('date')};
 const d=b?.date;
 if(!save&&!d){
  const {results}=await db.prepare(`SELECT a.id,a.action,datetime(a.created_at,'+9 hours') stamp,coalesce(u.display_name,'관리자 #'||a.admin_user_id) actor
   FROM admin_activity a LEFT JOIN admin_users u ON u.id=a.admin_user_id WHERE a.target_type='order' AND a.target_id=? AND a.action LIKE '예약 일정 변경 | %' ORDER BY a.id DESC`).bind(String(id)).all();
  return json({allowed,version:order.version,history:results.map((a:any)=>{
   const [before,after,reason,exception]=a.action.slice(prefix.length).split(' | ');
   return {id:a.id,actor:a.actor,stamp:a.stamp,before,after,reason,exception};
  })});
 }
 assert(allowed,409,'결제 완료 후 제작 중인 픽업·배송 예약만 변경할 수 있어요.');
 assert(validDate(d)&&d>=shopDate(),400,'오늘 이후의 날짜를 선택해주세요.');
 const mode=order.fulfillment_type;
 const settings=(await loadContent(env)).settings;
 const flags:any=await db.prepare(constraints).bind(d,id).first();
 const {results:blocks}=await db.prepare("SELECT start_time,end_time FROM reservation_blackouts WHERE date_key=? AND mode IN (?, 'BOTH')").bind(d,mode).all();
 const now=Date.now();
 function slot(time:string){
  const warnings:string[]=[];
  if(flags.holiday)warnings.push('매장 휴무일');
  if(flags.at_limit)warnings.push('하루 예약 마감');
  if(blocks.some((r:any)=>r.start_time<=time&&time<r.end_time))warnings.push('시간대 마감');
  if(!settings.pickupAllDay&&(time<(settings.pickupStart||'09:00')||time>(settings.pickupEnd||'21:00')))warnings.push('영업시간 외');
  if(reservationTimeUnavailable(d,time,now,mode==='PICKUP'?'픽업':'배송'))warnings.push(mode==='PICKUP'?'픽업 준비시간 부족':'배송 준비시간 부족');
  return {time,warnings,past:Date.parse(d+'T'+time+':00+09:00')<=now};
 }
 if(!save)return json({date:d,version:order.version,slots:Array.from({length:48},(_,i)=>slot(String(Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00')))});
 assert(b.expectedVersion===order.version&&b.before===order.fulfillment_at.slice(0,16),409,'일정이나 주문 상태가 바뀌었어요. 상세창을 다시 열어주세요.');
 assert(typeof b.time==='string'&&/^([01]\d|2[0-3]):(00|30)$/.test(b.time)&&reasons.includes(b.reason),400,'변경 시간과 사유를 확인해주세요.');
 const to=d+' '+b.time, check=slot(b.time);
 assert(!check.past&&to!==b.before,400,'기존과 다른 미래 시간을 선택해주세요.');
 const exception=check.warnings.join(', ');
 assert(b.confirmedWarnings===exception,409,'예약 조건이 달라졌어요. 시간을 다시 확인해주세요.');
 const key=token(), action=prefix+[b.before,to,b.reason||'사유 미입력',exception].join(' | ');
 // Recheck live capacity, closures, version and payment during the atomic batch.
 const lock=`WITH c AS (${constraints})
 UPDATE order_versions SET version=version+1,operation_token=?3
 WHERE order_id=?2 AND version=?4 AND (operation_token IS NULL OR lock_expires_at<CURRENT_TIMESTAMP)
 AND ?5>datetime('now','+9 hours')
 AND EXISTS(SELECT 1 FROM orders o WHERE o.id=?2 AND o.fulfillment_at=?6 AND o.fulfillment_type=?7
 AND o.payment_status='PAID' AND o.status IN ('NEW','IN_PRODUCTION') AND ${approvedOrder})
 AND (SELECT holiday FROM c)=?8 AND (SELECT at_limit FROM c)=?9
 AND EXISTS(SELECT 1 FROM reservation_blackouts WHERE date_key=?1 AND mode IN (?7,'BOTH') AND start_time<=?10 AND end_time>?10)=?11`;
 const at=to+':00';
 const result=await db.batch([
  db.prepare('INSERT OR IGNORE INTO order_versions(order_id,version) VALUES(?,0)').bind(id),
  db.prepare(lock).bind(d,id,key,order.version,at,order.fulfillment_at,mode,flags.holiday,flags.at_limit,b.time,Number(check.warnings.includes('시간대 마감'))),
  db.prepare('UPDATE orders SET fulfillment_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND EXISTS(SELECT 1 FROM order_versions WHERE order_id=? AND operation_token=?)').bind(at,id,id,key),
  db.prepare("INSERT INTO admin_activity(admin_user_id,action,target_type,target_id) SELECT ?,?,'order',? WHERE EXISTS(SELECT 1 FROM order_versions WHERE order_id=? AND operation_token=?)").bind(user.id,action,String(id),id,key),
  db.prepare('UPDATE order_versions SET operation_token=NULL,lock_expires_at=NULL WHERE order_id=? AND operation_token=?').bind(id,key)
 ]);
 assert(result[2].meta.changes===1,409,'다른 관리자가 처리 중이거나 예약 조건이 바뀌었어요. 상세창을 다시 열어주세요.');
 return json({id,version:order.version+1,requestedDate:d,requestedTime:b.time,scheduleChanged:true});
}
