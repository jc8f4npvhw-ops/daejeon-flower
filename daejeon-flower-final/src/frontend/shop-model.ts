export const kinds=['생화','식물','부자재','기타'];
export const vendors=['미정','꽃시장','식물시장','자재상','온라인','기타'];
export const norm=(s:string)=>s.normalize('NFC').replace(/\s/g,'').toLowerCase();
export type Purchase={qty:number,amount:number|null,by:string,at:string,id:string,undo?:string};
export type Item={id:string,name:string,qty:number,unit:string,kind:string,vendor:string,due:string,urgent:boolean,memo:string,photo:string,by:string,created:string,version:number,paused:boolean,removed:boolean,events:Purchase[]};
export const bought=(r:Item)=>r.events.reduce((s,x)=>s+(x.undo?0:x.qty),0);
export const left=(r:Item)=>r.qty-bought(r);
