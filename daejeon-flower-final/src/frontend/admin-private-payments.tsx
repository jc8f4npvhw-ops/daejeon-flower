import React,{useState,useEffect,useRef} from 'react';
import {useAdminConfirm} from './admin-dialog';
import './private-desk.css';

const money=(n:number)=>n.toLocaleString('ko-KR')+'원';
const labels:Record<string,string>={PAID:'결제 완료',PENDING:'결제 대기',REFUNDED:'환불 완료',CANCELLED:'결제 취소',CANCELED:'결제 취소',FAILED:'결제 실패',EXPIRED:'기간 만료',PARTIAL_CANCELED:'부분 취소',PARTIALLY_REFUNDED:'부분 환불'};
const group=(s?:string)=>s==='PAID'?'완료':!s||s==='PENDING'?'미결제':'기타';
export function AdminPrivatePayments({draft,edit,create,busy,read}:any){
 const [open,setOpen]=useState(false);
 const [title,setTitle]=useState(''),[amount,setAmount]=useState(''),[password,setPassword]=useState('');
 const [posting,setPosting]=useState(false),lock=useRef(false),pendingId=useRef('');
 const [error,setError]=useState(''),[success,setSuccess]=useState('');
 const [filter,setFilter]=useState('전체'),[query,setQuery]=useState('');
 const [share,setShare]=useState<{id:string;url:string;copied:boolean}|null>(null);
 const [snapshot,setSnapshot]=useState<any>(null),[failure,setFailure]=useState(false),[loading,setLoading]=useState(false),[tick,refresh]=useState(0);
 const {ask,dialog}=useAdminConfirm();
 useEffect(()=>{
  let running=false,closed=false;
  const ctrl=new AbortController();
  async function load(){
   if(running||closed||document.hidden)return;
   running=true;setLoading(true);
   try{
    const result=await read(ctrl.signal);
    if(!closed){setSnapshot({...result,at:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})});setFailure(false)}
   }catch{if(!closed)setFailure(true)}
   finally{running=false;if(!closed)setLoading(false)}
  }
  void load();
  const timer=window.setInterval(load,60000);
  document.addEventListener('visibilitychange',load);
  window.addEventListener('focus',load);
  return()=>{closed=true;ctrl.abort();clearInterval(timer);document.removeEventListener('visibilitychange',load);window.removeEventListener('focus',load)};
 },[read,tick,draft.revision]);
 const fresh=snapshot&&snapshot.revision===draft.revision;
 const changed=snapshot&&snapshot.revision>draft.revision;
 const rows=(draft.privatePayments||[]).map((p:any,i:number)=>{
  const saved=(fresh||changed)?snapshot.rows.find((x:any)=>x.id===p.id):null;
  return {...p,i,paymentStatus:saved?saved.paymentStatus:p.paymentStatus,orderNo:saved?saved.orderNo:p.orderNo,publicReady:saved?!!saved.active&&!!saved.hasPassword:!!p.hasPassword&&p.active};
 });
 const shown=rows.filter((p:any)=>(filter==='전체'||group(p.paymentStatus)===filter)&&
  [p.title,p.orderNo,String(p.amount),money(p.amount)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 async function register(e:React.FormEvent){
  e.preventDefault();if(lock.current||busy)return;
  setError('');setSuccess('');
  const n=Number(amount);
  if(!title.trim()||!Number.isSafeInteger(n)||n<1||n>10000000||password.trim().length<4){setError('결제명, 1원~1천만원 금액, 4자 이상 비밀번호를 확인해 주세요.');return}
  lock.current=true;setPosting(true);
  try{
   if(!pendingId.current)pendingId.current='pp_'+crypto.randomUUID();
   await create({id:pendingId.current,title:title.trim(),amount:n,active:true,password});
   setSuccess(title.trim()+' · '+money(n)+' 등록 완료. 고객 페이지에 공개했어요.');
   pendingId.current='';setOpen(false);setTitle('');setAmount('');setPassword('');setQuery('');setFilter('전체');setShare(null);refresh(n=>n+1);
  }catch(ex:any){setError(ex.message||'등록 결과를 확인해 주세요. 입력 내용은 유지했어요.')}
  finally{lock.current=false;setPosting(false)}
 }
 async function copy(id:string){
  const url=new URL('/',location.origin);url.searchParams.set('privatePayment',id);
  let copied=false;try{await navigator.clipboard.writeText(url.href);copied=true}catch{}
  setShare({id,url:url.href,copied});
 }
 return <div className="ppDesk">{dialog}
 <section><div className="ppLine"><h2>개인 결제 내역</h2><button type="button" className="ppGo" disabled={busy||posting} aria-expanded={open} onClick={()=>{setOpen(!open);setSuccess('')}}>{open?'입력 접기':'＋ 새 결제창'}</button></div>
 {open&&<>
 <p>등록하면 고객 페이지에 바로 표시돼요. 결제명에는 고객 이름과 연락처를 넣지 마세요.</p>
 <form onSubmit={register}>
 <fieldset disabled={posting||busy||!!changed}>
 <label>결제명<input required maxLength={80} placeholder="예) 축하 꽃바구니" value={title} onChange={e=>setTitle(e.target.value)}/></label>
 <label>금액 (원)<input required inputMode="numeric" placeholder="예) 65,000" value={amount?Number(amount).toLocaleString('ko-KR'):''} onChange={e=>{const v=e.target.value.replace(/,/g,'');if(/^\d{0,8}$/.test(v))setAmount(v)}}/></label>
 <label>비밀번호<input required type="password" minLength={4} maxLength={64} placeholder="4자 이상" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
 <button className="ppGo">{posting?'등록 중…':'등록하고 바로 공개'}</button>
 </fieldset></form>
 {error&&<p role="alert">{error}</p>}</>}{success&&<p className="ppGood" role="status">{success}</p>}
 </section>
 <section>
 <div className="ppLine"><h2>결제 현황</h2><button type="button" disabled={loading} onClick={()=>refresh(n=>n+1)}>{loading?'확인 중…':'↻ 상태 새로고침'}</button></div>
 {changed?<p role="alert">다른 곳에서 목록이 변경됐어요. 편집 내용을 확인한 뒤 페이지를 다시 열어 주세요.</p>:failure?<p role="alert">상태 조회 실패 · 이전 기록입니다. 다시 확인해 주세요.</p>:<p>화면을 보는 동안 1분마다 확인{fresh?' · 최근 '+snapshot.at:''}</p>}
 <div className="ppTabs">{['전체','미결제','완료','기타'].map(x=><button type="button" key={x} aria-pressed={filter===x} onClick={()=>setFilter(x)}>{x}<b>{rows.filter((p:any)=>x==='전체'||group(p.paymentStatus)===x).length}</b></button>)}</div>
 <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="결제 내역 검색" placeholder="결제명, 금액, 주문번호 검색"/>
 <p>미결제는 요청 전과 결제 대기를 포함해요. 비밀번호는 링크와 따로 알려 주세요.</p>
 {!shown.length&&<p className="ppEmpty">{rows.length?'조건에 맞는 결제창이 없어요.':'등록된 결제창이 없어요.'}</p>}
 {shown.map((p:any)=>{
 const status=p.paymentStatus;
 const update=(key:string,value:any)=>edit((d:any)=>{const row=d.privatePayments.find((r:any)=>r.id===p.id);if(row)row[key]=value});
 const move=(by:number)=>edit((d:any)=>{const a=d.privatePayments,i=a.findIndex((r:any)=>r.id===p.id);if(i>=0&&a[i+by])[a[i],a[i+by]]=[a[i+by],a[i]]});
 return <article key={p.id}>
 <div className="ppLine"><div className="ppMeta"><strong data-kind={group(status)}>{status?(labels[status]||'상태 확인 필요'):'결제 요청 전'}</strong><small>{p.publicReady?'공개 중':'비공개'}</small></div><b className="ppMoney">{money(p.amount)}</b></div>
 <h3>{p.title}</h3>
 {p.orderNo&&<p className="ppNo">주문번호 {p.orderNo}</p>}
 <div className="ppTools">{group(status)==='미결제'&&<button type="button" disabled={busy||!p.publicReady||!p.active||!!changed} onClick={()=>copy(p.id)}>고객용 링크 복사</button>}
 <details><summary>관리</summary>
 <div className="ppEdit">
 <p>기존 항목의 수정·숨김·삭제는 상단 ‘저장하고 적용’을 눌러야 반영돼요.</p>
 <label>결제명<input disabled={!!status||busy} maxLength={80} value={p.title} onChange={e=>update('title',e.target.value)}/></label>
 <label>금액 (원)<input disabled={!!status||busy} type="number" min="1" max="10000000" value={p.amount||''} onChange={e=>update('amount',Number(e.target.value))}/></label>
 <label>비밀번호 변경<input type="password" disabled={busy} autoComplete="new-password" maxLength={64} placeholder="변경할 때만 입력" value={p.password||''} onChange={e=>update('password',e.target.value)}/></label>
 <label><input type="checkbox" disabled={busy} checked={!!p.active} onChange={e=>update('active',e.target.checked)}/> 고객 페이지에 표시</label>
 <div className="ppLine"><button type="button" disabled={busy||p.i===0} onClick={()=>move(-1)}>앞으로</button><button type="button" disabled={busy||p.i===rows.length-1} onClick={()=>move(1)}>뒤로</button>
 <button type="button" className="ppDel" disabled={busy} onClick={async()=>{if(await ask('결제창을 삭제할까요?',p.title+' · 저장 시 목록에서 제외됩니다. 결제 취소나 환불은 진행되지 않습니다.','삭제'))edit((d:any)=>d.privatePayments=d.privatePayments.filter((x:any)=>x.id!==p.id))}}>삭제</button></div>
 </div></details></div>
 {share?.id===p.id&&p.active&&group(status)==='미결제'&&<div role="status" className="ppGood">{share.copied?'링크를 복사했어요.':<label>직접 복사해 주세요<input readOnly value={share.url} onFocus={e=>e.currentTarget.select()}/></label>}</div>}
 </article>})}
 </section></div>
}
