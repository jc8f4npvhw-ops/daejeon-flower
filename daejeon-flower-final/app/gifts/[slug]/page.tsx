import {notFound} from 'next/navigation'
import {getSearch,ProductDetail,meta,Trail} from '../../search-data'
import s from '../../search-landing.module.css'
export const dynamic='force-dynamic'
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props){return meta('/gifts/'+(await params).slug)}
export default async function Gift({params}:Props){
 const path='/gifts/'+(await params).slug
 const {items}=await getSearch()
 const p=items.find(x=>x.path===path)
 if(!p)notFound()
 if(p.children)return <main className={s.page}>
 <Trail item={p}/><a href="/">← 대전꽃백화점</a>
 <header className={s.hero}><p>가오동 매장 · 선물 안내</p><h1>대전 {p.name}</h1><p>{p.desc}</p></header>
 {p.children.map((x:any)=><section key={x.path}><h2>{x.name}</h2>{x.img&&<img src={x.img} alt={x.alt} width="180" loading="lazy" style={{borderRadius:12}}/>}<p>{x.intro}</p><a className={s.cta} href={x.path}>{x.min.toLocaleString('ko-KR')}원부터 · 사진과 가격 보기 →</a></section>)}
 <a href="/daejeon-flower-delivery">배달 안내 보기</a></main>
 return <main className={s.page}>
 <a href="/">← 대전꽃백화점</a>
 <header className={s.hero}><p className={s.eyebrow}>대전 동구 가오동 · 픽업 및 배송</p><h1>대전 {p.name}</h1><p>{p.intro}</p><a href={p.order} className={s.cta}>옵션 선택하기 →</a></header>
 <ProductDetail item={p}/>
 <nav className={s.home}><a href="/daejeon-flower-delivery">배송 지역과 비용</a><a href="/plant-care.html">식물 관리</a><a href="/flower-meanings.html">꽃말 찾기</a></nav></main>
}
