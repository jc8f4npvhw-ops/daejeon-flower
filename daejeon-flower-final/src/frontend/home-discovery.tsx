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
export function HeroPhotos({images,active}:{images:string[];active:boolean}) {
 const slides=[
   {name:'졸업식',image:graduationHero,alt:'두 손에 든 졸업꽃다발',title:'졸업꽃다발',description:'새 출발을 축하하는 한 아름.',button:'졸업꽃다발 예약하기',href:graduationPath},
   {name:'꽃선물',image:images[0],alt:'붉은 꽃다발을 품에 안은 모습',title:'꽃선물',description:'전하고 싶은 마음에 맞춰 크기와 스타일을 골라보세요.',button:'꽃다발 크기·가격 보기',href:'/?category=FLOWER&product=꽃다발'},
   {name:'개업화분',image:occasionPhotos['개업'],alt:'화분이 놓인 가게 입구에 OPEN 팻말을 거는 모습',title:'개업을 축하하는 화분',description:'새로 문을 여는 공간에 어울리는 식물을 골라보세요.',button:'개업화분 식물 고르기',href:'/?category=PLANT&product=관엽화분#plant-detail'},
   {name:'매장',image:images[2],alt:'저녁에 불을 밝힌 대전꽃백화점 외관',title:cms.home.headline||'대전꽃백화점',description:cms.home.intro,button:'매장 정보 보기',href:'#home-store-info'},
 ];
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const [touching,setTouching]=useState(false);
 const [focusLink,setFocusLink]=useState(false);
 const start=useRef<{x:number;y:number}|null>(null);
 const blockClickUntil=useRef(0);
 const current=slides[index];
 useEffect(()=>{
   if(!active||paused||touching||focusLink)return;
   const timer=setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%4)},3000);
   return ()=>clearInterval(timer);
 },[active,paused,touching,focusLink,index]);
 return <section className="intent-hero four-home-slides" aria-label="메인 배너"
   onTouchStart={e=>{const t=e.touches[0];start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null;setTouching(true)}}
   onTouchCancel={()=>{start.current=null;setTouching(false)}}
   onTouchEnd={e=>{
     const from=start.current;start.current=null;setTouching(false);
     if(!from||e.touches.length)return;
     const dx=e.changedTouches[0].clientX-from.x,dy=e.changedTouches[0].clientY-from.y;
     if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.3)return;
     blockClickUntil.current=Date.now()+400;
     setIndex(i=>(i+(dx<0?1:3))%4);
   }}
   onClickCapture={e=>{if(Date.now()<blockClickUntil.current){e.preventDefault();e.stopPropagation()}}}>
   <StoreImage priority src={current.image} alt={current.alt}/>
   <div className="hero-photo-controls">{slides.map((slide,i)=><button type="button" key={slide.name} aria-label={`${i+1}번 ${slide.name} 배너`} aria-pressed={index===i} onClick={()=>setIndex(i)}>{i+1}</button>)}
     <button type="button" aria-label={paused?'자동 넘김 시작':'자동 넘김 멈춤'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button></div>
   <div className="intent-hero-copy" onFocus={()=>setFocusLink(true)} onBlur={()=>setFocusLink(false)}>
     <h1 style={{whiteSpace:'pre-line'}}>{current.title}</h1><p style={{whiteSpace:'pre-line'}}>{current.description}</p>
     <a className="grad-book" href={current.href}>{current.button} →</a>
     {index===3&&<button className="hero-secondary" onClick={()=>document.getElementById('gift-finder')?.scrollIntoView({behavior:'smooth'})}>무엇을 고를지 고민돼요</button>}
   </div>
 </section>;
}
