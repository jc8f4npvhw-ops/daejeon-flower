import {GraduationOutfitVisual} from './graduation-outfit-visual';
import {outfitColors,outfitPhotoKey} from './graduation';
import {PhotoVisibility} from './admin-photo-controls';
import {DeliveryPhotoCandidates} from './delivery-photo-candidates';
import {flowerGalleryStyles,flowerGallerySizes} from './size-gallery-data';
import {detailFields,detailImages} from './detail-fields';
import React,{useState,useEffect} from 'react';
const sizes=(p:string)=>p==='꽃바구니'?['M','L','XL','SPECIAL']:['S','M','L','XL','SPECIAL'];
export function guideDefaults(product:string){return {label:product+' 사이즈 안내',pages:sizes(product).map(size=>({id:size,size,title:size+(product==='꽃바구니'?' BASKET':' BOUQUET'),style:'대전꽃백화점 스타일',description:({S:'가볍게 마음을 전하는 작은 선물',M:'생일·기념일에 건네기 좋은 크기',L:'조금 더 풍성하게 전하는 마음',XL:'특별한 날, 한아름 가득',SPECIAL:'원하는 분위기와 예산을 상담해주세요.'} as any)[size],note:'사진은 해당 사이즈의 제작 예시입니다.',visible:true,photoKey:'guide:'+product+':'+size}))}}
export function ContentTools({tab,draft,edit,upload,busy,baseGallery,onPhotos,api,live,onPhotoVisibility}:any){
 const [outfitError,setOutfitError]=useState('');
 const [product,setProduct]=useState('꽃다발'),[pageId,setPageId]=useState('S'),[preview,setPreview]=useState(false),[feedPage,setFeedPage]=useState(0);
 useEffect(()=>setFeedPage(0),[draft.reviewFeed?.length]);
 const book=draft.guides?.[product]||guideDefaults(product),page=book.pages.find((p:any)=>p.id===pageId)||book.pages[0];
 const change=(fn:(b:any)=>void)=>edit((d:any)=>{d.guides??={};d.guides[product]??=guideDefaults(product);fn(d.guides[product])});
 const field=(key:string,value:any)=>change(b=>Object.assign(b.pages.find((p:any)=>p.id===page.id),{[key]:value}));
 const move=(delta:number)=>change(b=>{const i=b.pages.findIndex((p:any)=>p.id===page.id),j=i+delta;if(j<0||j>=b.pages.length)return;[b.pages[i],b.pages[j]]=[b.pages[j],b.pages[i]]});
 const photos=baseGallery(product,page.style,page.size),photo=draft.covers[page.photoKey]||photos[0];
 if(tab==='상세 콘텐츠')return <><div className="aw-heading"><div><span className="aw-eyebrow">STORY & SEASON</span><h2>상세페이지와 계절 안내</h2><p>화환 상세 사진은 개인정보를 가린 공개용 사진으로 교체해주세요. 근조·축하화환은 재사용 꽃이 아닌 100% 새 꽃으로만 제작한다는 안내를 표시합니다.</p></div></div><section className="m-panel"><h3>졸업식 날, 어떤 옷을 입나요?</h3>
 <p>배경이 투명한 꽃다발 PNG 또는 WebP를 올려주세요. 인물과 옷은 고정되며, 미리보기 확인 후 ‘저장하고 적용’을 누르면 고객 화면에 반영됩니다.</p>
 <p role="status">{outfitError}</p><div className="m-media-grid">{outfitColors.map(look=>{
   const key=outfitPhotoKey(look.id);
   return <article key={key}><GraduationOutfitVisual look={look} bouquet={draft.covers[key]?.src}/><b>{look.outfit}</b><small>{look.color}</small>
     <label className="m-replace">꽃다발 교체<input type="file" aria-label={look.outfit+' 꽃다발 교체'} disabled={busy} accept="image/png,image/webp" onChange={e=>{
       setOutfitError('');
       upload(e.target.files,(images:any[])=>{
         if(!images[0])return;
         const photo=new Image();
         photo.onload=()=>{
           const canvas=document.createElement('canvas');
           canvas.width=canvas.height=64;
           const context=canvas.getContext('2d')!;
           context.drawImage(photo,0,0,64,64);
           const pixels=context.getImageData(0,0,64,64).data;
           const transparent=pixels.some((value,i)=>i%4===3&&value===0);
           const visible=pixels.some((value,i)=>i%4===3&&value===255);
           if(!transparent||!visible){setOutfitError(look.outfit+' · 배경이 투명한 꽃다발 사진을 선택해주세요.');return;}
           edit((d:any)=>{d.covers[key]=images[0]});
         };
         photo.onerror=()=>setOutfitError('사진을 미리 볼 수 없어요.');
         photo.src=images[0].src;
       });
       e.currentTarget.value='';
     }}/></label>{draft.covers[key]&&<button type="button" disabled={busy} onClick={()=>edit((d:any)=>{delete d.covers[key]})}>기본 꽃다발 사용</button>}</article>;
 })}</div></section><section className="m-panel"><h3>상세 사진</h3><div className="m-media-grid">{detailImages.map(a=><article key={a.key}>{(draft.covers[a.key]?.src||a.src)?<img src={draft.covers[a.key]?.src||a.src} alt={a.key}/>:<p className="m-empty">품종 사진을 추가해주세요.</p>}<b>{a.key}</b><label className="m-replace">사진 교체<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files,(images:any[])=>edit((d:any)=>d.covers[a.key]=images[0]))}/></label></article>)}</div></section><section className="m-panel"><h3>제목·설명·입고 안내</h3>{detailFields.map(a=><label className="m-field" key={a.text}><span>{a.group} · {a.text.split('\n')[0]}</span><textarea value={draft.copy[a.text]??a.text} onChange={e=>edit((d:any)=>d.copy[a.text]=e.target.value)}/></label>)}</section></>;
 if(tab==='사이즈 안내')return <><div className="aw-heading"><div><span className="aw-eyebrow">SIZE PHOTO GUIDE</span><h2>크기를 이해하기 쉽게.</h2><p>고객 확대창에 표시할 사이즈 설명을 관리합니다. 사진 목록과 대표사진 고정은 사진 메뉴에서 관리합니다.</p></div><button onClick={()=>setPreview(!preview)}>{preview?'편집 화면':'확대창 안내 미리보기'}</button></div><div className="aw-toolbar">{['꽃다발','꽃바구니'].map(p=><button key={p} className={p===product?'m-primary':''} onClick={()=>{setProduct(p);setPageId(p==='꽃바구니'?'M':'S')}}>{p}</button>)}</div><div className="aw-guide-layout"><aside className="m-panel"><h3>사이즈 선택</h3>{book.pages.map((p:any,i:number)=><button key={p.id} className={'aw-guide-page '+(p.id===page.id?'selected':'')} onClick={()=>setPageId(p.id)}><span>{String(i+1).padStart(2,'0')}</span><b>{p.size}</b><small>{p.visible?'노출':'숨김'}</small></button>)}<p>사진 비교 목록은 S·M·L·XL·SPECIAL 순서로 표시합니다.</p></aside>{preview?<section className="m-panel aw-guide-preview">{photo?<img src={photo.src} alt={page.title}/>:<p>선택한 사이즈 사진이 없습니다.</p>}<span>{page.style}</span><h2>{page.title}</h2><p>{page.description}</p><small>{page.note}</small></section>:<section className="m-panel"><h3>{product} · {page.size}</h3><button className="m-primary" onClick={()=>onPhotos?.(product,page.style,page.size)}>이 스타일·사이즈 사진 관리 →</button>{[['title','확대창 제목'],['description','사이즈 설명'],['note','작은 안내 문구']].map(([k,n])=><label className="m-field" key={k}><span>{n}</span><textarea value={page[k]} maxLength={1000} onChange={e=>field(k,e.target.value)}/></label>)}<label className="m-field"><span>안내 대표사진의 기준 스타일</span><select value={page.style} onChange={e=>{field('style',e.target.value);edit((d:any)=>delete d.covers[page.photoKey])}}><option>대전꽃백화점 스타일</option><option>바이닐 스타일</option></select></label><div className="m-cover">{photo&&<img src={photo.src} alt="페이지 사진"/>}<label className="m-upload">페이지 사진 업로드<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,(a:any[])=>edit((d:any)=>d.covers[page.photoKey]=a[0]))}/></label><button onClick={()=>edit((d:any)=>delete d.covers[page.photoKey])}>상품 사진 자동 연결</button></div><p className="m-help">{page.style} · {page.size}에 해당하는 사진만 표시합니다. 업로드할 때도 같은 사이즈를 사용해주세요.</p><div className="m-media-grid">{photos.map((p:any)=><article key={p.path}><img src={p.src} alt={page.size+' 제작 예시'}/><button onClick={()=>edit((d:any)=>d.covers[page.photoKey]=p)}>이 사진 사용</button></article>)}</div><label className="m-check"><input type="checkbox" checked={page.visible} onChange={e=>field('visible',e.target.checked)}/>확대창에 사이즈 설명 표시</label></section>}</div><p className="m-help">상단의 ‘저장하고 적용’을 누르면 고객 확대창 안내에 반영됩니다. 사진 메뉴에서 앞에 고정할 대표사진을 최대 3장 지정할 수 있습니다.</p></>;
 const feed=draft.reviewFeed||[];
 return <><div className="aw-heading"><div><span className="aw-eyebrow">PHOTO JOURNAL</span><h2>매장에서 전한 마음들.</h2><p>공개 가능한 제작사진을 모아 보여줍니다. 고객 후기와 매장 제작사진을 혼동하지 않게 표시합니다.</p></div></div><DeliveryPhotoCandidates data={draft} edit={edit} busy={busy} onPhotoVisibility={onPhotoVisibility} live={live} api={api} onLocate={(id:string)=>{const index=(draft.reviewFeed||[]).findIndex((p:any)=>p.sourceDeliveryId===id);if(index<0)return;setFeedPage(Math.floor((draft.reviewFeed.length-1-index)/25));setTimeout(()=>document.getElementById('feed-'+draft.reviewFeed[index].id)?.scrollIntoView({behavior:'smooth',block:'center'}),120)}}/><label className="m-upload">공개용 제작사진 추가<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,(images:any[])=>edit((d:any)=>{d.reviewFeed??=[];images.forEach(im=>{const id=crypto.randomUUID(),key='feed:'+id;d.covers[key]=im;d.reviewFeed.push({id,imageKey:key,caption:'',status:'draft',privacyChecked:false,permissionConfirmed:false})})}))}/></label><div className="m-media-grid aw-feed-editor admin-photo-grid">{feed.map((p:any,i:number)=>({p,i})).reverse().slice(feedPage*25,feedPage*25+25).map(({p,i}:any)=><article id={'feed-'+p.id} key={p.id}>{draft.covers[p.imageKey]&&<img src={draft.covers[p.imageKey].src} alt="공개 전 확인할 제작사진"/>}<label className="m-replace">개인정보를 가린 공개용 사진으로 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,(images:any[])=>edit((d:any)=>{d.covers[p.imageKey]=images[0];d.reviewFeed[i].status='draft';d.reviewFeed[i].privacyChecked=false;d.reviewFeed[i].permissionConfirmed=false}))}/></label><label className="m-field"><span>사진 설명</span><textarea value={p.caption} maxLength={500} onChange={e=>edit((d:any)=>d.reviewFeed[i].caption=e.target.value)}/></label><label className="m-field"><span>고객페이지 상품·스타일·사이즈 연결</span><select aria-label="제작사진 상품 스타일 사이즈" value={p.sku?JSON.stringify(p.sku):''} onChange={e=>edit((d:any)=>{if(e.target.value)d.reviewFeed[i].sku=JSON.parse(e.target.value);else delete d.reviewFeed[i].sku})}><option value="">상품 분류를 선택해주세요</option>{draft.products.flatMap((product:any)=>product.variants.filter((v:any)=>!v.retired).map((v:any)=>({product:product.id,style:v.style,size:v.size}))).map(s=><option key={JSON.stringify(s)} value={JSON.stringify(s)}>{s.product} · {s.style} · {s.size}</option>)}</select><small>{p.sku?'선택한 상품의 고객 상세페이지에도 표시됩니다.':'상품 분류가 없으면 메인 제작사진 모음에만 표시됩니다. 상세페이지에 올리려면 상품·스타일·사이즈를 선택해주세요.'}</small></label><PhotoVisibility entry={p} image={draft.covers[p.imageKey]} onChange={onPhotoVisibility} busy={busy}/><button onClick={()=>edit((d:any)=>{delete d.covers[p.imageKey];d.reviewFeed.splice(i,1)})}>목록에서 제거</button><small>매장 제작사진으로 표시됩니다. ON으로 전환하면 즉시 저장하고 선택한 스타일·사이즈의 고정 대표사진 뒤에 표시됩니다. 배송 원본은 별도로 보관되며, 이 공개용 사진만 홈페이지에 표시합니다.</small></article>)}</div>{feed.length>25&&<div className="m-actions"><button type="button" disabled={feedPage===0} onClick={()=>setFeedPage(n=>n-1)}>이전 제작사진</button><span>{feedPage+1} / {Math.ceil(feed.length/25)}</span><button type="button" disabled={(feedPage+1)*25>=feed.length} onClick={()=>setFeedPage(n=>n+1)}>다음 제작사진</button></div>}{!feed.length&&<p className="m-empty">아직 등록한 공개 제작사진이 없습니다. 사진을 추가하면 비공개 초안으로 저장됩니다.</p>}</>;
}
export function PublicPhotoJournal({data}: any) {
 const [shown, setShown] = useState(12);
 const photos = (data.reviewFeed || []).filter((photo: any) =>
  photo.status === 'published' && photo.privacyChecked && photo.permissionConfirmed &&
  data.covers[photo.imageKey]?.src
 ).reverse();
 if (!photos.length) return null;

 return (
  <section className="section store-photo-journal" aria-labelledby="store-photo-journal-title">
   <h2 id="store-photo-journal-title" className="section-title">매장에서 전한 마음들</h2>
   <p className="section-desc">고객님께 전해드린 매장 제작사진입니다.</p>
   <div className={'store-photo-grid' + (photos.length === 1 ? ' store-photo-grid-single' : '')}>
    {photos.slice(0, shown).map((photo: any) => (
     <figure key={photo.id}>
      <img src={data.covers[photo.imageKey].src} alt={photo.caption || '매장 제작사진'} loading="lazy"/>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
     </figure>
    ))}
   </div>
   {shown < photos.length && (
    <button type="button" className="soft-btn store-photo-more" onClick={() => setShown(count => count + 12)}>
     제작사진 더 보기
    </button>
   )}
  </section>
 );
}
