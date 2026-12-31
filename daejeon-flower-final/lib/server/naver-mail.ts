import PostalMime from 'postal-mime'
import {admin} from './auth'
import {type Env,assert,body,HttpError,json} from './types'
import {parseBooking} from '../naver-booking'
type Config=Env & {NAVER_MAIL_TO?:string;}
// Restricted default for this shop only; a custom non-empty binding overrides it.
const DEFAULT_BOOKING_ADDRESS='booking@xn--js0bx4ezvk5jm1b610k.com'
export function normalizeBookingAddress(value:unknown):string|null{
 if(typeof value!=='string')return null
 const parts=value.trim().split('@')
 if(parts.length!==2||!parts[0]||!parts[1])return null
 const [local,domain]=parts
 // Convert the Unicode/IDN domain to the same ASCII form in either input.
 // Reject URL syntax and whitespace before using the URL parser.
 if(!/^[a-z0-9._+-]+$/i.test(local)||/[\s\\/:?#%@\[\]]/u.test(domain))return null
 try{
  const host=new URL('https://'+domain).hostname
  if(!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(host))return null
  return local.toLowerCase()+'@'+host.toLowerCase()
 }catch{return null}
}
function bookingAddress(env:Config){
 return normalizeBookingAddress(env.NAVER_MAIL_TO?.trim()||DEFAULT_BOOKING_ADDRESS)
}
async function setup(db:D1Database){
 await db.batch([
 db.prepare("CREATE TABLE IF NOT EXISTS naver_bookings(no TEXT PRIMARY KEY, day TEXT NOT NULL, info TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'NEW', version INTEGER NOT NULL DEFAULT 0)"),
 db.prepare("CREATE TABLE IF NOT EXISTS naver_review(id TEXT PRIMARY KEY, reason TEXT NOT NULL, received TEXT DEFAULT (datetime('now','+9 hours')), done INTEGER DEFAULT 0)")])
}
async function insert(db:D1Database,b:ReturnType<typeof parseBooking>){
 const raw=JSON.stringify(b)
 const result=await db.prepare('INSERT OR IGNORE INTO naver_bookings(no,day,info) VALUES(?,?,?)').bind(b.no,b.date,raw).run()
 if(result.meta.changes)return 'added'
 const old=await db.prepare('SELECT info FROM naver_bookings WHERE no=?').bind(b.no).first<any>()
 return old.info===raw?'duplicate':'conflict'
}
export function verified(headers:{key:string;value:string}[],sender:string){
 const fields=headers.filter(h=>h.key.toLowerCase()==='from')
 const auth=headers.find(h=>h.key.toLowerCase()==='authentication-results')?.value||''
 const parts=auth.split(';')
 return fields.length===1&&sender==='naverbooking_noreply@navercorp.com'
 &&parts.shift()?.trim().toLowerCase()==='mx.cloudflare.net'
 &&parts.filter(s=>/^\s*dmarc\s*=/i.test(s)).length===1&&parts.some(s=>/^\s*dmarc\s*=\s*pass(?:\s|$)/i.test(s))
}
export async function receiveBooking(msg:ForwardableEmailMessage,env:Config){
 const target=bookingAddress(env)
 if(!target){msg.setReject('Booking recipient configuration invalid');return}
 if(normalizeBookingAddress(msg.to)!==target){msg.setReject('Booking recipient mismatch');return}
 if(msg.rawSize>2097152){msg.setReject('Booking message too large');return}
 const raw=await new Response(msg.raw).arrayBuffer()
 const mail=await PostalMime.parse(raw)
 if(!verified(mail.headers,mail.from?.address?.toLowerCase()||'')){
 msg.setReject('Unverified sender');return}
 const t=mail.html?.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')||mail.text||''
 const title=mail.subject||''
 const no=t.match(/예약\s*번호\s*[:：]?\s*(\d{5,25})/)?.[1]||''
 const reason=title.includes('취소')?'취소 안내':title.includes('변경')?'변경 안내':'메일 형식 확인'
 const b=reason==='메일 형식 확인'&&title.includes('예약')?parseBooking(t):null
 await setup(env.DB)
 const result=b?await insert(env.DB,b):'review'
 if(result==='review'||result==='conflict'){
 const id=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(title+'\n'+t))).toString('hex')
 await env.DB.prepare('INSERT OR IGNORE INTO naver_review(id,reason) VALUES(?,?)').bind(id,(result==='conflict'?'기존 예약과 내용 다름':reason)+' '+no).run()
 }
}
export async function naverApi(req:Request,env:Config){
 try{
 await admin(req,env)
 const db=env.DB
 await setup(db)
 if(req.method==='GET'){
 const month=new URL(req.url).searchParams.get('month')
 assert(/^\d{4}-\d{2}$/.test(month||''),400,'조회 월 확인 필요')
 const [rows,review]=await db.batch([db.prepare("SELECT * FROM naver_bookings WHERE day LIKE ? ORDER BY day").bind(month+'-%'),db.prepare("SELECT id,reason,received FROM naver_review WHERE done=0 ORDER BY received DESC")])
 return json({configured:!!bookingAddress(env),review:review.results,rows:rows.results.map((r:any)=>({...JSON.parse(r.info),state:r.state,version:r.version}))})
 }
 assert(req.method==='POST',405,'허용되지 않은 요청')
 const p=await body(req,40000)
 if(p.action==='import'){
 const b=typeof p.text==='string'&&parseBooking(p.text)
 assert(b,400,'확정 메일에서 매장명부터 요청사항까지 복사해 주세요.')
 const result=await insert(db,b)
 assert(result!=='conflict',409,'동일한 예약번호에 다른 정보가 있어요. 네이버에서 확인해 주세요.')
 return json({result})
 }
 if(p.action==='review'&&typeof p.id==='string'){
 await db.prepare('UPDATE naver_review SET done=1 WHERE id=?').bind(p.id).run()
 return json({ok:true})
 }
 assert(['NEW','PICKED_UP','CANCELLED'].includes(p.state)&&typeof p.no==='string'&&Number.isInteger(p.version),400,'예약 상태 확인 필요')
 if(p.action==='move'){
  const old=await db.prepare('SELECT info FROM naver_bookings WHERE no=?').bind(p.no).first<any>()
  const date=p.date,time=p.time
  assert(old&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&/^([01]\d|2[0-3]):[0-5]\d$/.test(time),400,'변경 일시를 확인해 주세요.')
  const r=await db.prepare("UPDATE naver_bookings SET day=?,info=?,version=version+1 WHERE no=? AND version=? AND state='NEW'").bind(date,JSON.stringify({...JSON.parse(old.info),date,time}),p.no,p.version).run()
  assert(r.meta.changes,409,'예약을 새로고침해 주세요.')
  return json({ok:true})
 }
 const res=await db.prepare('UPDATE naver_bookings SET state=?,version=version+1 WHERE no=? AND version=?').bind(p.state,p.no,p.version).run()
 assert(res.meta.changes,409,'다른 관리자가 수정했어요. 새로고침해 주세요.')
 return json({ok:true})
 }catch(e){return e instanceof HttpError?json({message:e.message},e.status):json({message:'네이버 예약 연결을 확인해 주세요.'},503)}
}
