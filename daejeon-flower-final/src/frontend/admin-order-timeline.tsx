import {useNaver,NaverBar,NaverCard} from './naver-inbox';
import {Reschedule,ScheduleBadge} from './admin-reschedule';
import {AdminTime,OrderReceipt} from './admin-order-receipt';
import {AdminOrderCancel,AdminOrderContacts,AdminOrderOverview} from './admin-order-overview';
import {AdminPanelDialog} from './admin-dialog';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
export const storeToday=(now=new Date())=>new Date(now.getTime()+9*3600000).toISOString().slice(0,10);
export const ordersForDay=(orders:any[],date:string)=>orders.filter(o=>o.requestedDate===date);
export const productionStatus=(o:any)=>o.status==='NEW'?'IN_PRODUCTION':o.status;
export function sortedOrders(orders:any[]){return [...orders].sort((a,b)=>`${a.requestedDate||'9999'} ${a.requestedTime||'99:99'}`.localeCompare(`${b.requestedDate||'9999'} ${b.requestedTime||'99:99'}`)||String(a.orderNo||a.id).localeCompare(String(b.orderNo||b.id)))}
function dateLabel(date:string){if(!date)return '수령 일정 확인 필요';const [y,m,d]=date.split('-').map(Number);return `${m}월 ${d}일 (${['일','월','화','수','목','금','토'][new Date(Date.UTC(y,m-1,d)).getUTCDay()]})`}

const statusName:any={IN_PRODUCTION:'제작 중',DELIVERED:'배송 완료',PICKED_UP:'픽업 완료',CANCELLED:'취소'};
function Details({order:o,print=false}:any){return <><AdminOrderOverview fulfillment={o.fulfillment} date={o.requestedDate} time={o.requestedTime} items={o.items||[{productName:o.productName,customization:o.customization}]} hideOptions={o.ordererHidden}/>
  <p className="ot-order-number">주문번호 {o.orderNo||o.id}</p>
  <AdminOrderContacts order={o}/>
  <OrderReceipt order={o}/><dl className="ot-details">{Object.entries(o.customization||{}).filter(([k,v])=>typeof v==='string'&&!/url|image|^graduationPick$/i.test(k)).map(([k,v])=><div key={k}><dt>{({venue:'행사장',room:'빈소·예식홀',person:'성함',orchidSelection:'난 선택',summerVariety:'여름 품종',winterVariety:'겨울 품종',color:'색상'} as any)[k]||k}</dt><dd>{String(v)}</dd></div>)}</dl><section className="admin-order-item-details"><h3>요청사항</h3><p>{o.request||'없음'}</p><h3>카드·리본</h3><p>{o.message||'없음'}</p></section>{!print&&<>{o.noticeImage&&<a href={o.noticeImage} target="_blank" rel="noopener noreferrer">첨부 안내장 보기 ↗</a>}{o.noticeUrl&&<a href={o.noticeUrl} target="_blank" rel="noopener noreferrer">안내장 링크 열기 ↗</a>}</>}</>}
function CompleteDialog({order,onClose,onConfirm,restore=false}:any){const [busy,setBusy]=useState(false),[error,setError]=useState('');const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{const prior=document.activeElement as HTMLElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';box.current?.querySelector<HTMLButtonElement>('button')?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!busy)onClose();if(e.key==='Tab'){const buttons=box.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');if(!buttons?.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=overflow;prior?.focus()}},[busy]);
 return createPortal(<div className="ot-modal-backdrop"><div ref={box} className="ot-modal" role="dialog" aria-modal="true" aria-labelledby="ot-complete-title"><span className="ot-checkmark" aria-hidden="true">✓</span><h2 id="ot-complete-title">{restore?'제작 중으로 되돌리시겠습니까?':'완료하시겠습니까?'}</h2><p>{order.productName}<br/><b>{order.customerName}</b> 고객님 · {order.fulfillment}</p><p>{restore?'완료 처리를 취소하고 진행 중 목록으로 옮깁니다. 결제 내역과 배송사진은 그대로 유지됩니다.':order.fulfillment==='픽업'?'고객님께 상품을 전달했는지 확인해주세요.':'배송사진을 등록하고 상품이 도착했는지 확인해주세요.'}</p>{error&&<p role="alert" className="ot-error">{error}</p>}<div className="ot-modal-actions"><button disabled={busy} onClick={onClose}>아니요, 돌아가기</button><button className="m-primary" disabled={busy} onClick={async()=>{if(!restore&&order.fulfillment==='배송'&&!order.deliveryPhoto){setError('배송사진을 먼저 등록해주세요.');return;}setBusy(true);try{if(await onConfirm())onClose();else setError('처리 결과를 확인하지 못했습니다. 다시 확인해주세요.')}finally{setBusy(false)}}}>{busy?'처리 중…':restore?'네, 되돌립니다':'네, 완료합니다'}</button></div></div></div>,document.body)
}
const deliveryNoticeLabels:Record<string,string>={
 PENDING:'발송 대기',WAITING_SETUP:'발송 설정 확인 필요',SENDING:'발송 요청 중',
 ACCEPTED:'발송 업체 접수 · 전달 확인 중',SENT:'솔라피 발송 성공',FAILED:'발송 실패',
 UNKNOWN:'발송 결과 미확정',CANCELLED:'발송 제외',
};

function DeliveryPhotoPanel({order,onPhoto,onBusy}:any) {
 const camera=useRef<HTMLInputElement>(null);
 const gallery=useRef<HTMLInputElement>(null);
 const [uploading,setUploading]=useState(false);
 const [error,setError]=useState('');
 const notice=order.deliveryNotice;
 async function register(event:React.ChangeEvent<HTMLInputElement>) {
  const file=event.currentTarget.files?.[0];
  event.currentTarget.value='';
  if(!file||uploading)return;
  setUploading(true);
  onBusy(true);
  setError('');
  try{await onPhoto(order,file)}
  catch(cause){setError(cause instanceof Error?cause.message:'사진을 저장하지 못했어요. 다시 선택해주세요.')}
  finally{setUploading(false);onBusy(false)}
 }
 return <section className="ot-photo">
  <h3>배송 완료 사진</h3>
  {order.deliveryPhoto&&<><img src={order.deliveryPhoto} alt="비공개 배송 완료 사진"/><p role="status">사진 등록 완료</p></>}
  {['NEW','IN_PRODUCTION'].includes(order.status)&&<div className="ot-photo-pickers">
   <button type="button" disabled={uploading} onClick={()=>camera.current?.click()}>사진 찍기</button>
   <button type="button" disabled={uploading} onClick={()=>gallery.current?.click()}>사진 보관함</button>
   <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={register}/>
   <input ref={gallery} type="file" accept="image/*" hidden onChange={register}/>
  </div>}
  {uploading&&<p role="status">사진 저장 중…</p>}
  {error&&<p role="alert">{error}</p>}
  {notice&&<p><strong>고객 알림 · {notice.status
   ? (deliveryNoticeLabels[notice.status]||notice.status)
   : order.status==='DELIVERED'?'발송 기록 확인 필요':'배송 완료 시 발송 대기 등록'}</strong></p>}
 </section>;
}

export function AdminOrderTimeline({api,onMoved,orders,detail,setDetail,transition,onPhoto,error,live,onRefresh,onCalendar}:any){
 const [filter,setFilter]=useState('진행 중'),[mode,setMode]=useState('전체'),[search,setSearch]=useState(''),[date,setDate]=useState(storeToday),[confirmOrder,setConfirmOrder]=useState<any>(null),[printOrder,setPrintOrder]=useState<any>(null),[restoreOrder,setRestoreOrder]=useState<any>(null);
 const [photoUploading,setPhotoUploading]=useState(false);
 const [searchOpen,setSearchOpen]=useState(false);
 const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:700px)').matches);
 useEffect(()=>{
   const query=window.matchMedia('(max-width:700px)');
   const update=()=>setMobile(query.matches);
   query.addEventListener('change',update);
   return ()=>query.removeEventListener('change',update);
 },[]);
 const box=useNaver(api,!!(live&&onCalendar),date.slice(0,7));const today=ordersForDay([...orders,...box.rows],date);
 const working=today.filter(o=>['NEW','IN_PRODUCTION'].includes(o.status)).length;
 const completed=today.filter(o=>['PICKED_UP','DELIVERED','CANCELLED'].includes(o.status)).length;
 const reset=()=>{setSearch('');setMode('전체');setFilter('전체');setSearchOpen(false)};
 useEffect(()=>{const update=()=>setDate(storeToday());const delay=86400000-((Date.now()+9*3600000)%86400000)+50;const timer=setTimeout(update,delay);window.addEventListener('focus',update);return()=>{clearTimeout(timer);window.removeEventListener('focus',update)}},[date]);
 useEffect(()=>{if(detail&&detail.requestedDate!==date)setDetail(null);setConfirmOrder(null);setRestoreOrder(null)},[date]);
 const list=sortedOrders(today).filter(o=>(filter==='전체'||(filter==='진행 중'?['NEW','IN_PRODUCTION'].includes(o.status):['PICKED_UP','DELIVERED','CANCELLED'].includes(o.status)))&&(mode==='전체'||o.fulfillment===mode)&&[o.orderNo,o.customerName,o.productName].join(' ').includes(search));
 useEffect(()=>{if(!printOrder)return;document.body.classList.add('dfds-order-printing');let timer:any;const cleanup=()=>setPrintOrder(null);window.addEventListener('afterprint',cleanup);timer=setTimeout(()=>window.print(),80);return()=>{clearTimeout(timer);window.removeEventListener('afterprint',cleanup);document.body.classList.remove('dfds-order-printing')}},[printOrder]);
 const detailContent=detail&&<>
  {live&&api&&!detail.ordererHidden&&detail.requestedDate&&detail.requestedTime&&['픽업','배송'].includes(detail.fulfillment)&&<Reschedule key={detail.id} order={detail} api={api} onSave={onMoved}/>}
  <Details order={detail}/>
  {detail.fulfillment==='배송'&&<DeliveryPhotoPanel key={detail.id} order={detail} onPhoto={onPhoto} onBusy={setPhotoUploading}/>}
  {['NEW','IN_PRODUCTION'].includes(detail.status)&&<>{(!live||detail.allowedTransitions?.some((s:string)=>['IN_PRODUCTION','PICKED_UP','DELIVERED'].includes(s)))&&<button className="ot-complete" disabled={photoUploading} onClick={()=>setConfirmOrder(detail)}>{detail.fulfillment==='픽업'?'픽업 완료':'배송 완료'}</button>}</>}{!['NEW','IN_PRODUCTION'].includes(detail.status)&&<><p className="ot-done">{statusName[detail.status]||detail.status} 처리된 주문입니다.</p>{['PICKED_UP','DELIVERED'].includes(detail.status)&&(!live||detail.allowedTransitions?.includes('IN_PRODUCTION'))&&<button className="ot-reopen" onClick={()=>setRestoreOrder(detail)}>제작 중으로 되돌리기</button>}</>}
  <div className="admin-order-actions admin-order-actions--bottom">
    <button type="button" onClick={()=>setPrintOrder({...detail})}>이 주문서만 인쇄</button>
    {live&&detail.allowedTransitions?.includes('CANCELLED')&&<AdminOrderCancel key={detail.id} onCancel={()=>transition(detail,'CANCELLED')}/>}
  </div>
 </>;
 return <div className="ot-root ot-today">
  <div className="ot-toolbar"><time dateTime={date}>{dateLabel(date)}</time>{onRefresh&&<button type="button" disabled={!live} onClick={()=>{onRefresh();if(box.enabled)void box.refresh()}}>새로고침</button>}</div>
  <NaverBar box={box}/><div className="ot-tabs" aria-label="주문 상태">{[['진행 중',working],['완료·취소',completed],['전체',today.length]].map(([name,count])=><button type="button" key={name} aria-pressed={filter===name} className={filter===name?'selected':''} onClick={()=>setFilter(String(name))}>{name} <strong>{count}</strong></button>)}</div>
  <div className="ot-quick-filters">
    <div role="group" aria-label="수령 방법">{['전체','픽업','배송','네이버'].map(name=><button type="button" key={name} aria-pressed={mode===name} onClick={()=>setMode(name)}>{name}</button>)}</div>
    <button type="button" aria-expanded={searchOpen} onClick={()=>{if(searchOpen)setSearch('');setSearchOpen(!searchOpen)}}>{searchOpen?'검색 닫기':'검색'}</button>
  </div>
  {searchOpen&&<input className="ot-quick-search" autoFocus aria-label="고객명·상품·주문번호 검색" placeholder="고객명·상품·주문번호" value={search} onChange={e=>setSearch(e.target.value)}/>}
  {error&&<p role="alert">{error}</p>}
  <div className="ot-workspace">
    <div className="ot-timeline">{list.map(o=>o.naver?<NaverCard key={o.id} o={o} box={box}/>:<button type="button" className={'ot-order '+(detail?.id===o.id?'selected':'')} key={o.id} onClick={()=>{
      setDetail(o);
      if(!mobile&&window.innerWidth<=1150)window.requestAnimationFrame(()=>document.getElementById('ot-selected-order')?.scrollIntoView({block:'start'}));
    }} aria-haspopup={mobile?'dialog':undefined}>
      <span className="ot-row-top"><strong><AdminTime time={o.requestedTime}/></strong><span className="ot-row-mode" data-mode={o.fulfillment}>{o.fulfillment==='픽업'?'매장 픽업':o.fulfillment}</span><small>{statusName[productionStatus(o)]||o.status}</small></span>
      <b className="ot-row-product">{o.scheduleChanged&&<ScheduleBadge/>} {o.productName}</b><span className="ot-row-customer">{o.customerName}{o.customization?.bag===true&&<b>쇼핑백 추가</b>}<span aria-hidden="true">›</span></span>
    </button>)}
    {!error&&!list.length&&<div className="ot-empty"><p>{today.length?'조건에 맞는 주문이 없어요.':'오늘 수령할 주문이 없어요.'}</p>
      {today.length>0?<button type="button" onClick={reset}>필터 초기화</button>:onCalendar&&<button type="button" onClick={onCalendar}>예약 달력 보기</button>}
    </div>}</div>
    {!mobile&&detail&&<section id="ot-selected-order" className="ot-detail m-order-detail" aria-label="선택한 주문 세부내역">{detailContent}</section>}
  </div>
  {mobile&&detail&&<AdminPanelDialog title="주문 상세정보" className="admin-order-sheet" onClose={()=>setDetail(null)}>{detailContent}</AdminPanelDialog>}
  {confirmOrder&&<CompleteDialog order={confirmOrder} onClose={()=>setConfirmOrder(null)} onConfirm={()=>transition(confirmOrder,confirmOrder.fulfillment==='픽업'?'PICKED_UP':'DELIVERED')}/>}{restoreOrder&&<CompleteDialog restore order={restoreOrder} onClose={()=>setRestoreOrder(null)} onConfirm={async()=>{const ok=await transition(restoreOrder,'IN_PRODUCTION');if(ok)setFilter('진행 중');return ok}}/>}{printOrder&&createPortal(<article className="dfds-print-order"><header><h1>대전꽃백화점 주문서</h1></header><Details order={printOrder} print/></article>,document.body)}</div>
}
