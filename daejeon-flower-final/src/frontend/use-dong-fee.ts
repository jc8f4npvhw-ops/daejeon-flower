import {useSyncExternalStore} from 'react';
import type {DaejeonDeliveryArea} from './daejeon-delivery-rates';

type Table=Map<string,number|null>|'loading'|'error';
let table:Table='loading',timer:number,seq=0;
const listeners=new Set<()=>void>();
function update(next:Table){table=next;listeners.forEach(fn=>fn())}
export async function refreshFees(){
 if(!listeners.size)return;
 const id=++seq;
 const ctrl=new AbortController();
 const timeout=window.setTimeout(()=>ctrl.abort(),10000);
 try{
  const res=await fetch((window as any).DFDS_API_BASE+'/public/dong-fees',{cache:'no-store',signal:ctrl.signal});
  if(!res.ok)throw Error();
  const data:any=await res.json(), next=new Map<string,number|null>();
  for(const r of data.rates){
   if(typeof r.key!=='string'||!(r.fee===null||Number.isSafeInteger(r.fee)&&r.fee>0))throw Error();
   next.set(r.key,r.fee);
  }
  if(id===seq)update(next);
 }catch{if(id===seq)update('error')}finally{clearTimeout(timeout)}
}
function listen(fn:()=>void){
 listeners.add(fn);
 if(listeners.size===1){
  void refreshFees();
  timer=window.setInterval(()=>{if(!document.hidden)void refreshFees()},15000);
  window.addEventListener('focus',refreshFees);
  window.addEventListener('pageshow',refreshFees);
 }
 return ()=>{listeners.delete(fn);if(!listeners.size){
  seq++;table='loading';clearInterval(timer);
  window.removeEventListener('focus',refreshFees);
  window.removeEventListener('pageshow',refreshFees);
 }};
}
const skip=()=>()=>{};
const snapshot=()=>table;
export function useDongFee(area:DaejeonDeliveryArea|null){
 const active=area&&typeof window!=='undefined'&&(window as any).DFDS_API_BASE;
 const current=useSyncExternalStore(active?listen:skip,snapshot,snapshot);
 if(!active)return {area,status:''};
 const key=area.district+' '+area.dong;
 if(current instanceof Map&&current.has(key))return {area:{...area,fee:current.get(key)!},status:''};
 return {area:null,status:current==='loading'?'배송비 확인 중…':'배송비를 불러오지 못했어요.'};
}
