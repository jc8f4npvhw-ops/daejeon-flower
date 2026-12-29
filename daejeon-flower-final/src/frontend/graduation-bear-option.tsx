import React,{useRef} from 'react';
import {graduationBearPrice} from './graduation-bear';
import './graduation-bear.css';

export function BearOption({checked,onChange,admin=false}:{checked:boolean;onChange:(value:boolean)=>void;admin?:boolean}){
 const modal=useRef<HTMLDialogElement>(null);
 const src='/graduation/bear.webp';
 const name='졸업 곰돌이';
 return <div className="gb-option" data-checked={checked}>
  <label>
   <input type="checkbox" checked={checked} onChange={e=>onChange(e.currentTarget.checked)}/>
   <span><b>{name} {admin?'판매':'추가'}</b> <strong>+{graduationBearPrice.toLocaleString('ko-KR')}원</strong>
    <small>{admin?'졸업꽃다발 주문 화면에 표시 · 2월 20일 수령분까지':'카드·졸업픽과 함께 선택할 수 있어요.'}</small>
   </span>
  </label>
  <button type="button" className="gb-photo" aria-label="졸업 곰돌이 사진 확대" aria-haspopup="dialog" onClick={()=>modal.current?.showModal()}>
    <img src={src} alt="" width="72" height="72"/>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="white" strokeWidth="2"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>
  </button>
  <dialog ref={modal} aria-label="졸업 곰돌이 사진" onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
    <div><b>졸업 곰돌이</b><button type="button" onClick={()=>modal.current?.close()}>닫기 ×</button></div>
    <img src={src} alt="분홍색과 하늘색 학사모를 쓴 흰색 졸업 곰돌이 예시" width="496" height="654"/>
  </dialog>
 </div>
}
