import React from 'react';

type Item = {
 productName?: string;
 style?: string;
 size?: string;
 customization?: { bag?: boolean; catalogPath?: string[] };
};

export function AdminOrderOverview({fulfillment, date, time, items}:{
 fulfillment?: string; date?: string; time?: string; items: Item[];
}) {
 const mode = fulfillment === '픽업' ? '매장 픽업' : fulfillment || '확인 필요';
 return <section className="admin-order-overview" aria-label="주문 요약">
   <div className="admin-order-overview__schedule">
     <strong data-mode={fulfillment}>{mode}</strong>
     <span>{date || '수령일 확인 필요'} <b>{time || '시간 확인 필요'}</b></span>
   </div>
   {items.length===0 && <p>상품 정보 확인 필요</p>}
   {items.map((item,index)=>{
     const isBouquet=[item.productName,...(item.customization?.catalogPath||[])].some(value=>value?.includes('꽃다발'));
     const bag=item.customization?.bag;
     const bagLabel=bag===true?'추가됨':isBouquet?(bag===false?'추가 안 함':'기록 확인 필요'):'해당 없음';
     return <dl className="admin-order-overview__item" key={index}>
       <div><dt>주문 상품</dt><dd><strong>{item.productName || '확인 필요'}</strong>
         {[item.style,item.size].some(Boolean)&&<small>{[item.style,item.size].filter(Boolean).join(' · ')}</small>}
       </dd></div>
       <div><dt>쇼핑백</dt><dd><span className="admin-order-overview__bag" data-added={bag===true}>{bagLabel}</span></dd></div>
     </dl>;
   })}
 </section>;
}
