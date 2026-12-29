import {graduationBearPrice} from './graduation-bear';
import React from 'react';
import {graduationPick} from './graduation-pick';

export function AdminTime({time}:{time?:string|null}){
 const m=/^([01]?\d|2[0-3]):([0-5]\d)(?::\d\d)?$/.exec(time||'');
 if(!m)return <>{time||'시간 확인 필요'}</>;
 const hour=Number(m[1]);
 return <span style={{whiteSpace:'nowrap'}}><small style={{fontSize:'0.75em',fontWeight:500,display:'inline'}}>{hour<12?'오전':'오후'}</small> {hour%12||12}:{m[2]}</span>;
}
export function pickStatus(name:string|undefined,date:string|undefined,kind:unknown,christmas?:unknown){
 if(kind==='paid')return '추가함 · 유료';
 if(kind==='included')return '추가함 · 무료 증정';
 if(!christmas&&name?.includes('꽃다발')&&!name.includes('크리스마스')&&date&&date>='2026-12-10'&&date<=graduationPick.end)return '추가 안 함';
 return '';
}

const won=(n:number)=>n.toLocaleString('ko-KR')+'원';
type Entry=[string,number];
export function receiptLines(order:any):Entry[]{
 const {subtotal,options,deliveryFee,discount,total}=order;
 if(![subtotal,options,deliveryFee,discount,total].every(v=>Number.isSafeInteger(v)&&v>=0)
    ||subtotal+options+deliveryFee-discount!==total)return [];
 const items=order.items||[];
 const entries:Entry[]=[];
 const name=(i:any)=>[i.style,i.size,i.productName].filter(Boolean).join(' ')||'상품 금액';
 if(items.length===1)entries.push([name(items[0]),subtotal]);
 else if(items.length&&items.every((i:any)=>Number.isSafeInteger(i.baseAmount))&&items.reduce((n:number,i:any)=>n+i.baseAmount,0)===subtotal)
  items.forEach((i:any)=>entries.push([name(i)+(i.quantity>1?' × '+i.quantity:''),i.baseAmount]));
 else entries.push(['상품 금액',subtotal]);
 if(deliveryFee||order.fulfillment==='배송')entries.push(['배송비',deliveryFee]);
 const extras:Entry[]=[];
 for(const item of items){
  const c=item.customization||{};
  if(c.graduationBear===true)extras.push(['졸업 곰돌이',graduationBearPrice]);
  if(c.bag===true)extras.push(['쇼핑백',2000]);
  if(c.graduationPick==='paid')extras.push(['졸업 픽',graduationPick.price]);
  if(c.graduationPick==='included')extras.push(['졸업 픽 · 무료 증정',0]);
  if(c.wrap===true)extras.push(['보자기 포장',15000]);
 }
 if(extras.reduce((n,x)=>n+x[1],0)===options)entries.push(...extras);
 else if(options)entries.push(['추가 옵션 합계',options]);
 if(discount)entries.push(['쿠폰 할인',-discount]);
 return entries;
}
export function OrderReceipt({order}:{order:any}){
 if(order.total==null||order.ordererHidden)return null;
 const rows=receiptLines(order);
 const refunded=order.paymentStatus==='REFUNDED';
 return <section aria-label="결제 상세 내역" style={{breakInside:'avoid',margin:'14px 0',padding:'12px 14px',border:'1px solid #d7e0d7',borderRadius:10}}>
  {rows.map(([name,value],i)=><div key={i} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'4px 0',fontSize:15,lineHeight:1.5}}>
   <span style={{overflowWrap:'anywhere',wordBreak:'keep-all'}}>{name}</span><span style={{whiteSpace:'nowrap',fontVariantNumeric:'tabular-nums'}}>{won(value)}</span></div>)}
  <div style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',gap:6,borderTop:rows.length?'1px solid #c2cfc4':undefined,paddingTop:8,marginTop:5,fontWeight:700,fontSize:17}}>
   <span>{refunded?'환불 전 결제금액':order.paymentStatus==='PARTIAL_REFUND'?'부분 환불 전 결제금액':'총 결제금액'}</span><span>{won(order.total)}</span>
  </div>
  {refunded&&<small>전액 환불 완료</small>}
 </section>;
}
