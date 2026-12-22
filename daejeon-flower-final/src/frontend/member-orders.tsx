"use client";
import React,{useEffect,useState} from 'react';
const status:Record<string,string>={NEW:'제작 준비',IN_PRODUCTION:'제작 중',PICKED_UP:'픽업 완료',DELIVERED:'배송 완료',CANCELLED:'취소',REFUNDED:'환불 완료'};
export function MemberOrders(){const [rows,setRows]=useState<any[]|null>(null),[error,setError]=useState('');const [revision,update]=useState(0);
 useEffect(()=>{
  const refresh=()=>update(n=>n+1);
  window.addEventListener('focus',refresh);
  window.addEventListener('pageshow',refresh);
  return ()=>{window.removeEventListener('focus',refresh);window.removeEventListener('pageshow',refresh)}
 },[]);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/auth/orders',{cache:'no-store',signal:controller.signal}).then(async r=>{
   const b:any=await r.json();
   if(!r.ok)throw Error(b.message);
   if(!controller.signal.aborted){setRows(b.rows);setError('')}
  }).catch(()=>{if(!controller.signal.aborted)setError('주문 내역을 불러오지 못했습니다. 잠시 후 다시 확인해주세요.')});
  return ()=>controller.abort()
 },[revision]);
 return <section className="df-card"><details onToggle={e=>{if(e.currentTarget.open)update(n=>n+1)}}><summary>내 주문 내역</summary><p>로그인한 상태에서 주문한 내역을 확인합니다.<br/>이전 비회원 주문은 자동으로 합치지 않습니다.</p>{error?<p role="alert">{error}</p>:rows===null?<p role="status">주문 내역을 확인하고 있어요.</p>:!rows.length?<p>아직 표시할 주문이 없습니다.</p>:rows.map(o=><article key={o.order_no} style={{borderTop:'1px solid #dce0d3',padding:'16px 0'}}><strong>{o.product_name_snapshot} · {o.variant_name_snapshot}</strong><p>{status[o.payment_status]||status[o.status]||'주문 확인 중'}<br/>{o.fulfillment_type==='PICKUP'?'픽업':'배송'} · {scheduleLabel(o.fulfillment_at)}<br/>{Number(o.total_krw).toLocaleString('ko-KR')}원</p><small>주문번호 {o.order_no}</small></article>)}</details></section>}

function scheduleLabel(raw?:string){
 if(!raw)return '일정 확인 중';
 const date=new Date(raw.slice(0,10)+'T'+raw.slice(11,16)+':00+09:00');
 return isNaN(+date)?raw:new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',weekday:'long',hour:'numeric',minute:'2-digit',hour12:true}).format(date);
}
