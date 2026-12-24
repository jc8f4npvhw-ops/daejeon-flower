import {ReservationFinish} from './reservation-finish';
import {Reschedule} from './admin-reschedule';
import {OrderReceipt} from './admin-order-receipt';
import {AdminOrderCancel,AdminOrderContacts,AdminOrderOverview} from './admin-order-overview';
import {noticeFieldLabels} from './notice-fields';
import React,{useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {AdminPanelDialog} from './admin-dialog';
import {getDemoOrders} from './admin-demo-data';
import {catalogPath} from './catalog-structure';

const states:any={NEW:'제작 중',IN_PRODUCTION:'제작 중',PICKED_UP:'픽업 완료',DELIVERED:'배송 완료',CANCELLED:'취소'};
export function ReservationDetail({reservation,live,api,products,role,onChanged,onClose}:any){const [data,setData]=useState<any>(null),[error,setError]=useState(''),[printData,setPrintData]=useState<any>(null);useEffect(()=>{if(!printData)return;document.body.classList.add('dfds-order-printing');const clear=()=>setPrintData(null);window.addEventListener('afterprint',clear);const timer=setTimeout(()=>window.print(),80);return()=>{clearTimeout(timer);window.removeEventListener('afterprint',clear);document.body.classList.remove('dfds-order-printing')}},[printData]);useEffect(()=>{let active=true;if(live)api('/admin/reservations/'+reservation.id).then((r:any)=>{if(active)setData(r)}).catch((e:any)=>{if(active)setError(e.message)});else{const o=getDemoOrders().find(o=>o.id===reservation.id);const info=o?.sku,p=products.find((p:any)=>p.id===info?.product),v=p?.variants.find((v:any)=>v.style===info?.style&&v.size===info?.size);setData({...o,items:[{productName:p?.name||o?.productName,path:p?catalogPath(p,v):[o?.productName],style:info?.style,size:info?.size,customization:o?.customization,messages:[{card_message:o?.message}]}]})}return()=>{active=false}},[reservation.id]);const canCancel=live&&role!=='DRIVER'&&data?.paymentStatus==='PAID'&&['NEW','IN_PRODUCTION'].includes(data.status);
 const cancel=async()=>{
   if(!window.confirm('이 주문을 취소하고 결제 전액을 환불할까요?'))return false;
   const id=encodeURIComponent(data.id);
   try{
     await api('/admin/orders/'+id+'/status','PATCH',{status:'CANCELLED',expectedVersion:data.version});
   }catch(cause){
     try{setData(await api('/admin/reservations/'+id))}catch{}
     throw cause;
   }
   setData({...data,status:'CANCELLED',paymentStatus:'REFUNDED'});
   await onChanged?.();
   return true;
 };
 return <><AdminPanelDialog title="예약 상세정보" onClose={onClose}>{error&&<p role="alert">{error}</p>}{!data&&!error&&<p role="status">예약 정보를 불러오고 있습니다.</p>}{data&&<>{live&&role!=='DRIVER'&&data.requestedDate&&data.requestedTime&&['픽업','배송'].includes(data.fulfillment)&&<Reschedule key={data.id} order={data} api={api} onSave={(change:any)=>{setData({...data,...change});onChanged?.(change)}}/>}<ReservationFinish record={data} key={data.id} role={role} live={live} api={api} onDone={async(o:any)=>{setData({...data,status:o.status,version:o.version,deliveryPhoto:o.deliveryPhoto});await onChanged?.()}}/><ReservationContent data={data}/><div className="admin-order-actions admin-order-actions--bottom"><button className="ap-primary" onClick={()=>setPrintData(data)}>이 예약서만 인쇄</button>{canCancel&&<AdminOrderCancel key={data.id} onCancel={cancel}/>}</div></>}</AdminPanelDialog>{printData&&createPortal(<article className="dfds-print-order"><h1>대전꽃백화점 예약서</h1><ReservationContent data={printData} print/></article>,document.body)}</>}

function ReservationContent({data,print=false}:any){return <><AdminOrderOverview fulfillment={data.fulfillment} date={data.requestedDate} time={data.requestedTime} items={data.items||[]}/>
  <p className="ot-order-number">주문번호 {data.orderNo} · {states[data.status]||data.status}</p>
  <AdminOrderContacts order={data}/>
  <dl className="ap-info">{[['결제 상태',data.paymentStatus==='PAID'?'결제 완료':data.paymentStatus==='REFUNDED'?'전액 환불 완료':data.paymentStatus||'예시 결제 완료']].filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><OrderReceipt order={data}/><div className="admin-order-item-details"><h3>요청사항</h3><p>{data.request||'없음'}</p></div>{(data.items||[]).map((item:any,i:number)=><section className="admin-order-item-details" key={i}><h3>제작 요청·카드</h3>{item.path?.length>0&&<p className="ac-breadcrumb">{item.path.join(' › ')}</p>}{item.messages?.map((m:any,j:number)=><p key={j}>카드·리본: {[m.card_message,m.ribbon_left,m.ribbon_right].filter(Boolean).join(' / ')||'없음'}</p>)}{Object.entries(item.customization||{}).filter(([k,v])=>typeof v==='string'&&!/image|url|^graduationPick$/i.test(k)).map(([k,v])=><p key={k}>{({venue:'행사장',room:'빈소·예식홀',person:'성함',orchidSelection:'난 선택',color:'색상'} as any)[k]||k}: {String(v)}</p>)}{Object.entries(item.customization?.noticeDetails||{}).filter(([k,v])=>noticeFieldLabels[k]&&typeof v==='string'&&v).map(([k,v])=><p key={'notice-'+k}>{noticeFieldLabels[k]}: {String(v)}</p>)}{!print&&item.customization?.noticeImage&&<a href={item.customization.noticeImage} target="_blank" rel="noopener noreferrer">첨부 안내장 보기 ↗</a>}</section>)}{!print&&data.deliveryPhoto&&<section className="ot-photo"><h3>배송 완료 사진</h3><img src={data.deliveryPhoto} alt="비공개 배송 완료 사진"/></section>}</>}
