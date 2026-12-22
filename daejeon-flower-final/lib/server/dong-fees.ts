import {Env,assert,body,json,token} from './types';
import {admin} from './auth';
import {daejeonDeliveryRates,findDaejeonDeliveryArea} from '../../src/frontend/daejeon-delivery-rates';

const prefix='DELIVERY_DONG_V1:';
const rows=Object.entries(daejeonDeliveryRates).flatMap(([g,group])=>Object.entries(group).map(([n,fee])=>({key:g+' '+n,fee})));
const valid=(value:unknown)=>value===null||typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=1000000;
function unpack(raw:string|null,initial:number|null){
 if(raw===null)return {fee:initial,version:'initial'};
 const data=JSON.parse(raw);
 assert(data&&valid(data.fee)&&typeof data.version==='string',503,'배송비 정보를 확인 중입니다.');
 return {fee:data.fee as number|null,version:data.version as string};
}
export async function readDong(env:Env,g:string,n:string){
 const key=prefix+g+' '+n;
 const area=findDaejeonDeliveryArea(g as any,n);
 assert(area,400,'대전에서 배송받으실 구와 동을 선택해주세요.');
 const row=await env.DB.prepare('SELECT payload_json FROM content_blocks WHERE block_key=?').bind(key).first<{payload_json:string}>();
 const raw=row?row.payload_json:null;
 assert(!row||typeof raw==='string',503,'배송비를 확인해주세요.');
 return {key,raw,...unpack(raw,area.fee)};
}
export async function dongApi(req:Request,env:Env,path:string){
 const pub=path==='/public/dong-fees';
 const user=pub?null:await admin(req,env);
 if(req.method==='GET'){
  if(path==='/admin/dong-fees/history'){
   const before=Number(new URL(req.url).searchParams.get('before')||Number.MAX_SAFE_INTEGER);
   assert(Number.isSafeInteger(before)&&before>0,400,'이력 번호를 확인해주세요.');
   const {results}=await env.DB.prepare(`SELECT a.id,a.action,a.target_id zone,datetime(a.created_at,'+9 hours') stamp,coalesce(u.display_name,'관리자') actor FROM admin_activity a LEFT JOIN admin_users u ON u.id=a.admin_user_id WHERE a.target_type='dong_fee' AND a.id<? ORDER BY a.id DESC LIMIT 21`).bind(before).all();
   return json({entries:results.slice(0,20),more:results.length>20});
  }
  const {results}=await env.DB.prepare('SELECT block_key,payload_json FROM content_blocks WHERE block_key GLOB ?').bind(prefix+'*').all<{block_key:string,payload_json:string}>();
  const data=new Map(results.map(r=>[r.block_key,r.payload_json]));
  return json({rates:rows.map(({key,fee})=>{
   const raw=data.get(prefix+key);
   assert(raw!==null,503,'배송비 설정을 확인해주세요.');
   const state=unpack(raw??null,fee);
   return pub?{key,fee:state.fee}:{key,...state};
  })});
 }
 assert(user&&path==='/admin/dong-fees'&&req.method==='PATCH',405,'요청 방식을 확인해주세요.');
 const b=await body(req,2048);
 assert(typeof b?.key==='string'&&rows.some(r=>r.key===b.key)&&valid(b.fee),400,'지역과 배송비를 확인해주세요.');
 const [g,n]=b.key.split(' ');
 const old=await readDong(env,g,n);
 const conflict='다른 관리자가 요금을 바꿨어요. 새로고침 후 확인해주세요.';
 assert(old.version===b.version&&old.fee===b.before,409,conflict);
 assert(old.fee!==b.fee,400,'변경할 요금을 입력해주세요.');
 const version=token(),raw=JSON.stringify({fee:b.fee,version});
 const format=(v:number|null)=>v===null?'상담':v.toLocaleString('ko-KR')+'원';
 const action=format(old.fee)+' → '+format(b.fee);
 const write=old.raw===null?
  env.DB.prepare('INSERT INTO content_blocks(block_key,payload_json,updated_by_admin_id) VALUES(?,?,?) ON CONFLICT(block_key) DO NOTHING').bind(old.key,raw,user.id):
  env.DB.prepare('UPDATE content_blocks SET payload_json=?,updated_by_admin_id=?,updated_at=CURRENT_TIMESTAMP WHERE block_key=? AND payload_json=?').bind(raw,user.id,old.key,old.raw);
 const batch=await env.DB.batch([write,env.DB.prepare("INSERT INTO admin_activity(admin_user_id,action,target_type,target_id) SELECT ?,?,'dong_fee',? WHERE EXISTS(SELECT 1 FROM content_blocks WHERE block_key=? AND payload_json=?)").bind(user.id,action,b.key,old.key,raw)]);
 assert(batch[0].meta.changes===1,409,conflict);
 return json({key:b.key,fee:b.fee,version});
}
