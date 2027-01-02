import React,{useEffect,useState,useRef} from 'react'
import {parseBooking} from '../../lib/naver-booking'
import {AdminTime} from './admin-order-receipt'
export function useNaver(api:any,enabled:boolean,month:string){
 const [data,set]=useState<any>(null),[error,err]=useState(''),[busy,lock]=useState(false)
 const seq=useRef(0)
 const refresh=async()=>{
  const n=++seq.current
  try{
   const next=await api('/admin/naver-bookings?month='+month)
   if(seq.current===n){set({...next,month});err('')}
  }catch{if(seq.current===n)err('네이버 예약 조회 실패 · 원본 메일을 확인해 주세요.')}
 }
 useEffect(()=>{
  set(null)
  if(!enabled)return
  const update=()=>{if(!document.hidden)void refresh()}
  update();const id=setInterval(update,60000)
  window.addEventListener('focus',update)
  return ()=>{seq.current++;clearInterval(id);window.removeEventListener('focus',update)}
 },[api,enabled,month])
 const save=async(p:any)=>{
  if(busy)return
  lock(true)
  try{const result=await api('/admin/naver-bookings','POST',p);await refresh();return result}
  catch(e){window.alert(e.message)}
  finally{lock(false)}
 }
 const rows:any[]=(!enabled||data?.month!==month?[]:data.rows).map((b:any)=>({...b,naver:true,id:'naver-'+b.no,orderNo:b.no,customerName:b.name,productName:b.product+' '+b.amount,requestedDate:b.date,requestedTime:b.time,fulfillment_at:b.date+' '+b.time,fulfillment_type:'NAVER',fulfillment:'네이버',status:b.state}))
 return {rows,data,error,save,busy,refresh,enabled}
}
export function NaverBar({box}:any){
 const [text,change]=useState(''),[result,show]=useState('')
 if(!box.enabled)return null
 const b=parseBooking(text)
 return <div className="nv-bar">
 {box.error&&<p role="alert">{box.error}</p>}
 {box.data?.review.map((r:any)=><div className="nv-alert" key={r.id}><b>네이버 확인 필요 · {r.reason}</b><p>{r.received} 수신 · 스마트플레이스에서 대조하세요. 일정은 자동 변경되지 않아요.</p><button type="button" disabled={box.busy} onClick={()=>confirm('예약을 대조하셨나요? 이 안내만 닫습니다.')&&box.save({action:'review',id:r.id})}>확인 완료</button></div>)}
 <details><summary>네이버 예약 · 메일 가져오기</summary>
 <p>{box.data?.configured?'수신 주소 설정됨 · 실제 연결은 새 메일로 확인하세요.':'자동 수신 설정 전에도 직접 등록할 수 있어요.'}</p>
 <textarea placeholder="확정 메일에서 대전꽃백화점부터 요청사항까지 복사해 붙여넣으세요." aria-label="네이버 예약 메일 본문" value={text} onChange={e=>{change(e.target.value);show('')}}/>
 {text&&!b&&<p>확정 메일의 매장명, 예약번호, 상품과 이용일시를 확인해 주세요.</p>}
 {b&&<><p>{b.date} · {b.time} · {b.name} · {b.product}<br/>{b.payment} {b.amount}<br/>{b.note}</p>
 <button type="button" disabled={box.busy} onClick={async()=>{const r=await box.save({action:'import',text});if(r){change('');show(b.date+' '+b.time+(r.result==='duplicate'?' · 이미 등록된 예약입니다.':' · 예약 달력에 등록했습니다.'))}}}>예약 등록</button></>}
 <p role="status">{result}</p></details></div>
}
export function NaverCard({o,box}:any){
 const [date,setDate]=useState(o.date),[time,setTime]=useState(o.time)
 const active=o.state==='NEW'
 function update(state:string){
 if(confirm('닷컴 관리자 표시만 바꿉니다. 네이버 예약·결제에는 반영되지 않습니다. 계속할까요?'))void box.save({state,no:o.no,version:o.version})
 }
 return <details className="nv-card"><summary>
  <span className="nv-head">
   <strong><AdminTime time={o.time}/></strong>
   <span className="nv-source">네이버</span>
   <span className="nv-state">{active?'진행 중':o.state==='CANCELLED'?'취소 표시':'완료'}</span>
  </span>
  <span className="nv-product">{o.product} · {o.name}</span>
  <span className="nv-amount">{o.amount}</span>
 </summary>
 <p>예약번호 {o.no} · {o.payment} (메일 기준)</p><p><b>요청사항</b><br/>{o.note||'기재 없음'}</p>
 <p>수령 방법과 최신 상태는 스마트플레이스에서 확인해 주세요.</p>
 {active&&<details><summary>네이버에서 바뀐 일정 반영</summary>
 <input type="date" value={date} aria-label="변경 날짜" onChange={e=>setDate(e.target.value)}/><input type="time" value={time} aria-label="변경 시각" onChange={e=>setTime(e.target.value)}/>
 <button type="button" disabled={box.busy} onClick={()=>confirm(date+' '+time+'으로 닷컴 일정만 바꿀까요?')&&box.save({action:'move',state:'NEW',no:o.no,version:o.version,date,time})}>저장</button></details>}
 <button type="button" disabled={box.busy} onClick={()=>update(active?'PICKED_UP':'NEW')}>{active?'매장 완료':'진행 중으로 복원'}</button>
 {active&&<button type="button" disabled={box.busy} onClick={()=>update('CANCELLED')}>취소로 표시</button>}</details>
}
