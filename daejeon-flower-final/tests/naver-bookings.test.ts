import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {parseBooking} from '../lib/naver-booking'
import {naverApi,receiveBooking,normalizeBookingAddress} from '../lib/server/naver-mail'
import {hash} from '../lib/server/types'
const text='대전꽃백화점 새로운 예약이 확정 되었습니다. 예약자명 김*님 예약신청 일시 2026.12.31. 08:29:55 예약내역 예약번호 1234567890 예약상품 바이닐 스타일 이용일시 2027.01.07.(목) 오전 10:00, 1명 결제상태 결제완료 결제수단 신용카드 결제금액 M size 꽃다발(1)57,000원 = 57,000원 요청사항 남색 포장 자세히 보기'
test('Naver uses local service time and preserves the original price',()=>{
 assert.deepEqual(parseBooking(text),{no:'1234567890',name:'김*님',date:'2027-01-07',time:'10:00',payment:'결제완료',amount:'M size 꽃다발(1)57,000원 = 57,000원',product:'바이닐 스타일',note:'남색 포장'})
 for(const [a,b] of [['오전 12','00'],['오후 12','12'],['오후 1','13']])assert.equal(parseBooking(text.replace('오전 10',a)).time,b+':00')
 assert.equal(parseBooking(text.replace('확정','취소')),null)
 assert.equal(parseBooking(text.replace('01.07','02.30')),null)
})
test('MIME, verified sender, duplicate, review, permissions, move and completion',async()=>{
 const sqlite=new DatabaseSync(':memory:')
 const DB={prepare(sql:string){
 const stmt=sqlite.prepare(sql);let args:any[]=[]
 return {bind(...a:any[]){args=a;return this},first(){return stmt.get(...args)},run(){return {meta:stmt.run(...args)}},all(){return {results:stmt.all(...args)}}}
 },batch(stmts:any[]){return stmts.map(s=>s.all())}}
 const env:any={DB,NAVER_MAIL_TO:'test@example.com',SESSION_SECRET:'abc'}
 const mail=async(subject='예약 확정',auth='pass',sender='naverbooking_noreply@navercorp.com')=>{
 const raw=['Authentication-Results: mx.cloudflare.net; dmarc='+auth,'Authentication-Results: mx.cloudflare.net; dmarc=pass','From: <'+sender+'>','Subject: =?UTF-8?B?'+Buffer.from(subject).toString('base64')+'?=','Content-Type: text/html; charset=utf-8','Content-Transfer-Encoding: base64','',Buffer.from('<table><tr><td>'+text.replaceAll(' ','</td><td>')+'</td></tr></table>').toString('base64')].join('\r\n')
 await receiveBooking({to:env.NAVER_MAIL_TO,raw:new Response(raw).body,rawSize:raw.length,setReject(){throw Error('reject')}} as any,env)
 }
 await assert.rejects(mail('예약','fail'),/reject/)
 await assert.rejects(mail('예약','pass','other@navercorp.com'),/reject/)
 await mail();await mail();await mail('예약 취소')
 const url='https://example.com/api/admin/naver-bookings?month=2027-01'
 assert.equal((await naverApi(new Request(url),env)).status,401)
 sqlite.exec("CREATE TABLE admin_users(id,username,display_name,role,is_active);INSERT INTO admin_users VALUES(1,'test','test','OWNER',1);CREATE TABLE admin_sessions(id,admin_user_id,token_hash,expires_at)")
 sqlite.prepare("INSERT INTO admin_sessions VALUES(1,1,?,'2099-01-01')").run(await hash('test'))
 const call=async(p?:any)=>naverApi(new Request(url,{headers:{cookie:'__Host-dfds_admin=test',origin:'https://example.com','x-csrf-token':await hash('testabc')},method:p?'POST':'GET',body:JSON.stringify(p)}),env)
 const read=async()=>await (await call()).json() as any
 const d=await read()
 assert.equal(d.rows.length,1);assert.equal(d.review.length,1)
 assert.equal((await (await call({action:'import',text})).json() as any).result,'duplicate')
 assert.equal((await call({...d.rows[0],action:'move',time:'15:00'})).status,200)
 assert.equal((await call({...d.rows[0],state:'PICKED_UP'})).status,409)
 assert.equal((await call({...d.rows[0],version:1,state:'PICKED_UP'})).status,200)
 const row=(await read()).rows[0]
 assert.equal(row.time,'15:00');assert.equal(row.state,'PICKED_UP')
 sqlite.close()
})

test('booking recipient normalization, fixed default, configuration and distinct rejection reasons',async()=>{
 const ascii='booking@xn--js0bx4ezvk5jm1b610k.com'
 const unicode='booking@대전꽃백화점.com'
 assert.equal(normalizeBookingAddress(unicode),ascii)
 assert.equal(normalizeBookingAddress('  '+ascii.toUpperCase()+' '),ascii)
 assert.equal(normalizeBookingAddress('booking@example.com/path'),null)
 assert.equal(normalizeBookingAddress('booking@example.com@evil.com'),null)
 assert.equal(normalizeBookingAddress('booking@example.com:80'),null)
 assert.equal(normalizeBookingAddress('booking@example.com?x'),null)
 const raw='From: <test@example.com>\r\nSubject: Test\r\n\r\nTEST'
 async function rejection(to:string,configured?:string,rawSize=raw.length){
  let rejected=''
  await receiveBooking({to,rawSize,raw:new Response(raw).body,setReject(r:string){rejected=r}} as any,{NAVER_MAIL_TO:configured} as any)
  return rejected
 }
 // Ordinary mail is still rejected at the original sender authentication check.
 assert.equal(await rejection(ascii),'Unverified sender')
 assert.equal(await rejection(unicode),'Unverified sender')
 assert.equal(await rejection(ascii,unicode),'Unverified sender')
 assert.equal(await rejection(unicode,' '+ascii+' '),'Unverified sender')
 assert.equal(await rejection(ascii,''),'Unverified sender')
 assert.equal(await rejection('someone@대전꽃백화점.com'),'Booking recipient mismatch')
 assert.equal(await rejection(ascii,'invalid'),'Booking recipient configuration invalid')
 assert.equal(await rejection(ascii,'other@example.com'),'Booking recipient mismatch')
 assert.equal(await rejection(ascii,ascii,2097153),'Booking message too large')
 assert.equal(await rejection('test@example.com','test@example.com'),'Unverified sender')
})
