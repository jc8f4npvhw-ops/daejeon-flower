import React,{useState,useEffect,useRef} from 'react';
import {KoreanCalendar} from './korean-calendar';
import {shopDate} from './reservation-time';
import {adminOrderDate} from './admin-order-overview';
import {AdminTime} from './admin-order-receipt';

type Slot={time:string;past:boolean;warnings:string[]};
function Stamp({value}:{value:string}){
 return <span>{adminOrderDate(value.slice(0,10))} <b><AdminTime time={value.slice(11,16)}/></b></span>
}
export function ScheduleBadge(){return <span className="rs-badge">일정 변경됨</span>}
export function Reschedule({order,api,onSave}:any){
 const [meta,setMeta]=useState<any>(null),[open,toggle]=useState(false);
 const [date,setDate]=useState(''),[time,setTime]=useState(''),[reason,setReason]=useState('');
 const [slots,setSlots]=useState<Slot[]>([]),[extra,expand]=useState(false),[ok,confirm]=useState(false);
 const [busy,saving]=useState(false),[error,fail]=useState(''),[revision,retry]=useState(0),[done,notice]=useState(false);
 const guard=useRef(false);
 const path='/admin/reservations/'+order.id+'/schedule';
 const current=order.requestedDate+' '+order.requestedTime;
 useEffect(()=>{
  let active=true;
  setMeta(null);fail('');
  api(path).then((r:any)=>{if(active)setMeta(r)}).catch((e:any)=>{if(active)fail(e.message)});
  return ()=>{active=false}
 },[order.id,order.version,revision]);
 useEffect(()=>{
  if(!open||!date)return;
  let active=true;
  setSlots([]);setTime('');confirm(false);fail('');
  api(path+'?date='+date).then((r:any)=>{
   if(!active)return;
   if(r.version!==order.version){fail('주문이 바뀌었어요. 다시 열어주세요.');return}
   setSlots(r.slots);
   expand(!r.slots.some((s:Slot)=>!s.past&&!s.warnings.length&&date+' '+s.time!==current));
  }).catch((e:any)=>{if(active)fail(e.message)});
  return ()=>{active=false}
 },[open,date,order.version,revision]);
 const selected=slots.find(s=>s.time===time);
 const needs=!!selected?.warnings.length;
 const ready=!!selected&&(!needs||ok)&&!busy&&!error&&meta?.version===order.version;
 async function save(){
  if(!ready||guard.current||!selected)return;
  guard.current=true;saving(true);
  try{
   const result=await api(path,'PATCH',{date,time,reason,expectedVersion:order.version,before:current,confirmedWarnings:selected.warnings.join(', ')});
   toggle(false);notice(true);setMeta(null);
   onSave(result);
  }catch(e:any){fail(e.message+' 저장 여부가 불확실하면 상세창을 다시 열어 확인해주세요.')}
  finally{guard.current=false;saving(false)}
 }
 const exceptional=slots.some(s=>!s.past&&s.warnings.length>0);
 return <section className="rs-box">
  <div className="rs-heading"><strong>예약 일정 {meta?.history.length>0&&<ScheduleBadge/>}</strong>
   {!open&&meta?.allowed&&meta.version===order.version&&<button type="button" onClick={()=>{setDate(order.requestedDate<shopDate()?shopDate():order.requestedDate);setReason('');setTime('');confirm(false);notice(false);toggle(true)}}>일정 변경</button>}
  </div>
  {!open&&<Stamp value={current}/>}
  {meta&&meta.version!==order.version&&<p role="alert">다른 곳에서 주문이 변경됐어요. 새로고침 후 다시 열어주세요.</p>}
  {done&&!open&&<p role="status">예약 일정을 변경했어요.</p>}
  {open&&<fieldset disabled={busy}>
   <legend>수령 날짜 · {order.fulfillment}</legend>
   <KoreanCalendar gridClassName="rs-grid" value={date} min={shopDate()} onChange={(v:string)=>{if(v!==date){setSlots([]);setTime('');setDate(v)}}}/>
   <strong>{adminOrderDate(date)} · 수령 시간</strong>
   {!slots.length&&!error&&<p role="status">예약 시간 확인 중…</p>}
   {exceptional&&<label><input type="checkbox" checked={extra} onChange={e=>{expand(e.target.checked);setTime('');confirm(false)}}/>마감·영업시간 외 등 예외 시간 보기</label>}
   {slots.length>0&&!slots.some(s=>!s.past&&date+' '+s.time!==current)&&<p>선택할 시간이 없어요. 다른 날을 골라주세요.</p>}
   {[0,1].map(period=>{
    const group=slots.filter(s=>!s.past&&Number(s.time.slice(0,2))>=period*12&&Number(s.time.slice(0,2))<(period+1)*12&&(extra||!s.warnings.length));
    return group.length?<div key={period} className="rs-period">{period?'오후':'오전'}<div>{group.map(s=><button key={s.time} type="button" aria-pressed={time===s.time} disabled={date+' '+s.time===current} onClick={()=>{setTime(s.time);confirm(false)}}>{Number(s.time.slice(0,2))%12||12}{s.time.slice(2)}{s.warnings.length>0&&<small>예외</small>}</button>)}</div></div>:null
   })}
   <label>변경 사유 (선택)<select value={reason} onChange={e=>setReason(e.target.value)}><option value="">선택 안 함</option>{['고객 요청','배송 일정 조정','매장 사정','기타'].map(r=><option key={r}>{r}</option>)}</select></label>
   <div className="rs-compare">변경 전<Stamp value={current}/>변경 후{selected?<Stamp value={date+' '+time}/>:<span>시간을 선택해주세요.</span>}</div>
   {needs&&<div className="rs-warn"><strong>{selected?.warnings.join(' · ')}</strong><label><input type="checkbox" checked={ok} onChange={e=>confirm(e.target.checked)}/>제작·수령 가능 여부를 확인하고 예외로 예약합니다.</label></div>}
   <div className="rs-actions"><button type="button" onClick={()=>{toggle(false);fail('')}}>닫기</button><button type="button" disabled={!ready} onClick={save}>{busy?'저장 중…':'예약 일정 변경하기'}</button></div>
  </fieldset>}
  {error&&<div role="alert">{error} <button type="button" onClick={()=>retry(v=>v+1)}>다시 조회</button></div>}
  {!!meta?.history.length&&<details><summary>예약 변경 이력 · {meta.history.length}회</summary>{meta.history.map((h:any)=><div key={h.id} className="rs-entry">
   <strong>{h.actor} · {h.reason}</strong><br/><Stamp value={h.stamp}/> 변경
   <div className="rs-compare">이전<Stamp value={h.before}/>변경<Stamp value={h.after}/></div>
   {h.exception&&<div>예외 승인 · {h.exception}</div>}
  </div>)}</details>}
 </section>
}
