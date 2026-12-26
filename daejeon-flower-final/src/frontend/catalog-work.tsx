import React,{useState,useRef,useEffect} from 'react';
import './catalog-work.css';

const kr=(n:number)=>Number(n).toLocaleString('ko-KR')+'원';
const clean=(v:string)=>v.normalize('NFC').toLowerCase().replace(/\s+/g,'');
const price=(p:any)=>{
 const list=(p.variants||[]).filter((v:any)=>!v.retired&&v.active&&v.price>0).map((v:any)=>v.price);
 if(!p.active)return '숨김';
 if(p.mode==='consult')return '상담';
 return list.length?kr(Math.min(...list))+(Math.max(...list)>Math.min(...list)?'부터':''):'가격 확인';
};
export function ProductFinder({products,groups,category,thumb,group,middle,filter,search,query,select,selected,add,children,tab}:any){
 const [status,set]=useState('전체');
 const list=useRef<HTMLDivElement>(null),editor=useRef<HTMLDivElement>(null);
 const [compact,hide]=useState(false);
 const groupList=products.filter((p:any)=>group==='전체'||group===p.group);
 const categories=new Map<string,string>();
 groupList.forEach((p:any)=>{const c=category(p);if(c?.code)categories.set(c.code,c.label)});
 const candidates=groupList.filter((p:any)=>(middle==='전체'||category(p)?.code===middle)&&clean([p.name,p.id,groups[p.group],category(p)?.label,...(p.variants||[]).flatMap((v:any)=>[v.style,v.label])].join(' ')).includes(clean(query)));
 const rows=candidates.filter((p:any)=>status==='전체'||(status==='공개'?p.active:!p.active));
 const [pinned,pin]=useState('');
 const current=rows.find((p:any)=>p.id===selected)||(pinned===selected?products.find((p:any)=>p.id===selected):undefined);
 const reveal=()=>{pin('');hide(false);requestAnimationFrame(()=>list.current?.scrollIntoView({block:'start'}))};
 useEffect(()=>{if(!current)hide(false)},[!!current]);
 useEffect(()=>{if(current&&compact)editor.current?.scrollIntoView({block:'start'})},[compact,selected,tab]);
 return <div className="cw">
 <div className="cw-tools"><button className="cw-action" onClick={()=>{set('전체');add()}}>＋ 상품 추가</button></div>
 <div className={'cw-split'+(compact&&current?' cw-focused':'')}>
 <div className="cw-find" ref={list}>
 <input aria-label="상품 검색" type="search" placeholder="상품명, 분류, 스타일 검색" value={query} onChange={e=>{pin('');search(e.target.value)}}/>
 <div className="cw-pair"><select aria-label="대분류" value={group} onChange={e=>filter(e.target.value,'전체')}><option value="전체">전체 분류</option>{Object.entries(groups).map(([k,n])=><option key={k} value={k}>{String(n)}</option>)}</select>
 <select aria-label="상품 종류" value={middle} onChange={e=>filter(group,e.target.value)}><option value="전체">전체 종류</option>{Array.from(categories).map(([k,n])=><option value={k} key={k}>{n}</option>)}</select></div>
 <div className="cw-tabs">{['전체','공개','숨김'].map(t=><button key={t} aria-pressed={status===t} onClick={()=>{pin('');set(t)}}>{t} {candidates.filter((p:any)=>t==='전체'||(t==='공개'?p.active:!p.active)).length}</button>)}</div>
 <div className="cw-line"><b>상품 {rows.length}개</b><button onClick={()=>{filter('전체','전체');search('');set('전체')}}>조건 초기화</button></div>
 <div className="cw-rows">{rows.map((p:any)=>{
 const src=thumb(p);
 return <button key={p.id} aria-pressed={selected===p.id} onClick={()=>{select(p.id);pin(p.id);hide(true)}}>
 {src?<img src={src} loading="lazy" alt=""/>:<span className="cw-empty">사진<br/>없음</span>}
 <span><small>{groups[p.group]} · {category(p)?.label||'기타'}</small><strong>{p.name}</strong><span>{price(p)}</span></span><b>›</b></button>})}
 {!rows.length&&<p role="status">조건에 맞는 상품이 없어요.</p>}</div></div>
 <div className="cw-edit" ref={editor}>{current?<><button className="cw-back" onClick={reveal}>‹ 상품 목록으로</button>{children}</>:<div className="cw-hint">{rows.length?'상품을 선택하면 '+(tab==='사진'?'사진을 관리':'가격을 편집')+'할 수 있어요.':'검색어나 분류를 바꿔 주세요.'}</div>}</div>
 </div></div>
}
export function PriceRows({item,previous,special,update,pictures,count}:any){

 const entries=item.variants.map((v:any,i:number)=>({v,i})).filter(({v}:any)=>!v.retired);
 const styles=Array.from(new Set<string>(entries.map(({v}:any)=>v.style||'')));
 return <div className="cw-price">{styles.map(style=><section key={style}><h4>{style||'기본 구성'}</h4>
 {entries.filter(({v}:any)=>(v.style||'')===style).map(({v,i}:any)=>{
 const old=previous?.variants?.find((a:any)=>a.id===v.id);
 return <div className="cw-option" key={v.id}>
 <div className="cw-line"><strong>{v.label||v.size}</strong><label><input type="checkbox" checked={!!v.active} onChange={e=>update(i,{active:e.target.checked})}/> 옵션 공개</label></div>
 {!special&&<label className="cw-money">가격
 <MoneyField name={style+' '+(v.label||v.size)+' 가격'} value={v.price} change={(price:number|null)=>update(i,{price})}/>원</label>}
 {old&&old.price!==v.price&&<div className="cw-delta">변경 전 {old.price==null?'미정':kr(old.price)} → {v.price==null?'미정':kr(v.price)}</div>}
 <div className="cw-line"><details><summary>옵션 이름 수정</summary><label>표시 이름<input value={v.label??v.size} onChange={e=>update(i,{label:e.target.value})}/></label></details>
 <button type="button" onClick={()=>pictures(v)}>사진 {count(v)}장 ›</button></div>
 </div>})}</section>)}</div>
}
export function GroupIndex({groups,products,category,visit,manage,active}:any){
 const [q,find]=useState('');
 return <div className="cw cw-index"><h2>분류별 상품 찾기</h2>
 <input type="search" aria-label="분류 검색" placeholder="분류명 또는 상품명 검색" value={q} onChange={e=>find(e.target.value)}/>
 <div className="cw-branches">{Object.entries(groups).map(([g,title])=>{
 const rows=products.filter((p:any)=>p.group===g), groupMatch=clean(String(title)).includes(clean(q));
 const sub=new Map<string,string>();rows.forEach((p:any)=>{const c=category(p);if(c?.code)sub.set(c.code,c.label)});
 const choices=Array.from(sub).filter(([code,name])=>groupMatch||clean(name||'').includes(clean(q))||rows.some((p:any)=>category(p)?.code===code&&clean(p.name).includes(clean(q))));
 if(!choices.length&&!groupMatch&&!rows.some((p:any)=>clean(p.name).includes(clean(q))))return null;
 return <section key={g}><div className="cw-line"><button onClick={()=>visit(g,'전체')}>{String(title)} · {rows.length}개 ›</button><button aria-pressed={g===active} onClick={()=>manage(g)}>분류 편집</button></div>
 {choices.map(([c,n])=><button key={c} onClick={()=>visit(g,c)}>{n} {rows.filter((p:any)=>category(p)?.code===c).length}</button>)}</section>
 })}</div><p>상품이 없는 하위 분류는 아래 편집 영역에서 관리하세요.</p></div>
}
export function WorkSwitch({tab,go}:any){
 const sets=[
 [['상품','가격·정보'],['사진','상품 사진'],['분류 관리','분류 구조']],
 [['베스트셀러','베스트셀러'],['사이즈 안내','사이즈 안내'],['제작사진 모아보기','제작사진']],
 [['고객','고객 찾기'],['개인고객결제창','개인 결제창']],
 [['운영 설정','운영·배송비'],['연동·오픈 준비','서비스 연동']]
 ];
 const group=sets.find(g=>g.some(([k])=>k===tab));
 return group?<div className="cw cw-tabs cw-related">{group.map(([key,t])=><button key={key} aria-pressed={key===tab} onClick={()=>go(key)}>{t}</button>)}</div>:null
}

function MoneyField({name,value,change}:{name:string;value:number|null;change:(n:number|null)=>void}){
 const [typed,type]=useState<string|null>(null);
 const [bad,flag]=useState(false);
 return <><input type="text" inputMode="numeric" aria-label={name} aria-invalid={bad} placeholder="가격 미정"
 value={typed??(value==null?'':Number(value).toLocaleString('ko-KR'))}
 onFocus={e=>e.currentTarget.select()}
 onChange={e=>{
  const raw=e.target.value.replace(/[,\s원]/g,'');
  if(!/^\d*$/.test(raw)||!Number.isSafeInteger(Number(raw))){flag(true);return}
  type(raw);flag(false);change(raw===''?null:Number(raw))
 }}
 onBlur={()=>{type(null);flag(false)}}/>{bad&&<small role="alert">숫자로 입력해 주세요.</small>}</>
}
