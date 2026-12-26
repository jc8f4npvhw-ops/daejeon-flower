import React,{useEffect,useRef,useState} from 'react';
import {left} from './shop-model';
import './store-desk.css';

export const sections=[
 ['매장 업무','오늘의 주문건','예약','장보기','휴무 설정'],
 ['상품 관리','상품','사진','분류 관리','베스트셀러','사이즈 안내','크리스마스'],
 ['홈페이지 관리','상세 콘텐츠','문구','제작사진 모아보기','메뉴 공개'],
 ['고객·알림 관리','고객','개인고객결제창','주문 알림','배송 카카오 알림','알림'],
 ['매출·통계','대시보드','통계','구글 통계'],
 ['환경설정','운영 설정','관리자 권한','연동·오픈 준비','변경 기록','백업·이력']
];
const names:Record<string,string>={'오늘의 주문건':'오늘 주문',예약:'예약 관리','휴무 설정':'휴무·예약 마감',상품:'상품 및 가격',사진:'상품 사진',크리스마스:'시즌 상품 · 크리스마스',문구:'홈페이지 문구',알림:'기념일 알림',고객:'고객 관리',개인고객결제창:'개인 결제창','배송 카카오 알림':'배송 완료 알림톡','주문 알림':'관리자 주문 알림',통계:'매출 통계','구글 통계':'홈페이지 방문 통계','운영 설정':'운영 설정·배송비','연동·오픈 준비':'외부 서비스 연동','백업·이력':'백업 및 복구 이력'};
export const label=(t:string)=>names[t]||t;
const paths=['M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 15l3 3 5-5','M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10','M3 4h18v16H3zM3 9h18M9 9v11','M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20q2 2 4 0','M4 4v16h17M9 16v-4m5 4V6m5 10V9','M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z','M4 6h16M4 12h16M4 18h16','M4 9h16l-1 12H5zM8 10V7a4 4 0 0 1 8 0v3','M5 3h14v18H5zM9 8h6M9 12h6M9 16h4'];
function Icon({i}:{i:number}){return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[i]}/></svg>}
export function useDesk(api:any,active:boolean,tab:string,revision:number){
 const [data,set]=useState<any>(null),[shop,items]=useState<any>(null),[error,fail]=useState(false),[tick,bump]=useState(0);
 const detail=tab==='대시보드';
 useEffect(()=>{
  if(!active){set(null);items(null);return}
  let valid=true,running=false;
  async function refresh(){
   if(!valid||document.hidden||running)return;
   running=true;
   const [a,b]=await Promise.allSettled([api('/admin/workspace?desk=1&detail='+(detail?'1':'0')),api('/admin/shopping'+(detail?'':'?count'))]);
   running=false;if(!valid)return;
   if(a.status==='fulfilled'&&a.value?.days?.length){set({...a.value,detail,time:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Seoul'})});fail(false)}
   else{set(null);fail(true)}
   if(b.status==='fulfilled'&&detail&&Array.isArray(b.value?.items)){
    const open=b.value.items.filter((x:any)=>left(x)>0);
    const next=open.filter((x:any)=>!x.paused&&x.market>=b.value.today).map((x:any)=>x.market).sort()[0];
    items({n:open.length,next,count:next?open.filter((x:any)=>!x.paused&&x.market===next).length:0,paused:open.filter((x:any)=>x.paused).length,detail:true})
   }else items(b.status==='fulfilled'&&!detail?b.value:null)
  }
  const changes=(e:any)=>{if(!detail)items({n:e.detail});else void refresh()};
  void refresh();const timer=window.setInterval(refresh,60000);
  window.addEventListener('dfds-shopping',changes);document.addEventListener('visibilitychange',refresh);
  return()=>{valid=false;clearInterval(timer);window.removeEventListener('dfds-shopping',changes);document.removeEventListener('visibilitychange',refresh)}
 },[active,detail,revision,tick]);
 return {data,shop,error,reload:()=>bump(t=>t+1)};
}
export function DeskNav({tab,role,live,go,leave,logout,desk}:any){
 const dialog=useRef<HTMLDialogElement>(null);
 const [query,search]=useState(''),[opened,open]=useState(-1);
 const driver=role==='DRIVER';
 const visible=(t:string)=>(!driver||t==='오늘의 주문건')&&(t!=='관리자 권한'||role==='OWNER')&&(live||t!=='장보기');
 useEffect(()=>{open(sections.findIndex(g=>g.includes(tab)));dialog.current?.close();search('')},[tab]);
 const badges:any={'오늘의 주문건':desk.data?.days[0].count,예약:desk.data?.unreadCount,장보기:desk.shop?.n};
 const link=(t:string,short=false)=><button type="button" key={t} aria-current={tab===t?'page':undefined} onClick={()=>{dialog.current?.close();go(t)}}>
 {short&&<Icon i={t==='예약'?0:t==='장보기'?7:8}/>}<span>{short&&t==='예약'?'예약':label(t)}</span>
 {badges[t]!=null&&<small aria-label={(t==='예약'?'미확인 ':t==='장보기'?'미구매 ':'미완료 ')+badges[t]+'건'}>{badges[t]}</small>}</button>;
 const find=query.replace(/\s/g,'');
 const menu=<>
 <div className="ds-brand">대전꽃백화점</div>
 {!driver&&<><input type="search" aria-label="관리 메뉴 검색" placeholder="메뉴 찾기 · 배송비, 사진…" value={query} onChange={e=>search(e.target.value)}/>
 {link('대시보드')}
 {sections.map(([name,...tabs],i)=>{
 const list=tabs.filter(t=>t!=='대시보드'&&visible(t)&&(name+t+label(t)+(t==='장보기'?'시장':'')+(t==='오늘의 주문건'?'제작표':'')).replace(/\s/g,'').includes(find));
 if(!list.length)return null;
 return <div key={name} className="ds-set">
 {i===0?<b>{name}</b>:<button type="button" className="ds-group" disabled={!!find} aria-expanded={opened===i||!!find} onClick={()=>open(opened===i?-1:i)}><Icon i={i}/>{name}<span>{opened===i||find?'−':'＋'}</span></button>}
 {(i===0||opened===i||find)&&<div>{list.map(t=>link(t))}</div>}</div>
 })}
 {find&&<div className="ds-none">일치하는 메뉴가 없어요.</div>}</>}
 <div className="ds-bottom"><button onClick={leave}>고객 화면 보기 ↗</button>{live&&<button onClick={logout}>로그아웃</button>}</div></>;
 return <><aside className="ds-side" aria-label="매장 메뉴">{driver&&link('오늘의 주문건')}{menu}</aside>
 <nav className="ds-top" aria-label="자주 쓰는 메뉴">{sections[0].slice(1,4).filter(visible).map(t=>link(t,true))}
 <button type="button" onClick={()=>{search('');dialog.current?.showModal()}}><Icon i={6}/>전체 메뉴</button></nav>
 <dialog className="ds-dialog" ref={dialog} aria-label="전체 메뉴"><button className="ds-close" onClick={()=>dialog.current?.close()}>닫기 ×</button>{menu}</dialog></>
}
const dateLabel=(d:string)=>new Date(d+'T12:00:00+09:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'});
export function DeskHome({desk,go,inspect,reserve,produce}:any){
 const {data:d,shop,error,reload}=desk;
 const [filter,select]=useState('');
 if(!d?.detail)return <div role="status" className="ds-block">{error?'매장 현황을 불러오지 못했어요.':'매장 현황을 확인하고 있어요.'} <button onClick={reload}>다시 확인</button></div>;
 const day=d.days[0],rows=d.orders.filter((r:any)=>r.at_time&&(!filter||filter===r.method)),unknown=d.orders.filter((r:any)=>!r.at_time);
 const photos=d.orders.filter((r:any)=>r.at_time&&r.method==='DELIVERY'&&r.has_photo===0);
 const row=(r:any,full=false)=><button className="ds-order" key={r.id} onClick={()=>inspect(r.id)}>
 <b>{full&&r.at_time&&<small style={{display:'block'}}>{dateLabel(r.at_time.slice(0,10))}</small>}{r.at_time?r.at_time.slice(11,16):'시간 미정'}</b>
 <span>{r.product||'주문 상세'}</span><em>{r.method==='PICKUP'?'픽업':r.method==='DELIVERY'?'배송':'개인결제'}</em>›</button>;
 return <section className="ds-home">
 <div className="ds-stamp"><strong>{dateLabel(d.today)}</strong><button onClick={reload}>{d.time} 기준　↻ 새로고침</button></div>
 <div className="ds-stats">
 <button className={d.unreadCount?'ds-warn':''} onClick={()=>go('주문 알림')}>미확인 주문<b>{d.unreadCount??'—'}건</b></button>
 <button onClick={produce}>오늘 미완료<b>{day.count}건</b></button>
 <button onClick={()=>{select('DELIVERY');document.getElementById('ds-today')?.scrollIntoView({block:'start'})}}>배송 예정<b>{day.delivery}건</b></button>
 <button onClick={()=>go('장보기')}>장보기<b>{shop?.n??'—'}개</b></button>
 </div>
 <div className="ds-grid"><div>
 {(d.unreadCount!==0||unknown.length>0||photos.length>0)&&<section className="ds-block ds-check"><h2>먼저 확인해 주세요</h2>
 {d.unreadCount===null?<p>주문 확인 상태를 불러오지 못했어요.</p>:d.unreadCount>0&&<><strong>미확인 주문 · 전체 날짜 {d.unreadCount}건</strong>{d.unread.map((r:any)=>row(r,true))}</>}
 {(d.unreadCount===null||d.unreadCount>10)&&<button onClick={()=>go('주문 알림')}>주문 알림 열기 →</button>}
  {photos.length>0&&<details><summary>오늘 배송 · 사진 등록 전 {photos.length}건</summary>{photos.map((r:any)=>row(r))}</details>}
 {unknown.length>0&&<details><summary>수령 시간 미정 {unknown.length}건</summary>{unknown.map((r:any)=>row(r))}</details>}</section>}
 <section id="ds-today" className="ds-block"><div className="ds-line"><h2>오늘의 수령 일정</h2><button onClick={produce}>제작표 →</button></div>
 <div className="ds-filters">{['','PICKUP','DELIVERY'].map((v,i)=><button key={v} aria-pressed={filter===v} onClick={()=>select(v)}>{['전체','픽업','배송'][i]} {[day.count,day.count-day.delivery,day.delivery][i]}</button>)}</div>
 {rows.map((r:any)=>row(r))}{!rows.length&&<p>해당하는 미완료 주문이 없어요.</p>}
 <button className="ds-primary" onClick={()=>go('오늘의 주문건')}>오늘 주문 관리 →</button></section></div>
 <div><section className="ds-block"><div className="ds-line"><h2>다음 장보기</h2><button onClick={()=>go('장보기')}>목록 →</button></div>
 <p>{!shop?.detail?'목록을 확인할 수 없어요. 장보기를 열어주세요.':shop.next?dateLabel(shop.next)+' 장 · '+shop.count+'개':'예정된 구매일이 없어요.'}</p>
 {!!shop?.paused&&<small>보류 중 {shop.paused}개</small>}</section>
 <section className="ds-block"><h2>다가오는 7일</h2>
 {d.days.slice(1).map((x:any)=><button key={x.date} className="ds-day" onClick={()=>reserve(x.date)}><span>{dateLabel(x.date)}</span><small>픽업 {x.count-x.delivery} · 배송 {x.delivery}</small><b>{x.count}건 ›</b></button>)}</section></div></div>
 <div className="ds-line"><h2>매출 요약</h2><button onClick={()=>go('통계')}>통계 자세히 →</button></div></section>
}
const related=[
 [['예약','달력'],['휴무 설정','휴무·마감']],
 [['주문 알림','새 주문'],['배송 카카오 알림','배송 알림톡'],['알림','기념일']],
 [['통계','매출'],['구글 통계','방문 통계']],
 [['문구','문구'],['상세 콘텐츠','상세 콘텐츠'],['메뉴 공개','메뉴 공개']],
 [['변경 기록','변경 기록'],['백업·이력','백업·복구']]
];
export function DeskLinks({tab,go}:any){
 const group=related.find(g=>g.some(([key])=>key===tab));
 if(!group)return null;
 return <div className="ds-filters ds-switch">{group.map(([key,name])=><button key={key} aria-pressed={key===tab} onClick={()=>{if(key!==tab)go(key)}}>{name}</button>)}</div>
}
