import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {readGuides} from './guides.mjs'
import {guides,metadata,page,link,origin,esc} from './render.mjs'
const dir=process.argv[2]||'public', out=process.argv[3]||dir
function write(path,data){
 const file=join(out,decodeURIComponent(path))
 mkdirSync(dirname(file),{recursive:true})
 writeFileSync(file,data)
}
const all=guides(readGuides(dir))
const names=[
 ['/flower-meanings.html','꽃말 사전 · 색상과 선물 상황별 꽃말 찾기','장미와 튤립, 카네이션 등 꽃 이름이나 전하고 싶은 마음을 검색해 보세요. 사랑과 고백, 감사, 졸업과 응원에 어울리는 꽃을 색상별로 소개해요.','/flower-art-v3/00.webp'],
 ['/plant-care.html','반려식물 관리 가이드 · 물주기와 햇빛','금전수부터 호접란까지, 선물 받은 식물을 사진으로 찾고 물주기와 햇빛, 계절별 관리법, 잎의 이상 증상을 살펴보세요.',all[0].img],
 ['/flower-care.html','꽃다발·꽃바구니 오래 보는 법','꽃다발의 줄기 단면을 그림으로 비교하고 꽃별로 자르는 법과 꽃바구니 플로랄폼에 물 주는 법을 알아보세요.','/bouquet-care-steps.webp']
]
for(const d of all){
 if(!d.img.startsWith('/')||d.path.includes('..')||decodeURIComponent(d.path).split('/').length!==3)throw Error(d.label)
 write(d.path,page(d))
}
for(const [path,title,desc,img] of names){
 const entries=all.filter(d=>d.parent===path)
 let html=readFileSync(join(dir,path),'utf8').replace(/<!--guide-links-->[\s\S]*?<!--end-guide-links-->/g,'')
 html=html.replace(/<title>[^<]*<\/title>|<meta (?:name="description"|property="og:[^"]+")[^>]*>|<link rel="canonical"[^>]*>/gi,'').replace('</head>',metadata({path,title:title+' | 대전꽃백화점',desc,img})+'</head>')
 if(path==='/plant-care.html')html=html.replace('<main id="app"><noscript>식물별 안내를 보려면 자바스크립트를 켜주세요.</noscript></main>','<main id="app"><h1>반려식물 관리 가이드</h1><p>물주기와 햇빛, 온도 관리법을 식물별로 살펴보세요.</p><noscript>아래 식물별 관리법 전체 보기를 펼쳐 주세요.</noscript></main>')
 if(path==='/flower-meanings.html')html=html.replace('<h1>마음과 상황으로 찾기</h1>','<h1>마음과 상황으로 꽃말 찾기</h1>')
 const extra=entries.length?'<details><summary style="cursor:pointer;font-weight:bold">'+(path.includes('plant')?'식물별 관리법':'꽃 이름별 꽃말')+' 전체 보기</summary><div style="display:flex;flex-wrap:wrap;gap:8px;padding:14px 0">'+entries.sort((a,b)=>a.label.localeCompare(b.label,'ko')).map(d=>link(d.path,d.label)).join(' ')+'</div></details>':''
 const nav='<!--guide-links--><div style="max-width:610px;margin:16px auto 60px;padding:22px;color:#234937;line-height:2.2;font-size:15px;border-top:1px solid #ced8cc">'+extra+names.filter(a=>a[0]!==path).map(a=>link(a[0],a[1].split(' · ')[0])).join('　')+'</div><!--end-guide-links-->'
 if(!html.includes('</body>')||!html.includes('rel="canonical"'))throw Error(path)
 write(path,html.replace('</body>',nav+'</body>'))
}
const paths=[...names.map(a=>a[0]),...all.map(d=>d.path)]
write('/guide-sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'<url><loc>'+esc(origin+p)+'</loc></url>').join('\n')+'\n</urlset>')
console.log(paths.length,'guide URLs')
writeFileSync(join(out,'../lib/server/guide-links.json'), JSON.stringify(paths,null,2)+'\n')
