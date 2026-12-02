import React,{useEffect,useRef} from 'react';
import {graduationHero,graduationPath} from './graduation';
import './graduation-home.css';

const seenKey = 'df-graduation-2026-27-seen';
let seenHere = false;

export function GraduationPopup({active}:{active:boolean}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if (!active || seenHere) return;
    const dialog = ref.current;
    if (!dialog) return;
    try { if (localStorage.getItem(seenKey)) return; } catch {}
    dialog.showModal();
    seenHere = true;
    try { localStorage.setItem(seenKey,'1'); } catch {}
  },[active]);
  return <dialog ref={ref} className="graduation-popup" aria-labelledby="grad-popup-title"
    onClick={event=>{if(event.target===event.currentTarget)ref.current?.close()}}>
    <article><img src={graduationHero} alt="손에 든 바이닐 스타일 졸업꽃다발"/>
      <button type="button" className="grad-close" aria-label="닫기" onClick={()=>ref.current?.close()}>×</button>
      <div><h2 id="grad-popup-title">졸업꽃다발 예약</h2>
      <p>졸업사진에 함께 담을 꽃다발을 골라보세요.</p>
      <a href={graduationPath}>졸업꽃다발 예약하기 <span aria-hidden="true">→</span></a></div>
    </article>
  </dialog>;
}
