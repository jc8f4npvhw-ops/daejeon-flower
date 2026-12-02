import {graduationHero, graduationOrderHref, graduationPath, graduationStyles} from '../../src/frontend/graduation';
import s from './graduation.module.css';

const url = 'https://xn--js0bx4ezvk5jm1b610k.com' + graduationPath;
const title = '대전 졸업꽃다발 예약 | 대전꽃백화점';
const description = '대전꽃백화점과 바이닐 스타일의 실제 제작 사진을 보고 졸업꽃다발을 예약하세요. 크기별 가격부터 가오동 매장 픽업과 대전 꽃배달까지 확인할 수 있어요.';
export const metadata = {
  title:{absolute:title}, description, alternates:{canonical:url},
  openGraph:{title,description,url,locale:'ko_KR',type:'website',images:[new URL(graduationHero,url).href]},
};

export default function GraduationBouquetPage() {
  return <main className={s.page}>
    <header className={s.brand}><a href="/">대전꽃백화점</a><span>졸업꽃다발</span></header>
    <section className={s.hero}>
      <img src={graduationHero} alt="두 손으로 든 바이닐 M 꽃다발. 분홍 장미와 연두색 포장" fetchPriority="high"/>
      <div><p>졸업을 축하하는 꽃</p><h1>졸업꽃다발 예약</h1>
      <a className={s.cta} href={graduationOrderHref()}>졸업꽃다발 예약하기 <span aria-hidden="true">→</span></a></div>
    </section>
    <section className={s.catalog}>
      <h2>스타일과 크기 고르기</h2><p>S는 매장 픽업 전용이에요. M·L은 배송도 가능해요.</p>
      {graduationStyles.map(style=><section className={s.collection} key={style.id}>
        <h3>{style.name}</h3><div className={s.grid}>{style.cards.map(card=>
          <a className={s.card} key={card.size} href={graduationOrderHref(style.id,card.size)} aria-label={style.name+' '+card.size+' '+card.price.toLocaleString('ko-KR')+'원 예약하기'}>
            <img src={'/graduation/'+style.id+'-'+card.size.toLowerCase()+'.webp'} loading="lazy" alt={style.name+' '+card.size+' 실제 제작 꽃다발'}/>
            <div><strong>{card.size}</strong><b>{card.price.toLocaleString('ko-KR')}원</b><p>{card.note}</p><span>이 크기로 예약 <i aria-hidden="true">↗</i></span></div>
          </a>)}</div>
      </section>)}
    </section>
    <aside className={s.pickup}><h2>졸업식 날 꽃 받기</h2><p><b>매장 픽업</b>대전 동구 가오동 584 · 09:00–21:00</p><p><b>대전 배송</b>받으실 동을 고르면 배송비가 합산돼요.</p><small>예약 가능한 날짜와 시간은 주문 화면에서 확인해 주세요.</small></aside>
    <footer className={s.footer}><a href="/daejeon-bouquet">꽃다발 안내</a><a href="/daejeon-flower-delivery">배송 안내</a></footer>
  </main>;
}
