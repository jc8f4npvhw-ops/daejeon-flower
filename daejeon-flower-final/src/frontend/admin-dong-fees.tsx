import React,{useState,useEffect,useRef} from 'react';
import {refreshFees} from './use-dong-fee';
type Rate={key:string;fee:number|null;version:string};
type Entry={id:number;zone:string;action:string;stamp:string;actor:string};
const won=(fee:number|null)=>fee===null?'상담 후 안내':fee.toLocaleString('ko-KR')+'원';
export function DongFees({api}:any){
 const [rates,set]=useState<Rate[]>([]),[query,search]=useState(''),[district,filter]=useState(''),[mode,select]=useState('');
 const [edit,pick]=useState<Rate|null>(null),[price,input]=useState(''),[consult,toggle]=useState(false);
 const [busy,lock]=useState(false),[msg,say]=useState(''),[error,fail]=useState('');
 const [entries,show]=useState<Entry[]|null>(null),[more,page]=useState(false);
 const guard=useRef(false);
 async function run(work:()=>Promise<void>){
  if(guard.current)return;
  guard.current=true;lock(true);fail('');say('');
  try{await work()}catch(e:any){fail(e.message||'연결을 확인해주세요.')}finally{guard.current=false;lock(false)}
 }
 function load(){void run(async()=>{const r=await api('/admin/dong-fees');set(r.rates);pick(null);show(null)})}
 useEffect(load,[]);
 const amount=consult?null:Number(price);
 const valid=consult||(/^\d+$/.test(price)&&amount>0&&amount<=1000000);
 function save(){
  if(!edit||!valid||edit.fee===amount)return;
  void run(async()=>{
   const next=await api('/admin/dong-fees','PATCH',{key:edit.key,version:edit.version,before:edit.fee,fee:amount});
   set(prev=>prev.map(r=>r.key===next.key?next:r));pick(null);
   say(next.key+' · '+won(next.fee)+' 저장 완료');void refreshFees();
  });
 }
 function history(before?:number){
  void run(async()=>{const r=await api('/admin/dong-fees/history'+(before?'?before='+before:''));show(prev=>before?[...(prev||[]),...r.entries]:r.entries);page(r.more)});
 }
 const list=rates.filter(r=>(!district||r.key.startsWith(district+' '))&&r.key.replace(/\s/g,'').includes(query.replace(/\s/g,''))&&(!mode||(mode==='call'?r.fee===null:r.fee===7000)));
 return <section className="m-panel df-fees" aria-label="배송비 관리">
 <div className="df-line"><h2>배송비 관리</h2><button type="button" disabled={busy||!!edit} onClick={()=>entries?show(null):history()}>{entries?'목록으로':'변경 이력'}</button></div>
 <p>일반 배송에 적용되는 동별 최종 금액이에요. 화환과 개별 견적은 별도로 관리해요.</p>
 {error&&<div role="alert">{error} <button type="button" disabled={busy} onClick={load}>새로고침</button></div>}
 {msg&&<div role="status">{msg}</div>}
 {entries?<><h3>배송비 변경 이력</h3>{!entries.length&&<p>아직 변경한 요금이 없어요.</p>}
 <div className="df-list">{entries.map(h=><div key={h.id} className="df-line"><div><b>{h.zone}</b><small>{h.stamp} · {h.actor}</small></div><strong>{h.action}</strong></div>)}
 {more&&<button type="button" disabled={busy} onClick={()=>history(entries[entries.length-1].id)}>이전 기록 더 보기</button>}</div></>:edit?
 <div className="df-editor"><h3>{edit.key}</h3>
 <label>배송비 (원)<input type="text" inputMode="numeric" disabled={consult||busy} value={price} placeholder="금액 입력" onChange={e=>input(e.target.value.replaceAll(',',''))}/></label>
 <label className="df-call"><input type="checkbox" disabled={busy} checked={consult} onChange={e=>toggle(e.target.checked)}/>상담 후 안내 · 바로 결제 중지</label>
 <p>{won(edit.fee)} → <b>{valid?won(amount):'1원부터 1,000,000원까지 입력해주세요.'}</b></p>
 <div className="df-line"><button type="button" disabled={busy} onClick={()=>{pick(null);fail('')}}>취소</button>
 <button className="df-save" type="button" disabled={busy||!valid||edit.fee===amount} onClick={save}>{busy?'저장 중…':'배송비 저장'}</button></div></div>:
 <><div className="df-filter"><input aria-label="배송 지역 검색" type="search" placeholder="동 이름 검색" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="구 선택" value={district} onChange={e=>filter(e.target.value)}><option value="">대전 전체</option>{Array.from(new Set(rates.map(r=>r.key.split(' ')[0]))).map(g=><option key={g}>{g}</option>)}</select>
 <select aria-label="요금 필터" value={mode} onChange={e=>select(e.target.value)}><option value="">모든 요금</option><option value="call">상담</option><option value="seven">7,000원</option></select></div>
 <div className="df-line"><small>{busy?'불러오는 중…':list.length+'곳 / 전체 '+rates.length+'곳'}</small><button type="button" disabled={busy} onClick={load}>새로고침</button></div>
 <div className="df-list">{list.map(r=><button type="button" className="df-line" key={r.key} disabled={busy} onClick={()=>{pick(r);input(String(r.fee??''));toggle(r.fee===null);say('');fail('')}}><span>{r.key}</span><b>{won(r.fee)}　›</b></button>)}</div></>}
 </section>
}
