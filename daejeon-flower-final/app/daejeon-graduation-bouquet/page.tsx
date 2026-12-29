import {GraduationCardAndPick} from './card-and-pick';
import {graduationHero, graduationOrderHref, graduationPath, graduationStyles} from '../../src/frontend/graduation';
import {OrderLink,OutfitGuide,OutfitProvider} from './outfit';
import {SizeComparison} from './size-comparison';
import s from './graduation.module.css';

import {meta,getSearch,Trail} from '../search-data'
export const dynamic='force-dynamic'
export const generateMetadata=()=>meta('/daejeon-graduation-bouquet')
const makers = [
  {id:'classic', name:'임나혜', credential:'화훼장식기사 · 24년 차', text:'꽃송이가 풍성하게 모이고 윤곽이 단정한 스타일이에요. 부모님이 자녀에게 건네는 졸업 선물로 잘 어울려요.'},
  {id:'vinyl', name:'주혁', credential:'웨딩홀·웨딩스튜디오 경력 · 8년 차', text:'비슷한 톤의 꽃을 겹치고 줄기의 자연스러운 선을 살려요. 졸업 가운이나 그날 입을 옷에 색감을 맞추고 싶을 때 추천해요.'},
];
export default async function GraduationBouquetPage() {
  const bouquet=(await getSearch()).items.find(p=>p.path==='/daejeon-bouquet')
  const available=graduationStyles.map(style=>({...style,cards:style.cards.flatMap(card=>{
    const option=bouquet?.variants.find((v:any)=>v.name===style.name+' '+card.size)
    return option?[{...card,price:option.price}]:[]
  })})).filter(s=>s.cards.length)
  return <OutfitProvider><main className={s.page}>
    <header className={s.brand}><a href="/">대전꽃백화점</a><span>졸업꽃다발</span></header><Trail item={{name:'졸업꽃다발',path:'/daejeon-graduation-bouquet'}}/>
    <section className={s.hero}>
      <img src={graduationHero} alt="두 손으로 든 바이닐 M 꽃다발. 분홍 장미와 연두색 포장" fetchPriority="high"/>
      <div><p><span className={s.cap} aria-hidden="true">🎓</span> 졸업장과 함께 품에 안을 한 다발</p><h1>졸업꽃다발 예약</h1>
      <OrderLink className={s.cta} href={graduationOrderHref()}>졸업꽃다발 예약하기 <span aria-hidden="true">→</span></OrderLink></div>
    </section>
    <nav className={s.shortcuts} aria-label="졸업꽃다발 상세 안내"><a href="#outfit">옷차림별 색감</a><a href="#held">크기 비교</a><a href="#card-and-pick">카드·픽</a><a href="#reserve">가격·예약</a></nav>
    <OutfitGuide/>
    <SizeComparison/>
    <section id="makers" className={s.makers}>
      <h2>누가 만드는 꽃다발일까요?</h2><p>2002년부터 대전 가오동에서 꽃을 건네 온 대전꽃백화점. 같은 크기라도 두 플로리스트의 손길에 따라 꽃의 표정이 달라져요.</p>
      {makers.map((m,i)=><article key={m.id}><img src={'/graduation/'+m.id+'-florist.webp'} alt={m.name+' 플로리스트'} loading="lazy"/><div><h3>{graduationStyles[i].name}</h3><small>{m.name} · {m.credential}</small><p>{m.text}</p></div></article>)}
    </section>
    <GraduationCardAndPick/>
    <section id="reserve" className={s.catalog}>
      <h2>스타일과 크기 고르기</h2><p>S는 매장 픽업 전용이에요. M·L은 배송도 가능해요.</p>
      {!available.length&&<a href="/">현재 예약 가능한 상품 확인하기</a>}
      {available.map(style=><section className={s.collection} key={style.id}>
        <h3>{style.name}</h3><div className={s.grid}>{style.cards.map(card=>
          <OrderLink className={s.card} key={card.size} href={graduationOrderHref(style.id,card.size)} aria-label={style.name+' '+card.size+' '+card.price.toLocaleString('ko-KR')+'원 예약하기'}>
            <img src={'/graduation/'+style.id+'-'+card.size.toLowerCase()+'.webp'} loading="lazy" alt={style.name+' '+card.size+' 실제 제작 꽃다발'}/>
            <div><strong>{card.size}</strong><b>{card.price.toLocaleString('ko-KR')}원</b><p>{card.note}</p><span>이 크기로 예약 <i aria-hidden="true">↗</i></span></div>
          </OrderLink>)}</div>
      </section>)}
    </section>
    <aside className={s.pickup}><h2>졸업식 날 꽃 받기</h2><p>식 전에 꽃을 건네신다면 이동 시간을 빼고 수령 시간을 골라주세요. 학교로 보내실 때는 정문·건물명처럼 만나기 쉬운 장소를 요청사항에 적어주세요.</p><p><b>매장 픽업</b>대전 동구 가오동 584 · 09:00–21:00</p><p><b>대전 배송</b>받으실 동을 고르면 배송비가 합산돼요.</p><small>예약 가능한 날짜와 시간은 주문 화면에서 확인해 주세요.</small></aside>
    <footer className={s.footer}><a href="/daejeon-bouquet">꽃다발 안내</a><a href="/daejeon-flower-delivery">배송 안내</a></footer>
  </main></OutfitProvider>;
}
