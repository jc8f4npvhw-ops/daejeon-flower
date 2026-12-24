import React,{useRef,useState} from 'react'
import './reservation-finish.css'

const notices:Record<string,string>={
 PENDING:'발송 대기',WAITING_SETUP:'발송 설정 확인 필요',SENDING:'발송 요청 중',
 ACCEPTED:'접수됨 · 결과 확인 중',SENT:'전달 완료',FAILED:'발송 실패',UNKNOWN:'발송 결과 미확인',CANCELLED:'발송 취소'
}
export async function finishReservation(api:any,current:any,photo:string){
 const path='/admin/orders/'+current.id
 const pickup=current.fulfillment==='픽업'
 let row=current
 async function change(method:string,action:string,body:any){
  const {order}=await api(path+'/'+action,method,{...body,expectedVersion:row.version})
  if(!order||order.id!==current.id||order.version!==row.version+1||order.fulfillment!==current.fulfillment||
   order.status!==(body.status||row.status))throw Error('주문이 변경됐어요. 새로고침 후 확인해 주세요.')
  row=order
 }
 if(current.paymentStatus!=='PAID'||!['NEW','IN_PRODUCTION'].includes(current.status)||(!pickup&&current.fulfillment!=='배송'))throw Error('완료할 수 없는 주문이에요.')
 if(!pickup&&photo)await change('PUT','photo',{image:photo})
 if(!pickup&&!row.deliveryPhoto)throw Error('배송 사진을 먼저 등록해 주세요.')
 if(row.status==='NEW')await change('PATCH','status',{status:'IN_PRODUCTION'})
 await change('PATCH','status',{status:pickup?'PICKED_UP':'DELIVERED'})
 return row
}
async function compress(file:File){
 if(file.size>20*1024*1024)throw Error('20MB 이하 사진을 선택해 주세요.')
 const src=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=src;await img.decode()
  const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.width,img.height))
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
  canvas.getContext('2d')!.drawImage(img,0,0,canvas.width,canvas.height)
  const data=canvas.toDataURL('image/webp',.86)
  if(!data.startsWith('data:image/webp'))throw Error('이 브라우저에서 사진을 변환할 수 없어요.')
  return data
 }finally{URL.revokeObjectURL(src)}
}
export function ReservationFinish({record,api,live,role,onDone}:any){
 const [row,set]=useState<any>(null),[photo,pick]=useState(''),[busy,wait]=useState(false),[error,fail]=useState(''),[result,note]=useState('')
 const lock=useRef(false)
 const method=record.fulfillment_type??(record.fulfillment==='픽업'?'PICKUP':record.fulfillment==='배송'?'DELIVERY':'')
 const pickup=method==='PICKUP'
 if(!live||!['OWNER','MANAGER'].includes(role))return null
 if(result)return <p className="rf-status" role="status">{result}</p>
 if(!['PICKUP','DELIVERY'].includes(method)||!['NEW','IN_PRODUCTION'].includes(record.status)||(record.payment_status??record.paymentStatus)!=='PAID')return null
 const id=record.id
 async function run(fn:()=>Promise<void>){
  if(lock.current)return
  lock.current=true;wait(true);fail('')
  try{await fn()}catch(e:any){fail(e.message||'처리 상태를 확인해 주세요.')}finally{lock.current=false;wait(false)}
 }
 const open=()=>run(async()=>{
  const current=(await api('/admin/orders?reservation='+id)).orders.find((o:any)=>String(o.id)===String(id))
  if(!current||current.paymentStatus!=='PAID'||current.fulfillment!==(pickup?'픽업':'배송')||!['NEW','IN_PRODUCTION'].includes(current.status))throw Error('주문 상태가 변경됐어요. 새로고침해 주세요.')
  pick('');set(current)
 })
 const complete=()=>run(async()=>{
  let order
  try{order=await finishReservation(api,row,photo)}
  catch(e){set(null);pick('');throw e}
  const info=pickup?'픽업 완료':'배송 완료 · 알림톡 '+(notices[order.deliveryNotice?.status]||'등록 여부 확인 필요')+' (배송 카카오 알림에서 확인)'
  note(info);set(null);pick('')
  window.dispatchEvent(new Event('dfds-delivery-photos'))
  await onDone(order,info)
 })
 return <div className="rf">
 {!row?<button className="rf-go" disabled={busy} onClick={open}>{busy?'확인 중…':pickup?'픽업 완료':'사진 확인 · 배송 완료'}</button>:<>
 <strong>{row.customerName} · {row.productName}</strong>
 <p>{row.orderNo} · {row.requestedDate} {row.requestedTime}</p>
 {pickup?<p>고객님께 상품을 전달하셨나요? 기존 예약 일시는 유지됩니다.</p>:<>
 <p>{row.receiver} · {row.address}</p>
 <p>완료 시 주문자에게 사진 링크 알림톡을 요청해요.</p>
 {(photo||row.deliveryPhoto)&&<img src={photo||row.deliveryPhoto} alt="전송할 배송 사진"/>}
 <div>{[true,false].map(cam=><label key={String(cam)}>{cam?'사진 촬영':'사진 보관함'}<input disabled={busy} type="file" accept="image/*" capture={cam?'environment':undefined} onChange={e=>{
 const f=e.target.files?.[0];e.target.value='';if(f)void run(async()=>{pick(await compress(f))})
 }}/></label>)}</div>
 {photo&&<button disabled={busy} onClick={()=>pick('')}>새 사진 선택 취소</button>}
 </>}
 <div><button disabled={busy} onClick={()=>{set(null);pick('');fail('')}}>닫기</button>
 <button className="rf-go" disabled={busy||(!pickup&&!photo&&!row.deliveryPhoto)} onClick={complete}>{busy?'처리 중…':pickup?'픽업 완료 확정':photo?'사진 저장 후 배송 완료':'등록 사진으로 배송 완료'}</button></div>
 </>}
 {error&&<p role="alert">{error}</p>}
 </div>
}
