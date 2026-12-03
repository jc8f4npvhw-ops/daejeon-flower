import s from './graduation.module.css';

const sizes = [
  {label:'S', image:'held-s', mask:s.sizeSmall},
  {label:'M', image:'vinyl-m', mask:s.sizeMedium},
  {label:'L', image:'purple', mask:s.sizeLarge},
  {label:'XL', image:'vinyl-xl', mask:s.sizeExtraLarge},
];

export function SizeComparison() {
  return <section id="held" className={s.story} aria-labelledby="graduation-size-title">
    <h2 id="graduation-size-title">한눈에 보는 꽃다발 크기</h2>
    <p>같은 키의 인물에 바이닐 스타일 제작사진을 나란히 놓았어요.</p>
    <figure className={s.sizeComparison}>
      <div className={s.sizeRow}>
        {sizes.map(({label,image,mask})=><div key={label} className={s.sizeExample}>
          <div className={s.sizePose}>
            <svg viewBox="0 0 80 180" aria-hidden="true">
              <path d="M29 22c0-9 4-14 11-14s11 5 11 14c0 7-3 11-7 13v5l12 5c4 2 5 7 6 12l4 22-4 14-7-2 3-13-5-14-5 16 8 22 11 28c-5 3-12 5-19 6l-3 30 5 8c1 3-3 5-7 3l-6-7-3-33-4-1-2 28 2 9c0 4-5 4-8 1l-3-9 2-31c-7-1-11-2-15-5l11-27 9-22-4-16-5 15 4 13-6 3-6-15 5-23c1-6 3-9 7-11l12-5v-5c-4-2-7-7-7-13Z"/>
            </svg>
            <img className={mask} src={'/graduation/'+image+'.webp'} alt={label+' 실제 제작 꽃다발'} width={1050} height={1400} loading="lazy"/>
          </div>
          <strong>{label}</strong>
        </div>)}
      </div>
      <figcaption className={s.footnote}>실제 제작사진을 사용한 상대 크기 예시예요. 제작할 때 꽃과 포장에 따라 크기가 달라질 수 있어요.</figcaption>
    </figure>
  </section>;
}
