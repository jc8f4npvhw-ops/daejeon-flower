import {cache} from 'react'
import {env} from 'cloudflare:workers'
import {loadContent} from '../lib/server/content'
import type {Env} from '../lib/server/types'
import {pages,base,shop,street,money} from '../src/frontend/search-catalog'
import s from './search-landing.module.css'
export const getSearch=cache(async()=>{
 try{
  const data=await loadContent(env as unknown as Env)
  return {items:pages(data),phone:data.settings.phone,hours:data.settings.hours}
 }catch{
  console.error('SEARCH_CONTENT_UNAVAILABLE')
  return {items:pages({products:[]}),phone:'042-272-8815',hours:''}
 }
})
export async function meta(path:string){
 const p=(await getSearch()).items.find(p=>p.path===path)
 if(!p)return {robots:{index:false},title:'상품 안내 | '+shop}
 const {title,desc:description,img}=p,url=base+path,images=img?[base+img]:[]
 return {title:{absolute:title},description,alternates:{canonical:url},...(p.hide?{robots:{index:false,follow:true}}:{}),icons:{icon:base+'/favicon.ico'},
 openGraph:{title,description,url,type:'website',locale:'ko_KR',siteName:shop,images},
 twitter:{card:'summary_large_image',title,description,images}}
}
export function Schema({value}:{value:any}){
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(value).replace(/</g,'\\u003c')}}/>
}
export function Trail({item}:{item:any}){
 return <Schema value={{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:shop,path:'/'},item].map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,item:base+p.path}))}}/>
}
export function ProductDetail({item:p}:{item:any}){
 const photos=[...new Map<string,string>([...(p.img?[[p.img,p.alt] as [string,string]]:[]),...p.variants.filter((v:any)=>v.img&&v.img!==p.img).map((v:any)=>[v.img,p.name+' '+v.name+' 제작 예시'])])].slice(0,6)
 return <section className={s.options}>
 <Trail item={p}/>
 <Schema value={{'@context':'https://schema.org','@type':'Product',name:p.name,url:base+p.path,description:p.intro,image:photos.map(([src])=>base+src),offers:p.variants.map((v:any)=>({'@type':'Offer',name:v.name,price:v.price,priceCurrency:'KRW',url:base+p.order,seller:{'@type':'Florist',name:shop,'@id':base+'/#shop'}}))}}/>
 {photos.length>0&&<><h2>제작 사진</h2><div className={s.photos}>{photos.map(([src,alt],i)=><figure key={src}><img src={src} alt={alt} loading={i?'lazy':'eager'}/><figcaption>{alt}</figcaption></figure>)}</div></>}
 <h2>옵션별 가격</h2>
 <dl>{p.variants.map((v:any,i:number)=><div key={i}><dt>{v.name}</dt><dd>{money(v.price)}</dd></div>)}</dl>
 <p>배송비는 받는 주소에 따라 달라요. 예약 화면에서 가능한 날짜와 최종 금액을 확인해 주세요.</p>
 <a className={s.cta} href={p.order}>{p.name} 옵션 선택하기 →</a>
 </section>
}
export async function HomeIndex(){
 const {items,phone,hours}=await getSearch()
 const home=items[0]
 const times=/^(\d\d:\d\d)\s*[–~-]\s*(\d\d:\d\d)$/.exec(hours)
 return <section className={s.directory} aria-label="매장과 상품 안내">
 <Schema value={{'@context':'https://schema.org','@type':'Florist','@id':base+'/#shop',url:base+'/',name:shop,telephone:phone,image:base+home.img,address:{'@type':'PostalAddress',streetAddress:street,addressLocality:'동구',addressRegion:'대전광역시',addressCountry:'KR'},...(times?{openingHoursSpecification:[{'@type':'OpeningHoursSpecification',opens:times[1],closes:times[2]}]}:{})}}/>
 <h2>가오동에서 만나는 꽃과 식물</h2><p>2002년부터 대전 동구 가오동에서 꽃을 준비해 왔어요. 매장 픽업과 대전 꽃배달을 예약할 수 있어요.</p>
 <details><summary>상품별 사진과 가격 보기</summary>
 {items.filter(p=>p.min&&!p.hide).map(p=><a key={p.path} href={p.path}>{p.img&&<img loading="lazy" width="54" height="60" alt={p.alt} src={p.img}/>}<span>{p.name}</span><b>{money(p.min)}부터</b></a>)}</details>
 <p>대전광역시 동구 {street}<br/>{hours&&'영업시간 '+hours+' · '}<a href={'tel:'+phone}>{phone}</a></p>
 <nav>{items.filter(p=>(p.children||(!p.min&&p.path!=="/"))&&!p.hide).map(p=><a key={p.path} href={p.path}>{p.name} 안내</a>)}<a href="/flower-meanings.html">꽃말 사전</a><a href="/plant-care.html">반려식물 관리</a><a href="/flower-care.html">꽃 오래 보는 법</a></nav>
 </section>
}
