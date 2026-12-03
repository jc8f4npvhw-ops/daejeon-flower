import React from 'react';
import {outfitColors} from './graduation';
import './graduation-outfit-visual.css';

type Look = (typeof outfitColors)[number];

export function GraduationOutfitVisual({look,bouquet}:{look:Look;bouquet?:string}) {
 return <div className={'graduation-outfit-visual outfit-'+look.id} role="img" aria-label={look.outfit+'에 '+look.color+' 꽃다발을 든 합성 예시'}>
   <img className="outfit-portrait" src={'/graduation/outfit-'+look.id+'.webp'} alt="" loading="lazy" width={640} height={960}/>
   <img key={bouquet||look.id} className={'outfit-bouquet '+(bouquet?'':'outfit-default-bouquet')} src={bouquet||look.image} alt=""
     onError={e=>{if(e.currentTarget.getAttribute('src')!==look.image){e.currentTarget.classList.add('outfit-default-bouquet');e.currentTarget.src=look.image}}}/>
 </div>;
}
