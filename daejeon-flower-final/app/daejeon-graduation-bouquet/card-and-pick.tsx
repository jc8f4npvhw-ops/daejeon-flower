import {graduationCardExamples} from '../../src/frontend/graduation-pick';
import s from './card-and-pick.module.css';

export function GraduationCardAndPick() {
  return <section className={s.section} id="card-and-pick" aria-labelledby="graduation-card-title">
    <h2 id="graduation-card-title">카드로 전할까요, 꽃 위에 꽂을까요?</h2>
    <p className={s.intro}>졸업 시즌에는 꽃다발 한 다발에 <strong>메시지 카드와 축하 픽 중 하나</strong>를 무료로 담아드려요.</p>
    <p className={s.season}>시즌 혜택 · 2026. 12. 26. – 2027. 2. 20. 주문 기준</p>
    <div className={s.pair}>
      <figure><img src="/graduation/printed-card-example.webp" alt="이름과 축하 문구가 인쇄된 바이닐 메시지 카드" width={768} height={768} loading="lazy"/><figcaption>인쇄 메시지 카드</figcaption></figure>
      <figure><img src="/graduation/bouquet-pick-example.webp" alt="꽃송이 위로 검은 학사모와 ‘졸업을 축하합니다’ 글자가 보이는 픽 연출 예시" width={768} height={768} loading="lazy"/><figcaption>졸업 축하 픽</figcaption></figure>
    </div>
    <div className={s.detail}>
      <h3>내가 쓴 말을 카드에 담고 싶다면</h3>
      <p>예약 화면의 <strong>카드 메시지</strong> 칸에 축하 인사를 적어주세요. 매장에서 그대로 인쇄해 꽃다발에 함께 넣어드려요.</p>
      <blockquote>“{graduationCardExamples[0]}”</blockquote>
    </div>
    <div className={s.detail}>
      <h3>졸업사진에 축하 문구를 담고 싶다면</h3>
      <p>시즌 중 <strong>카드 메시지를 비워두면</strong> ‘졸업을 축하합니다’ 픽 한 개를 꽂아드려요. 투명 막대까지 약 25cm로, 꽃 사이로 검은 글씨와 학사모가 보여요.</p>
      <small>위 꽃다발 사진은 픽을 꽂았을 때의 연출 예시예요.</small>
    </div>
    <aside className={s.both}><h3>카드와 픽을 함께 원하세요?</h3><p>시즌 중 카드 문구를 입력하고 <strong>‘졸업을 축하합니다 픽 추가 (+1,000원)’</strong>에 체크해 주세요. 카드만 선택하면 추가 금액은 없어요.</p></aside>
  </section>;
}
