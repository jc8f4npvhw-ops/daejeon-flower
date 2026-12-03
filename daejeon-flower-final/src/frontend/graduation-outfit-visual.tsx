import React,{useState} from 'react';
import {outfitColors} from './graduation';
import './graduation-outfit-visual.css';

type Look = (typeof outfitColors)[number];

export function GraduationOutfitVisual({look,bouquet}:{look:Look;bouquet?:string}) {
 const [failedBouquet,setFailedBouquet]=useState<string>();
 const customBouquet=bouquet && bouquet!==failedBouquet ? bouquet : undefined;
 const portrait='/graduation/outfit-'+look.id+(customBouquet?'':'-holding')+'.webp';
 return <div className="graduation-outfit-visual" role="img" aria-label={look.outfit+'에 '+look.color+' 꽃다발을 든 연출 예시'}>
   <img className="outfit-portrait" src={portrait} alt="" loading="lazy" width={720} height={1080}/>
   {customBouquet && <img className="outfit-bouquet" src={customBouquet} alt="" onError={()=>setFailedBouquet(customBouquet)}/>}
 </div>;
}
