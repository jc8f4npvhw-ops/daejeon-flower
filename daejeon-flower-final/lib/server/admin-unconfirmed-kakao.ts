import type {Env} from './types';
import {solapiRequest,deliveryChannel} from './solapi';

type Settings=Env & {
 ADMIN_UNCONFIRMED_KAKAO_ENABLED?:string;
 ADMIN_UNCONFIRMED_KAKAO_PHONE?:string;
 ADMIN_UNCONFIRMED_KAKAO_PHONE_1?:string;
 ADMIN_UNCONFIRMED_KAKAO_PHONE_2?:string;
 ADMIN_UNCONFIRMED_KAKAO_PHONE_3?:string;
 ADMIN_UNCONFIRMED_KAKAO_TEMPLATE_ID?:string;
};
const table='admin_unconfirmed_kakao_v1';
const eligible=`
 FROM admin_order_push_events e JOIN orders o ON o.id=e.order_id
 WHERE e.created_at<=unixepoch()-600 AND e.created_at>=unixepoch()-86400
 AND e.created_at>=(SELECT updated FROM ${table} WHERE order_id=0)
 AND o.status IN ('NEW','IN_PRODUCTION') AND o.payment_status IN ('PAID','PARTIAL_REFUND')
 AND EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.approved_at IS NOT NULL AND COALESCE(p.provider_payment_key,'')<>'')
 AND NOT EXISTS(SELECT 1 FROM order_alert_acknowledgements a WHERE a.order_id=o.id)`;
const pending=['ACCEPTED','ACCEPTED_2','ACCEPTED_3'] as const;
type Pending=typeof pending[number];
type State='SENDING'|Pending|'PARTIAL'|'UNKNOWN'|'FAILED'|'DELIVERED';
async function mark(env:Settings,id:number,before:State,next:State,group:string|null=null){
 await env.DB.prepare(`UPDATE ${table} SET state=?,group_id=COALESCE(?,group_id),updated=unixepoch() WHERE order_id=? AND state=?`)
 .bind(next,group,id,before).run();
 if(next==='PARTIAL'||next==='FAILED'||next==='UNKNOWN')console.error('ADMIN_KAKAO_'+next,id);
}
async function reconcile(env:Settings){
 // Transport timeouts can occur after provider acceptance. Never retry blindly.
 await env.DB.prepare(`UPDATE ${table} SET state='UNKNOWN',updated=unixepoch()
 WHERE (state='SENDING' AND updated<unixepoch()-180) OR (state IN ('ACCEPTED','ACCEPTED_2','ACCEPTED_3') AND updated<unixepoch()-86400)`).run();
 const {results}=await env.DB.prepare(`SELECT order_id,group_id,state FROM ${table} WHERE state IN ('ACCEPTED','ACCEPTED_2','ACCEPTED_3') ORDER BY checked,updated LIMIT 4`)
 .all<{order_id:number;group_id:string;state:Pending}>();
 await Promise.all(results.map(async row=>{
  try{
   await env.DB.prepare(`UPDATE ${table} SET checked=unixepoch() WHERE order_id=?`).bind(row.order_id).run();
   if(!/^[A-Za-z0-9_-]{1,80}$/.test(row.group_id))return;
   const r=await solapiRequest(env,'/messages/v4/groups/'+row.group_id);
   if(!r.ok)return;
   const c=(await r.json() as any)?.count;
   const expected=pending.indexOf(row.state)+1;
   if(!c || c.sentPending!==0 || c.sentReplacement)return;
   const ok=c.sentSuccess, failed=c.sentFailed, rejected=c.registeredFailed??0;
   if(![ok,failed,rejected].every(v=>Number.isInteger(v)&&v>=0))return;
   if(ok+failed+rejected!==expected)return;
   await mark(env,row.order_id,row.state,ok===expected?'DELIVERED':ok===0?'FAILED':'PARTIAL');
  }catch{console.error('ADMIN_KAKAO_RESULT_CHECK_FAILED',row.order_id)}
 }));
}
export async function remindUnconfirmed(env:Settings){
 if(env.ADMIN_UNCONFIRMED_KAKAO_ENABLED!=='true')return;
 const slots=[env.ADMIN_UNCONFIRMED_KAKAO_PHONE_1,env.ADMIN_UNCONFIRMED_KAKAO_PHONE_2,
  env.ADMIN_UNCONFIRMED_KAKAO_PHONE_3];
 if(!slots.some(v=>v?.trim()))slots[0]=env.ADMIN_UNCONFIRMED_KAKAO_PHONE;
 const recipients=new Set<string>();
 for(const [index,raw] of slots.entries()){
  if(!raw?.trim())continue;
  const phone=raw.trim().replace(/[ -]/g,'').replace(/^\+82/,'0');
  if(!/^010[0-9]{8}$/.test(phone)){
   console.error('ADMIN_KAKAO_INVALID_PHONE_SLOT',index+1);
   continue;
  }
  recipients.add(phone);
 }
 const phones=Array.from(recipients);
 const templateId=env.ADMIN_UNCONFIRMED_KAKAO_TEMPLATE_ID?.trim();
 if(!phones.length||!templateId||!/^KA01TP[A-Za-z0-9]+$/.test(templateId)||!env.SOLAPI_API_KEY||!env.SOLAPI_API_SECRET||env.KAKAO_SENDING_ENABLED!=='true'){
  console.error('ADMIN_KAKAO_CONFIG_MISSING');return;
 }
 const db=env.DB;
 await db.prepare(`CREATE TABLE IF NOT EXISTS ${table}(
 order_id INTEGER PRIMARY KEY,state TEXT NOT NULL,group_id TEXT,updated INTEGER NOT NULL,checked INTEGER NOT NULL DEFAULT 0)`).run();
 // Start at the first active tick, including the ten-minute grace period.
 await db.prepare(`INSERT OR IGNORE INTO ${table}(order_id,state,updated) VALUES(0,'START',unixepoch()-600)`).run();
 const {results}=await db.prepare(`SELECT o.id,o.order_no ${eligible}
 AND NOT EXISTS(SELECT 1 FROM ${table} r WHERE r.order_id=o.id)
 ORDER BY e.created_at,e.id LIMIT 10`).all<{id:number;order_no:string}>();
 const send=async(row:{id:number;order_no:string})=>{
  const payload={allowDuplicates:false,showMessageList:true,messages:phones.map(to=>({
   to,type:'ATA',country:'82',kakaoOptions:{pfId:env.SOLAPI_CHANNEL_ID||deliveryChannel,
    templateId,disableSms:true,variables:{'#{주문번호}':row.order_no}}
  }))};
  // Re-check payment and acknowledgement atomically with the unique claim.
  const claim=await db.prepare(`INSERT OR IGNORE INTO ${table}(order_id,state,updated)
    SELECT o.id,'SENDING',unixepoch() ${eligible} AND o.id=?`).bind(row.id).run();
  if(claim.meta.changes!==1)return;
  try{
   const response=await solapiRequest(env,'/messages/v4/send-many/detail',payload);
   if(!response.ok){
    await mark(env,row.id,'SENDING',response.status>=400&&response.status<500?'FAILED':'UNKNOWN');return;
   }
   const data=await response.json() as any;
   const g=data?.groupInfo;
   const registered=g?.count?.registeredSuccess;
   const rejected=Math.max(data.failedMessageList?.length??0,g?.count?.registeredFailed??0);
   if(rejected===phones.length && !registered)await mark(env,row.id,'SENDING','FAILED');
   else if(typeof g?.groupId==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(g.groupId)&&
           Number.isInteger(registered)&&registered>0&&registered<=phones.length){
    if(registered<phones.length)console.error('ADMIN_KAKAO_PARTIAL_REGISTRATION',row.id);
    await mark(env,row.id,'SENDING',pending[phones.length-1]!,g.groupId);
   }
   else await mark(env,row.id,'SENDING','UNKNOWN');
  }catch{await mark(env,row.id,'SENDING','UNKNOWN')}
 };
 const outcomes=await Promise.allSettled(results.map(send));
 if(outcomes.some(v=>v.status==='rejected'))console.error('ADMIN_KAKAO_JOB_PARTIAL_FAILURE');
 await reconcile(env);
 await db.prepare(`DELETE FROM ${table} WHERE order_id<>0 AND updated<unixepoch()-2592000`).run();
}
