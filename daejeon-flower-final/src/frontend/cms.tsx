import {ProductFinder,PriceRows,GroupIndex,WorkSwitch} from './catalog-work';
import {DeskHome,DeskNav,DeskLinks,label,useDesk,sections} from './store-desk';
import {Shopping} from './shopping';
import './naver-inbox.css';
import './shopping.css';
import './admin-dong-fees.css';
import {DongFees} from './admin-dong-fees';
import {refreshFees,useDongFee} from './use-dong-fee';
import './admin-reschedule.css';
import {AdminProductionToday} from './admin-production-today';
import {DeliveryConsultation} from './delivery-consultation';
import {moneyGiftId,moneyGiftBasePhotos,moneyGiftAssetPaths} from './money-gift-data';
import {AdminGoogleStatistics} from './admin-google-statistics';
import {ChristmasAdmin} from './christmas';
import {validateChristmas} from './christmas-products';
import {AdminBestsellers} from './admin-bestsellers';
import {moveProductPhoto,productPhotoGroups,type PhotoGroup} from './product-photo-move';
import {AnniversaryCouponPicker} from './anniversary-coupon-picker';
import {consumePublicContent} from './public-content-request';
import {MonthlyOrchidEditor} from './monthly-orchids';
import {AdminLogin} from './admin-login';
import {AdminDeliveryNotifications} from './admin-delivery-notifications';
import {kakaoLinks} from './kakao-channel';
import {AdminPhotoGrid} from './admin-photo-controls';
import {validateGalleryPhotos,pinnedPhotoKeys,photoIdentity} from './size-gallery-data';
import {BearOption} from './graduation-bear-option';
import {useGraduationPick} from './use-graduation-pick';
import {AdminPrivatePayments} from './admin-private-payments';
import {validatePrivatePayments} from './private-payment-data';
import {privatePaymentCopy} from './private-payment-page';
import {AdminOrderAlerts} from './admin-order-alerts';
import {ReservationDetail} from './admin-reservation-detail';
import {CategoryManager} from './admin-category-manager';
import {categoryNodes,categoryChoices,syncCategoryLabels,validateCategories,categoryVisible} from './free-categories';
import {OrderConsents} from './order-consents';
import {catalogGroups,productCategory} from './catalog-structure';
import {NewProductDialog,VariantPicker,CatalogBreadcrumb} from './admin-catalog-tools';
import {useAdminConfirm} from './admin-dialog';
import {getDemoOrders,setDemoOrders,ensureTodayDemoOrders} from './admin-demo-data';
import {AdminOrderTimeline,storeToday} from './admin-order-timeline';
import {AdminOperations,orderStatusLabel} from './admin-workspace';
import {ContentTools} from './admin-content';
import {deliveryPricing,deliveryPricingError} from "./delivery-pricing";
import {upgradeWreathRelease} from "./content-upgrades";
import React,{useState,useEffect,useRef} from 'react';
import {cmsSeed} from './cms-seed';
import {catalog} from './catalog-assets';
import {representatives} from './representative-assets';
import {paymentPasswordHash,paymentPasswordMatches,cleanPayment} from './payment-password';
const clone=<T,>(v:T):T=>JSON.parse(JSON.stringify(v));
export let cms:any=upgradeWreathRelease(clone(cmsSeed));
export const apiBase:string=(window as any).DFDS_API_BASE||'';
export const live=Boolean(apiBase);
let session:any=null,csrf='';
const listeners=new Set<()=>void>();
function emit(){listeners.forEach(f=>f());window.dispatchEvent(new Event('dfds-cms'));}
export function useCMS(){const [value,set]=useState(cms);useEffect(()=>{const fn=()=>set(cms);listeners.add(fn);return()=>{listeners.delete(fn)}},[]);return value;}
async function api(path:string,method='GET',body?:any,options?:{signal?:AbortSignal}):Promise<any>{const r=await fetch(apiBase+path,{method,credentials:'include',signal:options?.signal,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});const data:any=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message||`연결 오류 (${r.status})`);return data;}
function db(){return new Promise<IDBDatabase>((resolve,reject)=>{if(!window.indexedDB){reject(new Error('이 브라우저에서는 사진 저장을 사용할 수 없습니다. 최신 Chrome 또는 Edge에서 열어주세요.'));return}const req=indexedDB.open('dfds-manager-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function localRead(key='current'){const d=await db();return new Promise<any>((resolve,reject)=>{const t=d.transaction('state','readonly'),r=t.objectStore('state').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);t.oncomplete=()=>d.close()})}
async function localWrite(next:any){const d=await db();return new Promise<void>((resolve,reject)=>{const t=d.transaction('state','readwrite');t.objectStore('state').put(clone(cms),'previous');t.objectStore('state').put(next,'current');t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>{d.close();reject(t.error)}})}
async function localPut(key:string,value:any){const d=await db();return new Promise<void>((resolve,reject)=>{const t=d.transaction('state','readwrite');t.objectStore('state').put(value,key);t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>{d.close();reject(t.error)}})}
export async function unlockPrivatePayment(id:string,password:string){if(live)return (await api('/private-payments/'+id+'/unlock','POST',{password})).entry;const p=(cms.privatePayments||[]).find((p:any)=>p.id===id&&p.active);const credentials=await localRead('private-payment-credentials')||{};if(!p||!credentials[id]||!await paymentPasswordMatches(password,credentials[id]))throw Error('비밀번호가 일치하지 않거나 이용할 수 없는 결제 항목입니다.');return {id:p.id,title:p.title,amount:p.amount,active:true}}
async function readPaymentStates(signal:AbortSignal){
 const data=live?await api('/admin/content','GET',undefined,{signal}):cms;
 if(!Array.isArray(data?.privatePayments)&&data?.privatePayments!==undefined)throw Error('목록 확인 실패');
 return {revision:data.revision,rows:(data.privatePayments||[]).map(({id,paymentStatus,orderNo,active,hasPassword}:any)=>({id,paymentStatus,orderNo,active,hasPassword}))};
}
async function loadAdminContent(){const data=await api('/admin/content');validate(data);cms=data;emit()}
export let storageError='';
export async function loadCMS(){try{const data=live?await consumePublicContent(apiBase):await localRead();if(data){validate(data);cms={...clone(cmsSeed),...upgradeWreathRelease(data)};emit()}}catch(e:any){storageError=e.message;if(live)throw e;}}
function validSrc(src:string){return moneyGiftAssetPaths.has(src)||/^data:image\/(webp|jpeg|png);base64,/.test(src)||/^https:\/\//.test(src)||/^\/(media|api\/media)\/[a-zA-Z0-9._/-]+$/.test(src)}
export function validate(data:any){validateChristmas(data);validateGalleryPhotos(data);validatePrivatePayments(data,true);validateCategories(data);for(const book of Object.values(data.guides||{}) as any[]){if(!book.pages.some((p:any)=>p.visible))throw Error('사이즈 안내는 한 항목 이상 표시해야 합니다.');}for(const p of data.reviewFeed||[])if(p.status==='published'&&(!p.privacyChecked||!p.permissionConfirmed))throw Error('개인정보 가림과 공개 권한을 확인해주세요.');const deliveryError=deliveryPricingError(data.settings);if(deliveryError)throw Error(deliveryError);if(data?.schema!==1||!Array.isArray(data.products)||typeof data.settings!=='object')throw Error('지원하지 않는 관리 데이터입니다.');if(data.settings.wreathDeliveryFee!=null&&(!Number.isSafeInteger(data.settings.wreathDeliveryFee)||data.settings.wreathDeliveryFee<0||data.settings.wreathDeliveryFee>1000000))throw Error('화환 배송비는 0~1,000,000원의 정수로 입력해주세요.');const ids=new Set();for(const p of data.products){if(!p.id||!p.name||ids.has(p.id)||!Array.isArray(p.variants))throw Error('상품명과 고유 번호를 확인해주세요.');ids.add(p.id);const variants=new Set();for(const v of (p.variants||[])){if(variants.has(v.id))throw Error('중복된 옵션 번호입니다.');variants.add(v.id);if(v.price!==null&&(!Number.isInteger(v.price)||v.price<=0))throw Error(`${p.name}: 가격은 1원 이상의 정수로 입력하거나 비워주세요.`)}}for(const key of ['kakao','naver','naverReview','naverDirections']){const u=data.settings[key];if(u&&!/^https:\/\//.test(u))throw Error('연결 주소는 https://로 시작해야 합니다.')}for(const time of ['pickupStart','pickupEnd'])if(!/^([01]\d|2[0-3]):(00|30)$/.test(data.settings[time]))throw Error('픽업 시간은 30분 단위로 입력해주세요.');if(!data.settings.pickupAllDay&&data.settings.pickupStart>data.settings.pickupEnd)throw Error('픽업 종료 시간은 시작 시간 이후여야 합니다.');for(const arr of Object.values(data.galleries||{}) as any[])for(const im of arr)if(!validSrc(im.src))throw Error('허용되지 않은 이미지 주소입니다.');for(const im of Object.values(data.covers||{}) as any[])if(im&&!validSrc(im.src))throw Error('허용되지 않은 대표사진입니다.');}
export async function saveCMS(next:any,reason='관리자 수정'){validate(next);const payload=syncCategoryLabels(clone(next));payload.revision=cms.revision+1;payload.audit=[{at:new Date().toISOString(),reason},...(cms.audit||[])].slice(0,20);if(live){const response=await api('/admin/content','PUT',{expectedRevision:cms.revision,content:payload});cms=response.content;}else{const credentials=await localRead('private-payment-credentials')||{};for(const p of payload.privatePayments||[]){if(p.active&&!p.password&&!credentials[p.id])throw Error('공개할 결제 항목의 비밀번호를 설정해주세요.');if(p.password)credentials[p.id]=await paymentPasswordHash(p.password);p.hasPassword=!!credentials[p.id]}for(const id of Object.keys(credentials))if(!payload.privatePayments?.some((p:any)=>p.id===id))delete credentials[id];payload.privatePayments=(payload.privatePayments||[]).map(cleanPayment);await localPut('private-payment-credentials',credentials);await localWrite(payload);cms=payload;}emit();return cms;}
export const txt=(text:string)=>cms.copy[text]??text;
export const product=(id:string)=>cms.products.find((p:any)=>p.id===id);
export const active=(id:string)=>product(id)?.active!==false&&(!product(id)||categoryVisible(cms,product(id).categoryCode?.startsWith('CAT_')?product(id).categoryCode:product(id).group));
export const sectionOpen=(id:string)=>!cms.sections[id]||cms.sections[id].status==='open';
export function priceOf(id:string,style='',size='',fallback:number|null=null){const v=product(id)?.variants.find((v:any)=>v.style===style&&v.size===size&&v.active);return v?v.price:fallback;}
export const galleryKey=(product:string,style='',size='')=>JSON.stringify([product.replace(/\s/g,''),style.replace(/\s/g,''),size]);
export function baseGallery(id:string,style='',size=''){if(id===moneyGiftId)return moneyGiftBasePhotos(size);if(id==='동양난'&&size)return catalog.filter(a=>a.product===size);return catalog.filter(a=>a.role==='product'&&galleryKey(a.product,a.style,a.size)===galleryKey(id,style,size))}
export function gallery(id:string,style?:string,size?:string){if(id===moneyGiftId)return product(id)?.variants.filter((v:any)=>size===undefined||v.size===size).flatMap((v:any)=>cms.galleries[galleryKey(id,'',v.size)]??moneyGiftBasePhotos(v.size))||[];const keys=new Set(catalog.filter(a=>a.role==='product'&&a.product.replace(/\s/g,'')===id.replace(/\s/g,'')).map(a=>galleryKey(a.product,a.style,a.size)));Object.keys(cms.galleries).filter(k=>JSON.parse(k)[0]===id.replace(/\s/g,'')).forEach(k=>keys.add(k));return [...keys].filter(k=>{const [,s,z]=JSON.parse(k);return(style===undefined||s===style.replace(/\s/g,''))&&(size===undefined||z===size)}).flatMap(k=>cms.galleries[k]??catalog.filter(a=>a.role==='product'&&galleryKey(a.product,a.style,a.size)===k));}
export function cover(label:string){if(label===moneyGiftId)return cms.covers[label]??gallery(label).find((im:any)=>product(label)?.variants.some((v:any)=>v.active&&v.size===im.size));return cms.covers[label]??representatives[label]??gallery(label)[0]}
export function pickupSlots(){return Array.from({length:48},(_,i)=>`${String(Math.floor(i/2)).padStart(2,'0')}:${i%2?'30':'00'}`).filter(t=>cms.settings.pickupAllDay||(t>=cms.settings.pickupStart&&t<=cms.settings.pickupEnd))}
export function readiness(data=cms){return [{label:'카카오톡 상담 링크 등록',ok:!!kakaoLinks(data.settings.kakao).chat},{label:'개인정보처리방침 · 운영 정보 확인',ok:data.settings.policiesConfirmed===true&&!!data.settings.privacy.trim()},{label:'이용약관·취소/환불 안내',ok:!!data.settings.terms.trim()&&!!data.settings.refund.trim()},{label:'DB·관리자 인증 서버',ok:live},{label:'결제 서비스',ok:data.settings.paymentsEnabled&&live}];}
async function imageFile(file:File,delivery=false){if(!delivery&&!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('JPG, PNG, WebP 사진만 추가할 수 있습니다.');if(file.size>20*1024*1024)throw Error('사진 한 장은 20MB 이하로 선택해주세요.');const uri=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(file)});const img=await new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('사진을 읽을 수 없습니다.'));i.src=uri});const scale=Math.min(1,1600/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d')!.drawImage(img,0,0,canvas.width,canvas.height);return {src:canvas.toDataURL('image/webp',.86),path:`upload-${crypto.randomUUID()}`,name:file.name};}

function Field({label,children}:any){return <label className="m-field"><span>{label}</span>{children}</label>}
function ProductPhotoMove({groups,onMove,disabled}:{
 groups:PhotoGroup[];onMove:(group:PhotoGroup)=>void;disabled:boolean;
}){
 const [target,setTarget]=useState<number>(-1);
 return <div className="m-field"><span>사진 분류 변경</span><select aria-label="이 사진을 옮길 분류" value={target} disabled={disabled} onChange={e=>setTarget(Number(e.target.value))}><option value={-1}>옮길 분류 선택</option>{groups.map((group,i)=><option key={group.id} value={i}>{group.label}</option>)}</select><button type="button" disabled={disabled||!groups[target]} onClick={()=>{if(groups[target]){onMove(groups[target]);setTarget(-1)}}}>이 분류로 이동</button></div>;
}
import {SearchEditor} from './search-editor'
export function AdminManager({showCustomer}:any){const [alertOrder,setAlertOrder]=useState<number|null>(null);const {ask,dialog:confirmationDialog}=useAdminConfirm();const bearSeason=useGraduationPick('');const current=useCMS();const [draft,setDraft]=useState<any>(()=>clone(cms));const [dirty,setDirty]=useState(false);const [tab,setTab]=useState('대시보드');const [productionView,setProductionView]=useState(false);const [productionRevision,setProductionRevision]=useState(0);const [selected,setSelected]=useState('꽃다발');const [filter,setFilter]=useState('전체');const [search,setSearch]=useState('');const [photoVariant,setPhotoVariant]=useState('');const [photoStyle,setPhotoStyle]=useState('');const [middle,setMiddle]=useState('전체');const [adding,setAdding]=useState(false);const [categoryStart,setCategoryStart]=useState('FLOWER');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [authorized,setAuthorized]=useState(!live);const [sessionReady,setSessionReady]=useState(!live);const [orders,setOrders]=useState<any[]>(()=>live?[]:getDemoOrders());const [orderError,setOrderError]=useState('');const [quotes,setQuotes]=useState<any[]>([]);const [quoteFees,setQuoteFees]=useState<any>({});const [paymentLink,setPaymentLink]=useState('');const [orderFilter,setOrderFilter]=useState('전체');const [orderDetail,setOrderDetail]=useState<any>(null);
 useEffect(()=>{if(!dirty)setDraft(clone(current))},[current]);
 useEffect(()=>{window.scrollTo({top:0,behavior:'auto'})},[tab]);
 const [entryDate,enter]=useState('');
 const desk=useDesk(api,live&&authorized&&session?.role!=='DRIVER',tab,productionRevision);
 const [setupPane,setup]=useState(live?'배송비':'매장 정보');
 const go=(t:string,d='')=>{
  if(session?.role==='DRIVER'&&t!=='오늘의 주문건')return;
  if(t==='관리자 권한'&&live&&session?.role!=='OWNER')return;
  if(t==='운영 설정')setup(live?'배송비':'매장 정보');enter(d);setSearch('');setTab(t);
  if(t==='오늘의 주문건')setProductionView(false);
  window.scrollTo(0,0)
 };
 useEffect(()=>{if(!live)return;api('/admin/session').then(async r=>{session=r;csrf=r.csrf;if(r.role==='DRIVER')setTab('오늘의 주문건');if(r.role!=='DRIVER')await loadAdminContent();setAuthorized(['OWNER','MANAGER','DRIVER'].includes(r.role))}).catch(()=>{}).finally(()=>setSessionReady(true))},[]);
 useEffect(()=>{const fn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',fn);return()=>window.removeEventListener('beforeunload',fn)},[dirty]);
 const draftRef=useRef(draft);draftRef.current=draft;const photoLock=useRef(false);
 const edit=(fn:(x:any)=>void)=>{setDraft((d:any)=>{const n=clone(d);fn(n);syncCategoryLabels(n);return n});setDirty(true);setMessage('')};
 const groups:any={...catalogGroups,...Object.fromEntries(categoryNodes(draft).filter(n=>!n.parent).map(n=>[n.code,n.name]))};
 
 const [catalogQuery,findProduct]=useState('');
 const chooseProduct=(id:string)=>{setSelected(id);setPhotoVariant('');setPhotoStyle('')};
 const browse=(g:string,c:string)=>{setFilter(g);setMiddle(c);chooseProduct('');findProduct('');setTab('상품')};
 const manageGroup=(g:string)=>{setCategoryStart(g==='전체'?'FLOWER':g);setTab('분류 관리')};
 const item=draft.products.find((p:any)=>p.id===selected);const patch=(v:any)=>edit(d=>Object.assign(d.products.find((p:any)=>p.id===selected),v));
 const report=(e:any)=>setMessage(e.message||'처리하지 못했습니다. 다시 시도해주세요.');
 const save=async()=>{const modified=draft.products.filter((p:any)=>JSON.stringify(p)!==JSON.stringify(cms.products.find((x:any)=>x.id===p.id)));const prices:string[]=[];
 for(const p of modified){
  const before=cms.products.find((x:any)=>x.id===p.id);
  for(const v of (p.variants||[])){
   const old=before?.variants?.find((x:any)=>x.id===v.id);
   if(old&&old.price!==v.price){
    const format=(v:any)=>v==null?'미정':Number(v).toLocaleString('ko-KR')+'원';
    prices.push([p.name,v.style,v.label||v.size].filter(Boolean).join(' ')+' '+format(old.price)+' → '+format(v.price))
   }
  }
 }
 if(!await ask('변경 내용을 저장하시겠습니까?','다른 메뉴에서 수정한 내용도 함께 적용됩니다.'+(prices.length?' 가격 변경 '+prices.length+'건 · '+prices.slice(0,5).join(' / ')+(prices.length>5?' 외':''):'')+(modified.length?' 상품 정보 '+modified.length+'건 · '+modified.slice(0,4).map((p:any)=>p.name).join(', ')+(modified.length>4?' 외':''):'' ),'네, 저장합니다'))return;setBusy(true);try{await saveCMS(draft,`${tab} 수정`);setDraft(clone(cms));setDirty(false);setMessage('저장했습니다.')}catch(e){report(e)}finally{setBusy(false)}};
 const addPaymentNow=async(entry:any)=>{
  if(photoLock.current||busy)throw Error('저장 중이에요. 잠시 후 다시 시도해 주세요.');
  photoLock.current=true;
  setBusy(true);
  try{
   const next=clone(cms);
   next.privatePayments??=[];
   if(next.privatePayments.some((p:any)=>p.id===entry.id))throw Error('이미 등록한 항목입니다. 목록을 확인해 주세요.');
   next.privatePayments.unshift(entry);
   const saved=await saveCMS(next,'개인결제창 등록');
   const row=saved.privatePayments?.find((p:any)=>p.id===entry.id);
   if(!row?.active)throw Error('등록 결과를 확인하지 못했어요. 목록을 다시 확인해 주세요.');
   const merged=clone(draftRef.current);
   merged.privatePayments??=[];
   if(!merged.privatePayments.some((p:any)=>p.id===row.id))merged.privatePayments.unshift(clone(row));
   merged.revision=saved.revision;
   merged.audit=clone(saved.audit||[]);
   draftRef.current=merged;
   setDraft(merged);
   setMessage('');
  }finally{photoLock.current=false;setBusy(false)}
 };
 const onPhotoVisibility=async(entry:any,image:any,visible:boolean)=>{if(photoLock.current||busy)return;photoLock.current=true;setBusy(true);try{const before=syncCategoryLabels(clone(cms)),next=clone(cms),row={...clone(entry),status:visible?'published':'draft',privacyChecked:visible||!!entry.privacyChecked,permissionConfirmed:visible||!!entry.permissionConfirmed};if(!image)throw Error('공개할 사진을 먼저 등록해주세요.');next.reviewFeed??=[];const index=next.reviewFeed.findIndex((p:any)=>p.id===row.id);if(index<0)next.reviewFeed.push(row);else next.reviewFeed[index]=row;next.covers[row.imageKey]=clone(image);await saveCMS(next,visible?'제작사진 공개 ON':'제작사진 공개 OFF');const merged=clone(draftRef.current),saved=cms.reviewFeed.find((p:any)=>p.id===row.id),i=(merged.reviewFeed||[]).findIndex((p:any)=>p.id===row.id);merged.reviewFeed??=[];if(i<0)merged.reviewFeed.push(clone(saved));else merged.reviewFeed[i]=clone(saved);merged.covers[row.imageKey]=clone(cms.covers[row.imageKey]);merged.revision=cms.revision;merged.audit=clone(cms.audit);syncCategoryLabels(merged);for(const key of Object.keys(cms))if(!['reviewFeed','covers','revision','audit'].includes(key)&&JSON.stringify(merged[key])===JSON.stringify(before[key]))merged[key]=clone(cms[key]);draftRef.current=merged;setDraft(merged);setDirty(JSON.stringify(merged,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v)!==JSON.stringify(cms,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v));setMessage(visible?'고객페이지에 사진을 공개했습니다.':'사진을 비공개로 변경했습니다.')}catch(e){report(e)}finally{photoLock.current=false;setBusy(false)}};
 const leave=()=>{if(dirty&&!confirm('저장하지 않은 변경이 있습니다. 고객 화면으로 이동할까요?'))return;showCustomer()};
 const upload=async(files:FileList|null,apply:(images:any[])=>void)=>{if(!files?.length)return;setBusy(true);try{const images=[];for(const f of Array.from(files))images.push(await imageFile(f));apply(images);setMessage('사진을 준비했습니다. 저장하면 고객 화면에 적용됩니다.')}catch(e){report(e)}finally{setBusy(false)}};
 const loadOrders=async()=>{if(!live)return;setOrderError('');try{const r=await api('/admin/orders');setOrders(r.orders);setQuotes(r.quotes||[])}catch(e:any){setOrderError(e.message)}};
 useEffect(()=>{if(tab==='오늘의 주문건'&&authorized)loadOrders()},[tab,authorized]);
 useEffect(()=>{if(live)return;localRead('preview-orders').then(async rows=>{const next=ensureTodayDemoOrders(Array.isArray(rows)?rows:getDemoOrders(),cms.products);setDemoOrders(next);setOrders(next);await localPut('preview-orders',next)}).catch(report)},[]);
 async function transition(order:any,status:string){if(!live){if(status==='DELIVERED'&&!order.deliveryPhoto){setMessage('배송사진을 먼저 등록해주세요.');return false;}const updated={...order,status,allowedTransitions:status==='IN_PRODUCTION'?[order.fulfillment==='픽업'?'PICKED_UP':'DELIVERED']:[]};const next=orders.map(o=>o.id===order.id?updated:o);try{await localPut('preview-orders',next)}catch(e){report(e);return false;}setDemoOrders(next);setOrders(next);window.dispatchEvent(new Event('dfds-delivery-photos'));setOrderDetail(updated);setMessage(status==='IN_PRODUCTION'?'제작 중으로 되돌렸습니다.':'예시 주문을 완료했습니다. 실제 결제·발송은 발생하지 않습니다.');return true;}if(status==='CANCELLED'&&!confirm('주문을 취소하고 결제 전액의 취소를 결제사에 요청할까요? 실제 환불이 진행됩니다.'))return false;try{let current=order;if(order.status==='NEW'&&['PICKED_UP','DELIVERED'].includes(status)){const first=await api(`/admin/orders/${encodeURIComponent(order.id)}/status`,'PATCH',{status:'IN_PRODUCTION',expectedVersion:order.version});current=first.order;}const r=await api(`/admin/orders/${encodeURIComponent(order.id)}/status`,'PATCH',{status,expectedVersion:current.version});setOrderDetail(r.order);desk.reload();await loadOrders();window.dispatchEvent(new Event('dfds-delivery-photos'));return true}catch(e){report(e);await loadOrders();return false}}
 const uploadOrderPhoto=async(order:any,file:File)=>{try{const photo=await imageFile(file,true);if(!live){const n={...order,deliveryPhoto:photo.src};setOrderDetail(n);const next=orders.map(o=>o.id===n.id?n:o);await localPut('preview-orders',next);setDemoOrders(next);setOrders(next);window.dispatchEvent(new Event('dfds-delivery-photos'));setMessage('배송사진을 등록했습니다. 배송완료 후 제작사진 모아보기에서 공개용으로 준비할 수 있습니다.');return;}const r=await api(`/admin/orders/${encodeURIComponent(order.id)}/photo`,'PUT',{image:photo.src,expectedVersion:order.version});if(!r.order)throw Error('등록 결과를 확인할 수 없습니다. 새로고침 후 확인해주세요.');setOrderDetail((current:any)=>current?.id===order.id?r.order:current);await loadOrders()}catch(e){report(e);throw e}};
 if(!sessionReady)return <div className="m-login">관리자 인증을 확인하고 있습니다.</div>;
 if(!authorized)return <AdminLogin onLogin={async input=>{const r=await api('/admin/login','POST',input);session=r;csrf=r.csrf;if(r.role==='DRIVER')setTab('오늘의 주문건');if(r.role!=='DRIVER')await loadAdminContent();setAuthorized(['OWNER','MANAGER','DRIVER'].includes(r.role))}}/>;
 return <div className={'manager manager-readable desk-shell'+(tab==='오늘의 주문건'?' manager-today':'')}>{confirmationDialog}<DeskNav tab={tab} role={session?.role||'OWNER'} live={live} go={go} leave={leave} logout={async()=>{if(dirty&&!confirm('저장하지 않은 변경을 두고 로그아웃할까요?'))return;await api('/admin/logout','POST');setAuthorized(false);csrf=''}} desk={desk}/><div className="m-workspace" data-page={tab}><header className="m-header"><div><small>{sections.find(g=>g.includes(tab))?.[0]}</small><h1>{tab==='대시보드'?'오늘의 매장':label(tab)}</h1></div>{(dirty||busy)&&<div className={'m-actions'+(dirty?' m-actions-dirty':'')}><span>{dirty?'저장하지 않은 변경 있음':'모든 변경 저장됨'}</span><button disabled={!dirty||busy} onClick={()=>{if(confirm('저장 전 변경을 취소할까요?')){setDraft(clone(cms));setDirty(false)}}}>변경 취소</button><button className="m-primary" disabled={!dirty||busy} onClick={save}>{busy?'처리 중…':'저장하고 적용'}</button></div>}</header>{session?.role!=='DRIVER'&&<DeskLinks tab={tab} go={go}/>}{session?.role!=='DRIVER'&&<AdminOrderAlerts compact={tab!=='주문 알림'} onOrdersChanged={()=>{desk.reload();if(tab==='오늘의 주문건')loadOrders()}} api={api} live={live} settingsOpen={tab==='주문 알림'} onSettings={()=>setTab('주문 알림')} onInspect={setAlertOrder}/>} {alertOrder!==null&&<ReservationDetail reservation={{id:alertOrder}} live={live} api={api} products={draft.products} role={session?.role} onChanged={()=>{void loadOrders();setProductionRevision(value=>value+1)}} onClose={()=>setAlertOrder(null)}/>}{(message||storageError)&&<div className="m-toast" role="status">{message||storageError}</div>}
{tab==='대시보드'&&live&&session?.role!=='DRIVER'&&<DeskHome desk={desk} go={go} inspect={setAlertOrder} reserve={(d:string)=>go('예약',d)} produce={()=>{go('오늘의 주문건');setProductionView(true)}}/>}
{tab==='장보기'&&live&&<Shopping api={api}/>}
{tab==='구글 통계'&&<AdminGoogleStatistics api={api} live={live}/>}
{['대시보드','예약','휴무 설정','고객','알림','통계','관리자 권한','변경 기록'].includes(tab)&&<AdminOperations key={tab+entryDate} initialDay={entryDate} onRefresh={desk.reload} tab={tab} api={api} live={live} role={session?.role||'OWNER'} userId={session?.id||1} onTab={setTab} draft={draft} edit={edit}/>}
{tab==='상세 콘텐츠'&&<MonthlyOrchidEditor draft={draft} edit={edit} upload={upload} busy={busy}/>}{['사이즈 안내','제작사진 모아보기','상세 콘텐츠'].includes(tab)&&<ContentTools onPhotoVisibility={onPhotoVisibility} live={live} api={api} tab={tab} draft={draft} edit={edit} upload={upload} busy={busy} onPhotos={(id:string,style:string,size:string)=>{findProduct('');setTab('사진');setSelected(id);setFilter(draft.products.find((p:any)=>p.id===id)?.group||'전체');setMiddle(productCategory(draft.products.find((p:any)=>p.id===id))?.code||'전체');setPhotoStyle(style);setPhotoVariant(draft.products.find((p:any)=>p.id===id)?.variants.find((v:any)=>v.style===style&&v.size===size)?.id||'')}} baseGallery={(id:string,style:string,size:string)=>{const key=galleryKey(id,style,size);return draft.galleries[key]??baseGallery(id,style,size)}}/>}
{tab==='배송 카카오 알림'&&<AdminDeliveryNotifications api={api} live={live}/>}
{tab==='개인고객결제창'&&<AdminPrivatePayments draft={draft} edit={edit} busy={busy} create={addPaymentNow} read={readPaymentStates}/>}
{session?.role!=='DRIVER'&&<WorkSwitch tab={tab} go={(t:string)=>{if(t==='분류 관리')manageGroup(filter);else if(t!==tab){if(tab==='분류 관리'){setFilter('전체');setMiddle('전체');findProduct('')}go(t)}}}/>}
{tab==='분류 관리'&&<><GroupIndex products={draft.products} groups={groups} category={productCategory} active={categoryStart} visit={browse} manage={(g:string)=>{setCategoryStart(g);requestAnimationFrame(()=>document.getElementById('cw-structure')?.scrollIntoView())}}/>
<div className="cw-struct" id="cw-structure"><h2>분류 구조 편집</h2><CategoryManager key={categoryStart} draft={draft} edit={edit} upload={upload} initialGroup={categoryStart} onAddProduct={(group:string,code:string)=>{browse(group,code);setAdding(true)}}/></div></>}
{(tab==='상품'||tab==='사진')&&<>{adding&&<NewProductDialog data={draft} categoryCode={middle==='전체'?undefined:middle} group={filter} products={draft.products} onClose={()=>setAdding(false)} onCreate={(p:any)=>{edit(d=>{d.products.push(p);syncCategoryLabels(d)});findProduct('');setSelected(p.id);setFilter(p.group);setMiddle(p.categoryCode||'전체');setPhotoVariant('');setPhotoStyle('');setAdding(false)}}/>}<ProductFinder tab={tab} products={draft.products} query={catalogQuery} search={findProduct} group={filter} middle={middle} selected={selected}
 groups={groups} category={productCategory} thumb={(p:any)=>(draft.covers[p.id]??cover(p.id))?.src}
 select={chooseProduct} filter={(g:string,c:string)=>{setFilter(g);setMiddle(c);chooseProduct('')}}
 add={()=>{if(filter!=='전체'&&!categoryChoices(draft).some(c=>c.group===filter&&c.code!==filter)){manageGroup(filter);setMessage('먼저 이 메뉴에 2차 상품 종류를 추가해주세요.')}else setAdding(true)}}>{item&&<section className="m-panel m-editor"><CatalogBreadcrumb product={item} variant={item.variants.find((v:any)=>v.id===photoVariant)}/><div className="m-editor-title"><h2>{item.name}</h2><span className="m-chip">{item.active?'공개':'숨김'}</span></div>{tab==='상품'?<><details className="cw-fold"><summary>기본 정보 · 공개 및 수령 설정</summary><div className="m-columns"><Field label="상품 이름"><input value={item.name} onChange={e=>patch({name:e.target.value})}/></Field><Field label="판매 방식"><select value={item.mode} onChange={e=>patch({mode:e.target.value})}><option value="order">가격 선택 후 주문</option><option value="consult">카카오톡 상담</option></select></Field></div>{item.custom&&<Field label="상품 분류"><select value={item.categoryCode} onChange={e=>{const c=categoryChoices(draft).find(c=>c.code===e.target.value);if(c)edit(d=>{const p=d.products.find((p:any)=>p.id===selected);p.categoryCode=c.code;p.group=c.group;delete p.categoryLabels;delete p.groupName;syncCategoryLabels(d)});if(c){setFilter(c.group);setMiddle(c.code);findProduct('')}}}>{categoryChoices(draft).map(c=><option key={c.code} value={c.code}>{groups[c.group]} › {c.label}</option>)}</select></Field>}<Field label="상품 설명"><textarea value={item.description} onChange={e=>patch({description:e.target.value})}/></Field><div className="m-checks"><label><input type="checkbox" checked={item.active} onChange={e=>patch({active:e.target.checked})}/>고객에게 상품 표시</label><label><input type="checkbox" checked={item.pickup} onChange={e=>patch({pickup:e.target.checked})}/>픽업 가능</label><label><input type="checkbox" checked={item.delivery} onChange={e=>patch({delivery:e.target.checked})}/>배송 가능</label></div></details><h3>{item.id===moneyGiftId?'선물 구성 · 고객 노출 설정':'사이즈·스타일별 가격'}</h3><p className="m-help">{item.id===moneyGiftId?'모든 구성은 카카오톡 상담으로 연결됩니다. 부채형·당기는 형태는 사진을 등록한 뒤 노출을 켜주세요.':'가격을 비우면 결제 대신 가격 확인을 안내합니다.'+(item.id==='꽃다발'?' S 꽃다발은 픽업 전용입니다.':'')}</p><PriceRows key={item.id} item={item} previous={cms.products.find((p:any)=>p.id===item.id)} special={item.id===moneyGiftId}
 update={(i:number,change:any)=>edit(d=>Object.assign(d.products.find((p:any)=>p.id===selected).variants[i],change))}
 count={(v:any)=>(draft.galleries[galleryKey(item.id,v.style||'',v.size)]??baseGallery(item.id,v.style||'',v.size)).length}
 pictures={(v:any)=>{setPhotoVariant(v.id);setPhotoStyle(v.style||'');setTab('사진')}}/>{item.group==='PLANT'&&!['동양난','서양난'].includes(item.id)&&<button onClick={()=>patch({variants:[...item.variants,{id:crypto.randomUUID(),style:'',size:'SIZE_'+Date.now(),label:'새 사이즈',price:null,active:true}]})}>+ 사이즈 추가</button>}</>:<><VariantPicker item={item} value={photoVariant} style={photoStyle} onChange={setPhotoVariant} onStyleChange={(style:string)=>{setPhotoStyle(style);setPhotoVariant('')}}/><p className="m-help">선택한 스타일과 사이즈에만 적용됩니다. 대표로 지정해도 다른 사이즈 사진으로 섞이지 않습니다.</p>{(()=>{const variant=item.variants.find((v:any)=>v.id===photoVariant);const id=item.id,style=variant?.style||photoStyle,size=variant?.size||'';const key=galleryKey(id,style,size);const imgs=draft.galleries[key]??baseGallery(id,style,size);const setImages=(images:any[])=>edit(d=>d.galleries[key]=images);const rep=draft.covers[id]??cover(id);const photoGroups=productPhotoGroups(item.variants).filter(group=>galleryKey(id,group.style,group.size)!==key);return <><div className="m-cover"><b>상품 목록 대표사진</b>{rep&&<img src={rep.src} alt="현재 대표사진"/>}<label className="m-upload">대표사진 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,imgs=>edit(d=>d.covers[id]=imgs[0]))}/></label></div><div className="cw-scope"><strong>{[item.name,style,size].filter(Boolean).join(" · ")}{!size?" · 공통":""}</strong><span>{imgs.length}장</span></div><button type="button" onClick={()=>setTab('상품')}>‹ 이 상품 가격 보기</button> <label className="m-upload">＋ 여기에 사진 추가<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={e=>{const f=e.target.files;upload(f,newImages=>setImages([...imgs,...newImages.map(im=>({...im,product:id,style:style.replace(/\s/g,''),size,role:'product'}))]));e.target.value=''}}/></label>{photoGroups.length>0&&<p className="m-help">사진을 공통에 한 번에 올린 뒤, 각 사진에서 스타일·사이즈·구성을 골라 옮길 수 있어요. 저장하고 적용을 눌러 반영하세요.</p>}{['꽃다발','꽃바구니'].includes(id)&&style&&size&&<p className="m-help">이 스타일·사이즈에서 고정할 대표사진은 최대 3장입니다. 공개 확인된 새 제작사진은 고정 사진 뒤에 이어집니다. 상품 대표 지정은 상품 목록용 사진입니다.</p>}<AdminPhotoGrid resetKey={key}>{imgs.map((im:any,i:number)=>({im,i})).reverse().map(({im,i}:any)=><article key={im.path}><img src={im.src} alt={`${item.name} ${size} ${i+1}`}/><span>{i+1} · {size||'공통'}</span><div><button disabled={i===0} onClick={()=>{const a=[...imgs];[a[i-1],a[i]]=[a[i],a[i-1]];setImages(a)}} aria-label="사진 앞으로">←</button><button disabled={i===imgs.length-1} onClick={()=>{const a=[...imgs];[a[i+1],a[i]]=[a[i],a[i+1]];setImages(a)}} aria-label="사진 뒤로">→</button><button onClick={()=>edit(d=>d.covers[id]=im)}>{rep?.src===im.src?'✓ 목록 대표':'목록 대표 지정'}</button>{['꽃다발','꽃바구니'].includes(id)&&style&&size&&<button onClick={()=>{const pins=pinnedPhotoKeys(imgs),key=photoIdentity(im);if(!pins.has(key)&&pins.size>=3){setMessage('앞에 고정할 대표사진은 최대 3장입니다. 먼저 다른 사진의 고정을 해제해주세요.');return}if(pins.has(key))pins.delete(key);else pins.add(key);setImages(imgs.map((p:any)=>({...p,pinned:pins.has(photoIdentity(p))})))}}>{pinnedPhotoKeys(imgs).has(photoIdentity(im))?'앞에 고정됨 · 해제':'대표사진 앞에 고정'}</button>}<button onClick={()=>{if(confirm('이 분류에서 사진을 제거할까요? 원본 파일은 삭제하지 않습니다.'))setImages(imgs.filter((_:any,j:number)=>j!==i))}}>사진 제거</button></div><label className="m-replace">사진 교체<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files,images=>{const a=[...imgs];a[i]={...images[0],product:id,style:style.replace(/\s/g,''),size,role:'product'};setImages(a)})}/></label>{photoGroups.length>0&&<ProductPhotoMove groups={photoGroups} disabled={busy} onMove={group=>{
 const destinationKey=galleryKey(id,group.style,group.size);
 const destination=(d:any)=>d.galleries[destinationKey]??baseGallery(id,group.style,group.size);
 if(!moveProductPhoto(id,imgs,destination(draft),im,group)){setMessage('이 사진을 옮길 수 없습니다. 분류의 사진을 다시 확인해주세요.');return}
 edit(d=>{
  const current=d.galleries[key]??baseGallery(id,style,size);
  const previousDestination=destination(d);
  const moved=moveProductPhoto(id,current,previousDestination,im,group);
  if(!moved)return;
  d.galleries[key]=moved.source;
  if(moved.destination!==previousDestination)d.galleries[destinationKey]=moved.destination;
 });
 setMessage(group.label+' 분류로 옮겼습니다. 저장하고 적용을 눌러주세요.');
 }}/>}</article>)}</AdminPhotoGrid>{!imgs.length&&<p className="m-empty">이 분류에는 사진이 없습니다. 위의 사진 추가 버튼으로 등록하세요.</p>}</>})()}</>}</section>}</ProductFinder></>}
{tab==='크리스마스'&&<ChristmasAdmin draft={draft} busy={busy} edit={edit}/>}
{tab==='베스트셀러'&&<AdminBestsellers draft={draft} busy={busy} apiBase={apiBase} live={live} onChange={(group,keys)=>edit(d=>{d.bestsellerOrder={...d.bestsellerOrder,[group]:keys}})}/>}
{tab==='문구'&&<><div className="m-panel"><details className="cw-fold" open><summary>첫 화면</summary><Field label="메인 제목"><textarea value={draft.home.headline} onChange={e=>edit(d=>d.home.headline=e.target.value)}/></Field><Field label="메인 소개"><textarea value={draft.home.intro} onChange={e=>edit(d=>d.home.intro=e.target.value)}/></Field><h3>스타일 소개</h3>{['대전꽃백화점 스타일','바이닐 스타일'].map(style=><Field key={style} label={style}><textarea value={draft.styles[style]??(window as any).__dfdsStyleDescriptions?.[style]??''} onChange={e=>edit(d=>d.styles[style]=e.target.value)}/></Field>)}</details><details className="cw-fold"><summary>메인·분류·프로필 사진</summary><div className="m-media-grid">{catalog.filter(a=>['hero','profile','category'].includes(a.role)).map(a=><article key={a.path}><img src={(draft.covers[a.path]??a).src} alt={a.product||a.path}/><span>{a.product||a.path.split('/').pop()}</span><label className="m-replace">사진 교체<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files,imgs=>edit(d=>d.covers[a.path]=imgs[0]))}/></label></article>)}</div></details></div><section className="m-panel"><details className="cw-fold"><summary>개인고객결제창</summary><Field label="개인고객결제창 제목"><textarea value={draft.settings.privatePaymentTitle??privatePaymentCopy.title} onChange={e=>edit(d=>d.settings.privatePaymentTitle=e.target.value)}/></Field><Field label="개인고객결제창 소개"><textarea value={draft.settings.privatePaymentIntro??privatePaymentCopy.intro} onChange={e=>edit(d=>d.settings.privatePaymentIntro=e.target.value)}/></Field><div className="m-cover"><img src={draft.covers['개인결제창 메뉴']?.src||'/api/media/public/seed/private-payment-s-v1.png'} alt="개인결제창 S 아이콘"/><label className="m-upload">S 아이콘 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,images=>edit(d=>d.covers['개인결제창 메뉴']=images[0]))}/></label></div><p className="m-help">개인고객결제창 메뉴에서 결제명과 금액을 등록합니다. 고객이 비밀번호를 입력하고 토스에서 결제할 수 있습니다.</p></details></section><section className="m-panel"><details className="cw-fold"><summary>프리저브드 플라워</summary><Field label="프리저브드 제목"><input value={draft.sections.PRESERVED.title} onChange={e=>edit(d=>d.sections.PRESERVED.title=e.target.value)}/></Field><Field label="프리저브드 준비 중 안내"><textarea value={draft.sections.PRESERVED.message} onChange={e=>edit(d=>d.sections.PRESERVED.message=e.target.value)}/></Field><Field label="프리저브드 공개 후 소개"><textarea value={draft.sections.PRESERVED.body} onChange={e=>edit(d=>d.sections.PRESERVED.body=e.target.value)}/></Field><p className="m-help">사진 교체와 준비 중·공개 상태는 메뉴 공개에서 설정할 수 있습니다.</p></details></section><section className="m-panel"><details className="cw-fold"><summary>화면별 제목·설명</summary><input placeholder="수정할 문구 검색" aria-label="문구 검색" value={search} onChange={e=>setSearch(e.target.value)}/>{Object.entries(draft.copy).filter(([key,value])=>key.includes(search)||String(value).includes(search)).map(([key,value])=><Field label={key} key={key}><textarea value={String(value)} onChange={e=>edit(d=>d.copy[key]=e.target.value)}/></Field>)}</details></section></>}
{tab==='메뉴 공개'&&<div className="m-columns">{['WEDDING','CEREMONY','PRESERVED'].map(id=><section className="m-panel" key={id}><h2>{groups[id]}</h2><Field label="고객 화면 상태"><select value={draft.sections[id].status} onChange={e=>edit(d=>d.sections[id].status=e.target.value)}><option value="preparing">준비 중 — 주문 차단</option><option value="open">공개</option></select></Field><Field label="제목"><input value={draft.sections[id].title} onChange={e=>edit(d=>d.sections[id].title=e.target.value)}/></Field><Field label="준비 중 안내문"><textarea value={draft.sections[id].message} onChange={e=>edit(d=>d.sections[id].message=e.target.value)}/></Field><Field label="공개 후 상세 소개"><textarea value={draft.sections[id].body} onChange={e=>edit(d=>d.sections[id].body=e.target.value)}/></Field>{id==='PRESERVED'&&<><h3>프리저브드 사진</h3><label className="m-upload">메뉴 D 아이콘 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,images=>edit(d=>d.covers['프리저브드 메뉴']=images[0]))}/></label><label className="m-upload">대표사진 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files,images=>edit(d=>d.covers['프리저브드']=images[0]))}/></label>{draft.covers['프리저브드']&&<div className="m-cover"><img src={draft.covers['프리저브드'].src} alt="프리저브드 대표사진"/><button onClick={()=>edit(d=>delete d.covers['프리저브드'])}>대표사진 제거</button></div>}<label className="m-upload">제작사진 추가<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={e=>upload(e.target.files,images=>edit(d=>{const k=galleryKey('프리저브드');d.galleries[k]=[...(d.galleries[k]||[]),...images]}))}/></label><div className="m-media-grid">{(draft.galleries[galleryKey('프리저브드')]||[]).map((im:any,i:number)=><article key={im.path}><img src={im.src} alt={'프리저브드 '+(i+1)}/><button onClick={()=>edit(d=>d.galleries[galleryKey('프리저브드')].splice(i,1))}>사진 제거</button></article>)}</div><p className="m-help">현재는 소개·상담형입니다. 가격과 상품 구성을 확정하기 전에는 결제를 열지 않습니다.</p></>}<p className="m-help">준비 중일 때는 직접 진입과 상황별 추천·예산 검색의 주문 경로가 함께 차단됩니다.</p></section>)}</div>}
{tab==='오늘의 주문건'&&session?.role!=='DRIVER'&&<div className="production-switch" role="group" aria-label="오늘 주문 보기 방식">
 <button type="button" aria-pressed={!productionView} onClick={()=>setProductionView(false)}>주문 목록</button>
 <button type="button" aria-pressed={productionView} onClick={()=>setProductionView(true)}>오늘 제작표</button>
</div>}
{tab==='오늘의 주문건'&&productionView&&session?.role!=='DRIVER'&&<AdminProductionToday key={productionRevision} api={api} live={live} onOrder={setAlertOrder}/>}
{tab==='오늘의 주문건'&&(!productionView||session?.role==='DRIVER')&&<section className="m-panel manager-today-orders"><>{quotes.some(q=>q.date===storeToday())&&<details className="ot-quotes"><summary>배송비 확인 {quotes.filter(q=>q.date===storeToday()).length}건</summary>{quotes.filter(q=>q.date===storeToday()).map(q=><div className="m-order" key={q.id}><b>{q.product} · {q.customerName}</b><span>{q.address} · {q.date} {q.time}</span><a href={'tel:'+q.phone}>{q.phone}</a><p className="m-help">기본 배송비 {Number(q.baseFee).toLocaleString()}원{q.zoneLabel?' · 선택 지역: '+q.zoneLabel:''} · 실제 주소를 확인해주세요.</p><Field label="지역별 추가금 (원)"><input type="number" min="0" value={quoteFees[q.id]??(q.fee===null?q.suggestedAdditionalFee:q.fee-q.baseFee)??''} onChange={e=>setQuoteFees({...quoteFees,[q.id]:e.target.value})}/></Field><p className="m-help">확정할 배송비: {(()=>{const extra=quoteFees[q.id]??(q.fee===null?q.suggestedAdditionalFee:q.fee-q.baseFee);return extra===null||extra===undefined||extra===''?'추가금 입력 필요':(Number(q.baseFee)+Number(extra)).toLocaleString()+'원'})()}</p><button onClick={async()=>{try{const raw=quoteFees[q.id]??(q.fee===null?q.suggestedAdditionalFee:q.fee-q.baseFee);if(raw===''||raw===null||raw===undefined)throw Error('실제 주소 확인 후 지역 추가금을 입력해주세요. 추가금이 없으면 0원을 입력하세요.');const r=await api(`/admin/quotes/${q.id}/confirm`,'POST',{additionalFee:Number(raw)});setPaymentLink(r.paymentLink);await loadOrders()}catch(e){report(e)}}}>배송비 확정 · 결제 링크 만들기</button></div>)}</details>}{paymentLink&&<div className="m-panel"><p>고객에게 전달할 결제 링크입니다. 자동 발송되지는 않습니다.</p><input readOnly value={paymentLink}/><button onClick={()=>navigator.clipboard.writeText(paymentLink).then(()=>setMessage('결제 링크를 복사했습니다.')).catch(()=>setMessage('링크를 선택해 복사해주세요.'))}>링크 복사</button></div>}<AdminOrderTimeline api={api} onMoved={(change:any)=>{
 const merge=(o:any)=>o?.id===change.id?{...o,...change}:o;
 setOrders((prev:any[])=>prev.map(merge));
 setOrderDetail((current:any)=>current?.id===change.id&&change.requestedDate!==storeToday()?null:merge(current));
 setProductionRevision(n=>n+1);
 setMessage('일정을 변경했습니다. '+change.requestedDate.replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$1년 $2월 $3일')+' '+change.requestedTime);
 void loadOrders();
}} onRefresh={loadOrders} onCalendar={session?.role!=='DRIVER'?()=>go('예약'):undefined} orders={orders} detail={orderDetail} setDetail={setOrderDetail} transition={transition} onPhoto={uploadOrderPhoto} error={orderError} live={live}/></></section>}
{tab==='운영 설정'&&<><div className="cw cw-tabs">{(live?['배송비','매장 정보','고객 고지']:['매장 정보','고객 고지']).map(t=><button key={t} aria-pressed={setupPane===t} onClick={()=>setup(t)}>{t}</button>)}</div>
{live&&<div hidden={setupPane!=='배송비'} className="cw-pane"><DongFees api={api}/></div>}
<section hidden={setupPane!=='매장 정보'} id="ds-contact" className="m-panel cw-pane">{bearSeason&&<><h2>졸업 시즌 옵션</h2><BearOption admin checked={draft.settings.graduationBearEnabled!==false} onChange={value=>edit(d=>{d.settings.graduationBearEnabled=value})}/><p className="m-help">품절 시 체크를 해제하고 ‘저장하고 적용’을 눌러 주세요. 기존 주문은 유지됩니다.</p></>}<SearchEditor data={draft} edit={edit}/><h2>수령·연락처·연결</h2><div className="m-columns">{[['phone','매장 전화번호'],['hours','영업시간 안내'],['pickupStart','픽업 시작'],['pickupEnd','픽업 마감']].map(([k,l])=><Field key={k} label={l}><input type={k.startsWith('pickup')?'time':'text'} step={k.startsWith('pickup')?1800:undefined} value={draft.settings[k]} onChange={e=>edit(d=>d.settings[k]=e.target.value)}/></Field>)}</div><label className="m-check"><input type="checkbox" checked={draft.settings.pickupAllDay} onChange={e=>edit(d=>d.settings.pickupAllDay=e.target.checked)}/>24시간 픽업 허용</label><details className="cw-fold"><summary>기존 배송비 확인 요청 설정</summary><Field label="기본 배송비 (원)"><input type="number" min="0" value={deliveryPricing(draft.settings).baseFee} onChange={e=>edit(d=>d.settings.deliveryPricing.baseFee=Number(e.target.value))}/></Field><p className="m-help">기존 배송비 확인 요청에서 사용하는 설정입니다. 신규 온라인 배송 주문에는 위 배송비 관리에서 저장한 동별 요금표가 적용됩니다. 화환은 아래의 별도 배송비 설정을 사용합니다.</p>{deliveryPricing(draft.settings).zones.map((z,i)=><div className="m-delivery-zone" key={z.id}><Field label="지역 이름 (시·구·동)"><input value={z.label} placeholder="예: 대전 동구 가오동" onChange={e=>edit(d=>d.settings.deliveryPricing.zones[i].label=e.target.value)}/></Field><Field label="지역 추가금 (원)"><input type="number" min="0" placeholder="미정 · 확인 후 안내" value={z.additionalFee??''} onChange={e=>edit(d=>d.settings.deliveryPricing.zones[i].additionalFee=e.target.value===''?null:Number(e.target.value))}/></Field><button onClick={()=>edit(d=>d.settings.deliveryPricing.zones.splice(i,1))}>지역 삭제</button></div>)}<button onClick={()=>edit(d=>d.settings.deliveryPricing.zones.push({id:crypto.randomUUID(),label:'',additionalFee:null}))}>＋ 배송 지역 추가</button><Field label="배송비 안내"><textarea value={draft.settings.deliveryNote} onChange={e=>edit(d=>d.settings.deliveryNote=e.target.value)}/></Field>{[['kakao','카카오톡 채널 상담 URL'],['naver','네이버 매장정보 URL'],['naverReview','네이버 리뷰 URL'],['naverDirections','네이버 지도·길찾기 URL']].map(([k,l])=><Field key={k} label={l}><input type="url" placeholder="https://" value={draft.settings[k]} onChange={e=>edit(d=>d.settings[k]=e.target.value)}/></Field>)}<Field label="화환 배송비 (원 · 비워두면 결제 차단)"><input type="number" min="0" max="1000000" value={draft.settings.wreathDeliveryFee??''} onChange={e=>edit(d=>d.settings.wreathDeliveryFee=e.target.value===''?null:Number(e.target.value))}/></Field></details><details className="cw-fold"><summary>맞춤 주문 취소 기준 · 검토안</summary><p className="m-help">아래 내용은 고객 화면에 노출되지 않습니다. 적용 대상과 공제율의 법적 유효성, 별도 고지·동의 절차를 검토한 뒤 확정해야 합니다. 현재 자동 환불 공제에는 사용하지 않습니다.</p><Field label="내부 취소 기준 검토안"><textarea rows={8} value={draft.settings.customRefundDraft||''} onChange={e=>edit(d=>d.settings.customRefundDraft=e.target.value)}/></Field></details></section><section className="m-panel cw-pane" hidden={setupPane!=='고객 고지'}><h2>고객 고지</h2><p className="m-help">픽업 09:00–21:00, 대전 동별 배송비, 도착시간 전후 약 30분 안내를 반영했습니다. 개인정보처리방침은 보호책임자·실제 처리업체·국외 이전·시행일 확인 후 확정해주세요. 회원 생년월일 전체를 필수로 받는 목적도 확인이 필요합니다.</p><label className="m-check"><input type="checkbox" checked={draft.settings.policiesConfirmed===true} onChange={e=>edit(d=>d.settings.policiesConfirmed=e.target.checked)}/>실제 운영 정보와 개인정보 처리업체를 확인하고 고지문을 확정했습니다.</label>{[['terms','이용약관'],['privacy','개인정보처리방침'],['orderPrivacy','주문 개인정보 수집·이용 안내'],['refund','취소·환불 안내']].map(([k,l])=><Field label={l} key={k}><textarea rows={8} placeholder="실제 운영 정책과 처리업체 확정 후 입력해주세요." value={draft.settings[k]} onChange={e=>edit(d=>{d.settings[k]=e.target.value;d.settings.policiesConfirmed=false})}/></Field>)}</section></>}
{tab==='연동·오픈 준비'&&<section className="m-panel"><h2>카카오톡 연결</h2><p>상담 버튼은 1:1 채팅창으로, 채널 추가 버튼은 채널 홈으로 연결됩니다.</p><div className="m-actions">{kakaoLinks(draft.settings.kakao).chat&&<a href={kakaoLinks(draft.settings.kakao).chat} target="_blank" rel="noopener noreferrer">상담창 열어 확인하기 ↗</a>}{kakaoLinks(draft.settings.kakao).home&&<a href={kakaoLinks(draft.settings.kakao).home} target="_blank" rel="noopener noreferrer">채널 홈 확인하기 ↗</a>}<a href="https://center-pf.kakao.com/" target="_blank" rel="noopener noreferrer">카카오 채널 관리자 열기 ↗</a></div><p>채널 관리자에서 1:1 채팅을 ON으로 설정하고 상담 가능 시간과 부재 안내를 확인해주세요. 이 화면의 링크 등록만으로 채팅 설정이 바뀌지는 않습니다.</p><dl className="aw-info"><div><dt>홈페이지 상담</dt><dd>{kakaoLinks(draft.settings.kakao).chat?'링크 등록됨 · 실제 대화 확인 필요':'주소 입력 필요'}</dd></div><div><dt>카카오 회원가입</dt><dd>카카오디벨로퍼스 앱 · 도메인 · 로그인 설정 연결 대기</dd></div><div><dt>배송완료 안내</dt><dd>발송 업체 · 승인 템플릿 연결 대기</dd></div><div><dt>기념일·쿠폰</dt><dd>3일 전 알림 · 리뷰 후 1,000원 쿠폰 조건과 발송 방식 확인 필요</dd></div></dl><h2>오픈 준비 상태</h2>{readiness(draft).map(r=><div className="m-readiness" key={r.label}><span>{r.label}</span><b>{r.ok?'입력 / 연결됨':'준비 필요'}</b></div>)}<p>관리자 계정·권한, 주문 저장, 이미지 저장은 DB 연동 범위에 포함됩니다. 결제는 서버의 금액 검증·승인·웹훅·취소 확인까지 연결해야 합니다.</p><p>서버 API · {live?apiBase:'미연결'}</p><label className="m-check"><input type="checkbox" checked={draft.settings.paymentsEnabled} disabled={!live} onChange={e=>edit(d=>d.settings.paymentsEnabled=e.target.checked)}/>실결제 사용 (서버 결제 준비 완료 후)</label><p className="m-help">카카오톡 URL에는 채널 상담 주소만 입력합니다. PG 비밀키·DB 비밀번호·서비스 키는 이 화면에 입력하지 않습니다.</p></section>}
{tab==='백업·이력'&&<section className="m-panel"><h2>관리 내용 백업</h2><p>상품·가격·문구·추가 사진을 백업합니다. 고객 주문과 개인정보는 포함하지 않습니다.</p><button onClick={()=>{const blob=new Blob([JSON.stringify({...draft,privatePayments:(draft.privatePayments||[]).map(cleanPayment)},null,2)],{type:'application/json'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=`daejeon-content-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>백업 파일 내려받기</button><details className="cw-fold"><summary>백업 불러오기</summary><label className="m-upload">백업 불러오기<input type="file" accept="application/json,.json" onChange={async e=>{try{const f=e.target.files?.[0];if(!f)return;const data=JSON.parse(await f.text());validate(data);if(!confirm('백업 내용을 편집 화면으로 불러올까요? 저장 버튼을 눌러야 적용됩니다.'))return;setDraft(data);setDirty(true);setMessage('백업을 불러왔습니다. 내용을 확인한 후 저장해주세요.')}catch(e){report(e)}}}/></label><button disabled={live} onClick={async()=>{try{const previous=await localRead('previous');if(!previous)throw Error('되돌릴 저장본이 없습니다.');if(!confirm('직전 저장본을 편집 화면으로 불러올까요?'))return;setDraft(previous);setDirty(true)}catch(e){report(e)}}}>직전 저장본 불러오기</button></details><h3>최근 저장 이력</h3>{draft.audit.map((a:any,i:number)=><p key={i}>{new Date(a.at).toLocaleString('ko-KR')} · {a.reason}</p>)}</section>}
</div></div>;
}
export function CmsLoading({children,fallback}:any){const [ready,setReady]=useState(false),[error,setError]=useState('');useEffect(()=>{loadCMS().then(()=>setReady(true)).catch(e=>setError(e.message))},[]);return error?<div className="m-empty"><h2>매장 정보를 불러오지 못했습니다.</h2><p>{error}</p><button onClick={()=>location.reload()}>다시 시도</button></div>:ready?children:(fallback??<div className="m-empty">매장 정보를 불러오고 있습니다.</div>)}
export function Checkout({disabled,title,children,payload,onPrivacyChange}:any){
 const [marketing,setMarketing]=useState(false),[coupon,setCoupon]=useState<any>(null);
 const [termsAgreed,setTermsAgreed]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const pending=useRef(false);
 const recent=useRef<{body:string;key:string}|null>(null);
 const shipping=payload.mode==='배송';
 const {area,status:feeStatus}=useDongFee(shipping?payload.deliveryArea:null);
 const fee=area?.fee;
 const total=shipping&&Number.isSafeInteger(fee)&&Number.isSafeInteger(payload.optionTotal)
  ?payload.optionTotal+fee-(coupon?2000:0):null;
 const enabled=live&&cms.settings.paymentsEnabled&&cms.settings.policiesConfirmed===true;
 const processing=busy||!enabled;
 const orderIncomplete=disabled||(shipping&&total===null);
 const blocked=processing||orderIncomplete;
 const won=(amount:number)=>amount.toLocaleString('ko-KR')+'원';

 async function pay(all=false){
  if(processing||pending.current)return;
  if(all){
   onPrivacyChange(true);
   setTermsAgreed(true);
   setMarketing(true);
  }
  if(orderIncomplete){
   if(all)setError('필수 주문 정보를 입력한 뒤 결제를 진행해주세요.');
   return;
  }
  if(!all&&(!termsAgreed||payload.privacy!==true))return;
  pending.current=true;
  setBusy(true);
  setError('');
  const {deliveryArea,deliveryAddressDetail,...order}=payload;
  const request={
   ...order,...(coupon||{}),title,
   ...(shipping?{
    deliveryDistrict:deliveryArea.district,deliveryDong:deliveryArea.dong,deliveryAddressDetail,
    expectedDeliveryTotal:total,
   }:{}),
   privacy:all||payload.privacy===true,termsAgreed:all||termsAgreed,
   marketing:all||marketing,
  };
  const body=JSON.stringify(request);
  if(recent.current?.body!==body)recent.current={body,key:crypto.randomUUID()};
  try{
   const r=await api('/checkout','POST',{...request,idempotencyKey:recent.current.key});
   if(!/^https:\/\//.test(r.redirectUrl))throw Error('유효한 결제 주소를 받지 못했습니다.');
   window.location.assign(r.redirectUrl);
  }catch(e:any){if(shipping)void refreshFees();setError(e.message)}finally{pending.current=false;setBusy(false)}
 }

 if(feeStatus)return <p role="status">{feeStatus} <button type="button" onClick={()=>void refreshFees()}>다시 확인</button></p>;
 if(shipping&&area?.fee===null)return <DeliveryConsultation disabled={disabled} title={title} payload={{...payload,deliveryArea:area}} settings={cms.settings}/>;
 if(shipping&&!area)return <p className="help">배송받으실 구와 동을 먼저 선택해주세요.</p>;
 return <>
  <AnniversaryCouponPicker onChange={setCoupon} live={live} phone={payload.phone}/>
  {shipping?(total!==null&&<div className="summary" aria-live="polite">
   <div className="summary-row"><span>배송비</span><b>{won(fee)}</b></div>
   {coupon&&<div className="summary-row"><span>기념일 쿠폰</span><b>−2,000원</b></div>}
   <div className="summary-row"><span>최종 결제 금액</span><b>{won(total)}</b></div>
  </div>):<p className="help">매장 픽업 · 배송비 0원</p>}
  <OrderConsents deliveryPhotoNotice={shipping} settings={cms.settings} privacy={payload.privacy===true} onPrivacyChange={onPrivacyChange}
   terms={termsAgreed} onTermsChange={setTermsAgreed} marketing={marketing} onMarketingChange={setMarketing}
   onAcceptAll={()=>void pay(true)} acceptAllDisabled={processing}/>
  <button type="button" className="cta" disabled={blocked||!termsAgreed||payload.privacy!==true} onClick={()=>void pay()}>
   {busy?'결제 준비 중…':!enabled?'온라인 결제 준비 중':shipping&&total!==null?`${won(total)} 결제하기`:coupon?'쿠폰 2,000원 적용하고 진행':children}
  </button>
  {!enabled&&<p className="help">주문 가능 여부는 카카오톡으로 상담해주세요.</p>}
  {error&&<p role="alert">{error}</p>}
 </>;
}
