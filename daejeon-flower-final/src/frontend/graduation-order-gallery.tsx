import React,{useState} from 'react';
import {cms,gallery,priceOf} from './cms';
import {sizeGalleryPhotos} from './size-gallery-data';
import {StylePhotoStrip} from './size-photo-gallery';
import {goToStep} from './step-motion';
import {graduationStyles} from './graduation';

const heldPhotos:Record<string,Record<string,string>>={
  '대전꽃백화점 스타일':{S:'8979f26d6fb9e88e4f42c8f5',M:'68c3086a345903f0b7e16917',L:'0dd011b8fcd86db3a3eb051e'},
  '바이닐 스타일':{S:'28348ae98a05e78d58c116fe',M:'b8a8eec5856f96a8a3e2934c',L:'6b75918eeb643b64b6edca6e'},
};
export function GraduationOrderGallery({style,size,onChange}:{style:string;size:string;onChange:(size:'S'|'M'|'L')=>void}) {
  const [view,setView]=useState(size);
  const photos=sizeGalleryPhotos(cms,'꽃다발',style,view,gallery('꽃다발',style,view));
  const first=heldPhotos[style]?.[view];
  const ordered=[...photos].sort((a,b)=>Number(b.src.includes(first||'!'))-Number(a.src.includes(first||'!')));
  const price=priceOf('꽃다발',style,size);
  const cards=graduationStyles.find(item=>item.name===style)?.cards;
  return <section id="graduation-order-photos" className="grad-order-photos">
    <h2>꽃다발 사진으로 크기를 둘러보세요</h2>
    <p>선택한 구성 · {style} {size} · {price?.toLocaleString('ko-KR')}원</p>
    <div className="grad-sizes" aria-label="사진으로 비교할 크기">{cards?.map(c=><button key={c.size} type="button" aria-pressed={view===c.size} onClick={()=>setView(c.size)}>{c.size} 사진</button>)}</div>
    <StylePhotoStrip product="꽃다발" style={style} size={view} photos={ordered} heading={view+' 실제 제작사진'}/>
    {cards?.map(c=>c.size===view&&view!==size&&cms.products.find(p=>p.id==='꽃다발')?.variants.some(v=>v.style===style&&v.size===view&&v.active)&&<button type="button" key={view} onClick={()=>onChange(c.size)}>{view}로 변경 · {priceOf('꽃다발',style,view)?.toLocaleString('ko-KR')}원</button>)}
    <button type="button" className="solid-btn" onClick={()=>goToStep('꽃다발-'+size+'-receive')}>이 구성으로 예약 계속하기 · {size}</button>
  </section>;
}
