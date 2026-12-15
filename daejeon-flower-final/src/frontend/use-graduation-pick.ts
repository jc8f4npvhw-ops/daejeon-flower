import {useEffect,useState} from 'react';
import {graduationPickAvailable} from './graduation-pick';

export function useGraduationPick(receiptDate: string) {
 const [now,setNow]=useState<number|null>(null);
 useEffect(()=>{
  const refresh=()=>setNow(Date.now());
  refresh();
  const tick=window.setInterval(refresh,15_000);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  return()=>{
   window.clearInterval(tick);
   window.removeEventListener('focus',refresh);
   document.removeEventListener('visibilitychange',refresh);
  };
 },[]);
 return now!==null&&graduationPickAvailable(receiptDate,now);
}
