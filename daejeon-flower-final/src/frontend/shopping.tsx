import React,{useEffect,useRef,useState} from 'react';
import {Item,kinds,vendors,left,bought,norm,Purchase,marketDate,sameLot} from './shop-model';
import {shopDate} from './reservation-time';
const path='/admin/shopping';
const event='dfds-shopping';
const fmt=(d:string)=>d?new Date(d+'T12:00:00+09:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'}):'기한 없음';
export function ShopBadge({api,active}:any){
 const [count,set]=useState<number|null>(null);
 useEffect(()=>{
  let live=true;
  const tick=()=>{if(!document.hidden)api(path+'?count').then((r:any)=>{if(live)set(r.n)}).catch(()=>{if(live)set(null)})};
  const update=(e:any)=>set(e.detail);
  tick();const t=setInterval(tick,active?30000:20000);
  window.addEventListener(event,update);window.addEventListener('focus',tick);
  return()=>{live=false;clearInterval(t);window.removeEventListener(event,update);window.removeEventListener('focus',tick)}
 },[active]);
 return count?<span className="shop-badge">{count}</span>:null
}
const blank=()=>({id:crypto.randomUUID(),version:0,name:'',qty:1,unit:'단',kind:kinds[0],vendor:vendors[0],due:'',memo:'',urgent:false});
const units=['단','송이','개','박스'];
const modes=['구매 예정','시장 모드','구매 이력'];
export function Shopping({api,photoFile}:any){
 const [rows,set]=useState<Item[]>([]),[freq,frequent]=useState<any[]>([]),[mode,view]=useState(0),[kind,category]=useState(''),[vendor,source]=useState(''),[q,search]=useState('');
 const [today,day]=useState(shopDate()),[message,note]=useState(''),[error,fail]=useState(''),[offline,warn]=useState(false),[ready,loaded]=useState(false);
 const [form,edit]=useState<any>(null),[part,split]=useState<Item|null>(null),[qty,num]=useState(''),[amount,cost]=useState('');
 const [undo,offer]=useState<{row:Item,e:Purchase}|null>(null),[busy,wait]=useState(false),[zoom,show]=useState(''),[awake,wake]=useState(false);
 const [history,log]=useState<Item[]>([]),[offset,page]=useState(0),[more,next]=useState(false);
 const version=useRef(0),last=useRef<Set<string>|null>(null),lock=useRef(false),dialog=useRef<HTMLDialogElement>(null);
 const [selected,selectDay]=useState(''),[moving,moveRows]=useState<Item[]|null>(null),[target,toDay]=useState('');
 const [bulkUndo,restore]=useState<Item[]>([]);
 const date=selected||today;
 const first=marketDate(today,1,true),second=marketDate(first);
 const quick=[first,second,marketDate(second)];
 const dayTitle=(d:string)=>d?fmt(d)+' 장':'구매일 미지정';
 const schedule=(rs:Item[],d:string)=>{moveRows(rs);toDay(d);fail('')};
 const checkDates=(d:string,dues:string[])=>{
  const late=dues.filter(x=>x&&x<d).sort();
  return !late.length||confirm('사용 예정일보다 구매일이 늦습니다.\n가장 빠른 사용일 '+fmt(late[0])+' · 해당 '+late.length+'건\n구매일을 '+fmt(d)+'로 저장할까요?')
 };
 async function batch(rs:Item[],action:string,d=''){
  if(lock.current||action==='move'&&!checkDates(d,rs.map(r=>r.due)))return;
  lock.current=true;wait(true);version.current++;fail('');note('');
  try{
   const items=rs.map(r=>({id:r.id,version:r.version,event:action==='groupUndo'?r.events[r.events.length-1]?.id:undefined}));
   const data=await api(path,'POST',{items,action,market:d,confirmLate:true});
   const changed:Item[]=data.items;
   set(old=>[...changed,...old.filter(x=>!changed.some(y=>y.id===x.id))]);
   offer(null);restore(action==='groupBuy'?changed:[]);moveRows(null);
   note(action==='move'?fmt(d)+'로 '+rs.length+'건 이동':rs.length+'건 '+(action==='groupBuy'?'구매 완료':'구매 취소됨'));
   await load(true);
  }catch(e:any){moveRows(null);fail(e.message||'목록을 확인해 주세요.');await load(true)}
  finally{lock.current=false;wait(false)}
 }
 const market=mode===1,modal=!!(moving||form||part||zoom);
 const close=()=>{if(lock.current)return;moveRows(null);edit(null);split(null);show('');fail('')};
 const picture=(r:Item)=>'/api'+path+'?photo='+r.id+'&v='+r.version;
 useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal]);
 async function load(quiet=false){
  const id=++version.current;
  try{
   const [data,h]=await Promise.all([api(path),mode===2?api(path+'?history='+offset):null]);
   if(id!==version.current)return;
   const items:Item[]=data.items;
   const added=items.filter(r=>left(r)&&last.current&&!last.current.has(r.id));
   if(added.length&&!quiet&&market)note('새 물품 · '+added.map(r=>r.by+' 님이 '+r.name+' 추가').join(', '));
   last.current=new Set(items.map(r=>r.id));set(items);frequent(data.frequent);day(data.today);warn(false);loaded(true);
   if(h){log(h.items);next(h.more)}
   window.dispatchEvent(new CustomEvent(event,{detail:items.filter(r=>left(r)).length}));
  }catch{if(id===version.current)warn(true)}
 }
 useEffect(()=>{
  const tick=()=>{if(!document.hidden&&!lock.current)void load()};
  tick();const timer=setInterval(tick,market?4000:10000);
  window.addEventListener('focus',tick);document.addEventListener('visibilitychange',tick);
  return()=>{version.current++;clearInterval(timer);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick)}
 },[mode,offset]);
 useEffect(()=>{
  if(!market||!awake)return;
  let hold:any,alive=true;
  async function request(){if(!document.hidden)try{
   const h=await navigator.wakeLock.request('screen');if(!alive)await h.release();else hold=h;
  }catch{if(alive){wake(false);note('이 기기에서는 화면 켜두기를 사용할 수 없어요.')}}}
  void request();document.addEventListener('visibilitychange',request);
  return()=>{alive=false;void hold?.release();document.removeEventListener('visibilitychange',request)}
 },[market,awake]);
 async function save(r:any,action:string,extra:any={},continuing=false){
  if(lock.current)return;
  lock.current=true;wait(true);fail('');note('');version.current++;
  try{
   const data=await api(path,'POST',{id:r.id,version:r.version,action,...extra});
   const item:Item=data.item;
   restore([]);split(null);
   if(continuing){
    edit({...blank(),color:'',variety:'',market:r.market,keep:r.keep,due:r.keep?r.due:'',saved:item.name+' 저장 완료'+(data.push?' · '+data.push:'')});
    dialog.current?.scrollTo(0,0);
   }else edit(null);
   set(old=>[...(item.removed?[]:[item]),...old.filter(x=>x.id!==item.id)]);
   if(action==='buy'){offer({row:item,e:item.events[item.events.length-1]});note(item.name+' · '+(left(item)?left(item)+item.unit+' 남음':'구매 완료'))}
   else {offer(null);note(item.name+' · '+(action==='undo'?'구매 취소됨':action==='remove'?'삭제됨':'저장됨')+(data.push?' · '+data.push:''))}
   await load(true);
  }catch(e:any){fail(e.message||'저장 상태를 확인해 주세요.');await load(true)}
  finally{lock.current=false;wait(false)}
 }
 const field=(x:any)=>edit((old:any)=>({...old,...x}));
 async function photo(f?:File){
  if(!f||lock.current)return;
  lock.current=true;wait(true);fail('');
  try{field({photo:(await photoFile(f,true)).src})}catch(e:any){fail(e.message)}finally{lock.current=false;wait(false)}
 }
 const open=rows.filter(r=>left(r)>0),done=rows.filter(r=>!left(r));
 const match=(r:Item)=>(!kind||r.kind===kind)&&(!vendor||r.vendor===vendor)&&norm(title(r)+r.memo).includes(norm(q));
 const rank=(r:Item)=>r.paused?5:r.urgent?0:r.due&&r.due<today?1:r.due===today?2:r.due?3:4;
 const list=open.filter(match).sort((a,b)=>rank(a)-rank(b)||a.due.localeCompare(b.due)||a.name.localeCompare(b.name,'ko'));
 const completed=done.filter(match);
 function title(r:Item){return [r.color,r.variety,r.name].filter(Boolean).join(' ')}
 const usage=(r:Item)=><div className="market-use">{r.due?fmt(r.due)+' 사용':'일반 판매용'}</div>;
 const pending=market?list.filter(r=>r.market===date):list;
 const finished=market?completed.filter(r=>r.market===date):completed;
 const previous=open.filter(r=>r.market&&r.market<today);
 const missing=open.filter(r=>!r.market);
 const dates=Array.from(new Set(pending.map(r=>r.market||''))).sort((a,b)=>(a||'9999').localeCompare(b||'9999'));
 function section(d:string){
  const rs=pending.filter(r=>(r.market||'')===d);
  const lots=new Map<string,Item[]>();
  rs.forEach(r=>{
   const key=market&&!r.paused?sameLot(r):r.id;
   if(!lots.has(key))lots.set(key,[]);
   lots.get(key)!.push(r);
  });
  return <section key={d} className="market-group">
   {!market&&<div className="market-title"><div><b>{dayTitle(d)}</b><span>{rs.length}건{d&&d<today?' · 지난 장 미구매':''}</span></div>
    <button disabled={busy} onClick={()=>schedule(rs,d||today)}>{kind||q||vendor?'표시된 '+rs.length+'건 변경':d?'구매일 변경':'날짜 지정'}</button>
   </div>}
   {Array.from(lots.values()).map(group=>{
    if(group.length===1)return row(group[0]);
    const r=group[0],total=group.reduce((n,x)=>n+left(x),0);
    return <div key={r.id} className="market-lot">
     <strong>{title(r)} · 총 {total}{r.unit}</strong>
     <button className="sc-main sc-wide" disabled={busy} onClick={()=>batch(group,'groupBuy')}>✓ {total}{r.unit} 전체 구매 완료</button>
     {group.sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).map(row)}
    </div>
   })}
  </section>
 }
 const dup:Item|undefined=form&&!form.version?open.find(r=>sameLot(r)===sameLot(form)&&r.due===form.due):undefined;
 const undoBuy=(r:Item,e:Purchase)=>save(r,'undo',{event:e.id});
 const start=(f:any={})=>{edit({...blank(),market:market?date:first,color:'',variety:'',...f});fail('')};
 function row(r:Item){
  return <article key={r.id} className={'sc-row sc-r'+rank(r)}>
  <div className="sc-line">
   {r.photo&&<button className="sc-photo" onClick={()=>show(picture(r))}><img src={picture(r)} alt={r.name+' 사진 확대'}/></button>}
   <div className="sc-body"><small>{r.urgent?'긴급 · ':''}{r.paused?'보류 · ':''}{r.kind}{r.vendor!=='미정'?' · '+r.vendor:''}</small>
   <strong>{title(r)} <em>{left(r)}{r.unit}</em></strong>
   {!!bought(r)&&<small>일부 구매 · 총 {r.qty}{r.unit} 중 {bought(r)}{r.unit} 구매</small>}
   </div>
   <button className="sc-main" disabled={busy} onClick={()=>r.paused?save(r,'pause'):save(r,'buy',{qty:left(r),amount:null})}>{r.paused?'다시 담기':'✓ 완료'}</button>
  </div>
  {usage(r)}
  {r.memo&&<p>{r.memo}</p>}
  {!market&&<small>{r.by} 등록 · {r.created.slice(5,16)}</small>}
  <details><summary>더보기 · 일부 구매, 수정</summary><div className="sc-tools">
   {!r.paused&&<button onClick={()=>{split(r);num(String(left(r)));cost('');fail('')}}>일부 구매 · 금액</button>}
   <button disabled={busy} onClick={()=>schedule([r],marketDate(r.market&&r.market>=today?r.market:today))}>다음 장</button>
   {!r.paused&&<button disabled={busy} onClick={()=>save(r,'pause')}>보류</button>}
   <button onClick={()=>start({...r,market:r.market||'',photo:undefined,existing:r.photo?picture(r):''})}>수정</button>
  </div></details></article>
 }
 const records=(items:Item[])=>items.flatMap(r=>r.events.map(e=>({r,e}))).sort((a,b)=>b.e.at.localeCompare(a.e.at)).map(({r,e})=><article key={e.id} className="sc-record sc-line">
  <div className="sc-body"><strong>{title(r)} · {e.qty}{r.unit}</strong><small>{dayTitle(r.market||'')} · {r.due?fmt(r.due)+' 사용':'일반 판매용'}</small>
  <small>{e.by} · {e.at.slice(0,16)}{e.amount!==null?' · '+e.amount.toLocaleString('ko-KR')+'원':''}</small>
  {e.undo&&<small>취소 · {e.undo}</small>}</div>
  {!e.undo&&<button disabled={busy} onClick={()=>{if(confirm(r.name+' '+e.qty+r.unit+' 구매를 취소하고 다시 담을까요?'))void undoBuy(r,e)}}>구매 취소</button>}</article>);
 return <div className={'sc'+(market?' sc-market':'')}>
 <nav>{modes.map((m,i)=><button key={m} aria-pressed={mode===i} onClick={()=>{view(i);page(0);source('');category('');search('');note('');fail('');offer(null);restore([])}}>{m}</button>)}</nav>
 {offline&&<div role="alert">연결을 확인해 주세요. 목록이 최신 상태가 아닐 수 있어요. <button onClick={()=>void load()}>다시 확인</button></div>}
 {!modal&&error&&<div role="alert">{error}</div>}
 {(message||undo||bulkUndo.length>0)&&<div className="sc-line sc-toast" role="status"><span>{message}</span>{undo&&<button disabled={busy} onClick={()=>undoBuy(undo.row,undo.e)}>{undo.row.name} 실행 취소</button>}{!!bulkUndo.length&&<button disabled={busy} onClick={()=>batch(bulkUndo,'groupUndo')}>전체 실행 취소</button>}<button aria-label="안내 닫기" onClick={()=>{note('');offer(null);restore([])}}>×</button></div>}
 {!ready?<p>공유 목록을 불러오는 중…</p>:mode===2?<><div className="sc-line"><h3>구매 기록</h3><small>최근 변경한 물품순 · 40개씩</small></div>
 {records(history)}{!history.length&&<p>구매 기록이 없어요.</p>}
 <div className="sc-line"><button disabled={!offset} onClick={()=>page(offset-40)}>이전</button><button disabled={!more} onClick={()=>page(offset+40)}>다음</button></div></>:<>
 <section className="sc-info"><div className="sc-line"><div><small>{market?dayTitle(date):fmt(today)+' · 전체 목록'}</small>
 <h2>{market?finished.length+' / '+(pending.length+finished.length)+'개 완료':'살 물품 '+open.length+'개'}</h2></div>
 <button onClick={()=>start()}>＋ 물품 추가</button></div>
 {market?<><progress max={pending.length+finished.length||1} value={finished.length}/>{'wakeLock'in navigator&&<label><input type="checkbox" checked={awake} onChange={e=>wake(e.target.checked)}/> 화면 켜두기</label>}</>:<div>오늘 장 {open.filter(x=>x.market===today).length}건　·　오늘 완료 {done.length}개</div>}</section>
 {market&&<>
 <div className="market-pager"><button onClick={()=>selectDay(marketDate(date,-1))}>‹ 이전 장</button>
 <button aria-pressed={date===today} onClick={()=>selectDay('')}>오늘 장</button>
 <button onClick={()=>selectDay(marketDate(date))}>다음 장 ›</button></div>
 {!!previous.length&&<details className="market-old"><summary>지난 장 미구매 {previous.length}건</summary>
 {previous.map(r=><div key={r.id}><b>{fmt(r.market!)} · {title(r)} {left(r)}{r.unit}</b><br/>{usage(r)}<button onClick={()=>schedule([r],today)}>오늘 장으로 이동</button></div>)}
 <button onClick={()=>schedule(previous,today)}>지난 장 전체 이동</button></details>}
 {!!missing.length&&<details className="market-old"><summary>구매일 미지정 {missing.length}건</summary>
 {missing.map(r=><div key={r.id}>{title(r)} {left(r)}{r.unit}{usage(r)}<button onClick={()=>schedule([r],date)}>구매일 지정</button></div>)}
 <button onClick={()=>schedule(missing,date)}>전체 날짜 지정</button></details>}
 </>}
 <details className="market-filter" key={mode} open={market?undefined:true}>
 <summary>{market?'날짜 선택 · 검색 · 필터':'검색 · 필터'}{(q||kind||vendor)?' 적용 중':''}</summary>
 {market&&<> <label>시장 구매일 선택<input type="date" value={date} onChange={e=>selectDay(e.target.value)}/></label>
 <div className="sc-tabs">{Array.from(new Set([...quick,...open.map(r=>r.market||'').filter(d=>d>=today)])).sort().map(d=><button key={d} aria-pressed={date===d} onClick={()=>selectDay(d)}>{fmt(d)} · {open.filter(r=>r.market===d).length}</button>)}</div>
</>}
 <div className="sc-line sc-find"><input type="search" placeholder="물품명·메모 검색" aria-label="물품 검색" value={q} onChange={e=>search(e.target.value)}/><select aria-label="구매처" value={vendor} onChange={e=>source(e.target.value)}><option value="">모든 구매처</option>{vendors.map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="sc-tabs">{['',...kinds].map(k=><button key={k} aria-pressed={kind===k} onClick={()=>category(k)}>{k||'전체'}</button>)}</div>
 </details>
 {market&&pending.length>0&&<div className="sc-line market-bulk"><small>선택한 장 · {pending.length}건</small><button disabled={busy} onClick={()=>schedule(pending,date)}>{kind||q||vendor?'표시된 물품 구매일 변경':'구매일 변경'}</button></div>}
 {dates.map(section)}
 {!pending.length&&<p>{market?'선택한 날짜와 조건에 맞는 물품이 없어요.':open.length?'선택한 조건에 맞는 물품이 없어요.':done.length?'오늘 장보기를 모두 마쳤어요.':'함께 살 물품을 추가해 주세요.'}</p>}
 {!!finished.length&&<details><summary>오늘 구매 완료 · {finished.length}개</summary>{records(finished)}</details>}
 </>}
 <dialog className={form?'easy-modal':''} ref={dialog} onCancel={e=>{e.preventDefault();close()}}>
 <div className="sc-line"><h3>{moving?'시장 구매일 변경':zoom?'물품 사진':part?part.name:form?.version?'물품 수정':'물품 추가'}</h3><button disabled={busy} onClick={close}>닫기</button></div>
 {moving?<form onSubmit={e=>{e.preventDefault();void batch(moving,'move',target)}}>
 <strong>{moving.length}건 · 구매일만 변경</strong>
 <small>사용 예정일과 메모는 유지돼요. 보류한 물품은 구매 예정으로 돌아와요.</small>
 <label>새 시장 구매일<input required type="date" value={target} onChange={e=>toDay(e.target.value)}/></label>
 <div className="sc-tabs">{quick.map(d=><button type="button" key={d} aria-pressed={target===d} onClick={()=>toDay(d)}>{fmt(d)}</button>)}</div>
 {moving.map(r=><div key={r.id}>{title(r)} · {left(r)}{r.unit}{usage(r)}</div>)}
 <button className="sc-main" disabled={!target||busy}>{fmt(target)}로 이동</button></form>:zoom?<img src={zoom} alt="물품 크게 보기"/>:part?<form onSubmit={e=>{e.preventDefault();void save(part,'buy',{qty:Number(qty),amount:amount===''?null:Number(amount)})}}>
 <label>이번에 산 수량 · 남은 {left(part)}{part.unit}<input type="number" inputMode="numeric" required min={1} max={left(part)} value={qty} onChange={e=>num(e.target.value)}/></label>
 <label>이번 구매 총액 (원) · 선택<input type="number" inputMode="numeric" min={0} max={1000000000} value={amount} onChange={e=>cost(e.target.value)}/></label>
 <button className="sc-main sc-wide" disabled={busy}>구매 기록하기</button></form>:form&&<form key={form.id} className="easy-add" onSubmit={e=>{
 e.preventDefault();
 const {name,qty,unit,due,urgent,memo,kind,vendor,photo,market,color,variety}=form;
 if(!checkDates(market,[due]))return;
 const continuing=(e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')==='continue';
 void save(form,form.version?'edit':'add',{name,qty:Number(qty),unit,due,urgent,memo,kind,vendor,photo,market,color,variety,confirmLate:true,separate:!!dup},continuing)
}}>
 {form.saved&&<div role="status">{form.saved}</div>}
 <label>무엇을 구매할까요?<input required maxLength={70} placeholder="예) 화이트 리시안셔스" value={form.name} onChange={e=>field({name:e.target.value})}/></label>
 {!form.version&&!!freq.length&&<div><small>자주 산 물품</small><div className="easy-freq">{freq.slice(0,6).map((x:any)=><button type="button" key={x.name} onClick={()=>field(x)}>{x.name}</button>)}</div></div>}
 <div><b>얼마나 구매할까요?</b>
 <div className="easy-qty">
 <button type="button" aria-label="수량 줄이기" disabled={+form.qty<=1} onClick={()=>field({qty:Math.max(1,+form.qty-1)})}>−</button>
 <input aria-label="수량" type="number" required inputMode="numeric" min={1} max={99999} value={form.qty} onFocus={e=>e.target.select()} onChange={e=>field({qty:e.target.value})}/>
 <button type="button" aria-label="수량 늘리기" disabled={+form.qty>=99999} onClick={()=>field({qty:Math.min(99999,+form.qty+1)})}>＋</button>
 </div>
 <div className="easy-units">{units.map(u=><button key={u} type="button" disabled={!!form.version&&!!bought(form)} aria-pressed={form.unit===u} onClick={()=>field({unit:u})}>{u}</button>)}<button type="button" disabled={!!form.version&&!!bought(form)} aria-pressed={!units.includes(form.unit)} onClick={()=>field({unit:''})}>기타</button></div>
 {!units.includes(form.unit)&&<input aria-label="기타 단위" placeholder="예) 롤, 묶음, 장" maxLength={12} required readOnly={!!form.version&&!!bought(form)} value={form.unit} onChange={e=>field({unit:e.target.value})}/>}</div>
 <div><b>언제 구매할까요?</b>
 <div className="easy-days">{quick.map(d=><button key={d} type="button" aria-pressed={form.market===d} onClick={()=>field({market:d})}>{Number(d.slice(5,7))}월 {Number(d.slice(8))}일<br/>{'일월화수목금토'[new Date(d).getUTCDay()]}요일</button>)}</div>
 <div className="easy-pair"><label className="easy-date" data-on={!!form.market&&!quick.includes(form.market)}>{form.market&&!quick.includes(form.market)?fmt(form.market):'다른 날짜'}<input type="date" onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}} aria-label="다른 구매일" value={form.market||''} onChange={e=>field({market:e.target.value})}/></label>
 <button type="button" aria-pressed={!form.market} onClick={()=>field({market:''})}>미지정</button></div></div>
 <div><b>언제 사용할까요?</b><div className="easy-pair"><button type="button" aria-pressed={!form.due} onClick={()=>field({due:''})}>일반 판매용</button>
 <label className="easy-date" data-on={!!form.due}>{form.due?fmt(form.due):'사용 날짜 선택'}<input type="date" onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}} aria-label="사용 예정일" value={form.due} onChange={e=>field({due:e.target.value})}/></label></div>
 {!form.version&&form.due&&<label><input type="checkbox" checked={!!form.keep} onChange={e=>field({keep:e.target.checked})}/> 계속 입력할 때 사용일 유지</label>}</div>
 <label>메모 (선택)<textarea rows={2} maxLength={400} placeholder="예) 연한 핑크색으로 구매" value={form.memo} onChange={e=>field({memo:e.target.value})}/></label>
 <details><summary>추가 정보 · 사진, 품종, 구매처 등</summary>
 <div className="sc-grid">
<label>색상 · 선택<input maxLength={30} placeholder="예) 흰색" value={form.color||''} onChange={e=>field({color:e.target.value})}/></label>
 <label>품종 · 선택<input maxLength={40} placeholder="예) 아발란체" value={form.variety||''} onChange={e=>field({variety:e.target.value})}/></label>
 <label>분류<select value={form.kind} onChange={e=>field({kind:e.target.value,unit:form.version?form.unit:e.target.value==='생화'?'단':'개'})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
 <label>구매처<select value={form.vendor} onChange={e=>field({vendor:e.target.value})}>{vendors.map(k=><option key={k}>{k}</option>)}</select></label></div>
 <label><input type="checkbox" checked={form.urgent} onChange={e=>field({urgent:e.target.checked})}/> 긴급 · 새로 지정 시 연결된 관리자 기기에 푸시</label>
 <div className="sc-line">{[true,false].map(cam=><label className="sc-file" key={String(cam)}>{cam?'사진 촬영':'사진 보관함'}<input disabled={busy} type="file" accept="image/*" capture={cam?'environment':undefined} onChange={e=>{void photo(e.target.files?.[0]);e.target.value=''}}/></label>)}</div>
 {(form.photo||form.photo===undefined&&form.existing)&&<div className="sc-line"><img width="110" src={form.photo||form.existing} alt="첨부 미리보기"/><button type="button" onClick={()=>field({photo:null})}>사진 제거</button></div>}
 </details>
 {dup&&<div className="sc-dup">이미 {dup.by} 님이 등록했어요. {left(dup)}{dup.unit} 남음
 {dup.unit===form.unit&&!form.photo&&!form.memo&&Number(form.qty)>0?<button type="button" disabled={busy} onClick={()=>save(dup,'merge',{...form,id:dup.id,version:dup.version,qty:Number(form.qty),due:form.due,urgent:form.urgent})}>기존에 {form.qty}{dup.unit} 추가 · 기존 분류와 구매처 유지</button>:<p>단위가 다르거나 메모·사진이 있으면 별도로 등록해 주세요.</p>}</div>}
 {!!form.version&&!bought(form)&&<button disabled={busy} type="button" onClick={()=>{if(confirm('이 물품을 삭제할까요?'))void save(form,'remove')}}>물품 삭제</button>}
 <div className="easy-footer">{error&&<div role="alert">{error}</div>}
 <div className="easy-pair">
 {!form.version&&!dup&&<button type="submit" value="continue" disabled={busy||!form.name.trim()}>추가 후 계속 입력</button>}
 <button className="sc-main" type="submit" value="close" disabled={busy||!form.name.trim()}>{busy?'처리 중…':form.version?'수정 저장':dup?'별도로 등록':'추가하고 닫기'}</button>
 </div></div></form>}
 {!form&&error&&<div role="alert">{error}</div>}
 </dialog></div>
}
