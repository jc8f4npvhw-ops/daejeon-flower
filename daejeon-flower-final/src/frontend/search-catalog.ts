import {categoryVisible} from './free-categories'
import {orientalOrchids} from './oriental-orchid-data'
import {catalog} from './catalog-assets'
import {representatives} from './representative-assets'
import {optimizedMedia} from './optimized-media'
export const base='https://xn--js0bx4ezvk5jm1b610k.com'
export const shop='대전꽃백화점'
export const street='은어송로51번길 38-4 1층'
const features:Record<string,string[]>={
 '꽃다발':['bouquet','꽃다발','두 가지 스타일의 실제 제작 사진과 사이즈별 가격을 비교해 보세요. 원하시는 색감은 예약할 때 요청사항에 남겨 주세요.'],
 '꽃바구니':['flower-basket','꽃바구니','화병을 준비하기 어려운 병문안이나 부모님 생신에는 바구니에 바로 꽂아 드리는 꽃이 편리해요. 놓을 자리의 폭을 생각해 크기를 골라 보세요.'],
 '동양난':['orchid','동양난','승진이나 취임을 축하하는 난을 고를 때는 품종과 화분을 함께 살펴보세요. 학교로 보내실 때는 학교명과 직함을 확인해 주세요.'],
 '서양난':['phalaenopsis','서양난 · 호접란','화사한 꽃으로 새 자리를 축하해 보세요. 입고되는 품종과 색이 달라 예산을 먼저 고르고 원하는 분위기를 말씀해 주시면 좋아요.'],
 '근조화환':['funeral-wreath','근조화환','장례식장 이름과 빈소 호수, 발인 일시를 확인해 주세요. 주문 전 부고장과 보내는 분의 성함을 준비하시면 편리합니다.'],
 '축하화환':['wedding-wreath','축하화환','예식장과 홀 이름, 예식 시각을 확인한 뒤 신랑 측과 신부 측 중 어느 쪽에 보낼지 알려 주세요.'],
 'JUST ROSE':['rose-bouquet','프로포즈 장미 꽃다발','기념일에 맞춰 장미 송이 수를 비교해 보세요. 특정 색을 원하시면 입고 가능 여부를 미리 문의해 주세요.'],
 '호텔':['hotel-proposal','호텔 프로포즈','객실 장식을 준비하신다면 체크인 시각과 객실 출입, 장식물 설치 가능 여부를 호텔에 먼저 확인해 주세요.'],
 '뱅갈고무나무':['bengal-fig','뱅갈고무나무','넓고 밝은 잎이 돋보이는 개업 선물이에요. 창가에 놓을 공간과 화분을 포함한 높이를 상담해 보세요.'],
 '인도고무나무':['rubber-plant','인도고무나무','짙은 녹색의 넓은 잎이 특징이에요. 화분을 놓을 사무실이나 매장의 빛과 천장 높이를 알려 주세요.'],
 '가지마루':['ficus','가지마루','줄기와 수형이 한 그루씩 달라요. 개업이나 이전을 축하하는 선물이라면 설치할 곳의 폭과 출입구 크기도 함께 확인해 주세요.'],
 '송오브 인디아':['song-of-india','송오브 인디아','잎 가장자리의 밝은 무늬가 공간에 생기를 더해요. 창과의 거리와 햇빛이 드는 시간을 알려 주세요.'],
 '녹보수':['green-tree','녹보수','가지가 풍성하게 뻗는 녹보수는 잎이 펼쳐질 자리까지 생각해 고르면 좋아요. 개업 선물에는 리본에 들어갈 상호를 함께 준비해 주세요.'],
 '스노우사파이어':['snow-sapphire','스노우사파이어','잎에 은빛 무늬가 있는 관엽식물이에요. 테이블 위에 두실 때는 화분 지름과 잎이 퍼지는 폭을 확인해 주세요.'],
 '금전수':['money-plant','금전수','개업 선물로 많이 찾는 금전수는 잎이 옆으로 퍼져요. 카운터 위와 출입구 옆 중 어디에 두실지 정한 뒤 크기를 골라 주세요.']
}
export const money=(n:number)=>n.toLocaleString('ko-KR')+'원'
const compact=(v='')=>v.replace(/\s/g,'')
export function validPhoto(v:any):boolean{
 return typeof v==='string'&&/^\/(?:api\/media\/public\/(?:seed|uploads)|optimized-media|media|graduation|care-assets|flower-art-v3|plant-guide|money-gift)\/[\w./-]+\.(?:webp|jpe?g|png|avif)$/i.test(v)&&!v.includes('..')
}
function photo(src:any){
 if(!validPhoto(src))return ''
 return optimizedMedia[src]?.at(-1)?.src||src
}
export function searchCatalog(data:any){
 const result:any[]=[]
 for(const p of data.products||[]){
  const group=p.categoryCode?.startsWith('CAT_')?p.categoryCode:p.group
  if(!p.active||p.mode!=='order'||!categoryVisible(data,group)||group==='PRIVATE_PAYMENT'||group==='CHRISTMAS')continue
  const [slug,name,copy]=features[p.id]||['p-'+Array.from(new TextEncoder().encode(p.id)).map(b=>b.toString(16).padStart(2,'0')).join(''),p.name,p.description]
  const variants=p.variants.filter((v:any)=>v.active&&!v.retired&&!v.soldOut&&Number.isSafeInteger(v.price)&&v.price>0).map((v:any)=>{
   const k=JSON.stringify([compact(p.id),compact(v.style),v.size||''])
   const im=data.galleries?.[k]?.[0]??(data.galleries?.[k]?null:catalog.find(a=>a.role==='product'&&compact(a.product)===compact(p.id)&&compact(a.style)===compact(v.style)&&a.size===v.size))
   return {name:[v.style,v.label||v.size].filter(Boolean).join(' ')||name,price:v.price,img:photo(im?.src||(p.id==='동양난'?orientalOrchids.find(o=>v.size.startsWith(o.name))?.photo:null))}
  })
  if(!variants.length)continue
  const path=p.id==='꽃다발'?'/daejeon-bouquet':'/gifts/'+slug
  const img=photo(data.covers?.[p.id]?.src)||variants.find((v:any)=>v.img)?.img||photo((representatives as any)[p.id]?.src)||photo(catalog.find(a=>a.role==='product'&&a.product===p.id)?.src)
  const min=Math.min(...variants.map((v:any)=>v.price))
  const intro=copy||('대전 동구 가오동에서 준비하는 '+name+'입니다. '+(group==='PLANT'?'놓으실 공간의 너비와 창가에서의 거리를 알려주시면 화분 선택을 도와드려요.':'선물하실 날과 받는 분의 취향을 알려 주세요.'))
  result.push({path,name,img,variants,min,intro,order:'/?category='+encodeURIComponent(group)+'&product='+encodeURIComponent(p.id),title:'대전 '+name+' 가격·예약 | '+shop,desc:name+' '+money(min)+'부터. '+intro})
 }
 return result
}
export function pages(data:any){
 const products=searchCatalog(data)
 const core=[
  {path:'/',name:'홈',title:'대전꽃백화점 | 대전 동구 가오동 꽃집·꽃다발·꽃배달',desc:'2002년부터 대전 동구 가오동에서 꽃을 만들어 온 대전꽃백화점입니다. 꽃다발과 꽃바구니, 개업화분, 난의 실제 제작 사진과 가격을 확인하고 픽업과 대전 꽃배달을 예약하세요.',img:products[0]?.img||'/graduation/vinyl-m.webp'},
  {path:'/daejeon-flower-delivery',name:'꽃배달',title:'대전 꽃배달 안내 – 배송 지역·비용 | '+shop,desc:'받는 주소로 배송 가능 여부와 배송비를 확인하고 학교와 행사장으로 꽃을 보낼 때 필요한 정보를 알아보세요.',img:products[1]?.img||'/graduation/classic-m.webp'},
  {path:'/daejeon-graduation-bouquet',name:'졸업꽃다발',title:'대전 졸업꽃다발 예약 | '+shop,desc:'졸업 가운에 맞는 색감과 꽃다발 크기를 실제 제작 사진으로 비교하고, 대전 가오동 매장 픽업이나 배송을 예약하세요.',img:'/graduation/vinyl-m.webp'}
 ]
 const collections=[
  ['teacher-gifts','교원 인사·승진 선물','새 학교로 보내는 난과 화분을 비교해 보세요. 학교명, 받는 분의 직함과 부서, 리본에 들어갈 이름을 준비해 주세요.',['orchid','phalaenopsis','money-plant']],
  ['opening-plants','개업화분','카운터 위인지 출입구 옆인지에 따라 어울리는 화분이 달라요. 공간과 채광을 확인한 후 가격을 비교하세요.',['money-plant','green-tree','bengal-fig','rubber-plant','ficus','song-of-india','snow-sapphire']],
  ['proposal','프로포즈 꽃 선물','직접 건네는 장미 꽃다발과 공간을 꾸미는 호텔 연출을 비교해 보세요. 장소와 시간을 정한 뒤 상담하시면 준비하기 수월해요.',['rose-bouquet','hotel-proposal']]
 ].map(([slug,name,desc,ids])=>({path:'/gifts/'+slug,name,title:'대전 '+name+' 추천 | '+shop,desc,children:products.filter(p=>(ids as string[]).includes(p.path.slice(7))&&!data.settings?.searchPages?.[p.path]?.hide)})).filter(x=>x.children.length).map(x=>({...x,img:x.children[0]?.img}))
 return [...core,...products,...collections].map((p:any)=>{
  const edit=data.settings?.searchPages?.[p.path]||{}
  return {...p,title:edit.title?.trim()||p.title,desc:edit.desc?.trim()||p.desc,img:validPhoto(edit.img)?edit.img:p.img,alt:edit.alt?.trim()||p.name+' · '+shop+' 제작 사진',hide:edit.hide===true}
 })
}
