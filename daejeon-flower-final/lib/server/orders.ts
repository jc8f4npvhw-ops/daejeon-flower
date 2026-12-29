import {graduationBearPrice} from '../../src/frontend/graduation-bear';
import {readDong} from './dong-fees';
import {christmasOpen,christmasProducts,christmasPrice,christmasSoldOut} from '../../src/frontend/christmas-products';
import {graduationPick,graduationPickAvailable,graduationPickChoice} from '../../src/frontend/graduation-pick';
import {checkReservationBlackout} from './reservation-schedule';
import {preparationNotice,reservationTimeUnavailable,type ScheduledFulfillment} from '../../src/frontend/reservation-time';
import {checkoutMarketingVersion,checkoutMarketingLabel,checkoutMarketingDetails} from '../../src/frontend/checkout-marketing';
import {normalizePhone} from './solapi';
import {couponContext} from './anniversary-coupons';
import {cleanNoticeFields} from '../../src/frontend/notice-fields';
import {categoryVisible} from '../../src/frontend/free-categories';
import {catalogPath,productCategory} from '../../src/frontend/catalog-structure';
import {deliveryEstimate,quoteBaseFee} from '../../src/frontend/delivery-pricing';
import {daejeonAddress,findDaejeonDeliveryArea} from '../../src/frontend/daejeon-delivery-rates';
import {Env,assert,body,json,hash,token,productCode,variantCode,HttpError} from './types';
import {loadContent,storeImage} from './content';
function christmasQuote(content:any,b:any){
 assert(christmasOpen(content),409,'크리스마스 예약이 마감되었어요. 홈에서 다른 상품을 선택해 주세요.');
 const item=christmasProducts.find(entry=>entry.id===b.sku.christmas);
 assert(item&&item.product===b.sku.product&&item.size===b.sku.size,400,'크리스마스 상품을 다시 선택해 주세요.');
 assert(!christmasSoldOut(content,item),409,'선택한 크리스마스 상품이 품절되었어요. 다른 상품을 선택해 주세요.');
 const price=christmasPrice(content,item);
 assert(price&&categoryVisible(content,'FLOWER'),409,'지금은 예약할 수 없는 상품입니다.');
 assert(b.mode==='픽업'||b.mode==='배송',400,'수령 방법을 선택해 주세요.');
 const bouquet=item.product==='꽃다발';
 assert(!(bouquet&&item.size==='S'&&b.mode==='배송'),400,'S 꽃다발은 픽업 전용입니다.');
 assert((!b.bag||bouquet)&&!b.graduationPickAdd&&!b.graduationOrder&&!b.customization?.wrap,400,'추가 옵션을 확인해 주세요.');
 const options=b.bag?2000:0;
 assert(b.optionTotal===price+options,409,'상품 가격이 변경됐어요. 새로고침 후 다시 확인해 주세요.');
 const p={id:item.product,name:'크리스마스 '+item.name,group:'FLOWER'};
 const v={style:'',size:item.size,label:item.size,price};
 return {p,v,options,pick:null,subtotal:price,total:price+options};
}
export function quotePrice(content:any,b:any){
 assert(b.graduationBearAdd===undefined||typeof b.graduationBearAdd==='boolean',400,'졸업 곰돌이 옵션을 확인해 주세요.');
 assert(b.customization?.graduationBear===undefined,400,'졸업 곰돌이 옵션을 다시 선택해 주세요.');
 if(b.sku?.christmas!=null){
  assert(!b.graduationBearAdd,400,'졸업꽃다발에서만 추가할 수 있어요.');
  return christmasQuote(content,b);
 }
 const p=content.products.find((p:any)=>p.id===b.sku?.product);assert(p&&p.active&&p.mode==='order',400,'현재 주문할 수 없는 상품입니다.');assert(categoryVisible(content,p.categoryCode?.startsWith('CAT_')?p.categoryCode:p.group),400,'현재 표시되지 않는 분류의 상품입니다.');assert(!content.sections[p.group]||content.sections[p.group].status==='open',400,'준비 중인 상품입니다.');const v=p.variants.find((v:any)=>v.active&&v.style===(b.sku.style||'')&&v.size===(b.sku.size||''));assert(v&&Number.isSafeInteger(v.price)&&v.price>0,400,'상품 가격 확인 후 주문해주세요.');assert(b.mode==='픽업'||b.mode==='배송',400,'수령 방법을 선택해주세요.');assert(b.mode==='픽업'?p.pickup:p.delivery,400,'선택한 수령 방법을 사용할 수 없습니다.');assert(!(productCategory(p)?.code==='FLOWER_BOUQUET'&&v.size==='S'&&b.mode==='배송'),400,'S 꽃다발은 픽업 전용입니다.');let options=0;if(b.bag){assert(productCategory(p)?.code==='FLOWER_BOUQUET',400,'쇼핑백 옵션을 확인해주세요.');options+=2000}if(b.customization?.wrap){assert(p.id==='서양난',400,'포장 옵션을 확인해주세요.');options+=15000}if(p.id==='JUST ROSE')assert(['빨간색','주황색','파란색','코랄색','분홍색','흰색'].includes(b.customization?.color),400,'장미 색상을 선택해주세요.');const graduation = p.id==='꽃다발'&&b.graduationOrder===true;
const card = b.message?.type==='card' ? b.message.card : b.card;
assert(b.graduationPickAdd===undefined||typeof b.graduationPickAdd==='boolean',400,'졸업 축하 픽 옵션을 확인해주세요.');
const pick=graduationPickChoice(graduation&&typeof b.date==='string'&&graduationPickAvailable(b.date),typeof card==='string'?card:'',b.graduationPickAdd===true);
assert(b.graduationPickAdd!==true||pick==='paid',400,'졸업 축하 픽 옵션이 변경되었습니다. 주문 내용을 다시 확인해주세요.');
if(pick==='paid')options+=graduationPick.price;
if(b.graduationBearAdd){
 assert(graduation && content.settings.graduationBearEnabled!==false && typeof b.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && graduationPickAvailable(b.date),409,'졸업 곰돌이 판매가 마감됐어요. 새로고침 후 주문을 확인해 주세요.');
 options+=graduationBearPrice;
 assert(b.optionTotal===v.price+options,409,'졸업 곰돌이를 포함한 금액이 변경되었어요. 새로고침 후 확인해 주세요.');
}
return {p,v,options,pick,subtotal:v.price,total:v.price+options};}
export async function validateOrder(env:Env,b:any){const content=await loadContent(env);assert(env.PAYMENTS_ENABLED==='true'&&content.settings.paymentsEnabled&&env.TOSS_CLIENT_KEY&&env.TOSS_SECRET_KEY,503,'온라인 주문 준비 중입니다. 매장에 문의해주세요.');assert(content.settings.policiesConfirmed===true&&content.settings.orderPrivacy?.trim()&&content.settings.privacy?.trim()&&content.settings.terms?.trim()&&content.settings.refund?.trim(),503,'매장 운영 정책을 확인 중입니다.');const price=quotePrice(content,b);assert(b.termsAgreed===true,400,'이용약관 및 취소·환불 안내 동의가 필요합니다.');assert(b.privacy===true,400,'개인정보 수집·이용 동의가 필요합니다.');assert(b.marketing===undefined||typeof b.marketing==='boolean',400,'선택 수신동의 값을 확인해주세요.');for(const [key,limit]of [['name',80],['phone',30],['request',2000],['card',1000],['address',500],['receiver',80],['receiverPhone',30]] as [string,number][])assert(b[key]===undefined||typeof b[key]==='string'&&b[key].length<=limit,400,'입력 길이를 확인해주세요.');assert(b.name?.trim()&&/^[0-9+() -]{8,25}$/.test(b.phone),400,'주문자 이름·연락처를 확인해주세요.');if(b.mode==='배송'){
 const wreath=['근조화환','축하화환'].includes(price.p.id);
 assert(b.address?.trim()&&b.receiver?.trim(),400,'배송 주소와 받는 분 성함을 입력해주세요.');
 if(!wreath||b.receiverPhone)assert(/^[0-9+() -]{8,25}$/.test(b.receiverPhone),400,'받는 분 연락처를 확인해주세요.');
 }if(b.date){const closure:any=await env.DB.prepare('SELECT is_closed FROM store_closures WHERE closure_date=?').bind(b.date).first();assert(!closure?.is_closed,400,'선택한 날짜는 휴무입니다. 다른 수령일을 선택해주세요.');}const funeral=price.p.id==='근조화환';let when:Date;if(funeral){assert(!b.date&&!b.time,400,'근조화환 배송은 장례식장 확인 후 진행합니다.');when=new Date();}else{assert(/^\d{4}-\d{2}-\d{2}$/.test(b.date)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time),400,'수령 날짜와 시간을 확인해주세요.');when=new Date(`${b.date}T${b.time}:00+09:00`);assert(Number.isFinite(when.getTime())&&when.getTime()>Date.now(),400,'미래의 수령 일시를 선택해주세요.');}if(b.mode==='픽업'){assert(/:(00|30)$/.test(b.time),400,'픽업은 30분 단위입니다.');assert(content.settings.pickupAllDay||b.time>=content.settings.pickupStart&&b.time<=content.settings.pickupEnd,400,'픽업 가능 시간을 확인해주세요.');const day=when.toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'});const closure:any=await env.DB.prepare('SELECT is_closed FROM store_closures WHERE closure_date=?').bind(b.date).first();assert(!closure?.is_closed,400,'선택한 날짜는 휴무입니다.');}
const capacity:any=await env.DB.prepare('SELECT is_accepting_orders,max_orders FROM daily_capacity WHERE capacity_date=?').bind(funeral?when.toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}):b.date).first();assert(capacity?.is_accepting_orders!==0,400,'선택한 날짜의 주문 접수가 마감되었습니다.');if(capacity?.max_orders){const count:any=await env.DB.prepare("SELECT COUNT(*) n FROM orders WHERE date(fulfillment_at)=? AND status IN ('NEW','IN_PRODUCTION','PENDING_PAYMENT')").bind(funeral?when.toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}):b.date).first();assert(count.n<capacity.max_orders,400,'선택한 날짜의 주문 접수가 마감되었습니다.');}if(['근조화환','축하화환'].includes(price.p.id)){const c=b.customization;assert(c&&['venue','room','person'].every(k=>typeof c[k]==='string'&&c[k].trim()&&c[k].length<=200),400,'장소와 호실, 성함을 확인해주세요.');assert(b.message?.type==='ribbon'&&typeof b.message.left==='string'&&b.message.left.trim()&&b.message.left.length<=200&&typeof b.message.right==='string'&&b.message.right.trim()&&b.message.right.length<=200,400,'리본 문구를 확인해주세요.');assert(['manual','link','capture'].includes(c.noticeMethod),400,'안내장 입력 방법을 확인해주세요.');if(price.p.id==='축하화환'&&c.weddingSide!==undefined)assert(['신랑측','신부측'].includes(c.weddingSide),400,'신랑측 또는 신부측을 선택해주세요.');if(c.noticeMethod==='link')assert(typeof c.noticeUrl==='string'&&c.noticeUrl.length<=2000&&/^https?:\/\/[^\s]+$/i.test(c.noticeUrl),400,'안내장 링크를 확인해주세요.');if(c.noticeMethod==='capture')assert(typeof b.noticeAttachment?.src==='string',400,'안내장 캡처를 첨부해주세요.');} if(b.message?.type==='card')assert(!b.message.left&&!b.message.right,400,'카드 또는 리본 중 하나만 선택해주세요.');if(b.message?.type==='ribbon')assert(!b.message.card,400,'카드 또는 리본 중 하나만 선택해주세요.');return {content,...price};}
function validatePreparationTime(mode: ScheduledFulfillment,date: string,time: string){
 assert(!reservationTimeUnavailable(date,time,Date.now(),mode),400,preparationNotice[mode]+' 다른 수령 시간을 선택해주세요.');
}
export async function createCheckout(env:Env,b:any,origin:string,fee=0,quoteId?:string,couponCustomerId?:number,memberCustomerId?:number){
 const wreathSku=['근조화환','축하화환'].includes(b.sku?.product);
 const directDelivery=b.mode==='배송'&&!quoteId&&!wreathSku;
 let deliveryPricing:{district:string;dong:string;confirmedTotal:number}|undefined;
 let rateLock:string[]=[];
 if(directDelivery){
  const destination=typeof b.deliveryDistrict==='string'&&typeof b.deliveryDong==='string'
   ?findDaejeonDeliveryArea(b.deliveryDistrict,b.deliveryDong):null;
  assert(destination,400,'대전에서 배송받으실 구와 동을 선택해주세요.');
  const latest=await readDong(env,destination.district,destination.dong);
  destination.fee=latest.fee;
  rateLock=[latest.key,latest.raw??''];
  assert(destination.fee!==null,400,'선택하신 동의 배송비는 카카오톡으로 안내해드립니다.');
  const detail=typeof b.deliveryAddressDetail==='string'?b.deliveryAddressDetail.trim():'';
  assert(detail&&detail.length<=400&&!/[\u0000-\u001f\u007f]/.test(detail),400,'선택한 동의 상세주소를 입력해주세요.');
  b={...b,address:daejeonAddress(destination,detail),deliveryAddressDetail:detail};
  fee=destination.fee;
  deliveryPricing={district:destination.district,dong:destination.dong,confirmedTotal:fee};
 }
 const {p,v,options,pick,subtotal,total,content}=await validateOrder(env,b);
 const wreath=['근조화환','축하화환'].includes(p.id);
 if(wreath){
  assert(b.mode==='배송',400,'화환은 배송 주문만 가능합니다.');
  const fixedFee=content.settings.wreathDeliveryFee;
  assert(Number.isSafeInteger(fixedFee)&&fixedFee>=0&&fixedFee<=1000000,503,'화환 배송비 설정을 확인 중입니다.');
  fee=fixedFee;
 }else if(!directDelivery){
  assert(Number.isSafeInteger(fee)&&fee>=quoteBaseFee(b)&&fee<=1000000,400,'확정된 배송비를 확인해주세요.');
 }
 assert(/^[a-zA-Z0-9_-]{16,100}$/.test(b.idempotencyKey||''),400,'주문 요청 번호를 확인해주세요.');const digest=await hash(JSON.stringify({...b,idempotencyKey:undefined,...(memberCustomerId?{__memberId:memberCustomerId}:{})}));const prior:any=await env.DB.prepare('SELECT * FROM checkout_requests WHERE idempotency_key=?').bind(b.idempotencyKey).first();if(prior){assert(prior.request_hash===digest,409,'이미 다른 주문에 사용된 요청 번호입니다.');const access=await hash(b.idempotencyKey+digest+env.SESSION_SECRET);return {redirectUrl:`${origin}/payment?orderId=${prior.order_no}&token=${access}`};}if(p.id!=='근조화환'){validatePreparationTime(b.mode,b.date,b.time);await checkReservationBlackout(env,b.date,b.time,b.mode);}const customization:any=wreath?{venue:b.customization.venue,room:b.customization.room,person:b.customization.person,...(p.id==='축하화환'&&b.customization.weddingSide?{weddingSide:b.customization.weddingSide}:{}),noticeDetails:cleanNoticeFields(b.customization.noticeDetails),noticeMethod:b.customization.noticeMethod,...(b.customization.noticeMethod==='link'?{noticeUrl:b.customization.noticeUrl}:{})}:{...(b.customization||{}),bag:!!b.bag,graduationPick:pick||undefined,graduationBear:b.graduationOrder===true&&p.id==='꽃다발'?b.graduationBearAdd===true:undefined,...(deliveryPricing?{deliveryPricing}:b.mode==='배송'&&quoteId?{deliveryPricing:{...b.deliveryPricingSnapshot,confirmedTotal:fee,confirmedAdditionalFee:fee-quoteBaseFee(b)}}:{})};if(b.sku.christmas!=null)customization.christmas=b.sku.christmas;
 customization.catalogPath=catalogPath(p,v);if(wreath&&b.customization.noticeMethod==='capture'){const image=await storeImage(env,b.noticeAttachment.src,null,true,b.noticeAttachment.name||'notice');customization.noticeImage=image.src;}const no='DF_'+Date.now().toString(36)+'_'+token().slice(0,12);const access=await hash(b.idempotencyKey+digest+env.SESSION_SECRET);const coupon=await couponContext(env,b,couponCustomerId);assert(!memberCustomerId||!coupon||coupon.customerId===memberCustomerId,403,'로그인한 계정의 쿠폰을 선택해주세요.');const discount=coupon?.amount||0;assert(!coupon||subtotal>=discount&&total+fee>discount,400,'쿠폰 할인 후 결제할 상품 금액을 확인해주세요.');const amount=total+fee-discount;
 if(directDelivery)assert(b.expectedDeliveryTotal===amount,409,'배송비 또는 주문 금액이 달라졌어요. 새로고침 후 다시 확인해주세요.');
 const pc=productCode(p.id),vc=variantCode(p.id,v.size),sc=v.style?(v.style.startsWith('대전')?'DFDS':'VINYL'):null;const pi:any=await env.DB.prepare('SELECT id FROM products WHERE code=?').bind(pc).first();const vi:any=b.sku.christmas!=null?{id:null,style_id:null}:await env.DB.prepare('SELECT v.id,v.style_id FROM product_variants v LEFT JOIN product_styles s ON s.id=v.style_id WHERE v.product_id=? AND v.code=? AND (s.code=? OR (v.style_id IS NULL AND ? IS NULL))').bind(pi?.id||0,vc,sc,sc).first();assert(pi&&vi,409,'상품 정보가 업데이트 중입니다. 다시 시도해주세요.');const queries=[env.DB.prepare("INSERT INTO orders(order_no,status,payment_status,kakao_updates_enabled,fulfillment_type,orderer_name,orderer_phone,recipient_name,recipient_phone,fulfillment_at,delivery_address1,delivery_fee_status,delivery_fee_krw,subtotal_krw,options_krw,total_krw,request_note) VALUES("+(directDelivery?"CASE WHEN coalesce((SELECT payload_json FROM content_blocks WHERE block_key=?),'')=? THEN ? ELSE NULL END":"?")+",'PENDING_PAYMENT','PENDING',?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(...rateLock,no,b.mode==='배송'&&b.kakaoUpdates===true?1:0,b.mode==='픽업'?'PICKUP':'DELIVERY',b.name.trim(),b.phone,b.receiver||null,b.receiverPhone||null,p.id==='근조화환'?null:`${b.date} ${b.time}:00`,b.address||null,b.mode==='배송'?'CONFIRMED':'NOT_REQUIRED',fee,subtotal,options,amount,b.request||null),env.DB.prepare('INSERT INTO order_items(order_id,product_id,style_id,variant_id,product_name_snapshot,style_name_snapshot,variant_name_snapshot,unit_price_krw,option_price_krw,line_total_krw,customization_json) SELECT id,?,?,?,?,?,?,?,?,?,? FROM orders WHERE order_no=?').bind(pi.id,vi.style_id,vi.id,p.name,v.style,v.label||v.size,subtotal,options,amount,JSON.stringify(customization),no),env.DB.prepare("INSERT INTO payments(order_id,provider,provider_order_id,amount_krw) SELECT id,'TOSS',?,? FROM orders WHERE order_no=?").bind(no,amount,no),env.DB.prepare("INSERT INTO order_consents(order_id,consent_type,is_agreed,policy_version,evidence_json) SELECT id,'PRIVACY',1,?,? FROM orders WHERE order_no=?").bind('cms-'+content.revision,JSON.stringify({termsAgreed:true,privacyAgreed:true,termsVersion:'cms-'+content.revision,recordedAt:new Date().toISOString(),policies:{terms:content.settings.terms,privacy:content.settings.privacy,orderPrivacy:content.settings.orderPrivacy,refund:content.settings.refund},marketingAgreed:false,anniversaryAgreed:false,publicPhotoAgreed:false,kakaoDeliveryAgreed:b.mode==='배송'&&b.kakaoUpdates===true,channelFriendConfirmation:b.kakaoUpdates===true?'CUSTOMER_SELF_DECLARED':'NOT_CONFIRMED'}),no),env.DB.prepare("INSERT INTO checkout_requests(idempotency_key,request_hash,order_no,token_hash,expires_at) VALUES(?,?,?,?,datetime('now','+24 hours'))").bind(b.idempotencyKey,digest,no,await hash(access)),env.DB.prepare('INSERT INTO order_versions(order_id) SELECT id FROM orders WHERE order_no=?').bind(no)];if(typeof b.marketing==='boolean')queries.push(env.DB.prepare("INSERT INTO order_consents(order_id,consent_type,is_agreed,policy_version,evidence_json) SELECT id,'MARKETING',?,?,? FROM orders WHERE order_no=?").bind(+b.marketing,checkoutMarketingVersion,JSON.stringify({source:'checkout',channel:'KAKAO',label:checkoutMarketingLabel,details:checkoutMarketingDetails}),no));if(coupon){queries.unshift(env.DB.prepare("INSERT INTO anniversary_coupon_redemptions(order_no,coupon_id,customer_id,discount) VALUES(?,?,?,?)").bind(no,coupon.id,coupon.customerId,discount));queries.push(env.DB.prepare('UPDATE orders SET customer_id=?,discount_krw=? WHERE order_no=?').bind(coupon.customerId,discount,no));}if(memberCustomerId&&!coupon)queries.push(env.DB.prepare('UPDATE orders SET customer_id=? WHERE order_no=?').bind(memberCustomerId,no));const message=b.message||{};queries.push(env.DB.prepare('INSERT INTO order_item_messages(order_item_id,message_type,card_message,ribbon_left,ribbon_right) SELECT i.id,?,?,?,? FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.order_no=?').bind(message.type==='ribbon'?'RIBBON':(message.type==='card'||b.card)?'CARD':'NONE',message.type==='card'?message.card:b.card||null,message.type==='ribbon'?message.left:null,message.type==='ribbon'?message.right:null,no));if(quoteId)queries.push(env.DB.prepare("UPDATE delivery_quotes SET status='CHECKOUT',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='CONFIRMED'").bind(quoteId));try{await env.DB.batch(queries)}catch(e){
 const existing=directDelivery?await env.DB.prepare('SELECT request_hash,order_no FROM checkout_requests WHERE idempotency_key=?').bind(b.idempotencyKey).first<{request_hash:string;order_no:string}>():null;
 if(existing){
  assert(existing.request_hash===digest,409,'이미 다른 주문에 사용된 요청 번호입니다.');
  return {redirectUrl:`${origin}/payment?orderId=${existing.order_no}&token=${access}`};
 }
 if(directDelivery&&String(e).includes('NOT NULL constraint failed: orders.order_no'))throw new HttpError(409,'배송비가 바뀌었어요. 다시 확인해주세요.');
 if(coupon&&/COUPON_UNAVAILABLE|UNIQUE constraint failed: anniversary_coupon/i.test(String(e)))throw new HttpError(409,'쿠폰이 이미 사용 중이거나 기간이 지났습니다. 다시 선택해주세요.');throw e}return {redirectUrl:`${origin}/payment?orderId=${no}&token=${access}`};}
export async function createQuote(req:Request,env:Env,memberCustomerId?:number){const b=await body(req,16384);delete b.memberCustomerId;if(memberCustomerId)b.memberCustomerId=memberCustomerId;delete b.couponOwnerId;const coupon=await couponContext(env,b);if(coupon){b.couponOwnerId=coupon.customerId;delete b.couponProof}assert(b.mode==='배송',400,'배송 주문만 배송비 확인을 요청할 수 있습니다.');const {content,p}=await validateOrder(env,b);if(p.id!=='근조화환'){validatePreparationTime(b.mode,b.date,b.time);await checkReservationBlackout(env,b.date,b.time,b.mode);}const estimate=deliveryEstimate(content.settings,typeof b.deliveryZoneId==='string'?b.deliveryZoneId:'');b.deliveryPricingSnapshot={...estimate,policyRevision:content.revision};assert(/^[a-zA-Z0-9_-]{16,100}$/.test(b.idempotencyKey||''),400,'요청 번호를 확인해주세요.');const id='Q_'+token().slice(0,20),access=token();const payload=JSON.stringify(b);await env.DB.prepare("INSERT INTO delivery_quotes(id,request_hash,idempotency_key,payload_json,token_hash,expires_at) VALUES(?,?,?,?,?,datetime('now','+7 days'))").bind(id,await hash(payload),b.idempotencyKey,payload,await hash(access)).run();return json({quoteId:id,message:'배송비 확인 요청이 접수되었습니다.'},201);}
export async function paymentSession(env:Env,no:string,access:string){const row:any=await env.DB.prepare('SELECT r.token_hash,r.expires_at,o.id,o.order_no,o.total_krw,o.discount_krw,o.status,p.status payment_status,p.provider_payment_key,o.fulfillment_type,o.fulfillment_at,i.product_name_snapshot,i.style_name_snapshot,i.variant_name_snapshot FROM checkout_requests r JOIN orders o ON o.order_no=r.order_no JOIN payments p ON p.order_id=o.id JOIN order_items i ON i.order_id=o.id WHERE r.order_no=?').bind(no).first();assert(row&&row.status!=='CANCELLED'&&row.token_hash===await hash(access)&&row.expires_at>new Date().toISOString().replace('T',' ').slice(0,19),403,'결제 링크가 만료되었거나 올바르지 않습니다.');return row;}
export async function toss(env:Env,path:string,method='GET',value?:any,idempotency?:string){assert(env.TOSS_SECRET_KEY,503,'결제 연결 준비 중입니다.');const r=await fetch('https://api.tosspayments.com/v1/payments'+path,{method,headers:{Authorization:'Basic '+btoa(env.TOSS_SECRET_KEY+':'),'Content-Type':'application/json',...(idempotency?{'Idempotency-Key':idempotency}:{})},...(value?{body:JSON.stringify(value)}:{})});const d:any=await r.json();assert(r.ok,502,d.message||'결제 서비스 응답을 확인할 수 없습니다.');return d;}
export async function settle(env:Env,data:any){const order:any=await env.DB.prepare('SELECT * FROM orders WHERE order_no=?').bind(data.orderId).first();assert(order&&order.status!=='CANCELLED'&&order.total_krw===data.totalAmount&&data.status==='DONE'&&data.currency==='KRW',400,'결제 확인 금액이 주문과 다릅니다.');const previous:any=await env.DB.prepare('SELECT provider_payment_key,status FROM payments WHERE order_id=?').bind(order.id).first();assert(previous?.status!=='PAID'||previous.provider_payment_key===data.paymentKey,409,'이미 다른 결제로 완료된 주문입니다.');const statements=[env.DB.prepare("UPDATE payments SET provider_payment_key=?,method=?,status='PAID',receipt_url=?,approved_at=?,updated_at=CURRENT_TIMESTAMP WHERE order_id=? AND status IN ('PENDING','PAID')").bind(data.paymentKey,data.method,data.receipt?.url||null,data.approvedAt,order.id),env.DB.prepare("UPDATE orders SET status='NEW',payment_status='PAID',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='PENDING_PAYMENT'").bind(order.id),env.DB.prepare("UPDATE anniversary_coupon_redemptions SET status='USED',updated_at=CURRENT_TIMESTAMP WHERE order_no=? AND status IN ('RESERVED','VERIFYING')").bind(order.order_no)];
 // Only a matching verified profile may acquire account-level marketing consent.
 // An older checkout must not overwrite a later withdrawal.
 const phone=normalizePhone(order.orderer_phone||'');
 if(order.customer_id&&phone)statements.push(env.DB.prepare(`INSERT INTO anniversary_reminder_preferences(customer_id,marketing,channel_friend,updated_at)
 SELECT o.customer_id,1,0,oc.agreed_at FROM orders o
 JOIN customers c ON c.id=o.customer_id AND c.phone_normalized=?
 JOIN kakao_members m ON m.customer_id=c.id AND m.phone_verified=1
 JOIN order_consents oc ON oc.order_id=o.id AND oc.consent_type='MARKETING' AND oc.is_agreed=1 AND oc.policy_version=?
 WHERE o.id=? AND o.payment_status='PAID'
 ON CONFLICT(customer_id) DO UPDATE SET marketing=1,revision=revision+1,updated_at=excluded.updated_at
 WHERE excluded.updated_at>anniversary_reminder_preferences.updated_at`).bind(phone,checkoutMarketingVersion,order.id));
 await env.DB.batch(statements);return {orderNo:order.order_no,status:'PAID',amount:order.total_krw};}
