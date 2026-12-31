export function parseBooking(input:string){
 const t=input.replace(/[\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim()
 const no=t.match(/예약\s*번호\s*[:：]?\s*(\d{5,25})\b/)?.[1]
 const head=t.split(/예약자명|예약신청|예약번호/)[0]
 if(!no||!head.includes('대전꽃백화점')||!(/새로운\s*예약이\s*확정/.test(head))||/취소|변경/.test(head))return null
 const field=(a:string,b:string)=>t.match(new RegExp(a+'\\s*[:：]?\\s*(.*?)\\s*(?='+b+')'))?.[1]?.trim()
 const name=field('예약자명','예약신청|예약 신청|예약내역')
 const product=field('예약상품','이용일시')
 const at=t.match(/이용일시\s*[:：]?\s*(\d{4})[.\/-]\s*(\d{1,2})[.\/-]\s*(\d{1,2})\.?\s*(?:\([월화수목금토일]\))?\s*(오전|오후)?\s*(\d{1,2}):(\d{2})/)
 if(!name||!product||name.length>80||product.length>180||!at)return null
 const [,y,m,d,amp,h,min]=at
 const date=[y,m.padStart(2,'0'),d.padStart(2,'0')].join('-')
 if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||+min>59||(amp?(+h<1||+h>12):+h>23))return null
 const hour=amp?+h%12+(amp==='오후'?12:0):+h
 const time=String(hour).padStart(2,'0')+':'+min
 const payment=field('결제상태','결제수단|결제금액|요청사항')||'확인 필요'
 const amount=t.split('결제금액')[1]?.split(/요청사항|자세히\s*보기|스마트플레이스/)[0]?.replace(/^\s*[:：]?\s*/,'').trim()||''
 const note=t.split('요청사항').slice(1).join('요청사항').split(/자세히\s*보기|스마트플레이스/)[0].replace(/^\s*[:：]?\s*/,'').trim()
 if(note.length>2000||payment.length>50||amount.length>500)return null
 return {no,name,product,date,time,payment,amount,note}
}
