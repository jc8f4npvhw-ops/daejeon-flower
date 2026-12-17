'use client';
import {useEffect,useState} from 'react';
import '../payment/checkout.css';
import './order-status.css';
import {receiptDate} from '../../src/frontend/payment-success';

type Order = {
 orderNo:string;status:string;paymentStatus:string;fulfillmentType:string;fulfillmentAt:string|null;
 items:{product_name_snapshot:string;style_name_snapshot:string|null;variant_name_snapshot:string|null;quantity:number}[];
 photos:string[];
};
const statuses:Record<string,string> = {
 NEW:'예약 확정',IN_PRODUCTION:'정성껏 준비 중이에요',PICKED_UP:'픽업 완료',DELIVERED:'배송 완료',CANCELLED:'주문 취소',
};
export default function OrderStatusPage() {
 const [order,setOrder]=useState<Order|null>(null),[error,setError]=useState('');
 const [refresh,setRefresh]=useState(0),[copied,setCopied]=useState(''),[canCopy,setCanCopy]=useState(false);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();
  const number=new URLSearchParams(location.search).get('order')||'';
  const token=new URLSearchParams(location.hash.slice(1)).get('access');
  const path='/api/order-status/'+encodeURIComponent(number);
  const options={signal:controller.signal,cache:'no-store' as const};
  setCanCopy(!!token);setError('');setLoading(true);
  async function read<T>(response:Response) {
   const data=await response.json() as T & {message?:string};
   if(!response.ok)throw Error(data.message||'주문을 확인하지 못했어요.');
   return data;
  }
  async function load() {
   if(!/^[A-Za-z0-9_-]{1,100}$/.test(number))throw Error('결제 완료 화면에서 받은 주문 확인 링크를 열어주세요.');
   if(token)await read(await fetch(path+'/session',{...options,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})}));
   const data=await read<Order>(await fetch(path,options));
   if(!controller.signal.aborted)setOrder(data);
  }
  void load().catch(err=>{if(!controller.signal.aborted){setOrder(null);setError(err.message||'잠시 후 다시 시도해주세요.')}}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});
  return()=>controller.abort();
 },[refresh]);
 const schedule=receiptDate(order?.fulfillmentAt);
 const cancelled=!!order&&(order.status==='CANCELLED'||['REFUNDED','CANCELLED'].includes(order.paymentStatus));
 const pickup=order?.fulfillmentType==='PICKUP';
 return <main className="checkout-pay guest-order">
  <header className="checkout-pay-header"><a href="/">대전꽃백화점</a><span>주문 확인</span></header>
  {!order?(error?<div role="alert"><h1>주문을 확인할 수 없어요</h1><p>{error}</p><button className="soft-btn" onClick={()=>setRefresh(value=>value+1)}>다시 시도</button></div>:<p role="status">주문 정보를 확인하는 중이에요.</p>):<>
   <h1>{cancelled?'주문 취소':statuses[order.status]||'주문 확인'}</h1>
   <p className="guest-order-id">주문번호 {order.orderNo}</p>
   <section className="checkout-pay-card">
    <h2>주문 상품</h2>
    <ul>{order.items.map((item,index)=><li key={index}><strong>{item.product_name_snapshot}</strong>
     <span>{[item.style_name_snapshot,item.variant_name_snapshot,item.quantity>1?item.quantity+'개':null].filter(Boolean).join(' · ')}</span>
    </li>)}</ul>
   </section>
   {!cancelled&&<section className="checkout-pay-card">
    <h2>{pickup?'매장 픽업':order.fulfillmentType==='DELIVERY'?'배송':'수령 안내'}</h2>
    <p>{schedule? <><strong>{schedule.date}</strong> {schedule.time}</>:'일정은 매장에 문의해 주세요.'}</p>
    {pickup&&<><p>대전광역시 동구 가오동 584 1층</p><a href="https://map.naver.com/p/entry/place/35194663" rel="noreferrer">네이버에서 길찾기 →</a></>}
   </section>}
   {order.photos.length>0&&<section className="checkout-pay-card"><h2>배송 완료 사진</h2><div className="guest-order-photos">
    {order.photos.map((src,index)=><img key={src} src={src} alt={'배송 완료 사진 '+(index+1)} loading="lazy"/>)}
   </div></section>}
   <div className="guest-order-actions">
    <button type="button" className="soft-btn" disabled={loading} onClick={()=>setRefresh(value=>value+1)}>{loading?'상태를 확인하는 중…':'상태 새로고침'}</button>
    {canCopy&&<button type="button" className="soft-btn" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setCopied('주문 확인 링크를 복사했어요.')}catch{setCopied('주소창에서 링크를 복사해 주세요.')}}}>주문 확인 링크 복사</button>}
   </div>
   {copied&&<p role="status">{copied}</p>}
  </>}
  <footer className="checkout-pay-footer"><a href="tel:0422728815">매장 문의 042-272-8815</a><a href="/">홈으로</a></footer>
 </main>;
}
