import {admin} from './auth';
import {assert,body,json,Env} from './types';
import {Item,kinds,vendors,norm,bought,left} from '../../src/frontend/shop-model';
import {sendOrderWebPush} from './admin-order-web-push';
import {shopDate} from '../../src/frontend/reservation-time';

const ready=new WeakSet<object>();
async function init(db:Env['DB']){
 if(ready.has(db))return;
 await db.prepare("CREATE TABLE IF NOT EXISTS shop_list_v1(id TEXT PRIMARY KEY,rev INTEGER NOT NULL,label TEXT NOT NULL,state TEXT NOT NULL,stamp TEXT NOT NULL,data TEXT NOT NULL)").run();
 await db.prepare("CREATE INDEX IF NOT EXISTS shop_list_status ON shop_list_v1(state,stamp)").run();
 ready.add(db);
}
function str(x:unknown,n:number,required=false){
 assert(typeof x==='string'&&x.trim().length<=n&&(!required||x.trim()),400,'입력 내용과 길이를 확인해 주세요.');
 return x.trim();
}
function quantity(n:number){assert(Number.isSafeInteger(n)&&n>=1&&n<=99999,400,'수량을 1~99,999 사이 정수로 입력해 주세요.');return n}
const conflict='다른 화면에서 목록이 바뀌었어요. 최신 내용을 확인하고 다시 선택해 주세요.';
async function notify(env:Env,r:Item){
 const key=(env as any).ADMIN_ORDER_PUSH_JWK;
 if(!key)return '푸시 설정 없음';
 const {results}=await env.DB.prepare("SELECT d.endpoint,d.p256dh,d.auth_secret FROM admin_order_push_devices d JOIN admin_users u ON u.id=d.admin_user_id WHERE u.is_active=1 AND u.role IN ('OWNER','MANAGER')").all<any>();
 if(!results.length)return '연결된 푸시 기기 없음';
 const jwk=JSON.parse(key);
 const tag='shop-'+r.id.slice(0,22);
 const data=JSON.stringify({title:'긴급 장보기 · '+r.name,body:left(r)+r.unit+' · '+(r.due||'기한 없음')+' · '+r.by,tag});
 const sent=await Promise.allSettled(results.map(d=>sendOrderWebPush(d.endpoint,d.p256dh,d.auth_secret,jwk,'https://xn--js0bx4ezvk5jm1b610k.com/',data,tag)));
 return '푸시 요청 접수 '+sent.filter(x=>x.status==='fulfilled'&&x.value>=200&&x.value<300).length+'/'+results.length+'대';
}
export async function shopping(req:Request,env:Env){
 const user=await admin(req,env,['OWNER','MANAGER']);
 const db=env.DB;await init(db);
 const params=new URL(req.url).searchParams;
 const by=String(user.display_name||user.username),stamp=new Date(Date.now()+32400000).toISOString().slice(0,19).replace('T',' ');
 const load=async(id:string)=>{
  const row=await db.prepare('SELECT data FROM shop_list_v1 WHERE id=?').bind(id).first<{data:string}>();
  assert(row,404,'목록에 없는 물품이에요.');return JSON.parse(row.data) as Item;
 };
 if(req.method==='GET'){
  const id=params.get('photo');
  if(id){
   const r=await load(id);assert(r.photo&&!r.removed,404,'사진이 없습니다.');
   const obj=await env.MEDIA.get('private-shopping/'+r.photo);
   assert(obj,404,'사진을 찾지 못했어요.');
   return new Response(obj.body,{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  if(params.has('count'))return json(await db.prepare("SELECT count(*) n FROM shop_list_v1 WHERE state='open'").first());
  if(params.has('history')){
   const n=Number(params.get('history'));
   assert(Number.isSafeInteger(n)&&n>=0,400,'목록 번호를 확인해 주세요.');
   const {results}=await db.prepare("SELECT data FROM shop_list_v1 WHERE state='done' OR (state='open' AND json_array_length(data,'$.events')>0) ORDER BY stamp DESC,id LIMIT 41 OFFSET ?").bind(n).all<{data:string}>();
   return json({items:results.slice(0,40).map(x=>JSON.parse(x.data)),more:results.length>40});
  }
  const {results}=await db.prepare("SELECT data FROM shop_list_v1 WHERE state='open' OR (state='done' AND stamp>=?) ORDER BY stamp DESC,id").bind(shopDate()).all<{data:string}>();
  const frequent=await db.prepare("SELECT json_extract(data,'$.name') name,json_extract(data,'$.unit') unit,json_extract(data,'$.kind') kind,json_extract(data,'$.vendor') vendor FROM shop_list_v1 WHERE state='done' GROUP BY label ORDER BY count(*) DESC,max(stamp) DESC LIMIT 8").all();
  return json({items:results.map(x=>JSON.parse(x.data)),frequent:frequent.results,today:shopDate()});
 }
 assert(req.method==='POST',405,'요청 방식을 확인해주세요.');
 const b=await body(req,6000000);
 assert(typeof b?.id==='string'&&/^[a-f0-9-]{36}$/.test(b.id),400,'항목 번호가 올바르지 않아요.');
 const add=b.action==='add';
 const r:Item=add?{id:b.id,created:stamp,by,version:0,events:[],paused:false,removed:false,photo:''} as Item:await load(b.id);
 assert(!r.removed&&r.version===b.version,409,conflict);
 const prev=r.photo;
 const oldUrgent=!!r.urgent;
 assert(left(r)>0||add||b.action==='undo',409,conflict);
 let upload:Uint8Array|null=null;
 if(add||b.action==='edit'){
  const name=str(b.name,70,true),unit=str(b.unit,12,true),due=str(b.due,10);
  assert(norm(name)&&kinds.includes(b.kind)&&vendors.includes(b.vendor)&&typeof b.urgent==='boolean',400,'분류와 구매처를 확인해주세요.');
  assert(!due||(/^\d{4}-\d\d-\d\d$/.test(due)&&Number.isFinite(Date.parse(due))&&new Date(due).toISOString().startsWith(due)),400,'필요 날짜를 확인해 주세요.');
  assert(quantity(b.qty)>bought(r)&&(!bought(r)||unit===r.unit),400,'이미 산 수량보다 크게 입력하고 단위는 유지해 주세요.');
  Object.assign(r,{name,unit,due,kind:b.kind,vendor:b.vendor,urgent:b.urgent,qty:b.qty,memo:str(b.memo,400)});
  if(b.photo===null)r.photo='';
  if(b.photo){
   assert(typeof b.photo==='string'&&/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(b.photo),400,'사진 형식을 확인해 주세요.');
   const raw=atob(b.photo.split(',')[1]);
   assert(raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'&&raw.length<=4000000,400,'4MB 이하의 WebP 사진만 저장할 수 있어요.');
   upload=Uint8Array.from(raw,c=>c.charCodeAt(0));r.photo=crypto.randomUUID();
  }
 }else if(b.action==='merge'){
  r.qty=quantity(r.qty+quantity(b.qty));r.paused=false;
  if(b.urgent)r.urgent=true;
  if(b.due&&(!r.due||b.due<r.due)){assert(typeof b.due==='string'&&/^\d{4}-\d\d-\d\d$/.test(b.due)&&Number.isFinite(Date.parse(b.due))&&new Date(b.due).toISOString().startsWith(b.due),400,'날짜를 확인해주세요.');r.due=b.due}
 }else if(b.action==='buy'){
  assert(quantity(b.qty)<=left(r)&&!r.paused,409,conflict);
  assert(b.amount===null||Number.isSafeInteger(b.amount)&&b.amount>=0&&b.amount<=1e9,400,'구매 금액을 확인해주세요.');
  r.events.push({id:crypto.randomUUID(),qty:b.qty,by,at:stamp,amount:b.amount});r.paused=false;
 }else if(b.action==='undo'){
  const event=r.events.find(x=>x.id===b.event&&!x.undo);assert(event,409,conflict);
  event.undo=by+' · '+stamp;r.paused=false;
 }else if(b.action==='pause')r.paused=!r.paused;
 else if(b.action==='remove'){assert(!bought(r),400,'구매한 내역이 있는 물품은 먼저 구매를 취소해 주세요.');r.removed=true;r.photo=''}
 else assert(false,400,'요청을 확인해주세요.');
 const state=r.removed?'removed':left(r)?'open':'done';
 const values=[++r.version,norm(r.name),state,stamp,JSON.stringify(r)];
 if(upload)await env.MEDIA.put('private-shopping/'+r.photo,upload,{httpMetadata:{contentType:'image/webp'}});
 const result=add?await db.prepare("INSERT OR IGNORE INTO shop_list_v1(id,rev,label,state,stamp,data) SELECT ?,?,?,?,?,? WHERE ?=1 OR NOT EXISTS(SELECT 1 FROM shop_list_v1 WHERE label=? AND state='open')").bind(r.id,...values,Number(b.separate===true),norm(r.name)).run()
 :await db.prepare('UPDATE shop_list_v1 SET rev=?,label=?,state=?,stamp=?,data=? WHERE id=? AND rev=?').bind(...values,r.id,b.version).run();
 if(result.meta.changes!==1){
  if(upload)await env.MEDIA.delete('private-shopping/'+r.photo).catch(()=>{});
  assert(false,409,conflict);
 }
 if(prev&&prev!==r.photo)await env.MEDIA.delete('private-shopping/'+prev).catch(()=>{});
 const push=!oldUrgent&&r.urgent?await notify(env,r).catch(()=>'푸시 접수 확인 실패'):'';
 return json({item:r,push});
}
