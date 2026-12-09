import React, {useEffect,useState} from 'react';
import {adminOrderDate} from './admin-order-overview';
import {shopDate} from './reservation-time';
import './reservation-operations.css';

type Block = {id:number;mode:'PICKUP'|'DELIVERY'|'BOTH';start_time:string;end_time:string;reason:string};
const modes = {PICKUP:'픽업',DELIVERY:'배송',BOTH:'픽업·배송'};
const times = Array.from({length:49},(_,i)=>String(Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00'));
type Api = (path:string,method?:string,data?:unknown,options?:{signal?:AbortSignal})=>Promise<{blocks:Block[]}>;
export function AdminReservationBlackouts({date,api,live,onChanged}:{date:string;api:Api;live:boolean;onChanged:()=>void}) {
 const [mode,setMode]=useState<Block['mode']>('BOTH');
 const [start,setStart]=useState('09:00'),[end,setEnd]=useState('10:00'),[reason,setReason]=useState('');
 const [blocks,setBlocks]=useState<Block[]>([]);
 const [pending,setPending]=useState(false),[version,setVersion]=useState(0);
 const [loaded,setLoaded]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const path='/admin/reservation-blackouts';
 const past=date<shopDate();
 useEffect(()=>{
  if(!live)return;
  const request=new AbortController();
  setLoaded('');setError('');
  api(path+'?date='+encodeURIComponent(date),'GET',undefined,{signal:request.signal})
   .then(result=>{if(!request.signal.aborted){setBlocks(result.blocks);setLoaded(date)}})
   .catch(err=>{if(!request.signal.aborted)setError(err.message)});
  return ()=>request.abort();
 },[api,date,live,version]);
 async function update(id?:number) {
  if (pending || loaded!==date) return;
  setPending(true);setError('');setNotice('');
  try {
   if(id===undefined) {
    await api(path,'POST',{date,mode,start,end,reason});
    setReason('');
   } else {
    await api(path+'/'+id,'DELETE');
   }
   setNotice(id===undefined?'신규 예약을 마감했습니다.':'해당 마감 설정을 해제했습니다.');
   setVersion(value=>value+1);
   onChanged();
  } catch(err) {
   setError(err instanceof Error?err.message:'예약 마감 설정을 반영하지 못했습니다.');
  } finally {setPending(false)}
 }
 return <section className="reservation-blackouts" aria-label="시간대 예약 마감">
  <header><h4>시간대 예약 마감</h4><p>{adminOrderDate(date)} · 기존 접수건은 유지됩니다.</p></header>
  {live&&!past?<form onSubmit={event=>{event.preventDefault();void update()}}>
   <label>수령 방식<select value={mode} onChange={event=>setMode(event.target.value as Block['mode'])}>
    <option value="BOTH">픽업·배송 모두</option><option value="PICKUP">픽업만</option><option value="DELIVERY">배송만</option>
   </select></label>
   <div className="rb-times">
    <label>시작 시간<select value={start} onChange={event=>{const time=event.target.value;setStart(time);if(end<=time)setEnd(times[times.indexOf(time)+1])}}>
     {times.slice(0,-1).map(time=><option key={time}>{time}</option>)}
    </select></label>
    <label>종료 시간<select value={end} onChange={event=>setEnd(event.target.value)}>
     {times.filter(time=>time>start).map(time=><option key={time}>{time}</option>)}
    </select></label>
   </div>
   <label>매장용 메모 <input value={reason} onChange={event=>setReason(event.target.value)} maxLength={100} placeholder="예: 단체 주문 제작"/></label>
   <p className="rb-help">종료 시각의 예약은 다시 열립니다.</p>
   <button className="rb-primary" type="submit" disabled={pending||loaded!==date}>이 시간대 마감</button>
  </form>:!live?<p>운영 관리자 화면에서 마감 시간을 설정할 수 있어요.</p>:<p>지난 날짜의 마감 내역입니다.</p>}
  {error&&<div role="alert">{error}{loaded!==date&&<button type="button" onClick={()=>setVersion(value=>value+1)}>다시 불러오기</button>}</div>}
  {notice&&<p role="status">{notice}</p>}
  {live&&!error&&loaded!==date&&<p role="status">마감 시간을 불러오고 있어요.</p>}
  {loaded===date&&<><h5>설정한 마감 시간</h5>{blocks.length?<ul className="rb-blocks">
   {blocks.map(block=><li key={block.id}><div><strong>{block.start_time}–{block.end_time}</strong><span>{modes[block.mode]}</span>{block.reason&&<p>{block.reason}</p>}</div>
    <button type="button" disabled={past||pending} aria-label={modes[block.mode]+' '+block.start_time+' 마감 해제'} onClick={()=>void update(block.id)}>해제</button></li>)}
  </ul>:<p>설정한 마감 시간이 없어요.</p>}</>}
 </section>;
}
