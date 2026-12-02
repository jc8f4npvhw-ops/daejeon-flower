import {graduationHero,graduationPath} from './graduation';
import {categoryVisible} from './free-categories';
import {StoreImage} from './store-image';
import React,{useEffect,useRef,useState} from 'react';
import {cms,useCMS,sectionOpen,live,apiBase} from './cms';
import {occasionPhotos} from './occasion-photos';
import {salesKey,rankProducts,bestsellerGroups,bestsellerRows} from './bestseller-ranking';
function Rail({title,children}:any){const ref=useRef<HTMLDivElement>(null);return <section className="discovery-row"><header><h3>{title}</h3><div>{[-1,1].map(d=><button type="button" key={d} aria-label={title+(d<0?' 이전':' 다음')} onClick={()=>ref.current?.scrollBy({left:d*ref.current.clientWidth*.8,behavior:'smooth'})}>{d<0?'‹':'›'}</button>)}</div></header><div className="discovery-rail" ref={ref}>{children}</div></section>}
export function Bestsellers({choose,photo}:any){useCMS();const [sales,setSales]=useState<Record<string,number>>({});
 useEffect(()=>{if(!live)return;const controller=new AbortController();const load=()=>fetch(apiBase+'/public/bestsellers',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then((r:any)=>setSales(r.sales||{})).catch(()=>{});load();const timer=setInterval(load,60000);return()=>{controller.abort();clearInterval(timer)}},[]);
 return <section className="home-bestsellers" aria-label="베스트셀러"><h2>많이 찾는 선물, 바로 골라보세요.</h2><p>매장 추천과 최근 90일 판매량을 함께 반영해요.</p>{bestsellerGroups.filter(sectionOpen).map(group=>{
 const rows=bestsellerRows(cms,group,code=>categoryVisible(cms,code));
 return <React.Fragment key={group}><Rail title={group==='FLOWER'?'꽃 베스트셀러':'식물 베스트셀러'}>{rankProducts(rows,sales,group==='FLOWER',cms.bestsellerOrder?.[group],rows.length).map((p,i)=><button type="button" className="bestseller-card" key={salesKey(p)} onClick={()=>choose(p)} aria-label={[i+1+'위',p.name,p.style,p.label,'상품 보기'].join(' ')}><span className="bestseller-photo">{photo(p)?<StoreImage sizes="155px" src={photo(p)} alt={[p.name,p.style,p.label].join(' ')} loading="lazy"/>:<span>{p.name}</span>}<b>{i+1}</b></span><strong>{p.name}{p.label?' · '+p.label:''}</strong>{p.style&&<small>{p.style}</small>}<span className="bestseller-price">{p.price==null?'가격 문의':p.price.toLocaleString()+'원'}</span></button>)}</Rail></React.Fragment>
 })}</section>
}
export function OccasionDiscovery({choose}:any){return <section className="occasion-discovery"><h2>어떤 마음을 전하고 싶으세요?</h2><p>상황부터 살펴봐도, 상품부터 골라도 괜찮아요.</p><Rail title="마음을 골라주세요">{[['생일','당신의 날을 기억해요'],['감사','고마운 마음을 전해요'],['졸업','새로운 시작을 응원해요'],['부모님 선물','평소 못 한 마음을 전해요'],['기념일','함께한 날을 기념해요'],['개업','새 출발을 축하해요'],['인사이동','격식 있게 축하해요']].map(([name,desc])=><button type="button" key={name} className="occasion-photo-card" onClick={()=>choose(name)}><img src={occasionPhotos[name]} alt="" loading="lazy"/><span><b>{name}</b><small>{desc}</small></span></button>)}</Rail></section>}
export function HeroPhotos({images,active,children}:{images:string[];active:boolean;children?:React.ReactNode}) {
 const slides=[graduationHero,...images];
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const [focused,setFocused]=useState(false);
 const current=index%slides.length;
 useEffect(()=>{if(active)setIndex(0)},[active]);
 useEffect(()=>{
   if(paused || focused || !active)return;
   const timer=setInterval(()=>{
     if(document.visibilityState!=='hidden')setIndex(i=>(i+1)%slides.length);
   },3000);
   return ()=>clearInterval(timer);
 },[paused,focused,active,slides.length]);
 return <><StoreImage priority={current===0} src={slides[current]} alt={current===0?'두 손에 든 졸업꽃다발':'대전꽃백화점 매장과 꽃'}/>
   <div className="hero-photo-controls">{slides.map((_,i)=><button type="button" key={i} aria-label={i===0?'졸업꽃다발 배너':'메인 사진 '+i} aria-pressed={current===i} onClick={()=>setIndex(i)}>{i+1}</button>)}
   <button type="button" aria-label={paused?'자동 넘김 시작':'자동 넘김 멈춤'} onClick={()=>setPaused(x=>!x)}>{paused?'▶':'Ⅱ'}</button></div>
   {current===0?<div className="intent-hero-copy"><div className="section-label">대전꽃백화점 · 졸업 시즌</div>
     <h1>졸업꽃다발</h1><p>새 출발을 축하하는 한 아름.</p>
     <a className="grad-book" href={graduationPath} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}>졸업꽃다발 예약하기 →</a></div>:children}
 </>;
}
