import s from './graduation.module.css';

const sizes = [
  {label:'S', scale:s.sizeSmall},
  {label:'M', scale:s.sizeMedium},
  {label:'L', scale:s.sizeLarge},
  {label:'XL', scale:s.sizeExtraLarge},
];

export function SizeComparison() {
  return <section id="held" className={s.story} aria-labelledby="graduation-size-title">
    <h2 id="graduation-size-title">한눈에 보는 꽃다발 크기</h2>
    <p>같은 자세로 들었을 때 꽃다발이 몸에 비해 얼마나 커지는지 살펴보세요.</p>
    <figure className={s.sizeComparison}>
      <div className={s.sizeRow}>
        {sizes.map(({label,scale})=><div key={label} className={s.sizeExample}>
          <div className={s.sizePose}>
            <svg viewBox="0 0 80 180" aria-hidden="true">
              <path d="M40 3c-6 0-10 5-10 12 0 6 3 10 6 12v5l-13 5c-3 1-5 5-6 9l-4 24c-1 5 1 9 5 11l13 7 4-6-13-10 5-20 2 22-3 14 2 33 3 44-4 7c-1 2 0 4 3 4h9l1-6-1-46 1-18 3 18 2 46v6h10c3 0 4-2 2-4l-4-7 1-44 1-33-4-14 2-22 5 20-13 10 4 6 13-7c4-2 6-6 5-11l-4-24c-1-4-3-8-6-9l-13-5v-5c3-2 6-6 6-12 0-7-4-12-10-12Z"/>
            </svg>
            <img className={scale} src="/graduation/size-guide-bouquet.webp" alt="" loading="lazy"/>
          </div>
          <strong>{label}</strong>
        </div>)}
      </div>
      <figcaption className={s.footnote}>같은 꽃다발 이미지의 비율을 유지해 비교한 예시예요. 실제 크기는 꽃과 포장에 따라 달라질 수 있어요.</figcaption>
    </figure>
  </section>;
}
