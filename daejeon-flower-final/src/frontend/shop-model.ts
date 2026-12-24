export const kinds=['생화','식물','부자재','기타'];
export const vendors=['미정','꽃시장','식물시장','자재상','온라인','기타'];
export const norm=(s:string)=>s.normalize('NFC').replace(/\s/g,'').toLowerCase();
export type Purchase={qty:number,amount:number|null,by:string,at:string,id:string,undo?:string};
export type Item={market?:string,color?:string,variety?:string,id:string,name:string,qty:number,unit:string,kind:string,vendor:string,due:string,urgent:boolean,memo:string,photo:string,by:string,created:string,version:number,paused:boolean,removed:boolean,events:Purchase[]};
export const bought=(r:Item)=>r.events.reduce((s,x)=>s+(x.undo?0:x.qty),0);
export const left=(r:Item)=>r.qty-bought(r);

export function validDate(d:string){
 return typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d
}
export function marketDate(d:string,dir=1,include=false){
 let t=Date.parse(d)+(include?0:dir*86400000);
 while(![1,3,5].includes(new Date(t).getUTCDay()))t+=dir*86400000;
 return new Date(t).toISOString().slice(0,10)
}
export function sameLot(r:Item){
 return JSON.stringify([r.market||'',norm(r.name),norm(r.color||''),norm(r.variety||''),r.unit.trim(),r.kind,r.vendor,r.paused])
}
