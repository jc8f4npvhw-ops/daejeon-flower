import {admin} from './auth';
import {assert,body,json,Env} from './types';
import {Item,validDate,sameLot,kinds,vendors,norm,bought,left} from '../../src/frontend/shop-model';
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
   return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType==='image/jpeg'?'image/jpeg':obj.httpMetadata?.contentType==='image/png'?'image/png':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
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
 if(['move','groupBuy','groupUndo'].includes(b.action)){
  const items=b.items;
  assert(Array.isArray(items)&&items.length>0&&new Set(items.map((x:any)=>x.id)).size===items.length,400,'대상 물품을 확인해 주세요.');
  const query="SELECT data FROM shop_list_v1 WHERE id IN (SELECT json_extract(value,'$.id') FROM json_each(?))";
  const {results}=await db.prepare(query).bind(JSON.stringify(items)).all<{data:string}>();
  assert(results.length===items.length,409,conflict);
  const selected:Item[]=results.map(x=>JSON.parse(x.data));
  for(const row of selected){
   const source=items.find((x:any)=>x.id===row.id);
   assert(!row.removed&&row.version===source?.version,409,conflict);
   if(b.action==='groupUndo'){
    const e=row.events.find(p=>p.id===source.event&&!p.undo);
    assert(e,409,conflict);e.undo=by+' · '+stamp;
   }else{
    assert(left(row)>0,409,conflict);
    if(b.action==='move'){
     assert(validDate(b.market),400,'구매 날짜를 선택해 주세요.');
     assert(!row.due||b.market<=row.due||b.confirmLate===true,400,'사용 예정일보다 늦은 구매일입니다.');
     row.market=b.market;row.paused=false;
    }else{
     assert(!row.paused&&!!row.market&&sameLot(row)===sameLot(selected[0]),409,conflict);
     row.events.push({id:crypto.randomUUID(),by,qty:left(row),at:stamp,amount:null});
    }
   }
   row.version++;
  }
  // One guarded UPDATE so a stale item cancels the entire group.
  const changes=selected.map(row=>({id:row.id,rev:row.version-1,state:left(row)?'open':'done',data:JSON.stringify(row)}));
  const result=await db.prepare(`WITH edits AS MATERIALIZED (SELECT json_extract(value,'$.id') id,json_extract(value,'$.rev') rev,json_extract(value,'$.state') state,json_extract(value,'$.data') data FROM json_each(?)),
  checked AS MATERIALIZED (SELECT count(*) n FROM shop_list_v1 s JOIN edits e ON e.id=s.id AND s.rev=e.rev)
  UPDATE shop_list_v1 AS s SET data=e.data,rev=e.rev+1,state=e.state,stamp=? FROM edits AS e WHERE s.id=e.id AND (SELECT n FROM checked)=?`).bind(JSON.stringify(changes),stamp,changes.length).run();
  assert(result.meta.changes===changes.length,409,conflict);
  return json({items:selected});
 }
 assert(typeof b?.id==='string'&&/^[a-f0-9-]{36}$/.test(b.id),400,'항목 번호가 올바르지 않아요.');
 const add=b.action==='add';
 const r:Item=add?{id:b.id,created:stamp,by,name:'',qty:0,unit:'',kind:'',vendor:'',memo:'',urgent:false,due:'',version:0,events:[],paused:false,removed:false,photo:''} as Item:await load(b.id);
 assert(!r.removed&&r.version===b.version,409,conflict);
 const prev=r.photo;
 const oldUrgent=!!r.urgent;
 assert(left(r)>0||add||b.action==='undo',409,conflict);
 let upload:Uint8Array|null=null,uploadType='';
 if(add||b.action==='edit'){
  const name=str(b.name,70,true),unit=str(b.unit,12,true),due=str(b.due,10);
  assert(norm(name)&&kinds.includes(b.kind)&&vendors.includes(b.vendor)&&typeof b.urgent==='boolean',400,'분류와 구매처를 확인해주세요.');
  assert(!due||(/^\d{4}-\d\d-\d\d$/.test(due)&&Number.isFinite(Date.parse(due))&&new Date(due).toISOString().startsWith(due)),400,'필요 날짜를 확인해 주세요.');
  assert(quantity(b.qty)>bought(r)&&(!bought(r)||unit===r.unit),400,'이미 산 수량보다 크게 입력하고 단위는 유지해 주세요.');
  const market=str(b.market??r.market??'',10),color=str(b.color??r.color??'',30),variety=str(b.variety??r.variety??'',40);
  assert(!market||validDate(market),400,'구매 날짜를 확인해 주세요.');
  assert(!market||!due||market<=due||b.confirmLate===true,400,'사용 예정일보다 늦은 구매일입니다.');
  Object.assign(r,{market,color,variety,name,unit,due,kind:b.kind,vendor:b.vendor,urgent:b.urgent,qty:b.qty,memo:str(b.memo,400)});
  if(b.photo===null)r.photo='';
  if(b.photo){
   const match=typeof b.photo==='string'&&/^data:(image\/(?:webp|jpeg|png));base64,/.exec(b.photo);
   assert(match,400,'JPG, PNG, WebP 사진을 선택해 주세요.');
   uploadType=match[1];
   let raw='';
   try{raw=atob(b.photo.slice(match[0].length))}catch{assert(false,400,'사진 데이터를 읽지 못했어요. 다시 선택해 주세요.')}
   const valid=uploadType==='image/jpeg'?raw.startsWith('\xff\xd8\xff')&&raw.endsWith('\xff\xd9'):
    uploadType==='image/png'?raw.startsWith('\x89PNG\r\n\x1a\n')&&raw.slice(12,16)==='IHDR':
    raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'&&['VP8 ','VP8L','VP8X'].includes(raw.slice(12,16));
   assert(valid&&raw.length<=4000000,400,'사진을 처리하지 못했어요. 사진을 다시 선택해 주세요.');
   upload=Uint8Array.from(raw,c=>c.charCodeAt(0));r.photo=crypto.randomUUID();
  }
 }else if(b.action==='merge'){
  assert(typeof b.name==='string'&&typeof b.unit==='string'&&sameLot(r)===sameLot({...b,paused:false})&&b.due===r.due,409,conflict);
  r.qty=quantity(r.qty+quantity(b.qty));
  if(b.urgent)r.urgent=true;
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
 if(upload)await env.MEDIA.put('private-shopping/'+r.photo,upload,{httpMetadata:{contentType:uploadType}});
 const result=add?await db.prepare("INSERT OR IGNORE INTO shop_list_v1(id,rev,label,state,stamp,data) SELECT ?,?,?,?,?,? WHERE ?=1 OR NOT EXISTS(SELECT 1 FROM shop_list_v1 WHERE label=? AND state='open' AND coalesce(json_extract(data,'$.market'),'')=? AND json_extract(data,'$.due')=? AND coalesce(json_extract(data,'$.color'),'')=? AND coalesce(json_extract(data,'$.variety'),'')=? AND json_extract(data,'$.unit')=? AND json_extract(data,'$.kind')=? AND json_extract(data,'$.vendor')=? AND json_extract(data,'$.paused')=0)").bind(r.id,...values,Number(b.separate===true),norm(r.name),r.market,r.due,r.color,r.variety,r.unit,r.kind,r.vendor).run()
 :await db.prepare('UPDATE shop_list_v1 SET rev=?,label=?,state=?,stamp=?,data=? WHERE id=? AND rev=?').bind(...values,r.id,b.version).run();
 if(result.meta.changes!==1){
  if(upload)await env.MEDIA.delete('private-shopping/'+r.photo).catch(()=>{});
  assert(false,409,conflict);
 }
 if(prev&&prev!==r.photo)await env.MEDIA.delete('private-shopping/'+prev).catch(()=>{});
 const push=!oldUrgent&&r.urgent?await notify(env,r).catch(()=>'푸시 접수 확인 실패'):'';
 return json({item:r,push});
}
