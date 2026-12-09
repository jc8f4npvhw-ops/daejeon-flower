'use client';
import {graduationCardExamples} from '../../src/frontend/graduation-pick';
import {useGraduationPick} from '../../src/frontend/use-graduation-pick';
import s from './card-and-pick.module.css';

export function GraduationCardAndPick() {
 const pickActive=useGraduationPick();
 return <section className={s.section} id="card-and-pick" aria-labelledby="graduation-card-title">
  <h2 id="graduation-card-title">꽃다발에 축하를 더해요</h2>
  <div className={s.grid}>
   <article className={s.item}>
    <img src="/graduation/printed-card-example.webp" alt="병현아 졸업 축하해! 그동안 고생 많았어! 문구를 인쇄한 카드 연출 예시" width={768} height={768} loading="lazy"/>
    <div className={s.copy}>
     <h3>내 문구를 인쇄한 메시지 카드</h3>
     <p>예약할 때 카드 메시지 칸에 이름과 축하 문구를 적어주세요. 매장에서 인쇄해 꽃다발에 함께 넣어드려요.</p>
     <blockquote>“{graduationCardExamples[1]}”</blockquote>
    </div>
   </article>
   {pickActive&&<article className={s.item}>
    <img src="/graduation/bouquet-pick-example.webp" alt="검은색 학사모와 졸업을 축하합니다 문구의 픽을 꽂은 졸업꽃다발 연출 예시" width={768} height={768} loading="lazy"/>
    <div className={s.copy}>
     <h3>졸업을 축하합니다 픽</h3>
     <p>스틱까지 길이 약 25cm예요. 꽃 사이에 꽂으면 검은 글씨와 학사모가 살짝 보여요.</p>
     <dl className={s.choices}>
      <div><dt>카드 메시지를 남기지 않으면</dt><dd>픽 1개 무료</dd></div>
      <div><dt>카드와 픽을 함께 원하면</dt><dd>픽 추가 1,000원</dd></div>
     </dl>
     <p className={s.caption}>12월 26일~2월 20일 주문에 적용 · 사진은 연출 예시</p>
    </div>
   </article>}
  </div>
 </section>;
}
