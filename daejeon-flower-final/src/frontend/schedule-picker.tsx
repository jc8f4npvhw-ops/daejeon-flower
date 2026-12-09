import {KoreanCalendar} from './korean-calendar';
import {shopDate,preparationNotice,reservationTimeUnavailable,type ScheduledFulfillment} from './reservation-time';
import {StepReveal,goToStep} from "./step-motion";
import React,{useState,useId,useEffect} from 'react';
function useShopClock(){const [now,setNow]=useState(()=>Date.now());useEffect(()=>{let timer:any;const refresh=()=>{clearTimeout(timer);setNow(Date.now());timer=setTimeout(refresh,60000-Date.now()%60000+10)};refresh();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearTimeout(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}},[]);return now}
export function DatePicker({label,value,setValue,required=false}:any){
 const now=useShopClock(),min=shopDate(now);
 useEffect(()=>{if(value&&value<min)setValue('')},[value,min]);
 return <fieldset className="schedule-picker date-picker"><legend>{label}{required?' *':''}</legend><KoreanCalendar gridClassName="calendar-grid" value={value} onChange={setValue} min={min}/><p className="schedule-summary" aria-live="polite">{value?`${value.replaceAll('-','.')} 선택`:'날짜를 선택해주세요'}</p></fieldset>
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
 const selectedUnavailable=!!value&&reservationTimeUnavailable(date,value,now,mode);
 useEffect(()=>{if(selectedUnavailable)setValue('')},[selectedUnavailable,setValue]);
 const firstAvailable=times.find(time=>!reservationTimeUnavailable(date,time,now,mode));
 const summary=value&&!selectedUnavailable
   ? `${value} 선택`
   : mode?(firstAvailable?`가장 빠른 예약 시간 · ${firstAvailable}`:'이 날짜에는 선택할 수 있는 시간이 없어요. 다른 날짜를 선택해주세요.')
   : '회색으로 표시된 지난 시간은 선택할 수 없습니다.';
 const periods=[{label:'오전',start:0,end:12},{label:'오후',start:12,end:24}];
 return <fieldset className="schedule-picker">
  <legend>{label}{required?' *':''}</legend>
  {mode&&<p className="help">{preparationNotice[mode]}</p>}
  <p className="schedule-summary" aria-live="polite">{summary}</p>
  {periods.map(period=>{
   const slots=times.filter(time=>{const hour=Number(time.slice(0,2));return hour>=period.start&&hour<period.end});
   if(!slots.length)return null;
   return <div className="time-period" key={period.label}><b>{period.label}</b><div className="time-grid">
    {slots.map(time=>{
     const unavailable=reservationTimeUnavailable(date,time,now,mode);
     const selected=value===time&&!unavailable;
     return <button type="button" key={time} disabled={unavailable} title={unavailable?(mode?'예약 준비시간이 부족합니다':'이미 지난 시간입니다'):undefined} aria-pressed={selected} className={selected?'selected':''} onClick={()=>{if(!reservationTimeUnavailable(date,time,Date.now(),mode))setValue(time)}}>{time}</button>;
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
