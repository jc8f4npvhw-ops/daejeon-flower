'use client';
import React,{createContext,useContext,useState} from 'react';
import {outfitColors} from '../../src/frontend/graduation';
import s from './graduation.module.css';

const Choice=createContext({saved:'',save:(_id:string)=>{}});
export function OutfitProvider({children}:{children:React.ReactNode}) {
  const [saved,save]=useState('');
  return <Choice.Provider value={{saved,save}}>{children}</Choice.Provider>;
}
export function OrderLink({href,...props}:React.AnchorHTMLAttributes<HTMLAnchorElement> & {href:string}) {
  const {saved}=useContext(Choice);
  return <a {...props} href={saved?href+'&look='+encodeURIComponent(saved):href}/>;
}
export function OutfitGuide() {
  const [index,setIndex]=useState(0);
  const {saved,save}=useContext(Choice);
  const look=outfitColors[index];
  return <section className={s.story} id="outfit">
    <h2>졸업식 날, 어떤 옷을 입나요?</h2><p>옷 색을 골라 어울리는 꽃다발을 살펴보세요.</p>
    <div className={s.lookTabs}>{outfitColors.map((item,i)=><button key={item.id} type="button" aria-pressed={index===i} onClick={()=>setIndex(i)}>{item.outfit}</button>)}</div>
    <div className={s.lookCard}><img src={look.image} alt={look.color+' 계열의 제작 예시'} loading="lazy"/>
    <div><h3>{look.color}</h3><p>{look.caption}</p><button type="button" onClick={()=>save(look.id)} disabled={saved===look.id}>{saved===look.id?'요청사항에 담았어요':'이 색감을 요청사항에 담기'}</button></div></div>
    <small className={s.footnote}>색감 참고용 제작사진이에요. 꽃 종류는 입고에 따라 달라져요.</small>
    <div role="status">{saved&&<p>담은 색감 · {outfitColors.find(item=>item.id===saved)?.color} <button type="button" onClick={()=>save('')}>빼기</button></p>}</div>
  </section>;
}
