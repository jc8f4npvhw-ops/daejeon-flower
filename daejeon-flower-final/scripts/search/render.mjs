export const origin='https://xn--js0bx4ezvk5jm1b610k.com'
export const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const url=p=>new URL(p,origin).href
const json=o=>'<script type="application/ld+json">'+JSON.stringify(o).replace(/</g,'\\u003c')+'</script>'
export const link=(path,t)=>'<a href="'+esc(path)+'">'+esc(t)+'</a>'
const brand='대전꽃백화점'
export const style=`*{box-sizing:border-box}body{margin:0;background:#f6f5ee;color:#183a30;font:16px/1.78 system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}main{max-width:680px;margin:auto;padding:20px clamp(18px,5vw,46px) 55px;background:white;min-height:100vh}nav,footer{display:flex;gap:8px 16px;align-items:center;flex-wrap:wrap;font-size:14px}nav{justify-content:space-between;border-bottom:1px solid #dce4de;padding-bottom:15px}nav a:first-child{font-family:serif;font-weight:700;font-size:18px}a{color:inherit;text-decoration:underline;text-underline-offset:4px}nav a{text-decoration:none}header{display:flex;align-items:center;gap:10px;padding:34px 0 18px}header>div{flex:1}header img{width:35%;aspect-ratio:4/5;object-fit:contain;border-radius:80px 80px 6px 6px;background:#faf9f4}h1{letter-spacing:-.045em;font-size:clamp(26px,6vw,38px);line-height:1.3;margin:10px 0 16px}small{color:#81633f;font:600 12px/1.4 Georgia,serif;letter-spacing:.1em}h2{font-size:21px;line-height:1.5;letter-spacing:-.04em;margin:26px 0 10px}h3{font-size:16px;margin:18px 0 3px}p{margin:4px 0 12px;color:#41594f}article{padding:16px 0;border-top:1px solid #dce4de}article h2{margin:5px 0}aside{font-size:14px;background:#f3f6ef;padding:18px;border-radius:12px;margin:18px 0}footer{margin-top:32px;border-top:1px solid #dce4de;padding-top:20px}.cta{background:#174b39;color:white;padding:14px 12px;border-radius:10px;display:block;text-align:center;text-decoration:none;font-weight:bold;margin:18px 0}.photo{object-fit:cover}details{font-size:14px;margin:20px 0}summary{cursor:pointer}`
export function metadata({path,title,desc,img,hide}){
 return '<title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+esc(url(path))+'">'+(hide?'<meta name="robots" content="noindex">':'')+Object.entries({title,description:desc,url:url(path),type:'website',locale:'ko_KR',site_name:brand,...(img?{image:url(img)}:{})}).map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">').join('')
}
export function page(d){
 const crumbs=[[brand,'/'],[d.parentName,d.parent],[d.label,d.path]].filter(([n])=>n)
 const schema=[{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:url(p)}))},...(d.schema||[])]
 return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${metadata(d)}<link rel="icon" href="/favicon.ico"><style>${style}</style>${json(schema)}</head><body><main><nav>${link('/',brand)}${link(d.parent,d.parentName+' ↗')}</nav><header><div><small>${esc(d.tag)}</small><h1>${esc(d.label)}</h1><p>${esc(d.intro)}</p></div>${d.img?'<img class="'+(d.photo?'photo':'')+'" src="'+esc(d.img)+'" alt="'+esc(d.alt)+'">':''}</header>${d.body}<footer>${link('/flower-meanings.html','꽃말 찾기')}${link('/flower-care.html','꽃 오래 보는 법')}${link('/plant-care.html','반려식물 관리')}${link('/','매장 홈')}</footer></main></body></html>`
}
export function guides(data){
 const out=[]
 for(const plant of [true,false]){
 const parent=plant?'/plant-care.html':'/flower-meanings.html', parentName=plant?'반려식물 관리':'꽃말 찾기'
 for(const item of plant?data.plants:data.flowers){
 const {name,img}=item
 const path=parent.slice(0,-5)+'/'+encodeURIComponent(name)+'.html'
 const label=name+(plant?' 키우는 법':' 꽃말')
 const title=label+(plant?' · 물주기와 햇빛':item.items.length>1?' · 색상별 의미와 선물 추천':'과 어울리는 선물')+' | '+brand
 let intro,desc,body
 if(plant){
 intro=item.intro
 desc=name+' 물주기와 햇빛, 겨울 관리 방법을 알아보세요. '+item.sections.map(s=>s.title).join(' · ')
 body='<p lang="en">'+esc(item.latin)+'</p>'+item.sections.map((s,i)=>'<article><small>'+['01　물주기','02　햇빛','03　온도'][i]+'</small><h2>'+esc(s.title)+'</h2>'+s.sections.map(([t,p])=>'<h3>'+esc(t)+'</h3><p>'+esc(p)+'</p>').join('')+'</article>').join('')+
 '<details><summary>참고 자료</summary>'+item.sources.filter(a=>/^https:/.test(a[1])).map(([t,u])=>'<p>'+link(u,t)+'</p>').join('')+'</details><a class="cta" href="/plant-care.html#'+encodeURIComponent(item.id)+'">우리 집 환경에 맞춰 관리법 확인하기 →</a>'+link('/?category=PLANT','선물할 식물 둘러보기')
 }else{
 const first=item.items[0]
 intro=item.items.length>1?'색상마다 담긴 마음이 달라요. 전하고 싶은 말과 어울리는 색을 골라보세요.':first.meaning
 desc=name+' 꽃말은 '+item.items.slice(0,3).map(i=>[i.color,i.meaning].filter(Boolean).join(' · ')).join(', ') +'. '+first.occasion+' 선물에 어울리는 의미를 살펴보세요.'
 body=item.items.map(i=>'<article><small>'+esc(i.color?i.color+' '+name:i.feeling)+'</small><h2>'+esc(i.color?i.meaning:'이런 날 선물해 보세요')+'</h2><p>'+esc(i.occasion.trim().split(/\s+/).join(' · '))+'</p></article>').join('')+
 '<aside>꽃말은 문화와 자료에 따라 달라질 수 있어요. 원하는 꽃과 색이 있다면 주문 전에 입고 여부를 문의해 주세요.</aside><a class="cta" href="/daejeon-bouquet">꽃다발 가격과 크기 살펴보기 →</a>'+link('/flower-care.html','선물 받은 꽃 오래 보는 법')
 }
 out.push({path,parent,parentName,label,title,intro,desc,img,alt:name+(plant&&!item.name.startsWith('동양난')?' 모습':' 대표 그림'),photo:plant,tag:plant?'PLANT CARE':'LANGUAGE OF FLOWERS',body,schema:[{'@context':'https://schema.org','@type':'Article',headline:label,description:desc,image:url(img),mainEntityOfPage:url(path),author:{'@type':'Organization',name:brand,url:origin}}]})
 }}
 return out
}
