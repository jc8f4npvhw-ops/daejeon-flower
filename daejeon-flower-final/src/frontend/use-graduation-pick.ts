import {useEffect,useState} from 'react';
import {graduationPickAvailable} from './graduation-pick';

export function useGraduationPick() {
 const [active,setActive]=useState(false);
 useEffect(()=>{
  const refresh=()=>setActive(graduationPickAvailable());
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
 return active;
}
