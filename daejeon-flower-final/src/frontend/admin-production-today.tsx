import {useNaver,NaverBar,NaverCard} from './naver-inbox';
import React, {useEffect,useState} from 'react';
import {adminOrderDate} from './admin-order-overview';
import './reservation-operations.css';
import {AdminTime,pickStatus} from './admin-order-receipt';

type Row = {
 schedule_changed?:number;id:number;item_id:number;order_no:string;fulfillment_type:string;fulfillment_at:string|null;
 status:string;request_note:string|null;product_name_snapshot:string;style_name_snapshot:string|null;
 variant_name_snapshot:string|null;quantity:number;card_message:string|null;ribbon_left:string|null;ribbon_right:string|null;bag:boolean;graduationBear?:boolean;graduationPick?:'included'|'paid'|null;
};
type Result = {date:string;rows:Row[]};
type Api = (path:string,method?:string,data?:unknown,options?:{signal?:AbortSignal})=>Promise<Result>;
export function AdminProductionToday({api,live,onOrder}:{api:Api;live:boolean;onOrder:(id:number)=>void}) {
 const [data,setData]=useState<Result|null>(null),[error,setError]=useState('');
 const [filter,setFilter]=useState('all'),[version,setVersion]=useState(0);
 useEffect(()=>{
  if(!live)return;
  const request=new AbortController();
  setError('');
  api('/admin/production-today','GET',undefined,{signal:request.signal})
   .then(result=>{if(!request.signal.aborted)setData(result)})
   .catch(err=>{if(!request.signal.aborted)setError(err.message)});
  return ()=>request.abort();
 },[api,live,version]);
 const box=useNaver(api,live&&!!data,data?.date.slice(0,7)||'');
 const naver=box.rows.filter(o=>o.date===data?.date&&o.state==='NEW').sort((a,b)=>a.time.localeCompare(b.time))
 const rows=data?.rows.filter(row=>filter==='all'||row.fulfillment_type===filter)||[];
 return <section className="m-panel production-today" aria-labelledby="production-today-title">
  <header><div><h2 id="production-today-title">오늘 제작표</h2>{data&&<p>{adminOrderDate(data.date)} · 남은 주문 {new Set(data.rows.map(row=>row.id)).size+naver.length}건</p>}</div>
   {live&&<button onClick={()=>{setVersion(value=>value+1);if(box.enabled)void box.refresh()}}>새로고침</button>}</header>
  {!live?<p>실제 주문이 접수되면 여기에서 제작 정보를 확인할 수 있어요.</p>:<>
   <div className="production-filter" role="group" aria-label="수령 방법">
    {Object.entries({all:'전체',PICKUP:'픽업',DELIVERY:'배송',NAVER:'네이버'}).map(([value,label])=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}
   </div>
   <NaverBar box={box}/>
   {(filter==='all'||filter==='NAVER')&&naver.map(o=><NaverCard key={o.id} o={o} box={box}/>)}
   {error?<p role="alert">{error}</p>:!data?<p role="status">오늘 주문을 불러오고 있어요.</p>:rows.length===0&&(!(filter==="all"||filter==="NAVER")||!naver.length)&&<p>이 조건에 남은 제작 주문이 없어요.</p>}
   <div className="production-list">{rows.map(row=><article key={row.item_id}>
    <div className="production-row-meta"><strong><AdminTime time={row.fulfillment_at?.slice(11,16)}/></strong>
     <span>{row.fulfillment_type==='DELIVERY'?'배송':row.fulfillment_type==='PICKUP'?'픽업':'상담'}</span>
     <span>{row.status==='IN_PRODUCTION'?'제작 중':'접수'}</span>
    </div>
    <h3>{!!row.schedule_changed&&<span className="rs-badge">일정 변경됨</span>} {[row.product_name_snapshot,row.style_name_snapshot,row.variant_name_snapshot].filter(Boolean).join(' · ')}{row.quantity>1?' × '+row.quantity:''}</h3>
    <dl>
     {row.request_note&&<div><dt>제작 요청</dt><dd>{row.request_note}</dd></div>}
     {row.card_message&&<div><dt>카드</dt><dd>{row.card_message}</dd></div>}
     {row.ribbon_left&&<div><dt>리본 왼쪽</dt><dd>{row.ribbon_left}</dd></div>}
     {row.ribbon_right&&<div><dt>리본 오른쪽</dt><dd>{row.ribbon_right}</dd></div>}
     {row.graduationBear&&<div><dt>졸업 곰돌이</dt><dd>추가함</dd></div>}
     {row.bag&&<div><dt>쇼핑백</dt><dd>추가</dd></div>}
     {[pickStatus(row.product_name_snapshot,row.fulfillment_at?.slice(0,10),row.graduationPick)].map(label=>label&&<div key={label}><dt>졸업 픽</dt><dd>{label}</dd></div>)}
    </dl>
    <button type="button" onClick={()=>onOrder(row.id)}>주문 상세</button>
   </article>)}</div>
  </>}
 </section>;
}
