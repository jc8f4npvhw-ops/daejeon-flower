import {AdminTime,pickStatus} from './admin-order-receipt';
import React from 'react';

type Item = {
 productName?: string;
 style?: string;
 size?: string;
 customization?: { graduationBear?:boolean; graduationPick?:unknown; christmas?:unknown; bag?: boolean; catalogPath?: string[] };
};

export function AdminOrderOverview({fulfillment, date, time, items, hideOptions=false}:{
 fulfillment?: string; date?: string; time?: string; items: Item[]; hideOptions?:boolean;
}) {
 const mode = fulfillment === '픽업' ? '매장 픽업' : fulfillment || '확인 필요';
 return <section className="admin-order-overview" aria-label="주문 요약">
   <div className="admin-order-overview__schedule">
     <strong data-mode={fulfillment}>{mode}</strong>
     <span>{adminOrderDate(date)} <b><AdminTime time={time}/></b></span>
   </div>
   {items.length===0 && <p>상품 정보 확인 필요</p>}
   {items.map((item,index)=>{
     const isBouquet=[item.productName,...(item.customization?.catalogPath||[])].some(value=>value?.includes('꽃다발'));
     const pick=hideOptions?"":pickStatus(item.productName,date,item.customization?.graduationPick,item.customization?.christmas);
     const bag=item.customization?.bag;
     const bagLabel=bag===true?'추가함':isBouquet?(bag===false?'추가 안 함':'기록 확인 필요'):'해당 없음';
     return <dl className="admin-order-overview__item" key={index}>
       <div><dt>주문 상품</dt><dd><strong>{item.productName || '확인 필요'}</strong>
         {[item.style,item.size].some(Boolean)&&<small>{[item.style,item.size].filter(Boolean).join(' · ')}</small>}
       </dd></div>
       {!hideOptions&&<div style={pick?{gridColumn:'1 / -1',display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid #dbe3da',paddingTop:9}:undefined}><dt>쇼핑백</dt><dd><span className="admin-order-overview__bag" data-added={bag===true}>{bagLabel}</span></dd></div>}
       {!hideOptions&&typeof item.customization?.graduationBear==='boolean'&&<div style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><dt>졸업 곰돌이</dt><dd><span className="admin-order-overview__bag" data-added={item.customization.graduationBear}>{item.customization.graduationBear?'추가함':'추가 안 함'}</span></dd></div>}
       {pick&&<div style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><dt>졸업 픽</dt><dd><span className="admin-order-overview__bag" data-added={!!item.customization?.graduationPick}>{pick}</span></dd></div>}
     </dl>;
   })}
 </section>;
}

const fullDate = new Intl.DateTimeFormat('ko-KR',{
 year:'numeric',month:'long',day:'numeric',weekday:'long',timeZone:'UTC',
});
export function adminOrderDate(date?:string) {
 if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '수령일 확인 필요';
 const parsed = new Date(date+'T00:00:00Z');
 return Number.isNaN(parsed.getTime()) ? '수령일 확인 필요' : fullDate.format(parsed);
}

export function AdminOrderContacts({order}:{
 order:{customerName?:string;phone?:string;receiver?:string;receiverPhone?:string;address?:string;fulfillment?:string;ordererHidden?:boolean}
}) {
 const {customerName,phone,receiver,receiverPhone,address,fulfillment}=order;
 const isDelivery=fulfillment==='배송';
 return <section className="admin-order-contacts" aria-label="주문자·수령 정보">
   {!order.ordererHidden&&<div><h3>주문자</h3><strong>{customerName||'이름 확인 필요'}</strong><span>{phone||'연락처 확인 필요'}</span></div>}
   {fulfillment==='픽업'&&<div><h3>픽업 장소</h3><strong>대전꽃백화점 매장</strong></div>}
   {isDelivery&&<div><h3>받는 분</h3><strong>{receiver||'수령인 확인 필요'}</strong><span>{receiverPhone||'연락처 확인 필요'}</span></div>}
   {isDelivery&&<div className="admin-order-contacts__address"><h3>배송지</h3><strong>{address||'배송지 확인 필요'}</strong></div>}
 </section>;
}

export function AdminOrderCancel({onCancel}: {onCancel:()=>Promise<boolean>}) {
 const [pending,setPending]=React.useState(false);
 const [error,setError]=React.useState('');
 const running=React.useRef(false);
 async function cancel() {
   if (running.current) return;
   running.current=true;
   setPending(true);
   setError('');
   try { await onCancel(); }
   catch (cause) { setError(cause instanceof Error ? cause.message : '취소 처리 결과를 확인해주세요.'); }
   finally { running.current=false;setPending(false); }
 }
 return <div className="admin-order-cancel">
   <button type="button" className="ot-cancel" disabled={pending} onClick={cancel}>
     {pending?'취소 처리 중…':'주문 취소·전액 환불'}
   </button>
   {error&&<p role="alert">{error}</p>}
 </div>;
}
