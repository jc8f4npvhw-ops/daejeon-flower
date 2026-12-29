import {KoreanCalendar} from './korean-calendar';
import {lastReservationDate,validReservationDate,reservationDays,shopDate,preparationNotice,reservationTimeUnavailable,type ScheduledFulfillment} from './reservation-time';
import {StepReveal,goToStep} from "./step-motion";
import React,{useState,useId,useEffect} from 'react';
function useShopClock(){const [now,setNow]=useState(()=>Date.now());useEffect(()=>{let timer:any;const refresh=()=>{clearTimeout(timer);setNow(Date.now());timer=setTimeout(refresh,60000-Date.now()%60000+10)};refresh();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearTimeout(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}},[]);return now}
export function DatePicker({label,value,setValue,required=false}:any){
 const now=useShopClock(),min=shopDate(now),max=lastReservationDate(now);
 const [error,setError]=useState('');
 useEffect(()=>{if(value&&!validReservationDate(value,now))setValue('')},[value,min,max]);
 function choose(day:string){
   if(day&&!validReservationDate(day)){
     setError('예약 가능 기간 안에서 날짜를 선택해 주세요.');
     return;
   }
   setError('');
   setValue(day);
 }
 const readable=(day:string)=>day.replace(/^(\d{4})-(\d{2})-(\d{2})$/,(_,y,m,d)=>y+'년 '+Number(m)+'월 '+Number(d)+'일');
 return <fieldset className="schedule-picker date-picker">
   <legend>{label}{required?' *':''}</legend>
   <p className="help">오늘부터 {readable(max)}까지 예약 가능해요. (최대 {reservationDays}일 전)</p>
   <KoreanCalendar gridClassName="calendar-grid" value={value} onChange={choose} min={min} {...{max}}/>
   {error&&<p role="alert" style={{color:'#922e27'}}>{error}</p>}
   <p className="schedule-summary" aria-live="polite">{value?readable(value)+' 선택':'날짜를 선택해주세요'}</p>
 </fieldset>
}
export function TimeButtons({label,value,setValue,times,required=true,date='',mode}: {
 label: string;
 value: string;
 setValue: (value: string) => void;
 times: string[];
 required?: boolean;
 date?: string;
 mode?: ScheduledFulfillment;
}){
 const now=useShopClock();
 const live=!!mode&&!!date&&typeof window!=='undefined'&&!!(window as Window & {DFDS_API_BASE?:string}).DFDS_API_BASE;
 const key=date+'|'+mode;
 const [availability,setAvailability]=useState<{key:string;blocks:{start_time:string;end_time:string}[];closed:boolean}|null>(null);
 const [failure,setFailure]=useState('');
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!live)return;
  let controller:AbortController|undefined;
  const refresh=async()=>{
   controller?.abort();
   const next=new AbortController();
   controller=next;
   try {
    const params=new URLSearchParams({date,mode:mode==='픽업'?'PICKUP':'DELIVERY'});
    const response=await fetch('/api/public/reservation-schedule?'+params,{signal:next.signal,cache:'no-store'});
    if(!response.ok)throw Error();
    const info=await response.json() as {blocks:{start_time:string;end_time:string}[];closed:boolean};
    if(!next.signal.aborted){setAvailability({key,blocks:info.blocks,closed:info.closed});setFailure('');}
   } catch {
    if(!next.signal.aborted){setAvailability(previous=>previous?.key===key?null:previous);setFailure(key);}
   }
  };
  void refresh();
  window.addEventListener('focus',refresh);
  const timer=window.setInterval(refresh,30_000);
  return()=>{controller?.abort();window.removeEventListener('focus',refresh);window.clearInterval(timer);};
 },[live,date,mode,key,retry]);
 const info=availability?.key===key?availability:null;
 const waiting=live&&!info;
 const closedAt=(time:string)=>!!info&&(info.closed||info.blocks.some(block=>block.start_time<=time&&time<block.end_time));
 const selectedUnavailable=!!value&&(reservationTimeUnavailable(date,value,now,mode)||closedAt(value));
 useEffect(()=>{if(selectedUnavailable)setValue('')},[selectedUnavailable,setValue]);
 const firstAvailable=times.find(time=>!closedAt(time)&&!reservationTimeUnavailable(date,time,now,mode));
 const summary=value&&!selectedUnavailable
   ? `${value} 선택`
   : mode?(firstAvailable?`가장 빠른 예약 시간 · ${firstAvailable}`:'이 날짜에는 선택할 수 있는 시간이 없어요. 다른 날짜를 선택해주세요.')
   : '회색으로 표시된 지난 시간은 선택할 수 없습니다.';
 const periods=[{label:'오전',start:0,end:12},{label:'오후',start:12,end:24}];
 return <fieldset className="schedule-picker">
  <legend>{label}{required?' *':''}</legend>
  {mode&&<p className="help">{preparationNotice[mode]}</p>}
  <p className="schedule-summary" aria-live="polite">{waiting?(failure===key?'예약 시간을 확인하지 못했어요.':'예약 가능한 시간을 확인하고 있어요.'):info?.closed?'이 날짜는 예약이 마감됐어요. 다른 날짜를 선택해주세요.':summary}</p>
  {waiting&&failure===key&&<button type="button" onClick={()=>{setFailure('');setRetry(value=>value+1)}}>다시 확인</button>}
  {periods.map(period=>{
   const slots=times.filter(time=>{const hour=Number(time.slice(0,2));return hour>=period.start&&hour<period.end});
   if(!slots.length)return null;
   return <div className="time-period" key={period.label}><b>{period.label}</b><div className="time-grid">
    {slots.map(time=>{
     const blocked=closedAt(time);
     const unavailable=waiting||blocked||reservationTimeUnavailable(date,time,now,mode);
     const selected=value===time&&!unavailable;
     return <button type="button" key={time} disabled={unavailable} title={waiting?undefined:blocked?'예약 마감':unavailable?(mode?'예약 준비시간이 부족합니다':'이미 지난 시간입니다'):undefined} aria-pressed={selected} className={selected?'selected':''} onClick={()=>{if(!waiting&&!closedAt(time)&&!reservationTimeUnavailable(date,time,Date.now(),mode))setValue(time)}}>{time}</button>;
    })}
   </div></div>;
  })}
 </fieldset>;
}
export function SchedulePicker({label,date,setDate,time,setTime,times,nextStepId,motion=true,mode}:any){
 const timeId=useId()+'-time';const Panel=motion?StepReveal:'div';
 const dateLabel=date?new Date(date+'T12:00:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'}):'';
 return <section className="reservation-schedule" aria-label={label}><h3>{label} <span>*</span></h3><p className="help">날짜를 먼저 고른 뒤, 원하는 시간을 30분 단위로 선택해주세요.</p><DatePicker label="수령 날짜" value={date} setValue={(v:string)=>{setDate(v);if(v!==date)setTime('');if(v)goToStep(timeId)}}/>{date?<Panel id={timeId} className="schedule-time-step"><TimeButtons label={`${dateLabel} 받을 시간`} date={date} mode={mode} value={time} setValue={(v:string)=>{setTime(v);if(v&&nextStepId)goToStep(nextStepId)}} times={times}/>{time&&<p className="reservation-confirm" role="status">✓ {dateLabel} · {time} 선택</p>}</Panel>:<p className="schedule-empty">날짜를 선택하면 시간 목록이 나타납니다.</p>}</section>
}
