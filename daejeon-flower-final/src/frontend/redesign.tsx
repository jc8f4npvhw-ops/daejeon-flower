"use client";
import {BearOption} from './graduation-bear-option';
import {graduationBearPrice} from './graduation-bear';

import "./flower-style-comparison.css";
import "./store-home-bottom.css";
import {MoneyGiftFlowers} from './money-gift-flowers';
import {moneyGiftId} from './money-gift-data';
import {DateInput} from './korean-calendar';
import {useMemberOrderPrefill} from './member-order-prefill';
import {PhoneInput} from './phone-input';
import {createStoreHistory,lastVisibleStepBack} from './store-history';
import {outfitRequest,graduationSelection} from './graduation';
import {christmasOpen} from './christmas-products';
import {ChristmasBanner,ChristmasShop} from './christmas';
import {GraduationPopup} from './graduation-home';
import {graduationCardExamples,graduationPick,graduationPickChoice} from './graduation-pick';
import {useGraduationPick} from './use-graduation-pick';
import {homeHeroImages} from './home-hero-assets';
import {StoreImage} from './store-image';
import {MonthlyOrchids} from './monthly-orchids';
import {Bestsellers,OccasionDiscovery,HeroPhotos} from './home-discovery';
import {occasionPhotos} from './occasion-photos';
import {kakaoLinks} from './kakao-channel';
import {orientalOrchids,orchidPhotoKey} from './oriental-orchid-data';
import {SizePhotoGallery,SizePhotoDialog,StylePhotoStrip,RecentProductPhotos} from './size-photo-gallery';
import {PrivatePaymentPage} from './private-payment-page';
import {categoryNodes,categoryAncestors,categoryVisible} from './free-categories';
import {OrderConsents} from './order-consents';
import {productCategory,catalogPath} from './catalog-structure';
import {PublicPhotoJournal} from './admin-content';
import {StoreFlowerOrigins} from './store-flower-origins';
import {MainCategoryNav,PreservedIllustration} from "./main-category-nav";
import {StepReveal,goToStep,reduceMotion} from "./step-motion";
import {DeliveryTimeNotice} from "./delivery-time-notice";
import {DaejeonDeliveryPicker, emptyDestination, type DeliveryDestination} from './daejeon-delivery-picker';
import {daejeonAddress, findDaejeonDeliveryArea} from './daejeon-delivery-rates';
import {GiftChoice} from "./gift-choice";
import {ClassInquiryFrame} from "./class-inquiry";
import {MemberPortal} from "./member-portal";
import {CelebrationStory} from "./celebration-story";
import {WreathFlow} from "./wreath-flow";
import {preparationNotice} from './reservation-time';
import {DatePicker,TimeButtons,SchedulePicker} from "./schedule-picker";
import {MomentIllustration,momentThemes} from "./moment-illustrations";
import {cms,useCMS,txt,product,active,sectionOpen,priceOf,gallery,galleryKey,cover,pickupSlots,AdminManager,CmsLoading,Checkout,live,apiBase} from "./cms";
import {representatives} from "./representative-assets";
import {catalog} from "./catalog-assets";
const previewAssets={"landing": homeHeroImages, "categories": {"flower": "/api/media/public/seed/be5a39c0effa3a044e5d4884.jpg", "plant": "/api/media/public/seed/df8bd575b9bba4d7cd5638d0.jpg", "propose": "/api/media/public/seed/321c5835d36ea72bba2089ce.jpg", "wedding": "/api/media/public/seed/5c48f640555a8e92867d3c01.jpg", "ceremony": "/api/media/public/seed/ff3da21a94b75394fadd7d1f.jpg", "class": "/api/media/public/seed/e8d316a5948cce624967fa33.jpg"}, "profiles": {"대전꽃백화점 스타일": "/api/media/public/seed/f40e678f1a85c8eca379417e.jpg", "바이닐 스타일": "/api/media/public/seed/b9190e09eef983eb44ebfa1a.jpg"}, "bouquet": "/api/media/public/seed/ec1d5d64c0633796c713f065.jpg", "basket": "/api/media/public/seed/74377d7fa9dbd5746bd09578.jpg"};
const classHtml="<!doctype html><html lang=\"ko\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>함께 피우는 시간 · 대전꽃백화점 클래스</title><style>\n*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:75px}body{margin:0;background:#e9e7e0;color:#26342b;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans KR','Malgun Gothic',sans-serif;word-break:keep-all}button,input,select,textarea{font:inherit}button,a{-webkit-tap-highlight-color:transparent}button{cursor:pointer}main{max-width:480px;margin:auto;background:#faf9f5;padding-bottom:90px}header{height:68px;padding:0 23px;display:flex;align-items:center;justify-content:space-between;background:#faf9f5;position:sticky;top:0;z-index:9;border-bottom:1px solid #dddcd4}.brand{font-size:15px;letter-spacing:-.6px;font-weight:800}.brand small{display:block;font-size:7px;letter-spacing:1.8px;margin-top:4px;font-weight:400}header>a{color:inherit;font-size:11px;text-decoration:none;border-bottom:1px solid;padding:4px 0}.intro{padding:32px 24px 24px}.eyebrow{font-size:10px;letter-spacing:2.3px;color:#71816b;margin:0 0 16px}h1{font-size:37px;font-weight:500;line-height:1.32;letter-spacing:-2px;margin:0 0 16px}h1 em{font-family:Georgia,serif;font-size:16px;font-weight:400;letter-spacing:.3px;display:block;margin-bottom:14px;color:#7b866a}p{font-size:13px;line-height:1.85;color:#697268;margin:0}.hero{margin:0 15px;position:relative}.hero img{width:100%;aspect-ratio:1/1.09;object-fit:cover;display:block}.hero figcaption{position:absolute;bottom:0;left:0;right:0;padding:35px 18px 17px;background:linear-gradient(transparent,#162016b8);font-size:10px;letter-spacing:1.5px;color:white}.under{display:flex;justify-content:space-between;padding:17px 24px;font-size:10px;border-bottom:1px solid #dedfd5;color:#788071}.section{padding:43px 24px}h2{font-weight:500;font-size:25px;line-height:1.45;letter-spacing:-1.2px;margin:0 0 13px}.section+.section{border-top:1px solid #dedfd5}.section-head{display:flex;align-items:baseline;justify-content:space-between}.section-head span{font-family:Georgia;font-size:13px;color:#83917b}.case{margin:27px 0 0}.case img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.caption{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 7px}.caption h3{font-size:16px;font-weight:600;margin:0;letter-spacing:-.4px}.tag{font-size:9px;padding:5px 8px;border:1px solid #d9ddd0;border-radius:20px;color:#79836e}.case p{font-size:12px}.gallery{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}.gallery img{aspect-ratio:1.1;object-fit:cover;width:100%;display:block}.courses{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:23px}.course{border:1px solid #d8ddcf;text-align:left;padding:19px 15px;min-height:137px;background:transparent;color:inherit;border-radius:2px;transition:.2s}.course[aria-pressed=true]{border-color:#52684c;background:#eaf0e4;box-shadow:inset 0 0 0 1px #52684c}.course small{display:block;font-family:Georgia;font-style:italic;color:#87947e;font-size:13px;margin-bottom:17px}.course b{font-weight:600;font-size:15px}.course p{margin-top:7px;font-size:11px;line-height:1.65}.course:last-child{background:#edf0e7}.steps{margin-top:25px}.step{display:flex;gap:17px;padding:16px 0;border-top:1px solid #dedfd5}.step span{font-family:Georgia;font-size:18px;color:#849176}.step b{display:block;font-size:13px;font-weight:500;margin-bottom:3px}.step p{font-size:11px}.form-section{background:#f0f2e9}.form-section h2{font-size:29px}.field{margin-top:25px}label,.legend{font-size:13px;font-weight:600;display:block;margin-bottom:10px}.chips{display:flex;flex-wrap:wrap;gap:7px}.chip{border:1px solid #d5d9cb;background:transparent;color:#65715d;border-radius:30px;padding:10px 13px;font-size:11px}.chip[aria-pressed=true]{background:#354c37;color:white;border-color:#354c37}input,select,textarea{width:100%;border:1px solid #d4d9cb;background:#fafbf7;border-radius:3px;padding:13px;color:#33472f;font-size:13px;min-width:0}input:disabled{opacity:.45}.row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:9px}.check{display:flex;align-items:center;gap:6px;margin:0;font-size:11px;font-weight:400;white-space:nowrap}.check input{width:15px;height:15px}.optional{margin-top:23px;border-top:1px solid #d5dacd;border-bottom:1px solid #d5dacd;padding:16px 0}summary{font-size:12px;cursor:pointer}.optional .field{margin-top:18px}.submit{width:100%;padding:16px;border:0;background:#354c37;color:white;margin-top:25px;border-radius:3px;font-size:13px}.note{text-align:center;font-size:10px;line-height:1.7;margin-top:10px}.faq details{padding:17px 0;border-top:1px solid #dedfd5}.faq summary{font-size:13px}.faq p{padding-top:12px;font-size:12px}.footer{padding:30px 24px;border-top:1px solid #dedfd5;font-size:11px;color:#808777;line-height:1.9}.footer b{color:#3a4835}.sticky{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,480px);padding:12px 18px max(12px,env(safe-area-inset-bottom));background:#faf9f5ed;backdrop-filter:blur(10px);border-top:1px solid #dfe1d7;z-index:10;display:flex;align-items:center;gap:15px}.sticky p{font-size:10px;flex:1;line-height:1.6}.sticky a{background:#354c37;color:white;padding:13px 20px;border-radius:3px;text-decoration:none;font-size:12px}dialog{width:min(90%,400px);border:0;padding:27px;background:#faf9f5;border-radius:8px;color:#26342b}dialog::backdrop{background:#15201488}dialog h2{font-size:22px}dialog pre{white-space:pre-wrap;font:13px/1.9 inherit;background:#edf0e7;padding:15px}dialog button{border:0;padding:12px 22px;background:#354c37;color:white;width:100%}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\nheader,.footer,.sticky{display:none!important}main{padding-bottom:0!important}html,body{background:#fff}body{font-family:-apple-system,BlinkMacSystemFont,\"Noto Sans KR\",sans-serif;color:#181817}h1,h2,b{color:#181817}h2{font-weight:700}button,input,select,textarea{border-radius:14px!important}button.submit,.sticky a{background:#fee500!important;color:#191919!important;text-align:center;margin-left:auto;margin-right:auto}button#close{background:#181817!important}button.course{border-radius:18px!important}button.course[aria-pressed=\"true\"]{background:#f4f2ec;border-color:#b8b4aa}.intro,.section{padding-left:18px;padding-right:18px}figure img,.photo img{border-radius:22px}.note{font-size:12px}.chip[aria-pressed=\"true\"]{background:#181817;color:#fff}</style><main><header><div class=\"brand\">대전꽃백화점<small>DAEJEON FLOWER DEPARTMENT STORE</small></div><a href=\"#inquiry\">클래스 문의 ↗</a></header><div class=\"intro\"><div class=\"eyebrow\">FLOWER CLASS · SINCE 2002</div><h1><em>A moment to bloom, together.</em>꽃을 사이에 두고,<br>함께하는 시간.</h1><p>처음 만나는 꽃도, 함께라면 어렵지 않게.<br>우리 모임에 어울리는 수업을 함께 정해요.</p></div><figure class=\"hero\"><img src=\"/api/media/public/seed/c830e3f826fce6bcb30da711.jpg\" alt=\"참여자 앞에서 꽃 수업을 진행하는 강사\"><figcaption>대전꽃백화점의 실제 클래스 현장</figcaption></figure><div class=\"under\"><span>기업·기관 · 학교 · 소규모 모임</span><span>FLOWERS & PEOPLE</span></div>\n<section class=\"section\"><div class=\"eyebrow\">IN THE CLASSROOM</div><div class=\"section-head\"><h2>이렇게 함께했어요.</h2><span>01 — 02</span></div><p>설명을 듣고, 직접 만지고, 나만의 작품으로.<br>사진으로 수업의 분위기를 먼저 만나보세요.</p><article class=\"case\"><img src=\"/api/media/public/seed/99e3219b258dc60fdc3b02fb.jpg\" loading=\"lazy\" alt=\"테이블에 둘러앉아 식물을 심는 소규모 수업\"><div class=\"caption\"><h3>둘러앉아, 꽃바구니를 만드는 시간</h3><span>01</span></div><p>한 테이블에서 이야기를 나누며<br>직접 손으로 만들어가는 수업의 모습.</p></article><article class=\"case\"><img src=\"/api/media/public/seed/ca66882143d0a0e51fffaa56.jpg\" loading=\"lazy\" alt=\"넓은 교실에서 함께 참여하는 꽃 수업\"><div class=\"caption\"><h3>교실 가득, 각자의 꽃이 피는 시간</h3><span>02</span></div><p>앞에서 만드는 과정을 함께 살펴보고,<br>각자의 자리에서 하나씩 완성해가는 시간.</p><div class=\"gallery\"><img src=\"/api/media/public/seed/ef7111de88051014e4210506.jpg\" loading=\"lazy\" alt=\"꽃을 들고 만드는 방법을 설명하는 강사\"><img src=\"/api/media/public/seed/fcd6e506a74b942e493ec59f.jpg\" loading=\"lazy\" alt=\"꽃을 들고 수업에 참여하는 사람들\"></div></article></section>\n<section class=\"section\"><div class=\"eyebrow\">FIND YOUR CLASS</div><h2>무엇을 만들어볼까요?</h2><p>마음에 드는 수업을 골라보세요.<br>아직 모르겠다면, 추천받아도 괜찮아요.</p><div class=\"courses\" role=\"group\" aria-label=\"희망 수업\"><button class=\"course\" type=\"button\" data-course=\"꽃다발\" aria-pressed=\"false\"><small>01 / Bouquet</small><b>꽃다발</b><p>꽃을 고르고 묶어<br>마음을 전하는 선물로.</p></button><button class=\"course\" type=\"button\" data-course=\"꽃바구니\" aria-pressed=\"false\"><small>02 / Flower basket</small><b>꽃바구니</b><p>한 송이씩 꽂으며<br>나만의 꽃을 채워요.</p></button><button class=\"course\" type=\"button\" data-course=\"식물 심기\" aria-pressed=\"false\"><small>03 / Planting</small><b>식물 심기</b><p>내 손으로 심고<br>일상에서 함께 키워요.</p></button><button class=\"course\" type=\"button\" data-course=\"추천받고 싶어요\" aria-pressed=\"false\"><small>04 / Together</small><b>추천받고 싶어요 ↗</b><p>우리 모임에 어울리는<br>수업을 함께 골라요.</p></button></div></section>\n<section class=\"section\"><div class=\"eyebrow\">HOW IT WORKS</div><h2>준비는, 함께 차근차근.</h2><div class=\"steps\"><div class=\"step\"><span>01</span><div><b>모임 이야기를 들려주세요</b><p>희망 날짜와 예상 인원부터 알려주세요.</p></div></div><div class=\"step\"><span>02</span><div><b>우리에게 맞는 수업을 정해요</b><p>장소·시간·예산을 바탕으로 구성을 상담해요.</p></div></div><div class=\"step\"><span>03</span><div><b>내용을 확인하고 일정을 확정해요</b><p>준비물과 진행 방식까지 확인한 뒤 함께해요.</p></div></div></div></section>\n<section class=\"section form-section\" id=\"inquiry\"><div class=\"eyebrow\">LET’S PLAN YOUR CLASS</div><h2>우리 모임을<br>들려주세요.</h2><p>모든 것이 정해져 있지 않아도 괜찮아요.<br>알고 계신 내용만 가볍게 남겨주세요.</p><form id=\"form\"><div class=\"field\"><div class=\"legend\">어떤 모임인가요?</div><div class=\"chips\" id=\"groups\"><button type=\"button\" class=\"chip\" aria-pressed=\"false\">기업·기관</button><button type=\"button\" class=\"chip\" aria-pressed=\"false\">학교·어린이집</button><button type=\"button\" class=\"chip\" aria-pressed=\"false\">개인 모임</button><button type=\"button\" class=\"chip\" aria-pressed=\"false\">기타</button></div></div><div class=\"field\"><label for=\"date\">희망 날짜</label><div class=\"row\"><input id=\"date\" type=\"date\"><label class=\"check\"><input id=\"date-unknown\" type=\"checkbox\">아직 미정</label></div></div><div class=\"field\"><label for=\"people\">예상 인원</label><div class=\"row\"><input id=\"people\" type=\"number\" min=\"1\" placeholder=\"예: 10명\"><label class=\"check\"><input id=\"people-unknown\" type=\"checkbox\">아직 미정</label></div></div><div class=\"field\"><label for=\"course\">관심 있는 수업</label><select id=\"course\"><option value=\"\">선택해주세요</option>꽃다발</option><option>꽃바구니</option><option>식물 심기</option><option>추천받고 싶어요</option></select></div><details class=\"optional\"><summary>장소·예산 등 추가로 알려주실 내용 (선택)</summary><div class=\"field\"><label for=\"place\">희망 장소</label><input id=\"place\" placeholder=\"지역 또는 예정 장소\"></div><div class=\"field\"><label for=\"budget\">예산</label><input id=\"budget\" placeholder=\"1인당 또는 전체 예산\"></div><div class=\"field\"><label for=\"message\">요청사항</label><textarea id=\"message\" rows=\"3\" placeholder=\"모임의 목적이나 참여자 연령 등을 알려주세요.\"></textarea></div></details><button class=\"submit\" type=\"submit\">문의 내용 확인하고 카카오톡 상담하기 →</button><p class=\"note\">미리보기에서 내용을 확인한 뒤 복사해 카카오톡으로 전달해주세요. 문의는 자동 전송되지 않습니다.</p></form></section>\n<section class=\"section faq\"><div class=\"eyebrow\">GOOD TO KNOW</div><h2>궁금하실 이야기.</h2><details><summary>꽃을 처음 다뤄도 괜찮을까요?</summary><p>처음 참여하는 분들이 계시면 문의할 때 알려주세요. 참여자의 경험과 모임 성격을 고려해 수업을 상담할 수 있어요.</p></details><details><summary>준비물과 장소는 어떻게 정하나요?</summary><p>수업 종류와 장소에 따라 필요한 환경이 달라져요. 상담 시 제공 물품과 현장 준비 사항을 함께 확인해요.</p></details><details><summary>시간과 비용이 아직 정해지지 않았어요.</summary><p>날짜와 인원은 미정으로 남겨도 괜찮아요. 희망하는 수업이나 모임의 목적부터 알려주세요.</p></details></section><footer class=\"footer\"><b>대전꽃백화점</b><br>꽃과 식물, 그리고 함께하는 순간.<br>042-272-8815 · 대전광역시 동구 은어송로51번길 38-4 1층<br><span style=\"font-size:9px;letter-spacing:1px\">© DAEJEON FLOWER DEPARTMENT STORE</span></footer></main><div class=\"sticky\"><p>아직 정해진 게 없어도<br>편하게 시작해요.</p><a href=\"#inquiry\">우리 모임 수업 문의하기 ↗</a></div><dialog id=\"result\"><h2>이렇게 문의할 수 있어요.</h2><p>실제 전송 없이 작성 내용을 확인하는 예시예요.</p><pre id=\"summary\"></pre><button id=\"close\" type=\"button\">계속 둘러보기</button></dialog><script>\nconst $=id=>document.getElementById(id);document.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{$('course').value=b.dataset.course;syncCourse()});function syncCourse(){document.querySelectorAll('[data-course]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.course===$('course').value)))}$('course').onchange=syncCourse;document.querySelectorAll('#groups button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#groups button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});['date','people'].forEach(id=>$(id+'-unknown').onchange=()=>{$(id).disabled=$(id+'-unknown').checked});$('form').onsubmit=e=>{e.preventDefault();const group=document.querySelector('#groups [aria-pressed=\"true\"]');$('summary').textContent=['모임: '+(group?.textContent||'상담하며 정할게요'),'날짜: '+($('date-unknown').checked?'미정':$('date').value||'미정'),'인원: '+($('people-unknown').checked?'미정':$('people').value?$('people').value+'명':'미정'),'수업: '+($('course').value||'추천받고 싶어요'),$('place').value?'장소: '+$('place').value:'',$('budget').value?'예산: '+$('budget').value:'',$('message').value?'요청: '+$('message').value:''].filter(Boolean).join('\\n');parent.postMessage({type:'class-inquiry-preview',text:$('summary').textContent},'*')};$('close').onclick=()=>$('result').close();$('result').onclick=e=>{if(e.target===$('result'))$('result').close()};\n</script><script>const report=()=>parent.postMessage({type:\"class-height\",height:document.documentElement.scrollHeight},\"*\");new ResizeObserver(report).observe(document.body);window.addEventListener(\"load\",report);</script></html>";

import React, { useEffect, useMemo, useState, useId, useRef, useLayoutEffect, useContext, createContext } from "react";
import { createRoot } from "react-dom/client";

type Main = string | "PRESERVED" | "FLOWER" | "PLANT" | "PROPOSE" | "WEDDING" | "CEREMONY" | "FLOWER CLASS";
type FlowerProduct = "꽃다발" | "꽃바구니" | "화병꽃이" | "센터피스";
type FlowerStyle = "대전꽃백화점 스타일" | "바이닐 스타일";
type Size = "S" | "M" | "L" | "XL" | "SPECIAL";
type PickupMode = "픽업" | "배송" | "";
type Occasion = "생일" | "기념일" | "졸업" | "인사이동" | "개업" | "감사" | "부모님 선물";

type Route =
  | { kind: "home" }
  | { kind: "main"; main: Main; paymentId?: string }
  | { kind: "occasion"; occasion: Occasion };

const PageSelection=createContext<(main:string,detail?:string,inlineFoliage?:boolean)=>void>(()=>{});
const shareMain=['FLOWER','PLANT','PROPOSE','CEREMONY','PRESERVED','WEDDING','FLOWER CLASS'];
const shareOccasions=['생일','기념일','졸업','인사이동','개업','감사','부모님 선물'];
function sharedSelection(main:string,detail:string){
 if(!detail)return null;
 const item=product(detail);
 if(main==='PLANT'&&['관엽화분','동양난','서양난'].includes(detail))return {main,category:detail};
 if(!item?.active||!categoryVisible(cms,item.categoryCode?.startsWith('CAT_')?item.categoryCode:main))return null;
 if(main.startsWith('CAT_'))return item.categoryCode===main?{main,customProductId:detail}:null;
 if(item.group!==main||item.categoryCode?.startsWith('CAT_'))return null;
 if(main==='PLANT')return productCategory(item)?.code==='PLANT_FOLIAGE'?{main,category:'관엽화분',plant:detail}:item.custom?{main,customProductId:detail}:null;
 if(['FLOWER','PROPOSE','CEREMONY'].includes(main))return {main,category:detail};
 return {main,customProductId:detail};
}
function readStoreLink(search:string):{route:Route;finder:any;gift:any}{
 const q=new URLSearchParams(search),id=q.get('privatePayment'),main=q.get('category'),detail=q.get('product'),occasion=q.get('occasion');
 if(main==='CHRISTMAS'&&!christmasOpen(cms))return {route:{kind:'home'},finder:null,gift:null};
 if(main==='CHRISTMAS')return {route:{kind:'main',main},finder:null,gift:null};
 if(id!==null)return {route:{kind:'main',main:'PRIVATE_PAYMENT',...(id==='1'?{}:{paymentId:id})},finder:null,gift:null};
 if(main&&(shareMain.includes(main)||categoryNodes(cms).some(n=>n.code===main&&n.code.startsWith('CAT_')))){
  const finder=sharedSelection(main,detail||'');
  const graduation = main==='FLOWER' && finder?.category==='꽃다발' && q.get('from')==='graduation';
  const gift = main==='FLOWER' && finder?.category ? {product:finder.category, ...(graduation ? {graduation:true,request:outfitRequest(q.get('look')),...graduationSelection(q)} : {})} : null;
  return {route:{kind:'main',main},finder,gift};
 }
 return {route:occasion&&shareOccasions.includes(occasion)?{kind:'occasion',occasion:occasion as Occasion}:{kind:'home'},finder:null,gift:null};
}
function storeAddress(route:Route,finder:any,gift:any){
 const q=new URLSearchParams();
 if(route.kind==='occasion')q.set('occasion',route.occasion);
 if(route.kind==='main'){
  if(route.main==='PRIVATE_PAYMENT')q.set('privatePayment',route.paymentId||'1');
  else{
   q.set('category',route.main);
   const item=(finder?.main===route.main?(finder.customProductId||finder.plant||finder.category):null)||(route.main==='FLOWER'?gift?.product:null);
   if(item&&sharedSelection(route.main,item))q.set('product',item);
  }
 }
 return q.size?'/?'+q:'/';
}

const flowerPrices: Record<FlowerStyle, Record<Size, number>> = {
  "대전꽃백화점 스타일": { S: 35000, M: 50000, L: 70000, XL: 100000, SPECIAL: 200000 },
  "바이닐 스타일": { S: 37000, M: 57000, L: 93000, XL: 120000, SPECIAL: 280000 },
};

const openingPlants = [
  { name: "금전수", sizes: ["S", "M", "L"] },
  { name: "뱅갈고무나무", sizes: ["S", "M", "L", "XL"] },
  { name: "녹보수", sizes: ["S", "M", "L", "XL"] },
  { name: "떡갈고무나무", sizes: ["S", "M", "L"] },
  { name: "극락조", sizes: ["S", "M", "L"] },
  { name: "야레카야자", sizes: ["M", "L"] },
  { name: "인도고무나무", sizes: ["L"] },
  { name: "스노우사파이어", sizes: ["M"] },
  { name: "가지마루", sizes: ["L"] },
  { name: "송오브 인디아", sizes: ["M"] },
] as const;

const roseColors = [
  ["빨간색", "열정적인 사랑", "#b8242f"],
  ["주황색", "첫사랑의 고백", "#d47a31"],
  ["파란색", "불가능의 극복", "#607bbd"],
  ["코랄색", "따뜻한 사랑", "#dd8e82"],
  ["분홍색", "사랑의 시작", "#df9bad"],
  ["흰색", "존경과 순수의 사랑", "#f3efe6"],
] as const;

const roseQuantities = [
  { count: 20, price: 100000 },
  { count: 30, price: 145000, best: true },
  { count: 50, price: 240000 },
  { count: 100, price: 450000 },
];

const trunkPackages = [
  { name: "BASIC", price: 250000 },
  { name: "SIGNATURE", price: 300000, best: true },
  { name: "PREMIUM", price: 500000 },
];

const hotelPackages = [
  { name: "MINI", price: 259900, items: ["미니 꽃장식 3", "미니 화병", "꽃길", "바닥 미니풍선", "대형 레이스천", "맞춤 메시지", "지류", "쇼핑백"] },
  { name: "BASIC", price: 474900, items: ["특대형 꽃장식 1", "테이블 꽃장식 1", "화병", "꽃길", "바닥 미니풍선", "대형 레이스천", "맞춤 메시지", "지류", "쇼핑백"] },
  { name: "SIGNATURE", price: 564900, best: true, items: ["특대형 꽃장식 1", "테이블 꽃장식 2", "화병", "꽃다발", "꽃길", "바닥 미니풍선", "레이스천", "맞춤 메시지", "지류", "쇼핑백"] },
  { name: "PREMIUM", price: 744900, items: ["특대형 꽃장식 2", "테이블 꽃장식 2", "화병", "꽃다발", "꽃길", "바닥 미니풍선", "레이스천", "맞춤 메시지", "지류", "쇼핑백"] },
];

const hotelAddons = [
  ["흑백 액자 5장", 18000],
  ["일반 헬륨 풍선 10개", 25000],
  ["하트 헬륨풍선 5개", 20000],
  ["네추럴 생화 꽃다발", 60000],
  ["클래식 장미 단일 꽃다발", 100000],
  ["버진로드 꽃길 연출", 27000],
] as const;

const halfHourTimes = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return `${h}:${m}`;
});

const won = (price?: number | null) => price ? `${price.toLocaleString("ko-KR")}원` : "가격 추후 입력";
const smoothTo = goToStep;

function SectionHead({ eyebrow, title, desc, link }: { eyebrow?: string; title: string; desc?: string; link?: string }) {
  return <div className="section-head"><div>{eyebrow && <div className="section-label">{eyebrow}</div>}<h2 className="section-title">{txt(product(title)?.name||title)}</h2>{desc && <p className="section-desc">{txt(desc)}</p>}</div>{link && <button className="section-link">{link}</button>}</div>;
}

const cleanPhotoKey=(s:string)=>s.replace(/\s/g,'');
function findPhotos(id:string,style?:string,size?:string){return gallery(id,style,size);}
function orchidProductPhoto(size:string,style=''){
 const orchid=orientalOrchids.find(o=>o.size===size);
 if(!orchid)return undefined;
 const uploaded=cms.galleries[galleryKey('동양난',style,size)];
 return uploaded?.at(-1)?.src||cms.covers[orchidPhotoKey(orchid.name)]?.src||orchid.photo||undefined;
}
function bestsellerPhoto(p:{product:string;style?:string;size:string}){
 if(p.product==='동양난'&&orientalOrchids.some(o=>o.size===p.size))return orchidProductPhoto(p.size,p.style);
 const style=p.style||'';
 const exact=cms.galleries?.[galleryKey(p.product,style,p.size)];
 const pinned=exact?.find((image:any)=>image.pinned&&image.src);
 return pinned?.src||exact?.at(-1)?.src||cms.covers?.[p.product]?.src
  ||findPhotos(p.product,style,p.size)[0]?.src
  ||cms.galleries?.[galleryKey(p.product,'','')]?.at(-1)?.src||cover(p.product)?.src;
}
function labelPhotos(label:string){
 if(label==='JUST ROSE 30')return findPhotos('JUST ROSE',undefined,'30송이');
 if(label==='바이닐 스타일 꽃다발')return findPhotos('꽃다발','바이닐 스타일');
 if(label==='서양난')return findPhotos('서양난',undefined,'메인이미지');
 const parts=label.split(' · ');if(parts.length===3)return findPhotos(parts[0],parts[1]==='예산'?undefined:parts[1],parts[2]);
 const plant=label.match(/^(.*?) (S|M|L|XL|SPECIAL)$/);if(plant)return findPhotos(plant[1],undefined,plant[2]);
 const rose=label.match(/^JUST ROSE (\d+송이)$/);if(rose)return findPhotos('JUST ROSE',undefined,rose[1]);
 if(label==='관엽화분')return cms.products.filter((p:any)=>p.group==='PLANT'&&p.active&&productCategory(p)?.code==='PLANT_FOLIAGE').flatMap((p:any)=>gallery(p.id));
 if(label==='동양난')return findPhotos('산천조');
 if(label==='꽃바구니 대표 이미지')return findPhotos('꽃바구니');
 return findPhotos(label.replace(/ (제작사례|출고사례|제작사진)$/,''));
}
const styleDescriptions:Record<string,string>={
 '대전꽃백화점 스타일':'화훼장식기사 자격을 보유한 24년 차 플로리스트 임나혜가 제작합니다. 합리적인 가격대의 플라워 제품과 고객 맞춤형 스타일을 지향합니다. 40대 중반 이상인 분께 선물하실 때 추천드리는 스타일입니다.',
 '바이닐 스타일':'로드샵, 웨딩홀, 웨딩스튜디오 경력을 갖춘 8년 차 플로리스트 주혁이 제작합니다. 톤온톤 컬러 배색과 라인감을 중시합니다. 40대 중반 이하인 분께 선물하실 때 추천드리는 스타일입니다.'
};
previewAssets.bouquet=representatives['꽃다발'].src;
previewAssets.basket=representatives['꽃바구니'].src;
previewAssets.landing=catalog.filter(a=>a.role==='hero').map(a=>a.src);
for(const [key,name] of Object.entries({flower:'꽃',plant:'식물',wedding:'웨딩',propose:'프로포즈',class:'플라워클래스',ceremony:'화환'}))previewAssets.categories[key]=catalog.find(a=>a.role==='category'&&a.product===name)?.src;
for(const name of ['대전꽃백화점 스타일','바이닐 스타일'])previewAssets.profiles[name]=catalog.find(a=>a.role==='profile'&&cleanPhotoKey(a.product)===cleanPhotoKey(name))?.src;
function syncManagedContent(){
 for(const style of Object.keys(flowerPrices))for(const size of Object.keys(flowerPrices[style]))flowerPrices[style][size]=priceOf('꽃다발',style,size);
 previewAssets.bouquet=cover('꽃다발')?.src;previewAssets.basket=cover('꽃바구니')?.src;
 previewAssets.landing=catalog.filter(a=>a.role==='hero').map(a=>(cms.covers[a.path]??a).src);
 for(const [key,name]of Object.entries({flower:'꽃',plant:'식물',wedding:'웨딩',propose:'프로포즈',class:'플라워클래스',ceremony:'화환'})){const a=catalog.find(a=>a.role==='category'&&a.product===name);if(a)previewAssets.categories[key]=(cms.covers[a.path]??a).src;}
 for(const name of ['대전꽃백화점 스타일','바이닐 스타일']){const a=catalog.find(a=>a.role==='profile'&&cleanPhotoKey(a.product)===cleanPhotoKey(name));if(a)previewAssets.profiles[name]=(cms.covers[a.path]??a).src;}
 for(const p of roseQuantities)p.price=priceOf('JUST ROSE','',p.count+'송이') as number;
 for(const p of hotelPackages)p.price=priceOf('호텔','',p.name) as number;
}
(window as any).__dfdsStyleDescriptions=styleDescriptions;
function ManagedNotice({id}:any){const section=cms.sections[id];return <section className="coming-soon"><span>COMING SOON</span><h1>{section?.title||product(id)?.name||id}</h1><h2>준비 중입니다</h2><p>{section?.message||'상품을 준비하고 있습니다. 상담이 필요하시면 연락해주세요.'}</p><External>카카오톡 상담하기</External></section>}
function ProductIntro({id}:any){const p=product(id);return p?.description?<p className="section-desc managed-description">{p.description}</p>:null}
function ConsultProduct({id}:any){return <div><SectionHead title={product(id)?.name||id}/><ProductIntro id={id}/><Slider label={id} review={false}/><RecentProductPhotos product={id}/><External className="solid-btn">카카오톡으로 상담하기 →</External></div>}
const VASE_KEY='dfds-show-vase-v1';let vaseVisible=false;try{vaseVisible=localStorage.getItem(VASE_KEY)==='true'}catch{}
function setVaseVisible(value:boolean){vaseVisible=value;try{localStorage.setItem(VASE_KEY,String(value))}catch{}window.dispatchEvent(new Event('dfds-catalog'));}
function useVaseVisible(){const [value,setValue]=useState(vaseVisible);useEffect(()=>{const update=()=>setValue(vaseVisible);window.addEventListener('dfds-catalog',update);return()=>window.removeEventListener('dfds-catalog',update)},[]);return value;}
function VaseSetting(){const visible=useVaseVisible();return <div className="notice"><label className="check-row"><input type="checkbox" checked={visible} onChange={e=>setVaseVisible(e.target.checked)}/>꽃 메뉴에 화병꽃이 표시</label><p>켜면 고객 화면에 바로 나타납니다. 이 브라우저에 표시 설정이 저장됩니다.</p></div>}
function Photo({ label, tone = "flower", small = false, landscape = false }: { label: string; tone?: any; small?: boolean; landscape?: boolean }) {
 if(label==='근조화환'||label==='축하화환')return <div className={`photo tone-${tone} wreath-category-photo ${label==='근조화환'?'funeral-cover':'celebration-cover'}`}><StoreImage src={cms.covers[label]?.src||(label==='근조화환'?'/api/media/public/seed/category-funeral-venue.png':'/api/media/public/seed/category-celebrate-venue.png')} alt={label} loading="lazy"/></div>;
 const item=cms.covers[label]??cover(label==='꽃바구니 대표 이미지'?'꽃바구니':label)??labelPhotos(label)[0];
 return <div className={`photo tone-${tone} ${small ? "small" : ""} ${landscape ? "landscape" : ""}`}>{item?<StoreImage src={item.src} alt={label} data-photo-path={item.path} loading="lazy"/>:<span className="photo-label">{label}<br/><small>제작사진 준비 중</small></span>}</div>;
}


function ClassPreview(){useCMS();return <ClassInquiryFrame html={classHtml} channel={kakaoLinks(cms.settings.kakao).chat}/>;}

function Slider({label,tone='flower',count=4,photos,review=true,showCaptions=true}:any){
 const images=photos??labelPhotos(label);const [index,setIndex]=useState(0);useEffect(()=>setIndex(0),[label]);
 const move=(event:any,step:number)=>{const track=event.currentTarget.closest('.catalog-gallery').querySelector('.photo-slider');const next=Math.max(0,Math.min(images.length-1,index+step));track.scrollTo({left:next*(track.firstElementChild?.getBoundingClientRect().width+10||0),behavior:'smooth'});setIndex(next)};
 return <div className="catalog-gallery" data-gallery={label}>{images.length?<><div className="gallery-toolbar"><span>{label}</span><div><button type="button" aria-label={`${label} 이전 사진`} disabled={index===0} onClick={e=>move(e,-1)}>←</button><span aria-live="polite">{index+1} / {images.length}</span><button type="button" aria-label={`${label} 다음 사진`} disabled={index===images.length-1} onClick={e=>move(e,1)}>→</button></div></div><div className="photo-slider" tabIndex={0} aria-label={`${label} 사진 모음`} onScroll={e=>{const el=e.currentTarget;const width=el.firstElementChild?.getBoundingClientRect().width||0;if(width)setIndex(Math.max(0,Math.min(images.length-1,Math.round(el.scrollLeft/(width+10)))))}}>{images.map((a:any,i:number)=><figure className="photo-slide" key={a.path||a.src}><div className={`photo tone-${tone}`}><StoreImage src={a.src} alt={`${label} 제작 예시 ${i+1}`} data-photo-path={a.path} loading="lazy"/></div>{showCaptions&&<figcaption>{a.product}{a.style?' · '+(a.style.startsWith('대전')?'대전꽃백화점 스타일':'바이닐 스타일'):''}{a.size?' · '+a.size:''}</figcaption>}</figure>)}</div>{images.length>1&&<p className="swipe-note">사진을 좌우로 넘기거나 화살표를 눌러보세요.</p>}</>:<p className="gallery-empty">{label} 제작사진을 준비하고 있어요.</p>}{review&&<Reviews/>}</div>;
}

function Input({ label, value, setValue, type = "text", required = false, placeholder = "", help, nextStepId }: { label: string; value: string; setValue: (v: string) => void; type?: string; required?: boolean; placeholder?: string; help?: string; nextStepId?:string }) {
  const inputId=useId();const telephone=type==="tel"||/연락처|전화번호/.test(label);
  if(type==="date")return <DatePicker label={label} value={value} setValue={(v:string)=>{setValue(v);if(nextStepId)smoothTo(nextStepId)}} required={required}/>;
  return <div className="field"><label htmlFor={inputId}>{label}{required ? " *" : ""}</label><PhoneInput telephone={telephone} id={inputId} value={value} type={type} placeholder={placeholder} onChange={e=>setValue(e.target.value)}/>{help && <div className="help">{help}</div>}</div>;
}

function DeliveryDetails({id,destination,setDestination,detail,setDetail,receiver,setReceiver,phone,setPhone,nextId}:{
 id:string; destination:DeliveryDestination; setDestination:(value:DeliveryDestination)=>void;
 detail:string; setDetail:(value:string)=>void; receiver:string; setReceiver:(value:string)=>void;
 phone:string; setPhone:(value:string)=>void; nextId:string;
}){
 const area=findDaejeonDeliveryArea(destination.district,destination.dong);
 const valid=area&&detail.trim()&&receiver.trim()&&/^0\d{8,10}$/.test(phone.replace(/\D/g,''));
 return <StepReveal as="section" id={id} className="order-delivery-step order-input-step"
  onBlur={(event:any)=>{if(valid&&event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))smoothTo(nextId)}}>
  <SectionHead title="어디로 전해드릴까요?" desc="대전광역시 안에서 배송받으실 구와 동을 선택해주세요."/>
  <DeliveryTimeNotice/>
  <DaejeonDeliveryPicker destination={destination} onChange={value=>{setDestination(value);setDetail('')}}/>
  {area&&<>
   <Input label="상세주소" required value={detail} setValue={setDetail} placeholder="예: 가오로 123, 101동 1201호" help="선택한 동에 해당하는 도로명과 건물번호 또는 지번을 입력해주세요."/>
   <Input label="받으시는 분 성함" required value={receiver} setValue={setReceiver}/>
   <Input label="받으시는 분 연락처" required value={phone} setValue={setPhone}/>
  </>}
 </StepReveal>;
}
function Area({ label, value, setValue, placeholder = "" }: { label: string; value: string; setValue: (v: string) => void; placeholder?: string }) {
  return <div className="field"><label>{label}</label><textarea value={value} placeholder={placeholder} onChange={(e) => setValue(e.target.value)} /></div>;
}

const pickupTimes={includes:(time:string)=>pickupSlots().includes(time)};
function TimeSelect({label,value,setValue,required=true,pickupOnly=true}: {label:string;value:string;setValue:(v:string)=>void;required?:boolean;pickupOnly?:boolean}){
 const current=useCMS();const times=pickupOnly?pickupSlots():halfHourTimes;
 useEffect(()=>{if(value&&!times.includes(value))setValue('')},[pickupOnly,value,current.revision]);
 return <div><TimeButtons label={label} value={value} setValue={setValue} times={times} required={required}/>{pickupOnly&&<p className="help">픽업 가능 시간 · {cms.settings.pickupAllDay?'24시간':`${cms.settings.pickupStart}–${cms.settings.pickupEnd}`}</p>}</div>;
}

function Policy({kind,close}:any){return <div className="sheet-backdrop" onClick={close}><div className="sheet policy-sheet" onClick={e=>e.stopPropagation()}><h3>{{terms:'이용약관',privacy:'개인정보처리방침',refund:'취소·환불 안내'}[kind]}</h3><p style={{whiteSpace:'pre-wrap'}}>{cms.settings[kind]||'운영 정책을 준비하고 있습니다. 문의는 매장으로 연락해주세요.'}</p><button className="soft-btn" onClick={close}>닫기</button></div></div>}
function Privacy({checked,setChecked}:any){const [privacy,setPrivacy]=useState(false),[terms,setTerms]=useState(false);return <OrderConsents settings={cms.settings} privacy={privacy} terms={terms} onPrivacyChange={(v:boolean)=>{setPrivacy(v);setChecked(v&&terms)}} onTermsChange={(v:boolean)=>{setTerms(v);setChecked(v&&privacy)}}/>}

function ConsultSheet({close}:any){return <div className="sheet-backdrop" onClick={close}><div className="sheet" onClick={e=>e.stopPropagation()}><div className="sheet-handle"/><h3>어떤 도움이 필요하세요?</h3><p>상품선택 도움과 맞춤 제작은 카카오톡으로 상담해주세요.</p><External className="solid-btn">카카오톡 상담하기</External><button className="close-btn" onClick={close}>닫기</button></div></div>}
function Landing({ enter, consult }: { enter: () => void; consult: () => void }) {
  const [slide, setSlide] = useState(0);
  useEffect(() => { const timer = setInterval(() => setSlide((v) => (v + 1) % 3), 4000); return () => clearInterval(timer); }, []);
  const backgrounds = ["flower", "shop", "work"];
  return <section className="landing"><div className={`landing-bg ${backgrounds[slide]}`} style={{backgroundImage:`linear-gradient(180deg,rgba(0,0,0,.08),rgba(0,0,0,.60)),url(${previewAssets.landing[slide]})`,backgroundSize:"cover",backgroundPosition:"center"}} /><div className="landing-noise" /><div className="landing-content"><div className="landing-dots">{backgrounds.map((_, i) => <span key={i} className={`landing-dot ${i === slide ? "active" : ""}`} />)}</div><div className="landing-kicker">Since 2002 · Daejeon</div><h1>대전꽃백화점</h1><div className="landing-en">DAEJEON FLOWER DEPARTMENT STORE</div><div className="landing-tagline">Everyday flowers, meaningful moments.</div><div className="landing-actions"><button className="landing-btn primary" onClick={enter}>바로 주문하기</button><button className="landing-btn" onClick={consult}>카카오톡 상담하기</button></div></div></section>;
}

const quickItems: { main: Main; label: string; cls: string }[] = [
  { main: "FLOWER", label: "꽃", cls: "flower" },
  { main: "PLANT", label: "식물", cls: "plant" },
  { main: "PROPOSE", label: "프로포즈", cls: "propose" },
  { main: "WEDDING", label: "웨딩", cls: "wedding" },
  { main: "CEREMONY", label: "화환", cls: "ceremony" },
  { main: "FLOWER CLASS", label: "클래스", cls: "class" },
  { main: "PRESERVED", label: "프리저브드", cls: "preserved" },
];

const occasions: { name: Occasion; cls: string; sub: string }[] = [
  { name: "생일", cls: "birthday", sub: "BIRTHDAY" },
  { name: "기념일", cls: "anniversary", sub: "ANNIVERSARY" },
  { name: "졸업", cls: "graduation", sub: "GRADUATION" },
  { name: "인사이동", cls: "move", sub: "PERSONNEL" },
  { name: "개업", cls: "opening", sub: "OPENING" },
  { name: "감사", cls: "thanks", sub: "THANK YOU" },
  { name: "부모님 선물", cls: "thanks", sub: "FOR PARENTS" },
];

function StoreHome({navigate,consult,active=true}:any){return <>
<GraduationPopup active={active}/><HeroPhotos images={previewAssets.landing} active={active} />
<div className="content intent-content store-home-content">{christmasOpen(cms)&&<ChristmasBanner/>}<div className="practical-strip"><span>가오동 매장 픽업 · {cms.settings.pickupAllDay?'24시간':`${cms.settings.pickupStart}–${cms.settings.pickupEnd}`}</span><span>배송은 주소 확인 후 안내</span><span>비회원 주문 가능</span></div>
<Bestsellers photo={bestsellerPhoto} choose={(p:any)=>openBestseller(p,navigate)}/><section className="section compact" id="quick-shop"><SectionHead title="찾는 상품이 있으신가요?"/><MainCategoryNav items={categoryNodes(cms).filter(n=>!n.parent&&n.visible).sort((a,b)=>a.order-b.order).map(n=>({...quickItems.find(i=>i.main===n.code),main:n.code,label:n.name,cls:quickItems.find(i=>i.main===n.code)?.cls||'managed',image:cms.covers['category:'+n.code]?.src})).map(item=>({...item,image:item.image||(item.main==='PRESERVED'?(cms.covers['프리저브드 메뉴']?.src||'/api/media/public/seed/preserved-d-category-v2.png'):previewAssets.categories[item.cls]),preparing:!sectionOpen(item.main)})).concat([{main:'PRIVATE_PAYMENT',label:'개인고객결제창',cls:'private-payment',image:cms.covers['개인결제창 메뉴']?.src||'/api/media/public/seed/private-payment-s-v1.png',preparing:false}])} onChoose={(main:Main)=>{finderSelection=null;giftIntent=null;navigate({kind:'main',main})}}/></section>
<OccasionDiscovery choose={(occasion:any)=>navigate({kind:"occasion",occasion})}/>
<section className="section"><SectionHead title="예산 안에서, 마음에 맞게." desc="꽃다발 크기와 상품 가격을 먼저 비교해보세요."/><div className="budget-cards">{(['S','M','L'] as Size[]).map(size=><button key={size} onClick={()=>openGift(navigate,size)}><Photo label={`꽃다발 · 대전꽃백화점 스타일 · ${size}`}/><span className="budget-size">{size}</span><b>{won(flowerPrices['대전꽃백화점 스타일'][size])}</b><p>{sizeMeaning[size]}</p><small>{size==='S'?'매장 픽업 전용':'픽업 / 배송'}</small></button>)}</div><p className="honest-note">대전꽃백화점 스타일 기준. 바이닐 스타일은 별도 가격이며, 쇼핑백·배송비는 추가 확인합니다.</p><button className="text-link" onClick={()=>openGift(navigate)}>XL · SPECIAL까지 모두 보기 →</button></section>
<section className="section"><SectionHead title="어떤 분위기로 전할까요?" desc="보내주신 제작사진으로 꽃의 색감과 분위기를 살펴보세요."/><div className="real-work-grid"><button onClick={()=>openGift(navigate)}><StoreImage src={previewAssets.bouquet} alt="꽃다발 제작 예시"/><b>꽃다발</b><span>직접 건네는 순간을 위한 꽃</span></button><button onClick={()=>{giftIntent={product:'꽃바구니',size:''};navigate({kind:'main',main:'FLOWER'});setTimeout(()=>window.dispatchEvent(new CustomEvent('dfds-gift',{detail:giftIntent})),30)}}><StoreImage src={previewAssets.basket} alt="꽃바구니 제작 예시"/><b>꽃바구니</b><span>놓아두고 감상할 수 있는 꽃</span></button></div><p className="honest-note">꽃다발과 꽃바구니 제작 예시입니다. 상품 안에서 스타일·사이즈별 사진을 더 확인해보세요.</p><Reviews/></section>
<GiftFinder navigate={navigate} consult={consult}/>
<section className="section request-example"><SectionHead title="이 정도만 알려주셔도 좋아요."/><blockquote>“엄마 생신 선물이에요.<br/>분홍빛으로, 5만원 정도 생각하고 있어요.”</blockquote><p>꽃 이름을 몰라도 괜찮아요. 사용처와 원하는 색감을 남겨주세요. 미기재 시 보유 중인 꽃 중 가장 예쁜 꽃으로 제작합니다.</p><button className="soft-btn" onClick={consult}>내 상황으로 카카오톡 상담하기</button></section>
<section className="section receive-guide"><SectionHead title="받는 순간까지, 먼저 확인하세요."/><details><summary>오늘 받을 수 있나요?</summary><p>당일 제작과 수령 가능 여부는 재고·주문 상황에 따라 달라집니다. 일정이 급하다면 결제 전에 상담해주세요.</p><button className="soft-btn" onClick={consult}>날짜·시간 상담하기</button></details><details><summary>픽업과 배송은 어떻게 다른가요?</summary><p>S는 가오동 매장 픽업 전용입니다. 픽업은 {cms.settings.pickupAllDay?'24시간':`${cms.settings.pickupStart}부터 ${cms.settings.pickupEnd}까지`} 가능합니다. M 이상은 픽업·배송을 선택할 수 있어요. 배송비는 주소 확인 후 안내합니다.</p></details><details><summary>사진과 같은 꽃으로 만들어지나요?</summary><p>제작사진은 참고 예시입니다. 꽃 종류와 구성은 계절·입고 상황에 따라 달라질 수 있어요. 꼭 필요한 꽃이나 색상은 사전에 상담해주세요.</p></details><details><summary>선물할 때 추가로 준비할 것이 있나요?</summary><p>카드 메시지를 남길 수 있어요. 꽃다발 쇼핑백은 선택 시 2,000원이 추가됩니다. 부재중 배송을 원하실 경우 쇼핑백을 선택해주세요.</p></details></section>
<section className="section class-teaser"><div><div className="section-label">함께 만드는 시간</div><h2>선물하는 마음을,<br/>직접 꽃으로 만들어보세요.</h2><p>꽃다발 · 꽃바구니 · 식물 심기<br/>무엇을 배울지 몰라도 상담할 수 있어요.</p><button className="soft-btn" onClick={()=>navigate({kind:'main',main:'FLOWER CLASS'})}>실제 수업 모습 보기 →</button></div></section>
<StoreLocation/>
<div className="store-home-bottom">
 <a className="store-plant-care" href="/plant-care.html">
  <img src="/care-assets/771d5cced89eeb0cb545d3cc-320.webp" width="320" height="427" alt="" loading="lazy"/>
  <div>
   <h2>반려식물 관리 가이드</h2>
   <p>물주기와 빛, 온도를 살펴보세요.</p>
  </div>
  <span className="store-plant-care-arrow" aria-hidden="true">→</span>
 </a>
 <a className="store-plant-care store-cut-flower-care" href="/flower-care.html">
  <img src="/christmas/red-m.webp" width="1080" height="1440" alt="" loading="lazy"/>
  <div>
   <h2>꽃다발·꽃바구니 오래 보는 법</h2>
   <p>줄기별 자르는 법과 꽃바구니 물주기</p>
  </div>
  <span className="store-plant-care-arrow" aria-hidden="true">→</span>
 </a>
 <a className="store-plant-care store-flower-meanings" href="/flower-meanings.html">
  <img src="/flower-art-v3/83.webp" width="216" height="216" alt="" loading="lazy" style={{objectFit:'contain',mixBlendMode:'multiply'}}/>
  <div>
   <h2>꽃말 찾기</h2>
   <p>꽃 이름이나 전하고 싶은 마음으로 찾아보세요.</p>
  </div>
  <span className="store-plant-care-arrow" aria-hidden="true">→</span>
 </a>
 <PublicPhotoJournal data={cms}/>
 <StoreFlowerOrigins/>
</div></div></>}
function ProductTerms({id,title,pickup=true,delivery=true,plant=false,privateOrder=false}:{
  id:string;title:string;pickup?:boolean;delivery?:boolean;plant?:boolean;privateOrder?:boolean
}){
 const s=cms.settings;
 const funeral=id==='근조화환';
 const descriptions:Record<string,string>={
  '꽃다발':'선택한 스타일과 크기에 맞춰 생화를 한 다발로 묶어 포장해 드려요.',
  '꽃바구니':'물을 머금은 플로랄폼에 생화를 꽂아 바구니째 선물할 수 있도록 준비해요.',
  '화병꽃이':'화병에 어울리는 길이로 줄기를 다듬어 생화를 꽂아 드려요.',
  'JUST ROSE':'선택한 색상과 송이 수에 맞춰 장미 꽃다발을 제작해요.',
  '동양난':'선택한 품종과 규격에 맞춰 동양난을 화분에 심어 준비해요.',
  '서양난':'선택한 예산에 맞춰 입고된 서양난을 화분에 심어 준비해요.',
  '근조화환':'조문을 위한 화환과 리본을 준비해 확인된 장례식장으로 보내 드려요.',
  '축하화환':'행사에 맞춰 선택하신 화환을 제작하고 보내는 분과 축하 문구를 리본에 담아요.'
 };
 const desc=privateOrder?'매장과 상담한 상품의 구성과 금액을 결제 전에 확인해 주세요.':
   descriptions[id]||(plant?'식물마다 가지의 모양과 잎의 크기가 다르며 화분은 매장 상황에 따라 달라질 수 있어요.':'선택하신 옵션에 맞춰 준비하며 꽃의 종류와 색감은 입고 상황에 따라 달라질 수 있어요.');
 const phone=String(s.phone||'042-272-8815');
 return <aside aria-label="상품 상세 및 거래 조건" style={{background:'#f6f7f2',border:'1px solid #e1e6dc',borderRadius:14,padding:'16px 17px',margin:'16px 0',color:'#263d32',fontSize:14,lineHeight:1.65,wordBreak:'keep-all',overflowWrap:'anywhere',textAlign:'left'}}>
  <strong style={{fontSize:16}}>{title}</strong>
  <div style={{marginTop:5}}>{desc}</div>
  <div style={{marginTop:12,paddingTop:12,borderTop:'1px solid #dce2d8'}}><b>예약 가능 기간</b></div>
  {funeral?<div>장례식장과 빈소 확인 후 배송 가능 일시를 안내해 드려요. 발인 전 수령이 가능한지 주문 전에 문의해 주세요.</div>:
   privateOrder?<div>예약 상품은 수령일 기준 최대 60일 전부터 당일까지 상담으로 일정을 정해요. 결제 전 매장에 일정을 확인해 주세요.</div>:
   <><div>수령일 기준 최대 60일 전부터 당일까지 예약할 수 있어요. 휴무일과 마감 시간은 제외돼요.</div>
    {pickup&&<div>{preparationNotice['픽업']} {s.pickupAllDay?'24시간 운영':s.pickupStart+'~'+s.pickupEnd} · 30분 단위</div>}
    {delivery&&<div>{preparationNotice['배송']}</div>}</>}
  <div style={{marginTop:12}}><b>배송 기간</b></div>
  <div>{funeral?'장례식장 확인 후 매장과 협의한 일시에 배송해요.':privateOrder?'배송 상품은 상담으로 정한 날짜와 시간에 보내 드려요.':delivery?'예약한 수령일에 선택하신 시간에 맞춰 배송해요.': '매장 픽업 전용 상품으로 배송은 제공하지 않아요.'}</div>
  {pickup&&!privateOrder&&<div>픽업 장소 · 대전광역시 동구 은어송로51번길 38-4 1층</div>}
  <div style={{marginTop:12}}><b>취소·환불 정책</b></div>
  <div>주문번호와 함께 <a style={{color:'inherit',textDecoration:'underline'}} href={'tel:'+phone.replace(/[^0-9+]/g,'')}>{phone}</a> 또는 이메일로 신청해 주세요.</div>
  <div style={{marginTop:6}}>일반 상품은 통상 수령일부터 7일 이내 청약철회를 신청할 수 있어요. 법정 예외 사유가 있으면 제한될 수 있어요.</div>
  <div style={{marginTop:6}}>맞춤 생화 예약의 취소 차감은 사전 안내와 별도 동의를 거쳐 법정 요건을 충족한 경우에만 적용해요. 상품 하자나 오배송에는 차감하지 않아요.</div>
  <a style={{display:'inline-block',padding:'12px 0',color:'#23563a',textDecoration:'underline',fontWeight:700}} href="/refund" target="_blank" rel="noopener noreferrer">취소 시점별 환불률과 전체 정책 보기 ↗</a>
 </aside>
}

function PickupOrder({ title, price, size, requestPlaceholder = "요청사항이 있다면 작성해주세요.", allowCard = true, selectedStyle, sku, customization, graduationEntry=false, initialRequest="" }: { graduationEntry?:boolean;initialRequest?:string;sku?:any;customization?:any;selectedStyle?:string; title: string; price: number | null; size?: Size; requestPlaceholder?: string; allowCard?: boolean }) {
  const [mode, setMode] = useState<PickupMode>(size === "S" ? "픽업" : "");
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [date, setDate] = useState(""); const [time, setTime] = useState(""); const [detail, setDetail] = useState(""); const [receiver, setReceiver] = useState(""); const [receiverPhone, setReceiverPhone] = useState(""); const [request, setRequest] = useState(initialRequest); const [card, setCard] = useState(""); const [privacy, setPrivacy] = useState(false);
  useMemberOrderPrefill(setName,setPhone);
  const [bag,setBag]=useState(false);const flowId=useId();
  const [addGraduationPick,setAddGraduationPick]=useState(false);
  const pickSeason=useGraduationPick(date);
  const seasonalPick=graduationEntry&&pickSeason;
  const [bearWanted,setBearWanted]=useState(false);
  const showBear=seasonalPick&&sku?.product==='꽃다발'&&cms.settings.graduationBearEnabled!==false;
  const bearAdded=!!showBear&&bearWanted;
  useEffect(()=>{if(!showBear)setBearWanted(false)},[showBear]);
  useEffect(()=>{
    if(!seasonalPick)setAddGraduationPick(false);
  },[seasonalPick]);
  const hasCard=!!card.trim();
  const pick=graduationPickChoice(seasonalPick,card,addGraduationPick);
  const updateCard=(value:string)=>{setCard(value);if(!value.trim())setAddGraduationPick(false)};
  const [destination,setDestination]=useState(emptyDestination);
  const deliveryArea=mode==='배송'?findDaejeonDeliveryArea(destination.district,destination.dong):null;
  const address=deliveryArea&&detail.trim()?daejeonAddress(deliveryArea,detail):'';
  const isBouquet=sku?.christmas?sku.product==='꽃다발':!!sku?.product&&productCategory(product(sku.product)||{})?.code==='FLOWER_BOUQUET';
  const total=price ? price+(isBouquet&&bag?2000:0)+(pick==='paid'?graduationPick.price:0)+(bearAdded?graduationBearPrice:0) : null;
  useEffect(()=>{if(size==="S"){setMode("픽업");if(!graduationEntry)smoothTo(`${title}-form`)}},[size,title]);
  const ready = !!(mode && name && phone && date && time && (mode !== "픽업" || pickupTimes.includes(time)) && (mode === "픽업" || (address && receiver.trim() && /^0\d{8,10}$/.test(receiverPhone.replace(/\D/g,'')))) && price);
  const flowerOrder=isBouquet||sku?.product==='JUST ROSE'||(!!sku?.product&&product(sku.product)?.group==='FLOWER');
  const terms=<ProductTerms id={sku?.product||title} title={title} delivery={size!=="S"}/>;
  return <section className="section" data-quick-receive id={`${title}-receive`}>
    {!flowerOrder&&terms}
    <SectionHead eyebrow="ORDER" title="수령 방법" desc={size === "S" ? "S 사이즈는 매장 픽업 전용 상품입니다." : "픽업 또는 배송을 선택해주세요."} />
    {isBouquet&&<label className={`bag-option ${bag?'selected':''}`}><input type="checkbox" checked={bag} onChange={e=>setBag(e.target.checked)}/><span><b>쇼핑백 추가 <strong>+2,000원</strong></b><small>꽃다발을 담아 전달할 쇼핑백이 필요하신가요?</small></span></label>}
    {showBear&&<BearOption checked={bearAdded} onChange={setBearWanted}/>}
    {size === "S" ? <div className="notice">S 사이즈는 매장 픽업만 가능합니다. 배송은 M 사이즈부터 가능합니다.</div> : <div className="two"><button className={`option-card ${mode === "픽업" ? "selected" : ""}`} onClick={() => { setMode("픽업"); smoothTo(`${title}-form`); }}><b>픽업</b><div className="price">매장에서 직접 수령</div></button><button className={`option-card ${mode === "배송" ? "selected" : ""}`} onClick={() => { setMode("배송"); smoothTo(time?flowId+'-delivery':`${title}-form`); }}><b>배송</b><div className="price">대전 지역 동별 배송비 확인</div><small className="delivery-option-hint">도착시간 약 30분 전후 여유</small></button></div>}
    {mode && <StepReveal as="div" className="section" id={`${title}-form`}><SectionHead title="주문 정보를 입력해주세요" /><div className="form"><Input label="주문자 성함" required value={name} setValue={setName} /><Input label="주문자 연락처" required value={phone} setValue={setPhone} />
      <SchedulePicker mode={mode} label={mode==='픽업'?'픽업 날짜와 시간':'배송 날짜와 시간'} date={date} setDate={setDate} time={time} setTime={setTime} times={pickupSlots()} nextStepId={flowId+(mode==='배송'?'-delivery':'-requests')}/>

      {mode === "배송" && <DeliveryDetails id={flowId+'-delivery'} destination={destination} setDestination={setDestination} detail={detail} setDetail={setDetail} receiver={receiver} setReceiver={setReceiver} phone={receiverPhone} setPhone={setReceiverPhone} nextId={flowId+'-requests'}/>}
      <section className="order-input-step" id={flowId+'-requests'}><Area label="요청사항" value={request} setValue={setRequest} placeholder={requestPlaceholder} />{allowCard && <Area label={graduationEntry?'인쇄할 카드 메시지 (선택)':'카드 메시지'} value={card} setValue={updateCard} />}
      {graduationEntry&&allowCard&&<><p className="m-help">입력하신 문구를 카드에 인쇄해 꽃다발과 함께 넣어드려요.</p>
       {!hasCard&&<button className="soft-btn" type="button" onClick={()=>updateCard(graduationCardExamples[1])}>졸업 축하 예시 문구 넣기</button>}</>}
      {seasonalPick&&(hasCard?<label className={`bag-option ${pick==='paid'?'selected':''}`}><input type="checkbox" checked={pick==='paid'} onChange={e=>setAddGraduationPick(e.target.checked)}/>
       <span><b>졸업을 축하합니다 픽 추가 <strong>+1,000원</strong></b><small>약 25cm · 2월 20일까지 수령하는 꽃다발에 추가할 수 있어요.</small></span></label>
       :<p className="notice">카드 메시지를 남기지 않으면 졸업 축하 픽 1개를 무료로 넣어드려요.</p>)}
      </section><section className="order-input-step" id={flowId+'-confirm'}><div className="summary"><div className="summary-row"><span>상품 금액</span><b>{won(price)}</b></div>{isBouquet&&bag&&<div className="summary-row"><span>쇼핑백 추가</span><b>2,000원</b></div>}{bearAdded&&<div className="summary-row"><span>졸업 곰돌이</span><b>{won(graduationBearPrice)}</b></div>}{pick&&<div className="summary-row"><span>졸업 축하 픽</span><b>{pick==='included'?'무료 증정':'1,000원'}</b></div>}<div className="summary-row"><span>{mode==='배송'?'배송비 제외 합계':'합계'}</span><b>{won(total)}</b></div></div><Checkout onPrivacyChange={setPrivacy} disabled={!ready} title={title} payload={{sku,customization,productTitle:title,style:selectedStyle,mode,name,phone,date,time,address,deliveryArea,deliveryAddressDetail:mode==='배송'?detail:'',receiver:mode==='배송'?receiver:'',receiverPhone:mode==='배송'?receiverPhone:'',request,card:card.trim(),bag,privacy,...(graduationEntry?{graduationOrder:true,graduationPickAdd:pick==='paid',graduationBearAdd:bearAdded}:{}),optionTotal:total}}>{mode==='배송'?'결제하기':`${won(total)} 결제하기`}</Checkout></section></div></StepReveal>}
    {flowerOrder&&terms}
  </section>;
}

function CustomProductDetail({id}:any){useCMS();const p=product(id);const [variant,setVariant]=useState(()=>finderSelection?.customProductId===id?finderSelection.variantId||'':'');if(!p||!active(id))return <ManagedNotice id={id}/>;if(p.mode==='consult')return <ConsultProduct id={id}/>;const v=p.variants.find((v:any)=>v.id===variant&&v.active);return <div><SectionHead title={p.name}/><p className="ac-breadcrumb">{catalogPath(p,v).join(' › ')}</p><ProductIntro id={id}/><div className="size-grid">{p.variants.filter((v:any)=>v.active).map((option:any)=><button className={'size-card '+(variant===option.id?'selected':'')} key={option.id} onClick={()=>{setVariant(option.id);smoothTo('custom-product-'+id)}}><b>{option.style}</b><div className="size-name">{option.label||option.size||'기본 구성'}</div><div className="price">{option.price===null?'가격 확인 필요':won(option.price)}</div></button>)}</div>{v&&<StepReveal id={'custom-product-'+id}><Slider label={p.name+' '+(v.label||v.size)} photos={gallery(id,v.style,v.size)} review={false}/><RecentProductPhotos product={id} style={v.style} size={v.size}/>{p.group==='FLOWER'?<PickupOrder key={v.id} title={p.name+' '+(v.label||v.size)} price={v.price} size={v.size} selectedStyle={v.style} sku={{product:id,style:v.style,size:v.size}}/>:<PlantOrder key={v.id} title={p.name+' '+(v.label||v.size)} price={v.price} sku={{product:id,style:v.style,size:v.size}}/>}</StepReveal>}</div>}
function ManagedCategoryBranch({baseId,categoryCode,base}:any){const selectPage=useContext(PageSelection);useCMS();const [selected,setSelected]=useState(()=>finderSelection?.fromBestseller&&finderSelection.category===baseId?baseId:'');const extras=cms.products.filter((p:any)=>p.custom&&p.active&&productCategory(p)?.code===categoryCode);if(!extras.length)return base;if(selected)return <div><button className="back-btn" onClick={()=>setSelected('')}>← 상품 다시 선택</button>{selected===baseId?base:<CustomProductDetail id={selected}/>}</div>;return <div className="category-grid">{[product(baseId),...extras].filter(p=>p?.active).map((p:any)=><button key={p.id} className="product-card" onClick={()=>p.id===baseId?setSelected(p.id):selectPage(p.group,p.id)}><Photo label={p.id}/><div className="product-name">{p.name}</div></button>)}</div>}
function FlowerPage(){const selectPage=useContext(PageSelection);const showVase=useVaseVisible();const [product,setProduct]=useState<any>(giftIntent?.product||'');const [version,setVersion]=useState(0);useEffect(()=>{const handle=(e:any)=>{setProduct(e.detail.product);setVersion(v=>v+1)};window.addEventListener('dfds-gift',handle);return()=>window.removeEventListener('dfds-gift',handle)},[]);return <div><SectionHead eyebrow="FLOWER" title="어떤 모습으로 전할까요?" desc="상품을 고르면 크기와 가격부터 확인할 수 있어요."/>{!product&&<div className="category-grid">{cms.products.filter((p:any)=>p.group==='FLOWER'&&p.active&&!p.categoryCode?.startsWith('CAT_')).map((p:any)=>p.id).map(p=><button className="product-card" key={p} onClick={()=>{selectPage('FLOWER',p);smoothTo('flower-detail')}}><Photo label={p}/><div className="product-name">{cms.products.find((x:any)=>x.id===p)?.name||p}</div><div className="product-meta">{p===moneyGiftId?'사진으로 구성 살펴보기 · 카카오톡 상담':'크기·가격·제작 예시 살펴보기'}</div></button>)}</div>}{product&&<StepReveal as="div" id="flower-detail"><button data-step-back className="back-btn" onClick={()=>{selectPage('FLOWER')}}>← 꽃 종류 다시 선택</button>{!active(product)?<ManagedNotice id={product}/>:product===moneyGiftId?<><ProductTerms id={moneyGiftId} title={product(moneyGiftId)?.name||moneyGiftId}/><MoneyGiftFlowers/></>:cms.products.find((p:any)=>p.id===product)?.custom?<CustomProductDetail id={product}/>:cms.products.find((p:any)=>p.id===product)?.mode==='consult'?<ConsultProduct id={product}/>:product==='센터피스'?<Centerpiece/>:<FlowerOrder key={product+version} product={product}/>}</StepReveal>}</div>}
function FlowerOrder({product}:any){
 useEffect(()=>{
   if (!giftIntent?.graduation) return;
   const target = giftIntent.size && giftIntent.style ? 'flower-photo-guide' : 'flower-size';
   const timer=target==='flower-photo-guide'
     ? window.setTimeout(()=>document.querySelector('#flower-photo-guide header')?.scrollIntoView({block:'nearest',behavior:reduceMotion()?'auto':'smooth'}),100)
     : goToStep(target);
   return ()=>clearTimeout(timer);
 },[]);
const [style,setStyle]=useState<FlowerStyle|''>(giftIntent?.style||'');const [size,setSize]=useState<Size|''>(giftIntent?.size||'');const price=style&&size?priceOf(product,style,size):null;const sizes:Size[]=[...new Set(cms.products.find((p:any)=>p.id===product)?.variants.filter((v:any)=>v.active).map((v:any)=>v.size))] as Size[];return <div className="intent-order"><ProductIntro id={product}/>{['꽃다발','꽃바구니'].includes(product)&&<div id="flower-photo-guide"><SizePhotoGallery product={product}/></div>}<SectionHead title={product} desc="원하는 크기와 예산을 먼저 정하고, 제작 스타일을 골라주세요."/>{size&&<button data-step-back className="back-btn" onClick={()=>{setSize('');setStyle('')}}>← 크기 다시 선택</button>}{style&&<button data-step-back className="back-btn" onClick={()=>setStyle('')}>← 스타일 다시 선택</button>}<div className="order-steps"><span className={!size?'active':''}>1 크기·예산</span><span className={size&&!style?'active':''}>2 스타일</span><span className={style&&size?'active':''}>3 수령·요청</span></div>
{style&&!size&&<div className="notice selected-style-notice"><b>{style}</b><p>이 스타일로 제작할 꽃다발의 크기를 골라주세요. 스타일은 다음 단계에서 변경할 수 있어요.</p></div>}
<section id="flower-size" className="section compact"><SectionHead title="어느 정도의 선물을 생각하세요?" desc="크기가 마음의 크기를 뜻하지는 않아요. 건네는 상황과 예산에 맞춰 골라주세요."/><div className="intent-size-grid">{sizes.map(s=><button className={`size-card ${size===s?'selected':''}`} key={s} onClick={()=>{setSize(s);smoothTo(style?'flower-gallery':'flower-style')}}><div className="size-name">{variantLabel(product,s)}</div><b>{sizeMeaning[s]}</b>{<div className="dual-price"><span>대전꽃백화점 <strong>{won(priceOf(product,'대전꽃백화점 스타일',s))}</strong></span><span>바이닐 <strong>{won(priceOf(product,'바이닐 스타일',s))}</strong></span></div>}<small>{s==='S'?'매장 픽업 전용':'픽업 / 배송'}</small></button>)}</div><p className="honest-note">상품 가격 기준 · 배송비는 주소 확인 후 안내 · 꽃다발 쇼핑백 선택 시 +2,000원</p></section>

{size&&<StepReveal as="section" className="section" id="flower-style">
  <SectionHead title={product+' 스타일 선택'}/>
  <FlowerStyleComparison product={product} size={size} selectedStyle={style}
    onSelect={next=>{setStyle(next);smoothTo('flower-gallery')}}/>
  <External>스타일 선택 도움받기 →</External>
</StepReveal>}
{style&&size&&<StepReveal as="section" className="section" id="flower-gallery"><SectionHead title="선택한 상품" desc="선택 내용을 확인하고 수령 방법과 요청사항을 남겨주세요."/><div className="summary"><div className="summary-row"><span>선택한 상품</span><b>{product} {size}</b></div><div className="summary-row"><span>제작 스타일</span><b>{style}</b></div><div className="summary-total">{won(price)}</div><p className="honest-note">꽃 종류와 구성은 계절·입고 상황에 따라 달라질 수 있어요.</p></div><PickupOrder graduationEntry={!!giftIntent?.graduation} initialRequest={giftIntent?.graduation?giftIntent.request:undefined} sku={{product:product,style,size}} selectedStyle={style} title={`${product}-${size}`} price={price} size={size} requestPlaceholder="예: 엄마 생신 선물이에요. 분홍빛으로 부탁드려요. 꽃 이름은 몰라도 괜찮아요."/></StepReveal>}</div>}

const flowerStyleSummaries: Record<FlowerStyle, { florist: string; description: string }> = {
  '대전꽃백화점 스타일': { florist: '임나혜 · 화훼장식기사', description: '풍성하고 단정한 구성' },
  '바이닐 스타일': { florist: '주혁 · 웨딩·스튜디오 경력', description: '톤온톤 배색과 자연스러운 선' },
};

function FlowerStyleComparison({product, size, selectedStyle, onSelect}:{
  product:string; size:Size; selectedStyle:FlowerStyle|''; onSelect:(style:FlowerStyle)=>void;
}){
  const variants=cms.products.find((item:any)=>item.id===product)?.variants;
  const styles=(Object.keys(flowerStyleSummaries) as FlowerStyle[])
    .filter(style=>variants?.some((variant:any)=>variant.style===style&&variant.size===size&&variant.active));
  const hasPhotoStrip=product==='꽃다발'||product==='꽃바구니';

  return <>
    <div className="style-grid flower-style-comparison" data-single={styles.length===1}>
      {styles.map(style=>{
        const {florist,description}=flowerStyleSummaries[style];
        const introduction=cms.styles[style]??styleDescriptions[style];
        const selected=style===selectedStyle;
        return <article key={style} className={`style-card flower-style-option ${selected?'selected':''}`}
          onClick={event=>{
            const target=event.target;
            if(!(target instanceof Element)||!event.currentTarget.contains(target))return;
            if(target.closest('button, a, details, .style-photo-strip, .photo-slider'))return;
            onSelect(style);
          }}>
          <div className="style-profile">
            <div className="avatar"><StoreImage src={previewAssets.profiles[style]} alt={florist.split(' · ')[0]}/></div>
            <div className="flower-style-heading">
              <b>{style}</b>
              <p><span>{variantLabel(product,size,style)}</span> <strong>{won(priceOf(product,style,size))}</strong></p>
            </div>
          </div>
          <div className="flower-style-intro">
            <p>{florist}</p>
            <p>{description}</p>
            {introduction?.trim()&&<details>
              <summary>소개 더 보기</summary>
              <p className="flower-style-full-intro">{introduction}</p>
            </details>}
          </div>
          <div className="flower-style-photos">
            {hasPhotoStrip?<StylePhotoStrip product={product} style={style} size={size} heading="제작사진"/>:
              <Slider key={product+style+size} label={`${product} · ${style} · ${size}`} photos={findPhotos(product,style,size)} review={false}/>}
          </div>
          <button type="button" className="select-btn" aria-pressed={selected}
            aria-label={style+(selected?' 선택됨':' 선택하기')} onClick={()=>onSelect(style)}>
            {selected?'선택됨 ✓':'이 스타일 선택'}
          </button>
        </article>;
      })}
    </div>
    {hasPhotoStrip&&<p className="style-photo-hint">제작사진을 좌우로 넘기거나 눌러서 크게 볼 수 있어요.</p>}
  </>;
}

function Centerpiece(){return <div><SectionHead title="센터피스" desc="행사·공간·수량·소재에 따라 달라지는 맞춤 상품입니다."/><Slider label="센터피스 제작사례"/><RecentProductPhotos product="센터피스"/><div className="section"><External className="solid-btn">센터피스 상담하기 →</External></div></div>}
function PlantMessage({onChange}:any) {
  const [type, setType] = useState<"card" | "ribbon" | "">(""); const [card, setCard] = useState(""); const [left, setLeft] = useState(""); const [right, setRight] = useState("");
  useEffect(()=>onChange?.({type,card,left,right}),[type,card,left,right]);
  return <section className="section"><SectionHead eyebrow="MESSAGE" title="메시지 방식" desc="카드 메시지 또는 리본 문구 중 하나만 선택할 수 있습니다." /><div className="message-grid"><button className={`message-card ${type === "card" ? "selected" : ""}`} onClick={() => { setType("card"); smoothTo("plant-message-detail"); }}><Photo label="카드" tone="neutral" small /><div className="message-name">카드 메시지</div></button><button className={`message-card ${type === "ribbon" ? "selected" : ""}`} onClick={() => { setType("ribbon"); smoothTo("plant-message-detail"); }}><Photo label="리본" tone="neutral" small /><div className="message-name">리본 문구</div></button></div>{type && <StepReveal as="div" id="plant-message-detail" className="section">{type === "card" ? <Area label="카드 메시지" value={card} setValue={setCard} /> : <div className="form"><Input label="왼쪽 리본 문구" value={left} setValue={setLeft} /><Input label="오른쪽 리본 문구" value={right} setValue={setRight} /></div>}</StepReveal>}</section>;
}

function PlantOrder({title,price,sku,customization}:{title:string;price:number|null;sku?:any;customization?:any}){
 const [message,setMessage]=useState<any>({}),[mode,setMode]=useState<PickupMode>('');const flowId=useId();
 const [name,setName]=useState(''),[phone,setPhone]=useState(''),[date,setDate]=useState(''),[time,setTime]=useState(''),[detail,setDetail]=useState(''),[receiver,setReceiver]=useState(''),[receiverPhone,setReceiverPhone]=useState(''),[request,setRequest]=useState(''),[privacy,setPrivacy]=useState(false);
  useMemberOrderPrefill(setName,setPhone);
 const item=product(sku?.product),pickupAllowed=item?.pickup!==false,deliveryAllowed=item?.delivery!==false;
 const formId=`plant-${sku?.product||title}-${sku?.size||''}-receive-form`;
 const [destination,setDestination]=useState(emptyDestination);
 const deliveryArea=mode==='배송'?findDaejeonDeliveryArea(destination.district,destination.dong):null;
 const address=deliveryArea&&detail.trim()?daejeonAddress(deliveryArea,detail):'';
 const ready=!!(mode&&name&&phone&&date&&time&&price&&(mode==='픽업'?pickupAllowed&&pickupTimes.includes(time):deliveryAllowed&&address&&receiver.trim()&&/^0\d{8,10}$/.test(receiverPhone.replace(/\D/g,''))));
 return <section className="section plant-order" data-quick-receive><ProductTerms id={sku?.product||title} title={title} plant pickup={pickupAllowed} delivery={deliveryAllowed}/>
    <SectionHead eyebrow="ORDER" title="수령 방법" desc="가능한 수령 방법을 선택해 주세요."/><div className="summary"><div className="summary-row"><span>상품</span><b>{title}</b></div><div className="summary-total">{won(price)}</div></div><div className="two plant-receive-options">{pickupAllowed&&<button type="button" aria-pressed={mode==='픽업'} className={`option-card ${mode==='픽업'?'selected':''}`} onClick={()=>{setMode('픽업');smoothTo(formId)}}><b>픽업</b><div className="price">매장에서 직접 수령</div><small>은어송로51번길 38-4 1층 · 배송비 없음</small></button>}{deliveryAllowed&&<button type="button" aria-pressed={mode==='배송'} className={`option-card ${mode==='배송'?'selected':''}`} onClick={()=>{setMode('배송');smoothTo(time?flowId+'-delivery':formId)}}><b>배송</b><div className="price">원하시는 곳으로 전하기</div><small>대전 지역 동별 배송비 확인</small></button>}</div>{mode&&<StepReveal id={formId} className="plant-receive-form"><SectionHead title="주문 정보를 입력해주세요"/><div className="form"><Input label="주문자 성함" required value={name} setValue={setName}/><Input label="주문자 연락처" required value={phone} setValue={setPhone}/>{mode==='픽업'&&<div className="plant-pickup-location"><b>대전꽃백화점에서 직접 받아요</b><p>대전광역시 동구 은어송로51번길 38-4 1층</p><small>픽업 가능 시간 · {cms.settings.pickupAllDay?'24시간':`${cms.settings.pickupStart}–${cms.settings.pickupEnd}`} · 배송비 없음</small></div>}<SchedulePicker mode={mode} label={mode==='픽업'?'픽업 날짜와 시간':'배송 날짜와 시간'} date={date} setDate={setDate} time={time} setTime={setTime} times={pickupSlots()} nextStepId={flowId+(mode==='배송'?'-delivery':'-requests')}/>{mode==='배송'&&<DeliveryDetails id={flowId+'-delivery'} destination={destination} setDestination={setDestination} detail={detail} setDetail={setDetail} receiver={receiver} setReceiver={setReceiver} phone={receiverPhone} setPhone={setReceiverPhone} nextId={flowId+'-requests'}/>}<section className="order-input-step" id={flowId+'-requests'}><Area label="요청사항" value={request} setValue={setRequest}/><PlantMessage onChange={setMessage}/></section><section className="order-input-step" id={flowId+'-confirm'}><Checkout onPrivacyChange={setPrivacy} disabled={!ready} title={title} payload={{sku,customization,message,productTitle:title,mode,name,phone,date,time,address,deliveryArea,deliveryAddressDetail:mode==='배송'?detail:'',optionTotal:price,receiver:mode==='배송'?receiver:'',receiverPhone:mode==='배송'?receiverPhone:'',request,privacy}}>{mode==='배송'?'결제하기':`${won(price)} 결제하기`}</Checkout></section></div></StepReveal>}</section>;
}

function PlantPage() {
  useEffect(()=>{
    if(window.location.hash==='#plant-detail' && finderSelection?.category==='관엽화분'){
      const timer=goToStep('plant-detail');
      return ()=>clearTimeout(timer);
    }
  },[]);
  const selectPage=useContext(PageSelection);
  const [category] = useState<"관엽화분" | "동양난" | "서양난" | "">(finderSelection?.main==='PLANT'?finderSelection.category:'');
  return <div><SectionHead eyebrow="PLANT" title="식물" desc="관엽화분과 난을 공간과 목적에 맞게 선택할 수 있습니다." />{!category && <div className="category-grid">{(["관엽화분", "동양난", "서양난"] as const).filter(active).map((c) => <button className="product-card" key={c} onClick={() => { selectPage('PLANT',c); smoothTo("plant-detail"); }}><Photo label={c} tone={c === "동양난" || c === "서양난" ? "orchid" : "plant"} /><div className="product-name">{product(c)?.name||c}</div></button>)}</div>}{category && <StepReveal as="div" className="section" id="plant-detail"><button data-step-back className="back-btn" onClick={()=>selectPage('PLANT')}>← 종류 다시 선택</button>{category === '관엽화분'?<OpeningPlant/>:!active(category)?<ManagedNotice id={category}/>:product(category)?.mode==='consult'?<ConsultProduct id={category}/>:category === '동양난'?<ManagedCategoryBranch baseId="동양난" categoryCode="PLANT_ORIENTAL_ORCHID" base={<OrientalOrchid/>}/>:<ManagedCategoryBranch baseId="서양난" categoryCode="PLANT_WESTERN_ORCHID" base={<WesternOrchid/>}/>}</StepReveal>}</div>;
}

const deferredPlants=['떡갈고무나무','극락조','야레카야자'];
let enabledDeferredPlants:string[]=[];try{enabledDeferredPlants=JSON.parse(localStorage.getItem('dfds-deferred-plants')||'[]')}catch{}
function setDeferredPlant(name:string,active:boolean){enabledDeferredPlants=active?[...new Set([...enabledDeferredPlants,name])]:enabledDeferredPlants.filter(x=>x!==name);try{localStorage.setItem('dfds-deferred-plants',JSON.stringify(enabledDeferredPlants))}catch{}window.dispatchEvent(new Event('dfds-catalog'));}
function useAvailablePlants(){useCMS();return cms.products.filter((p:any)=>p.group==='PLANT'&&p.active&&productCategory(p)?.code==='PLANT_FOLIAGE').map((p:any)=>({...p,sizes:[...new Set<string>(p.variants.filter((v:any)=>v.active&&!v.retired).map((v:any)=>v.size))]}));}

const variantLabel=(id:string,size:string,style?:string)=>cms.products.find((p:any)=>p.id===id)?.variants.find((v:any)=>v.size===size&&(!style||v.style===style))?.label||size;
function OpeningPlant() {
 const selectPage=useContext(PageSelection);
 const availablePlants=useAvailablePlants();
 const root=useRef<HTMLDivElement>(null);
 const [plant,setPlant]=useState(()=>finderSelection?.category==='관엽화분'?finderSelection.plant||'':'');
 const selected=availablePlants.find(p=>p.id===plant);
 const [size,setSize]=useState(()=>finderSelection?.size||(selected?.sizes.length===1?selected.sizes[0]:''));
 const [scrollRequest,setScrollRequest]=useState<{target:string}|null>(null);
 const nextStep=selected?.sizes.length===1?'#opening-gallery':selected?.sizes.length?'#opening-size':'#opening-no-options';
 function choosePlant(p:{id:string;sizes:string[]}){
  if(plant!==p.id){
   selectPage('PLANT',p.id,true);
   setPlant(p.id);
   setSize(p.sizes.length===1?p.sizes[0]:'');
  }
  setScrollRequest({target:p.sizes.length===1?'#opening-gallery':p.sizes.length?'#opening-size':'#opening-no-options'});
 }
 useLayoutEffect(()=>{
  if(!selected||(!scrollRequest&&(finderSelection?.fromBestseller||finderSelection?.quickOrder)))return;
  const target=root.current?.querySelector<HTMLElement>(scrollRequest?.target||nextStep);
  if(!target)return;
  const frame=window.requestAnimationFrame(()=>{
   target.dataset.stepMotion='shown';
   target.scrollIntoView({behavior:'instant' as ScrollBehavior,block:'start'});
  });
  return()=>window.cancelAnimationFrame(frame);
 },[selected?.id,nextStep,scrollRequest]);
  return <div ref={root}><SectionHead title="관엽화분" desc="식물 종류와 사이즈를 선택해주세요." /><div className="category-grid">{availablePlants.map((p) => <button className="product-card" key={p.id} aria-pressed={plant===p.id} onClick={() => choosePlant(p)}><Photo label={p.id} tone="plant" /><div className="product-name">{p.name}</div><div className="product-meta">{p.sizes.map((s:string)=>variantLabel(p.id,s)).join(" · ")}</div></button>)}</div>{selected && selected.sizes.length > 1 && <StepReveal as="section" className="section" id="opening-size"><SectionHead eyebrow="STEP 02" title={selected.name+' 사이즈 선택'} /><div className="size-grid">{selected.sizes.map((s) => <button className={`size-card ${size === s ? "selected" : ""}`} key={s} onClick={() => { setSize(s); setScrollRequest({target:"#opening-gallery"}); }}><div className="size-name">{variantLabel(plant,s)}</div><Photo label={`${plant} ${s}`} tone="plant"/><div className="price">{won(priceOf(plant,'',s))}</div></button>)}</div></StepReveal>}{selected&&!selected.sizes.length&&<StepReveal as="section" className="section" id="opening-no-options"><SectionHead title={selected.name}/><p className="notice">선택 가능한 사이즈는 매장에 문의해주세요.</p><External>카카오톡 상담하기</External></StepReveal>}{selected && size && <StepReveal as="section" className="section" id="opening-gallery"><SectionHead eyebrow="REFERENCE" title={`${selected?.name||plant} ${size} 제작 이미지`} /><Slider label={`${plant} ${size}`} tone="plant" /><RecentProductPhotos product={plant} style="" size={size} heading="이 상품으로 전해드린 식물"/><p className="plant-pot-note">화분은 매장 상황에 따라 변경될 수 있습니다.</p><ProductIntro id={plant}/>{cms.products.find((p:any)=>p.id===plant)?.mode==='consult'?<External className="solid-btn">카카오톡 상담하기</External>:<PlantOrder key={plant+':'+size} sku={{product:plant,style:'',size}} title={`${plant} / ${size}`} price={priceOf(plant,'',size)} />}</StepReveal>}</div>;
}

function OrientalOrchid() {
 const initial=finderSelection?.category==='동양난'?(finderSelection.variant||''):'';
 const [choice,setChoice]=useState(initial);
 const options=orientalOrchids.map(o=>({...o,variant:product('동양난')?.variants.find((v:any)=>v.size===o.size&&v.active)})).filter(o=>o.variant);
 const selected=options.find(o=>o.size===choice);
 useEffect(()=>{if(finderSelection?.fromBestseller)return;const timer=goToStep('orchid-bridge',document,'center');return()=>clearTimeout(timer)},[]);
 return <div className="variety-orchid"><SectionHead eyebrow="ORIENTAL ORCHID" title="마음에 맞는 동양난을 골라주세요" desc="품종의 분위기를 비교하고, 아래에서 상품을 선택해주세요."/>
 <section className="orchid-guide-grid" aria-label="동양난 네 품종 설명">{orientalOrchids.map(o=>{const photo=cms.covers[orchidPhotoKey(o.name)]?.src||o.photo;return <article className="orchid-variety-guide" key={o.name}>{photo?<StoreImage src={photo} alt={o.name+' 품종 참고 사진'} loading="lazy"/>:<div className="orchid-photo-pending"><span>ORIENTAL ORCHID</span><b>{o.name}</b><small>품종 사진 준비 중</small></div>}<div className="orchid-guide-copy"><small>{o.tag}</small><h3>{o.name}</h3><p>{txt(o.description)}</p><span className="orchid-recommend">추천 · {o.recommend}</span></div></article>})}</section>
 <RecentProductPhotos product="동양난" style="" heading="최근에 전해드린 동양난"/><div id="orchid-bridge" className="orchid-guide-bridge"><span>아래에서 상품을 선택해주세요 ↓</span></div>
 <section className="section orchid-options" id="orchid-pot" aria-labelledby="orchid-choice-title"><div className="section-label">STEP 01 · 상품 선택</div><h2 id="orchid-choice-title">어떤 난으로 전할까요?</h2><p className="section-desc">사진과 금액을 확인하고 원하시는 상품을 선택해주세요.</p><div className="orchid-option-grid">{options.map(o=>{const photo=orchidProductPhoto(o.size,o.variant.style);return <button type="button" aria-pressed={choice===o.size} className={'orchid-option pot-card '+(choice===o.size?'selected':'')} key={o.size} onClick={()=>{setChoice(o.size);smoothTo('orchid-order')}}><span className="orchid-option-photo">{photo?<StoreImage src={photo} alt={o.name+' 상품 참고 사진'} loading="lazy"/>:<span>사진 준비 중</span>}</span><span className="orchid-option-radio" aria-hidden="true">{choice===o.size?'✓':''}</span><span className="orchid-option-copy"><b>{o.variant.label||o.size}</b><strong>{o.variant.price===null?'가격 확인 필요':won(o.variant.price)}</strong></span></button>})}</div><p className="plant-pot-note">화분은 매장 상황에 따라 변경될 수 있습니다.</p></section>
 {selected&&<StepReveal id="orchid-order"><div className="season-order-summary"><b>{selected.variant.label||selected.size}</b><p>{selected.name} · {selected.variant.price===null?'가격 확인 필요':won(selected.variant.price)}</p></div><PlantOrder key={selected.size} sku={{product:'동양난',style:'',size:selected.size}} customization={{orchidVariety:selected.name,orchidConfiguration:selected.size}} title={'동양난 / '+(selected.variant.label||selected.size)} price={selected.variant.price}/></StepReveal>}</div>;
}

function WesternOrchid() {
  const [budget, setBudget] = useState<number | null>(finderSelection?.category==='서양난'?(finderSelection.price??null):null); const [wrap, setWrap] = useState(false);
  const total = budget ? budget + (wrap ? 15000 : 0) : null;
  return <div><SectionHead title="서양난" desc="입고 품종이 자주 달라지기 때문에 예산을 기준으로 가장 좋은 상품을 제안드립니다." /><MonthlyOrchids data={cms}/><Slider label="서양난 출고사례" tone="orchid" count={5} /><section className="section"><SectionHead eyebrow="STEP 01" title="예산 선택" /><div className="size-grid">{cms.products.find((p:any)=>p.id==='서양난').variants.filter((v:any)=>v.active&&v.price).map((v:any)=>v.price).map((p) => <button className={`size-card ${budget === p ? "selected" : ""}`} key={p} onClick={() => { setBudget(p); smoothTo("western-wrap"); }}><Photo label={`서양난 · 예산 · ${p/10000}만원`} tone="orchid"/><b>{won(p)}</b></button>)}</div></section>{budget && <StepReveal as="section" className="section" id="western-wrap"><Slider label={`서양난 · ${budget/10000}만원`} photos={findPhotos('서양난',undefined,cms.products.find((p:any)=>p.id==='서양난').variants.find((v:any)=>v.price===budget)?.size)}/><RecentProductPhotos product="서양난" style="" size={cms.products.find((p:any)=>p.id==='서양난').variants.find((v:any)=>v.price===budget)?.size} heading="이 예산으로 전해드린 서양난"/><SectionHead eyebrow="OPTION" title="포장 추가" /><button className={`option-card ${wrap ? "selected" : ""}`} onClick={() => { setWrap(!wrap); smoothTo("western-order"); }}><b>보자기 포장</b><div className="price">+15,000원</div></button><StepReveal as="div" id="western-order"><PickupOrder sku={{product:'서양난',style:'',size:cms.products.find((p:any)=>p.id==='서양난').variants.find((v:any)=>v.price===budget)?.size}} customization={{wrap}} title={`서양난-${budget}`} price={total} requestPlaceholder="원하시는 색감이나 요청사항을 작성해주세요. 담당자가 재고를 확인해 연락드립니다." allowCard={false} /></StepReveal></StepReveal>}</div>;
}

function ProposePage() {
  const selectPage=useContext(PageSelection);
  const [category] = useState<string>(finderSelection?.main==='PROPOSE'?finderSelection.category:'');
  return <div><SectionHead eyebrow="PROPOSE" title="프로포즈" desc="장미, 트렁크, 호텔 연출 중 원하는 방식으로 준비할 수 있습니다." />{!category && <div className="category-grid">{cms.products.filter((p:any)=>p.group==='PROPOSE'&&p.active&&!p.categoryCode?.startsWith('CAT_')).map((p:any)=>p.id).map((c) => <button className="product-card" key={c} onClick={() => { selectPage('PROPOSE',c); smoothTo("propose-detail"); }}><Photo label={c} tone={c === "JUST ROSE" ? "rose" : "wedding"} /><div className="product-name">{product(c)?.name||c}</div></button>)}</div>}{category && <StepReveal as="div" id="propose-detail" className="section"><button data-step-back className="back-btn" onClick={()=>selectPage('PROPOSE')}>← 종류 다시 선택</button>{!active(category)?<ManagedNotice id={category}/>:product(category)?.custom?<CustomProductDetail id={category}/>:product(category)?.mode==='consult'?<ConsultProduct id={category}/>:category === 'JUST ROSE' ? <JustRose /> : category === '트렁크' ? <TrunkPropose /> : <HotelPropose />}</StepReveal>}</div>;
}

function JustRose() {
  const [color, setColor] = useState(""); const [qty, setQty] = useState<number | null>(finderSelection?.category==='JUST ROSE'?(finderSelection.variant??null):null); const selected = roseQuantities.find((q) => q.count === qty);
  return <div><SectionHead title="JUST ROSE" desc="선택하신 컬러를 기준으로, 주문 시점에 가장 좋은 장미를 제안해 제작합니다." /><Slider label="JUST ROSE 제작사진" tone="rose" count={5} /><section className="section"><SectionHead eyebrow="STEP 01" title="컬러 선택" /><div style={{ display: "grid", gap: 9 }}>{roseColors.map(([name, meaning, colorValue]) => <button className={`option-card ${color === name ? "selected" : ""}`} key={name} onClick={() => { setColor(name); smoothTo("rose-qty"); }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 16, height: 16, borderRadius: "50%", background: colorValue, border: "1px solid rgba(0,0,0,.08)" }} /><b>{name}</b><span className="price" style={{ margin: "0 0 0 auto" }}>{meaning}</span></div></button>)}</div></section>{color && <StepReveal as="section" className="section" id="rose-qty"><SectionHead eyebrow="STEP 02" title="수량 선택" /><div className="size-grid">{roseQuantities.filter(q=>cms.products.find((p:any)=>p.id==='JUST ROSE').variants.some((v:any)=>v.size===q.count+'송이'&&v.active)).map((q) => <button className={`size-card ${qty === q.count ? "selected" : ""}`} key={q.count} onClick={() => { setQty(q.count); smoothTo("rose-gallery"); }}>{q.best && <span className="best">BEST</span>}<Photo label={`JUST ROSE ${q.count}송이`} tone="rose"/><div className="size-name">{q.count}</div><div className="price">ROSES · {won(q.price)}</div></button>)}</div></StepReveal>}{selected && color && <StepReveal as="section" className="section" id="rose-gallery"><SectionHead eyebrow="REFERENCE" title={`${selected.count}송이 제작 이미지`} /><Slider label={`JUST ROSE ${selected.count}송이`} tone="rose" /><RecentProductPhotos product="JUST ROSE" style="" size={selected.count+'송이'} heading="이 수량으로 전해드린 장미"/><PickupOrder sku={{product:'JUST ROSE',style:'',size:selected.count+'송이'}} customization={{color}} title={`JUSTROSE-${selected.count}`}  price={selected.price} requestPlaceholder="사용처나 원하시는 분위기를 작성해주세요." /></StepReveal>}</div>;
}

function TrunkPropose(){return <section className="trunk-consult"><SectionHead title="트렁크 프로포즈"/><ProductIntro id="트렁크"/><Slider label="트렁크" review={false}/><RecentProductPhotos product="트렁크" heading="최근 트렁크 프로포즈 제작사진"/><External className="solid-btn">카카오톡으로 트렁크 프로포즈 상담하기 →</External></section>}

function HotelPropose() {
  const [pack, setPack] = useState(finderSelection?.category==='호텔'?(finderSelection.variant||''):''); const [addons, setAddons] = useState<string[]>([]); const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [hotelName, setHotelName] = useState(""); const [date, setDate] = useState(""); const [checkin, setCheckin] = useState(""); const [room, setRoom] = useState(""); const [request, setRequest] = useState(""); const [message, setMessage] = useState(""); const [privacy, setPrivacy] = useState(false);
  useMemberOrderPrefill(setName,setPhone);
  const selected = hotelPackages.find((p) => p.name === pack); const extra = hotelAddons.filter(([n]) => addons.includes(n) && !(n === "네추럴 생화 꽃다발" && (pack === "SIGNATURE" || pack === "PREMIUM"))).reduce((s, [, p]) => s + p, 0); const total = (selected?.price || 0) + extra;
  const toggle = (name: string) => setAddons((v) => v.includes(name) ? v.filter((x) => x !== name) : [...v, name]);
  return <div><SectionHead title="호텔 프로포즈" /><Slider label="호텔 프로포즈 메인 이미지" tone="wedding" count={5} /><div className="details-slot" style={{ marginTop: 18 }}>외부에서 제작한 호텔 프로포즈 상세페이지를 이 위치에 삽입할 수 있습니다.</div><section className="section"><SectionHead eyebrow="STEP 01" title="패키지 선택" /><div style={{ display: "grid", gap: 10 }}>{hotelPackages.map((p) => <button className={`option-card ${pack === p.name ? "selected" : ""}`} key={p.name} onClick={() => { setPack(p.name); setAddons([]); smoothTo("hotel-addons"); }}>{p.best && <span className="best">BEST</span>}<b>{p.name}</b><div className="price">{won(p.price)}</div><div className="product-meta" style={{ marginTop: 8 }}>{p.items.join(" · ")}</div></button>)}</div></section>{selected && <StepReveal as="section" className="section" id="hotel-addons"><RecentProductPhotos product="호텔" style="" size={pack} heading="이 구성의 호텔 프로포즈 제작사진"/><SectionHead eyebrow="ADD-ON" title="추가상품" /><div style={{ display: "grid", gap: 8 }}>{hotelAddons.map(([n, p]) => { const included = n === "네추럴 생화 꽃다발" && (pack === "SIGNATURE" || pack === "PREMIUM"); return <button disabled={included} className={`option-card ${addons.includes(n) ? "selected" : ""}`} key={n} onClick={() => { toggle(n); smoothTo("hotel-process"); }}><b>{n}</b><div className="price">{included ? "패키지 기본 포함" : `+${won(p)}`}</div></button>; })}</div></StepReveal>}{selected && <StepReveal as="section" className="section" id="hotel-process"><SectionHead title="진행 과정" /><div className="timeline">{["일정 · 장소 확인", "구성과 컬러상담", "준비 방식 확정", "플라워 연출", "연인의 입장"].map((x, i) => <div key={x}><small>0{i + 1}</small><br /><b>{x}</b></div>)}</div><div className="summary" style={{ marginTop: 20 }}><div className="section-label">TOTAL</div><div className="summary-total">{won(total)}</div></div><button type="button" className="soft-btn order-input-next" onClick={()=>smoothTo("hotel-reservation")}>예약정보 입력하기 →</button></StepReveal>}{selected && <StepReveal as="section" className="section" id="hotel-reservation"><SectionHead eyebrow="ORDER" title="예약정보" /><div className="form"><Input label="주문자 성함" required value={name} setValue={setName} /><Input label="주문자 연락처" required value={phone} setValue={setPhone} /><Input label="호텔명" required value={hotelName} setValue={setHotelName} /><Input label="호텔 예약 날짜" required type="date" value={date} setValue={setDate} nextStepId="hotel-checkin"/><div id="hotel-checkin" className="order-input-step"><Input label="체크인 예정 시간" type="time" value={checkin} setValue={setCheckin}/><Input label="객실번호" value={room} setValue={setRoom} placeholder="알고 있는 경우 입력해주세요"/><button type="button" className="soft-btn order-input-next" onClick={()=>smoothTo('hotel-requests')}>요청사항 작성하기 →</button></div><section id="hotel-requests" className="order-input-step"><Area label="요청사항" value={request} setValue={setRequest} /><Area label="맞춤 메시지 문구" value={message} setValue={setMessage} /></section><External>호텔 프로포즈 상담하기 →</External><Privacy checked={privacy} setChecked={setPrivacy} /><button className="cta" disabled={!name || !phone || !hotelName || !date || !privacy}>{won(total)} 결제하기</button></div></StepReveal>}</div>;
}

function WreathStory(){return <article className="wreath-story">
<header className="wreath-intro"><span className="wreath-kicker">대전꽃백화점 · 근조화환</span><h1 style={{whiteSpace:'pre-line'}}>{txt('마지막 인사에,\n새 꽃으로 예를 갖춥니다.')}</h1><p>전하는 마음이 온전히 닿도록.<br/><strong>재사용 꽃이 아닌 100% 새 꽃으로만 제작합니다.</strong></p><button type="button" className="text-link" onClick={()=>smoothTo('wreath-order')}>화환 선택으로 바로가기 ↓</button></header>
<figure className="wreath-hero"><StoreImage src={cms.covers['근조화환 상세 메인']?.src||'/api/media/public/seed/wreath-hero.png'} alt="근조화환 현장 사진. 보내는 분 정보는 모자이크 처리했습니다."/><figcaption>실제 주문 사례 · 개인정보 모자이크 처리</figcaption><div className="wreath-stamp"><b>100%</b><span>새 꽃으로 제작</span></div></figure>
<section className="wreath-principle"><span className="wreath-kicker">우리가 지키는 제작 원칙</span><h2>다시 쓰는 꽃 없이.<br/>처음 전하는 마음 그대로.</h2><p>한 번 사용한 화환의 꽃을 다시 사용하지 않습니다.<br/>화환에 사용하는 꽃은 모두 새 꽃으로 준비합니다.</p><div className="wreath-facts"><div><span>01</span><b>새 꽃 사용</b><small>사용한 꽃을 재사용하지 않습니다.</small></div><div><span>02</span><b>100% 새 꽃으로 제작</b><small>처음 전하는 마음에 새 꽃만 사용합니다.</small></div></div></section>
<section className="wreath-craft"><StoreImage src={cms.covers['근조화환 상세 구성']?.src||'/api/media/public/seed/wreath-detail.png'} alt="국화와 백합으로 제작한 근조화환 꽃 구성. 보내는 분 정보는 모자이크 처리했습니다." loading="lazy"/><div><span className="wreath-kicker">실제 제작사진</span><h2>꽃 한 송이에도<br/>보내는 분의 마음을.</h2><p>{txt('국화와 백합이 담긴 실제 주문 사례입니다. 보내는 분의 이름과 마음이 정중하게 전해지도록 주문 내용을 확인합니다.')}</p></div></section>
<section className="wreath-process"><span className="wreath-kicker">제작과 주문 안내</span><h2>정중한 마음을,<br/>정확한 주문으로.</h2><p>재사용 꽃이 아닌 100% 새 꽃으로만 제작합니다. 전하실 마음과 받는 곳의 정보를 차근차근 확인해주세요.</p><ol><li><b>01 · 새 꽃 사용 원칙</b><p>한 번 사용한 꽃을 다시 사용하지 않는 것을 기준으로 안내합니다.</p></li><li><b>02 · 리본에 담을 마음</b><p>추모 문구와 보내는 분의 성함·상호·직함을 확인해주세요.</p></li><li><b>03 · 보내기 전 정보 확인</b><p>장례식장과 빈소, 고인 또는 상주 성함, 리본에 표시할 보내는 분을 정확히 남겨주세요.</p></li></ol><p className="w-flow-note">급한 일정은 전화로 먼저 확인해주세요. 배송 가능 여부와 비용은 장소 확인 후 안내합니다.</p></section>
<ProductTerms id="근조화환" title="근조화환" pickup={false}/><WreathFlow variants={cms.products.find((p:any)=>p.id==='근조화환')?.variants.filter((v:any)=>v.active)||[]} phone={cms.settings.phone}/>

</article>}

function CeremonyPage() {
  const selectPage=useContext(PageSelection);
  const [category] = useState<string>(finderSelection?.main==='CEREMONY'?finderSelection.category:'');
  return <div className="ceremony-page"><SectionHead eyebrow="CEREMONY" title="화환" desc="근조와 축하의 목적에 맞게 빠르게 주문할 수 있습니다." />{!category && <div className="category-grid">{cms.products.filter((p:any)=>p.group==='CEREMONY'&&p.active&&!p.categoryCode?.startsWith('CAT_')).map((p:any)=>p.id).map((c) => <button className="product-card" key={c} onClick={() => { selectPage('CEREMONY',c); smoothTo("ceremony-detail"); }}><Photo label={c} tone="neutral" /><div className="product-name">{product(c)?.name||c}</div></button>)}</div>}{category && <StepReveal as="div" className="section" id="ceremony-detail"><button data-step-back className="back-btn" onClick={()=>selectPage('CEREMONY')}>← 종류 다시 선택</button>{product(category)?.custom?<CustomProductDetail id={category}/>:category === "근조화환" ? <WreathStory /> : <><ProductTerms id="축하화환" title="축하화환" pickup={false}/><CelebrationStory variants={cms.products.find((p:any)=>p.id==='축하화환')?.variants.filter((v:any)=>v.active)||[]} times={pickupSlots()} phone={cms.settings.phone}/></>}</StepReveal>}</div>;
}


const occasionTargets:Record<string,any>={
 '꽃다발 S':{main:'FLOWER',category:'꽃다발',size:'S'},
 '꽃다발 M':{main:'FLOWER',category:'꽃다발',size:'M'},
 '꽃다발':{main:'FLOWER',category:'꽃다발'},
 '꽃바구니':{main:'FLOWER',category:'꽃바구니'},
 '바이닐 스타일 꽃다발':{main:'FLOWER',category:'꽃다발',style:'바이닐 스타일'},
 'JUST ROSE 30':{main:'PROPOSE',category:'JUST ROSE',variant:30},
 '트렁크 프로포즈':{main:'PROPOSE',category:'트렁크'},
 '호텔 프로포즈':{main:'PROPOSE',category:'호텔'},
 '동양난':{main:'PLANT',category:'동양난'},
 '서양난':{main:'PLANT',category:'서양난'},
 '관엽화분':{main:'PLANT',category:'관엽화분'},
 '축하 3단':{main:'CEREMONY',category:'축하화환',variant:'축하 3단'},
 '생화오브제':{main:'CEREMONY',category:'축하화환',family:'생화오브제'}
};
function openOccasionProduct(name:string,navigate:any){
 const target=occasionTargets[name];if(!target||!sectionOpen(target.main))return;
 if(target.main==='FLOWER'){
  giftIntent={product:target.category,size:target.size||'',style:target.style||''};
  const intent=giftIntent;navigate({kind:'main',main:'FLOWER'});
  setTimeout(()=>window.dispatchEvent(new CustomEvent('dfds-gift',{detail:intent})),30);
 }else openBudgetGift({...target},navigate);
}
function OccasionPage({ occasion, navigate }: { occasion: Occasion; navigate: (r: Route) => void }) {
  const map = Object.fromEntries(occasions.map((o) => [o.name, o.cls])) as Record<Occasion, string>;
  const suggestions: Record<Occasion, { name: string; meta: string; main: Main; tone: "flower" | "plant" | "rose" | "neutral" }[]> = {
    "생일": [{ name: "꽃다발 M", meta: "가장 부담 없이 선물하기 좋은 선택", main: "FLOWER", tone: "flower" }, { name: "JUST ROSE 30", meta: "30송이 · BEST", main: "PROPOSE", tone: "rose" }, { name: "꽃바구니", meta: "테이블 위에 오래 두기 좋은 선물", main: "FLOWER", tone: "flower" }, { name: "서양난", meta: "격식 있는 생일 선물", main: "PLANT", tone: "plant" }],
    "기념일": [{ name: "JUST ROSE 30", meta: "145,000원 · BEST", main: "PROPOSE", tone: "rose" }, { name: "바이닐 스타일 꽃다발", meta: "조금 더 특별한 꽃다발", main: "FLOWER", tone: "flower" }, { name: "트렁크 프로포즈", meta: "사진 확인 후 카카오톡 맞춤 상담", main: "PROPOSE", tone: "neutral" }, { name: "호텔 프로포즈", meta: "공간 전체를 연출하는 선택", main: "PROPOSE", tone: "neutral" }],
    "졸업": [{ name: "꽃다발 S", meta: "픽업 전용", main: "FLOWER", tone: "flower" }, { name: "꽃다발 M", meta: "배송 가능", main: "FLOWER", tone: "flower" }, { name: "꽃바구니", meta: "가족·선생님 선물", main: "FLOWER", tone: "flower" }, { name: "서양난", meta: "교직원·선생님 선물", main: "PLANT", tone: "plant" }],
    "인사이동": [{ name: "동양난", meta: "황룡관 · 산천조 · 금황 · 황금일향", main: "PLANT", tone: "plant" }, { name: "서양난", meta: "예산별 선택", main: "PLANT", tone: "plant" }, { name: "관엽화분", meta: "공간에 어울리는 관엽식물", main: "PLANT", tone: "plant" }, { name: "꽃다발", meta: "가볍게 전하는 축하", main: "FLOWER", tone: "flower" }],
    "개업": [{ name: "관엽화분", meta: "금전수부터 송오브 인디아까지", main: "PLANT", tone: "plant" }, { name: "축하 3단", meta: "100,000원 · BEST", main: "CEREMONY", tone: "neutral" }, { name: "생화오브제", meta: "BASIC · SIGNATURE · PREMIUM", main: "CEREMONY", tone: "flower" }, { name: "서양난", meta: "예산에 맞춘 추천", main: "PLANT", tone: "plant" }],
    "부모님 선물": [{name:"꽃바구니",meta:"감사의 마음을 전하는 선물",main:"FLOWER",tone:"flower"},{name:"서양난",meta:"오래 두고 즐기는 선물",main:"PLANT",tone:"plant"}],
    "감사": [{ name: "꽃다발 M", meta: "감사의 마음을 가볍게", main: "FLOWER", tone: "flower" }, { name: "꽃바구니", meta: "격식을 갖춘 선물", main: "FLOWER", tone: "flower" }, { name: "서양난", meta: "오래 두고 볼 수 있는 선물", main: "PLANT", tone: "plant" }, { name: "동양난", meta: "차분하고 격식 있는 선택", main: "PLANT", tone: "plant" }],
  };
  return <div><div className="occasion-hero"><div className={`occasion-bg ${map[occasion]}`} style={{backgroundImage:"url("+occasionPhotos[occasion]+")",backgroundSize:"cover",backgroundPosition:"center"}} /><div className="occasion-overlay" /><div className="occasion-hero-copy"><h2>{occasion}</h2><p>{occasion}에 많이 찾는 상품을 한곳에 모았습니다. 마음에 드는 상품을 누르면 해당 주문 페이지로 이동합니다.</p></div></div><SectionHead eyebrow="CURATED" title={`${occasion} 추천`} desc="상품 종류를 먼저 정하지 않아도 바로 비교해볼 수 있습니다." /><div className="curated-grid">{suggestions[occasion].filter(s=>sectionOpen(s.main)&&active(occasionTargets[s.name]?.category)).map((s) => <button className="product-card" key={s.name} onClick={() => openOccasionProduct(s.name,navigate)}><Photo label={s.name} tone={s.tone} /><div className="product-name">{s.name}</div><div className="product-meta">{s.meta}</div></button>)}</div></div>;
}

function Coming({ title }: { title: string }) {
  return <div><SectionHead eyebrow={title.toUpperCase()} title={title} desc="이 영역은 다음 단계에서 실제 상품과 상세 주문 흐름을 연결할 예정입니다." /><Photo label={`${title} 대표 이미지`} tone="wedding" landscape /></div>;
}

function PreservedPage(){useCMS();const section=cms.sections.PRESERVED;const photos=gallery('프리저브드');return <section className="preserved-page"><SectionHead eyebrow="PRESERVED FLOWERS" title={section.title}/>{!photos.length&&!cover('프리저브드')&&<div className="preserved-intro-art"><PreservedIllustration/><span>오래 간직하고 싶은 마음</span></div>}{cover('프리저브드')&&<img className="preserved-cover" src={cover('프리저브드').src} alt="프리저브드 제작 예시"/>}<p className="section-desc" style={{whiteSpace:'pre-line'}}>{section.body}</p>{photos.length>0&&<Slider label="프리저브드" photos={photos} review={false}/>}<div className="preserved-consult"><h2>어떤 선물을 준비하고 계세요?</h2><p>원하는 색감·예산·수령일을 알려주세요.<br/>구성과 가격을 확인한 뒤 안내해드려요.</p><External className="solid-btn">프리저브드 상담하기 →</External></div></section>}
function FreeCategoryBrowser({root}:any){const selectPage=useContext(PageSelection);useCMS();const selected=root;const nodes=categoryNodes(cms),path=categoryAncestors(nodes,selected),node=nodes.find(n=>n.code===selected),children=nodes.filter(n=>n.parent===selected&&categoryVisible(cms,n.code)).sort((a,b)=>a.order-b.order),products=cms.products.filter((p:any)=>p.categoryCode===selected&&active(p.id));if(!node||!categoryVisible(cms,selected))return <p className="notice">현재 준비 중인 분류입니다.</p>;return <section className="section"><button data-step-back hidden={!node.parent} className="back-btn" onClick={()=>selectPage(node.parent)}>← 상위 분류 다시 보기</button><p className="ac-breadcrumb">{path.map(n=>n.name).join(' › ')}</p><><SectionHead title={node.name}/><div className="category-grid">{children.map(n=><button className="product-card" key={n.code} onClick={()=>{selectPage(n.code);smoothTo('free-category-content')}}>{cms.covers['category:'+n.code]?<div className="photo"><StoreImage src={cms.covers['category:'+n.code].src} alt={n.name}/></div>:<div className="free-category-label">{n.name}</div>}<div className="product-name">{n.name}</div></button>)}{products.map((p:any)=><button key={p.id} className="product-card" onClick={()=>{selectPage(selected,p.id);smoothTo('free-category-content')}}><Photo label={p.id}/><div className="product-name">{p.name}</div></button>)}</div>{!children.length&&!products.length&&<p className="notice">상품을 준비하고 있습니다. 매장으로 문의해주세요.</p>}</><div id="free-category-content"/></section>}
function FreeCategoryEntries({main,onChoose}:any){const children=categoryNodes(cms).filter(n=>n.parent===main&&categoryVisible(cms,n.code)).sort((a,b)=>a.order-b.order);if(!children.length)return null;return <section className="section"><SectionHead title="상품 분류"/><div className="category-grid">{children.map(n=><button className="product-card" key={n.code} onClick={()=>onChoose(n.code)}>{cms.covers['category:'+n.code]?<div className="photo"><StoreImage src={cms.covers['category:'+n.code].src} alt={n.name}/></div>:<div className="free-category-label">{n.name}</div>}<div className="product-name">{n.name}</div></button>)}</div></section>}
function MainPage({ main, paymentId }: { main: Main; paymentId?:string }) {const selectPage=useContext(PageSelection);useCMS();
 if(main==='CHRISTMAS'&&!christmasOpen(cms))return null;
 if(main==='CHRISTMAS')return <ChristmasShop data={cms} order={(item,price)=>
   <PickupOrder title={'크리스마스 '+item.name+' '+item.size} price={price}
     sku={{product:item.product,size:item.size,christmas:item.id}}
     size={item.product==='꽃다발'?item.size:undefined}/>
 }/>;
 if(main==='PRIVATE_PAYMENT')return <><ProductTerms id="private" title="개인결제 상품 안내" privateOrder/><PrivatePaymentPage paymentId={paymentId} entries={cms.privatePayments||[]} settings={cms.settings} icon={cms.covers['개인결제창 메뉴']?.src||'/api/media/public/seed/private-payment-s-v1.png'}/></>;if(!categoryVisible(cms,main))return <ManagedNotice id={main}/>;if(main.startsWith('CAT_')&&finderSelection?.main===main&&finderSelection?.customProductId)return <CustomProductDetail id={finderSelection.customProductId}/>;if(main.startsWith('CAT_'))return <FreeCategoryBrowser root={main}/>;return <><FreeCategoryEntries main={main} onChoose={selectPage}/><LegacyMainPage main={main}/></>}
function LegacyMainPage({ main }: { main: Main }) {
  const selectPage=useContext(PageSelection);
 useCMS();
 const [version,setVersion]=useState(0);useEffect(()=>{const update=(e:any)=>{if(e.detail===main)setVersion(v=>v+1)};window.addEventListener('dfds-finder',update);return()=>window.removeEventListener('dfds-finder',update)},[main]);
  if(finderSelection?.main===main&&finderSelection?.customProductId&&sectionOpen(main))return <CustomProductDetail id={finderSelection.customProductId}/>;
  if(main==='CEREMONY'&&sectionOpen(main))return <CeremonyPage key={version}/>;
  if(!sectionOpen(main))return <ManagedNotice id={main}/>;
  if (main === "PRESERVED") return <PreservedPage />;
  if (main === "FLOWER") return <FlowerPage />;
  if (main === "PLANT") return <PlantPage key={version} />;
  if (main === "PROPOSE") return <ProposePage key={version} />;
  if (main === "WEDDING") return <WeddingPreview />;
  return <><ClassPreview />{cms.products.filter((p:any)=>p.custom&&p.active&&p.group==='FLOWER CLASS'&&!p.categoryCode?.startsWith('CAT_')).map((p:any)=><section className="section" key={p.id}><SectionHead title={p.name}/><ProductIntro id={p.id}/><Slider label={p.name} photos={gallery(p.id)} review={false}/><button className="back-btn" onClick={()=>selectPage(main,p.id)}>클래스 자세히 보기 →</button><External>클래스 상담하기 →</External></section>)}</>;
}

function Footer() {const [policy,setPolicy]=useState('');
  return <footer id="home-store-info" className="footer"><b>대전꽃백화점</b><div style={{ marginTop: 8 }}>대표자 : 주현식<br />사업자등록번호 : 305-90-83979<br />통신판매업 신고번호 : 제2023-대전동구-0327호<br />대전광역시 동구 은어송로51번길 38-4 1층 대전꽃백화점<br />T. <a href={'tel:'+cms.settings.phone.replace(/[^+0-9]/g,'')}>{cms.settings.phone}</a><br />E. Daejeonflowershop@gmail.com</div><div className="footer-links"><button onClick={()=>setPolicy('terms')}>이용약관</button><a href="/privacy">개인정보처리방침</a><a href="/refund">취소·환불 안내</a>{policy&&<Policy kind={policy} close={()=>setPolicy('')}/>}
<External kind="naver" source="푸터">NAVER PLACE</External></div><div style={{ marginTop: 16 }}>© DAEJEON FLOWER DEPARTMENT STORE.</div></footer>;
}

export default function Home() {
 const [initial]=useState(()=>{const entry=readStoreLink(window.location.search);finderSelection=entry.finder;giftIntent=entry.gift;return entry});
 const initialRoute=initial.route;
 const [memberOpen,setMemberOpen]=useState(false);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('moments')==='1')setMemberOpen(true)},[]);
  const [entered, setEntered] = useState(true); const [route, setRoute] = useState<Route>(initialRoute); const [consult, setConsult] = useState(false); const [routeVersion,setRouteVersion]=useState(0);
  const [quickEntry,setQuickEntry]=useState(false);
  type StoreView={route:Route;gift:any;finder:any;quickEntry:boolean};
  const routeHistory=useRef<ReturnType<typeof createStoreHistory<StoreView>>|null>(null);
  const applyRoute=(next:Route)=>{setRouteVersion(v=>v+1);setRoute(next)};
  useLayoutEffect(()=>{
   const history=createStoreHistory<StoreView>(window,{route:initialRoute,gift:initial.gift,finder:initial.finder,quickEntry:false},view=>{
    giftIntent=view.gift?{...view.gift}:null;finderSelection=view.finder?{...view.finder,quickOrder:false}:null;
    setQuickEntry(view.quickEntry);setMemberOpen(false);setConsult(false);applyRoute(view.route);
   });routeHistory.current=history;
   return()=>{history.dispose();routeHistory.current=null};
  },[]);
  const navigate = (next: Route, replace=false) => {
   if(next.kind==='home'){giftIntent=null;finderSelection=null}
   const quick=next.kind==='main'&&!!finderSelection?.quickOrder;
   routeHistory.current?.[replace?'replace':'push']({route:next,gift:giftIntent?{...giftIntent}:null,finder:finderSelection?{...finderSelection}:null,quickEntry:quick},storeAddress(next,finderSelection,giftIntent));
   setQuickEntry(quick);applyRoute(next);
   const scrollToPlant=next.kind==='main'&&next.main==='PLANT'&&finderSelection?.category==='관엽화분'&&finderSelection?.plant&&!finderSelection?.fromBestseller&&!quick;
   if(!scrollToPlant)window.scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'});
  };
  const selectPage=(main:string,detail?:string,inlineFoliage=false)=>{
   // Reuse the category history entry when returning from a bouquet.
   const parent=routeHistory.current?.previous();
   if(main==='FLOWER'&&!detail&&route.kind==='main'&&route.main===main&&parent?.route.kind==='main'&&parent.route.main===main&&!parent.gift&&!parent.finder&&routeHistory.current?.back())return;
   finderSelection=sharedSelection(main,detail||'');
   giftIntent=main==='FLOWER'&&finderSelection?.category?{product:finderSelection.category}:null;
   const next:Route={kind:'main',main};
   if(inlineFoliage&&route.kind==='main'&&route.main==='PLANT'&&finderSelection?.plant){
    routeHistory.current?.push({route:next,gift:null,finder:{...finderSelection},quickEntry:false},storeAddress(next,finderSelection,null));
    setQuickEntry(false);
    return;
   }
   navigate(next);
  };
  const preview=route.kind==='main'?finderSelection?.bestsellerPreview:null;
  const back=()=>{
   if(preview){routeHistory.current?.back();return}
   if(quickEntry){if(!routeHistory.current?.back())navigate({kind:'home'});return}
   const panel=[...document.querySelectorAll<HTMLElement>('.route-panel')].find(p=>p.style.display!=='none');
   const button=lastVisibleStepBack(panel);
   if(button)button.click();else if(!routeHistory.current?.back()){if(route.kind==='main'&&route.main!=='PRIVATE_PAYMENT'&&(finderSelection||giftIntent))selectPage(route.main);else navigate({kind:'home'});}
  };
  useEffect(()=>{if(route.kind!=='main'||!finderSelection?.quickOrder)return;const timer=window.setTimeout(()=>{const target=[...document.querySelectorAll<HTMLElement>('[data-quick-receive]')].find(el=>{for(let p:HTMLElement|null=el;p;p=p.parentElement)if(p.hidden||p.style.display==='none')return false;return true});if(target){target.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'start'});if(finderSelection)finderSelection.quickOrder=false}},160);return()=>clearTimeout(timer)},[routeVersion,route.kind]);
  useEffect(()=>{
   if(route.kind!=='main'||!finderSelection?.bestsellerGuide)return;
   const timer=window.setTimeout(()=>{
    const panel=document.querySelector('.route-panel');
    const target=panel?.querySelector('.size-photo-guide, .variety-orchid, .monthly-orchids, #opening-gallery, #opening-size, #opening-no-options')||panel?.querySelector('.catalog-gallery')||panel;
    target?.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'start'});
   },140);
   return()=>clearTimeout(timer);
  },[routeVersion,route.kind]);
  const routeTitle = useMemo(() => route.kind === "main" ? route.main : route.kind === "occasion" ? route.occasion : "home", [route]);
  useEffect(()=>{document.title=memberOpen?"대전꽃백화점 · 마이페이지":routeTitle==="CHRISTMAS"?"크리스마스 꽃 예약 · 대전꽃백화점":routeTitle==="home"?(cms.settings.searchPages?.["/"]?.title?.trim()||"대전꽃백화점 | 대전 동구 가오동 꽃집·꽃다발·꽃배달"):"대전꽃백화점 · "+routeTitle},[routeTitle,memberOpen]);
  if (!entered) return <><div className="app-shell"><Landing enter={() => { setEntered(true); setTimeout(() => window.scrollTo({ top: 0 }), 0); }} consult={() => setConsult(true)} /></div>{consult && <ConsultSheet close={() => setConsult(false)} />}</>;
  return <PageSelection.Provider value={selectPage}><main>{memberOpen&&<MemberPortal close={()=>setMemberOpen(false)} shop={()=>{setMemberOpen(false);navigate({kind:'main',main:'FLOWER'})}} settings={cms.settings} preview={!live} photos={{꽃다발:cover('꽃다발')?.src,꽃바구니:cover('꽃바구니')?.src}}/>}<div className="app-shell" style={{display:memberOpen?'none':undefined}}><header className="site-header"><button className="wordmark" onClick={() => navigate({ kind: "home" })}><div className="wordmark-ko">대전꽃백화점</div><div className="wordmark-en">DAEJEON FLOWER DEPARTMENT STORE</div></button><div className="header-actions"><button className="header-action" onClick={()=>{if(live){window.location.assign('/account');return}setMemberOpen(true);window.scrollTo({top:0,behavior:'auto'})}}>마이페이지</button><button className="header-action" onClick={() => setConsult(true)}>상담</button></div></header>{route.kind==="home"&&<StoreHome active={!memberOpen&&!consult&&!new URLSearchParams(window.location.search).has('moments')} navigate={navigate} consult={() => setConsult(true)}/>}<div className="content" style={{display:route.kind === "home"?"none":"block"}}><button className="back-btn" onClick={back}>{preview?'← 상품 사진·구성 보기':'← 뒤로가기'}</button>{[route].filter(x=>x.kind!=="home").map((x,i)=><StepReveal as="div" motionKey={JSON.stringify(x)===JSON.stringify(route)} className="route-panel" key={JSON.stringify(x)} style={{display:JSON.stringify(x)===JSON.stringify(route)?"block":"none"}}>{x.kind==="main"?(preview?<BestsellerPreview row={preview} onClose={back} onOrder={()=>{
    finderSelection={...finderSelection,bestsellerPreview:null,bestsellerGuide:false,quickOrder:true};
    navigate(x,true);
   }}/>:<MainPage key={JSON.stringify(x)===JSON.stringify(route)?routeVersion:JSON.stringify(x)} main={x.main} paymentId={x.paymentId}/>):x.kind==="occasion"?<OccasionPage occasion={x.occasion} navigate={navigate}/>:null}</StepReveal>)}</div><Footer /></div>{consult && <ConsultSheet close={() => setConsult(false)} />}<div style={{ display: "none" }}>{routeTitle}</div></main></PageSelection.Provider>;
}

export function mount(element:HTMLElement,fallback?:React.ReactNode){const root=createRoot(element);root.render(<CmsLoading fallback={fallback}><ReviewApp/></CmsLoading>);return ()=>root.unmount();}


// Offline review UI. No external authentication, payment, messaging or order storage.
const STORAGE='dfds-preview-config-v2';
const defaults={kakao:'',naver:'https://map.naver.com/p/entry/place/35194663',naverReview:'https://m.place.naver.com/place/35194663/review/visitor',naverDirections:'https://map.naver.com/p/entry/place/35194663',kakaoMap:'',blog:'',instagram:'',threads:'',hours:'09:00–21:00',parking:'',pickupHours:'09:00–21:00',delivery:'',closed:'',capacity:'',cutoff:'',domain:'대전꽃백화점.com'};
let CONFIG={...defaults};try{CONFIG={...defaults,...JSON.parse(localStorage.getItem(STORAGE)||'{}')}}catch{}
// Apply the confirmed shop links and hours once to older preview settings.
try{if(localStorage.getItem('dfds-store-links-hours-20261017')!=='1'){for(const key of ['naver','naverReview','naverDirections','hours','pickupHours'])CONFIG[key]=defaults[key];localStorage.setItem(STORAGE,JSON.stringify(CONFIG));localStorage.setItem('dfds-store-links-hours-20261017','1')}}catch{}
const KAKAO_CHANNEL_URL=()=>kakaoLinks(cms.settings.kakao).chat;
function waiting(what:string){alert(`${what} 실제 연결이 아직 설정되지 않았습니다. 상단 ‘관리자 미리보기’ → 더보기/설정에서 실제 주소를 입력할 수 있습니다.`)}
function track(source:string){try{const all=JSON.parse(localStorage.getItem('dfds-naver-clicks')||'{}');all[source]=(all[source]||0)+1;localStorage.setItem('dfds-naver-clicks',JSON.stringify(all))}catch{}}
function External({kind='kakao',source='',children,className='soft-btn'}:any){useCMS();const u=kind==='kakao'?kakaoLinks(cms.settings.kakao).chat:kind==='kakaoChannel'?kakaoLinks(cms.settings.kakao).home:cms.settings[kind]!==undefined?cms.settings[kind]:CONFIG[kind];return u?<a className={className+(kind==='kakao'||kind==='kakaoChannel'?' kakao-action':'')} href={u} target="_blank" rel="noopener noreferrer" onClick={()=>{if(kind.startsWith('naver'))track(source||kind)}}>{children}</a>:<div className="consult-fallback"><button className={className} disabled>{kind==='kakao'?'카카오톡 상담 연결 준비 중':children}</button>{kind==='kakao'&&<a href={'tel:'+cms.settings.phone.replace(/[^+0-9]/g,'')}>전화로 문의하기 · {cms.settings.phone}</a>}</div>}

function StoreActionIcon({kind}:{kind:string}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{kind==='phone'?<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z"/>:kind==='store'?<><path d="M4 10v11h16V10M3 10l2-7h14l2 7M3 10c2 3 4 0 4 0s2 3 5 0c3 3 5 0 5 0s2 3 4 0M9 21v-7h6v7"/></>:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>}</svg>}
function Reviews(){return <div className="review-link"><External kind={cms.settings.naverReview?'naverReview':'naver'} source="리뷰">네이버에서 더 많은 리뷰 보기 →</External><p>실제 방문자 사진과 후기를 확인해보세요.</p></div>}
function StoreLocation(){return <section className="section" id="store-location"><SectionHead eyebrow="VISIT US" title="대전꽃백화점 오시는 길"/><External kind="naver" source="약도" className="store-map-link"><img src="/optimized-media/store-location-map-pink.webp" width="1360" height="1700" alt="대전꽃백화점 약도. 은어송로51번길 38-4 1층, 홈플러스 대전가오점, 대전 동구청, 풍림아이원 1단지, 가오주공아파트 위치 표시. 누르면 네이버 매장정보로 이동합니다." loading="lazy"/></External><p className="map-attribution">지도 데이터 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> · 위치 안내용으로 단순화한 약도입니다.</p><p className="section-desc">대전광역시 동구 은어송로51번길 38-4 1층 대전꽃백화점</p>{cms.settings.hours&&<p>영업시간 · {cms.settings.hours}</p>}{CONFIG.parking&&<p>주차 안내 · {CONFIG.parking}</p>}<nav className="location-actions store-location-actions" aria-label="매장 방문 안내"><External kind={cms.settings.naverDirections?'naverDirections':'naver'} source="길찾기" className="store-action store-action-primary"><StoreActionIcon kind="map"/><span>네이버에서 길찾기</span></External><a className="store-action" href={'tel:'+cms.settings.phone.replace(/[^+0-9]/g,'')}><StoreActionIcon kind="phone"/><span>전화하기</span></a><External kind="naver" source="매장정보" className={CONFIG.kakaoMap?'store-action':'store-action store-action-wide'}><StoreActionIcon kind="store"/><span>네이버에서 매장정보 보기</span></External>{CONFIG.kakaoMap&&<External kind="kakaoMap" className="store-action"><StoreActionIcon kind="map"/><span>카카오맵에서 보기</span></External>}</nav></section>}


function WeddingPreview(){const selectPage=useContext(PageSelection);return <div><p className="section-desc" style={{whiteSpace:'pre-line'}}>{cms.sections.WEDDING.body}</p><Slider label="웨딩" review={false}/><SectionHead eyebrow="WEDDING" title="웨딩" desc="촬영부케, 본식부케, 공간장식을 함께 준비합니다."/><div className="category-grid">{cms.products.filter((p:any)=>p.group==='WEDDING'&&p.active&&!p.categoryCode?.startsWith('CAT_')).map((p:any)=>p.id).map(x=><div className="product-card" key={x}><Photo label={x} tone="wedding"/><div className="product-name">{product(x)?.name||x}</div><button className="back-btn" onClick={()=>selectPage('WEDDING',x)}>상품 자세히 보기 →</button><External>웨딩 상담하기 →</External></div>)}</div></div>}
function AccountPanel(){return <details className="account-panel"><summary>비회원 주문 · 카카오로 시작하기</summary><SectionHead title="내 주문과 기념일" desc="회원가입 없이도 주문할 수 있어요."/><button className="kakao-login" onClick={()=>alert('카카오 로그인은 Kakao Developers 앱과 실제 도메인 연결 후 사용할 수 있습니다. 현재는 비회원 주문 화면을 체험해주세요.')}>카카오로 시작하기</button><div className="account-tabs">{['주문내역','기념일','쿠폰','배송사진'].map(t=><button className="soft-btn" key={t} onClick={()=>alert(`${t}은 로그인·주문 DB 연결 후 표시됩니다.`)}>{t}</button>)}</div></details>}
function CRM(){const [yes,setYes]=useState(false);return <div className="section"><SectionHead title="내년에도 이 날을 기억해드릴까요?"/><div className="form"><label className="check-row"><input type="checkbox" checked={yes} onChange={e=>setYes(e.target.checked)}/>[선택] 기념일 알림 및 혜택 안내 받기</label>{yes&&<><label>관계<input placeholder="예: 부모님, 연인"/></label><label>기념일 종류<select><option>생일</option><option>기념일</option><option>기타</option></select></label><label>날짜<DateInput type="date"/></label><p>기념일 7일 전 2,000원 쿠폰과 카카오 알림을 보내드려요. 쿠폰은 기념일 당일까지 사용할 수 있어요.</p><button className="soft-btn" onClick={()=>alert('화면 확인용입니다. 기념일 정보는 저장되지 않았습니다. CRM 서버 연결 후 사용할 수 있습니다.')}>기념일 등록 화면 확인</button></>}</div></div>}
function OrderComplete(){return <div className="content"><SectionHead title="주문 완료 화면 미리보기" desc="실제 결제·주문은 진행되지 않았습니다."/><External kind="naver" source="픽업장소">픽업 장소 네이버에서 확인 →</External><CRM/></div>}
function InvitationImport({funeral=false,onApply}:any){const [url,setUrl]=useState('');const [stage,setStage]=useState(false);const [text,setText]=useState('');const [draft,setDraft]=useState<any>({});return <div className="notice"><b>모바일 부고장 / 청첩장 링크가 있으신가요?</b><input placeholder="링크 붙여넣기" type="url" value={url} onChange={e=>setUrl(e.target.value)}/><button className="soft-btn" onClick={()=>{if(!/^https?:\/\//i.test(url)){alert('http 또는 https 링크를 입력해주세요.');return}setStage(true)}}>정보 자동 불러오기</button>{stage&&<div className="form"><p>외부 링크 자동 추출은 서버 연결이 필요합니다. 지금은 안내문 내용을 붙여넣거나 아래 항목을 직접 입력한 뒤 확인해서 반영해주세요.</p><textarea value={text} onChange={e=>setText(e.target.value)} placeholder="부고장·청첩장 본문 붙여넣기 (선택)"/><button className="soft-btn" onClick={()=>{const date=text.match(/(20\d{2})[.년\-/ ]+(\d{1,2})[.월\-/ ]+(\d{1,2})/);const time=text.match(/(\d{1,2}):(\d{2})/);setDraft({...draft,date:date?`${date[1]}-${date[2].padStart(2,'0')}-${date[3].padStart(2,'0')}`:'',time:time?`${time[1].padStart(2,'0')}:${time[2]}`:''})}}>붙여넣은 본문에서 날짜·시간 후보 찾기</button>{(funeral?['장례식장명','주소','빈소/호실','고인','상주','발인일']:['예식장','주소','날짜','시간','신랑/신부']).map(t=><label key={t}>{t}<input value={draft[t]||((t==='날짜'||t==='발인일')?draft.date:t==='시간'?draft.time:'')||''} onChange={e=>setDraft({...draft,[t]:e.target.value})}/></label>)}<button className="solid-btn" onClick={()=>{onApply(draft);setStage(false)}}>내용 확인 후 주문폼에 반영</button></div>}</div>}

const categories={'FLOWER':['꽃다발','꽃바구니','화병꽃이','센터피스'],'PLANT':['관엽화분','동양난','서양난',...deferredPlants],'PROPOSE':['JUST ROSE','트렁크','호텔'],'CEREMONY':['근조화환','축하화환'],'WEDDING':['촬영부케','본식부케','공간장식'],'FLOWER CLASS':['플라워 클래스']};
const inventorySeed=Object.entries(categories).flatMap(([category,names])=>names.map((name,i)=>({id:category+name,category,name,price:name==='꽃다발'?'35000':name==='동양난'?'70000':'',sizes:category==='FLOWER'?'S / M / L / XL / SPECIAL':'',best:false,active:deferredPlants.includes(name)?enabledDeferredPlants.includes(name):name!=='화병꽃이'||vaseVisible,pickup:true,delivery:true,description:'',image:''})));
function ReviewApp(){useCMS();syncManagedContent();const [view,setView]=useState(location.pathname.startsWith('/admin')||location.hash==='#admin'?'admin':'customer');return <>{!live&&view==='customer'&&<div className="review-toolbar"><button className={view==='customer'?'selected':''} onClick={()=>setView('customer')}>고객 화면</button><button className="" onClick={()=>setView('admin')}>매장 관리</button></div>}{view==='admin'?<AdminManager showCustomer={()=>setView('customer')}/>:<Home/>}</>}



let giftIntent:any=null;
let finderSelection:any=null;
function openGift(navigate:any,size?:Size,style?:FlowerStyle){giftIntent={product:'꽃다발',size:size||'',style:style||''};navigate({kind:'main',main:'FLOWER'});setTimeout(()=>window.dispatchEvent(new CustomEvent('dfds-gift',{detail:giftIntent})),30)}
const sizeMeaning:any={S:'가볍게 건네는 작은 선물',M:'축하와 감사의 마음을 전할 때',L:'조금 더 풍성하게 전하고 싶을 때',XL:'큰 꽃다발을 생각하고 있을 때',SPECIAL:'원하는 구성을 함께 정할 때'};
const budgetRanges=[{id:'30000-40000',min:30000,max:40000,label:'30,000–40,000원'},{id:'50000-70000',min:50000,max:70000,label:'50,000–70,000원'},{id:'100000-150000',min:100000,max:150000,label:'100,000–150,000원'},{id:'150000-300000',min:150000,max:300000,label:'150,000–300,000원'}];
function pricedGifts(){return cms.products.filter((p:any)=>active(p.id)&&p.mode==='order'&&sectionOpen(p.group)).flatMap((p:any)=>p.variants.filter((v:any)=>v.active&&v.price!==null).map((v:any)=>{const plant=p.group==='PLANT'&&!['동양난','서양난'].includes(p.id);return {name:p.name+(v.size?' '+v.size:''),detail:v.style||p.name,price:v.price,main:p.group,customProductId:p.custom?p.id:undefined,category:plant?'관엽화분':p.id,plant:plant?p.id:undefined,size:v.size,style:v.style,variant:p.id==='JUST ROSE'?parseInt(v.size):v.size,photo:v.style?`${p.id} · ${v.style} · ${v.size}`:p.id==='서양난'?`서양난 · 예산 · ${v.size}`:p.id==='동양난'?v.size:`${p.id} ${v.size}`,fulfillment:p.id==='꽃다발'&&v.size==='S'?'픽업 전용':p.pickup&&p.delivery?'픽업 / 배송':p.pickup?'픽업 전용':'배송 전용'};}));}

function BestsellerPreview({row,onOrder,onClose}:any){
 useCMS();
 if(['꽃다발','꽃바구니'].includes(row.product)&&row.variantId&&row.size){
  return <SizePhotoDialog key={row.variantId} product={row.product} style={row.style||''} size={row.size} onClose={onClose} onOrder={row.price!=null?onOrder:undefined} consultation={row.price==null?<External className="solid-btn">이 구성 상담하기</External>:undefined}/>;
 }
 const name=[row.name,row.style,row.label].filter(Boolean).join(' · ');
 const exact=gallery(row.product,row.style||'',row.size);
 let photos=exact;
 if(row.product==='동양난'&&row.variantId&&!exact.length){
  const src=orchidProductPhoto(row.size,row.style);
  photos=src?[{src}]:[];
 }else if(!row.variantId)photos=gallery(row.product);
 if(!photos.length&&!row.variantId&&cover(row.product)?.src)photos=[cover(row.product)];
 return <section className="section bestseller-preview"><SectionHead title={name}/>
  <Slider label={name} photos={photos} tone={row.group==='PLANT'?'plant':'flower'} review={false} showCaptions={false}/>
  <div className="bestseller-preview-action" style={{position:'sticky',bottom:0,zIndex:2,background:'#fff',padding:'12px 0',boxShadow:'0 -4px 14px #2d322611'}}>
   {row.variantId&&row.price!=null?<><p className="price">{won(row.price)}</p><button type="button" className="cta" onClick={onOrder}>이 구성으로 주문하기</button></>:<External className="solid-btn">이 상품 상담하기</External>}
  </div>
 </section>;
}
function openBestseller(row:any,navigate:any){
 const item=product(row.product);
 if(!item)return;
 const main=item.categoryCode?.startsWith('CAT_')?item.categoryCode:row.group;
 const custom=item.custom||main.startsWith('CAT_')||(row.group==='PLANT'&&!['동양난','서양난'].includes(row.product)&&productCategory(item)?.code!=='PLANT_FOLIAGE');
 const category=main==='FLOWER'?row.product:['동양난','서양난'].includes(row.product)?row.product:'관엽화분';
 const selection=custom
  ?{main,customProductId:row.product,variantId:row.variantId,fromBestseller:true}
  :{main,category,plant:row.product,size:row.size,style:row.style,variant:row.size,price:row.price,fromBestseller:true};
 giftIntent=main==='FLOWER'&&!custom?{product:row.product,size:row.size,style:row.style}:null;
 finderSelection={...selection,bestsellerGuide:true};
 navigate({kind:'main',main});
 finderSelection={...selection,bestsellerPreview:row};
 navigate({kind:'main',main});
}
function openBudgetGift(item:any,navigate:any){finderSelection=item;if(item.main==='FLOWER'){giftIntent={product:item.category,size:item.size||'',style:item.style||''};const intent=giftIntent;navigate({kind:'main',main:'FLOWER'});setTimeout(()=>window.dispatchEvent(new CustomEvent('dfds-gift',{detail:intent})),30);return}navigate({kind:'main',main:item.main});setTimeout(()=>window.dispatchEvent(new CustomEvent('dfds-finder',{detail:item.main})),30);}
function GiftFinder({navigate,consult}:any){const [purpose,setPurpose]=useState('');const [budget,setBudget]=useState('');const [mode,setMode]=useState('');const [result,setResult]=useState(false);const range=budgetRanges.find(r=>r.id===budget);const matches=range?pricedGifts().filter(p=>p.price>=range.min&&p.price<=range.max&&!(mode==='배송'&&p.fulfillment==='픽업 전용')&&!(mode==='픽업'&&p.fulfillment==='배송 전용')).sort((a,b)=>a.price-b.price):[];return <section className="decision-card" id="gift-finder"><div className="section-label">처음 고르는 분께</div><h2>꽃 이름 대신,<br/>전하고 싶은 마음부터.</h2><p>생각한 예산 범위에 들어오는 상품을 함께 살펴보세요.</p><div className="finder-fields finder-designed"><GiftChoice kind="purpose" label="어떤 순간인가요?" value={purpose} placeholder="마음을 전할 순간을 골라주세요" options={['생일','기념일','졸업','감사','부모님 선물','나에게','개업','인사이동','프로포즈','조문'].map(x=>({value:x,label:x}))} onChange={v=>{setPurpose(v);setResult(false)}}/><GiftChoice kind="budget" label="생각한 상품 예산" value={budget} placeholder="편안한 예산을 골라주세요" options={budgetRanges.map(r=>({value:r.id,label:r.label,description:'상품 금액 기준'}))} onChange={v=>{setBudget(v);setResult(false)}}/><GiftChoice kind="receive" label="어떻게 받으실까요?" value={mode} placeholder="받으실 방법을 골라주세요" options={[{value:'픽업',label:'매장 픽업',description:'가오동 매장에서 직접'},{value:'배송',label:'배송으로 전하기',description:'받으실 분께 마음을 전해요'}]} onChange={v=>{setMode(v);setResult(false)}}/></div><button className="solid-btn" disabled={!purpose||!budget||!mode} onClick={()=>setResult(true)}>예산에 맞는 상품 보기</button>{result&&<StepReveal as="div" className="finder-result"><div className="section-label">{range?.label} · 상품 가격 기준</div><p role="status">{matches.length?`예산 범위에 맞는 상품 ${matches.length}개를 찾았어요.`:'선택한 예산과 수령 방법에 맞는 상품이 아직 없어요.'}</p>{!matches.length&&<p>S 꽃다발은 픽업 전용입니다. 예산이나 수령 방법을 바꾸거나 상담해주세요.</p>}<div className="budget-results">{matches.map((p,i)=><button className="budget-result-card" key={p.main+p.name+p.detail} data-price={p.price} onClick={()=>openBudgetGift(p,navigate)}>{labelPhotos(p.photo).length>0&&<Photo label={p.photo}/>}<div><small>{p.detail}</small><b>{p.name}</b><strong>{won(p.price)}</strong><span>{p.fulfillment}</span><span>상품 살펴보기 →</span></div></button>)}</div><p className="honest-note">가격이 확정된 상품을 표시합니다. 꽃바구니·관엽화분 등 가격 확인이 필요한 상품은 상담해주세요. 배송비·쇼핑백·추가 옵션은 별도입니다. 선택하신 용도 ‘{purpose}’는 주문 시 요청사항에 남겨주세요.</p><button className="soft-btn" onClick={consult}>내 상황에 맞는 상품 상담하기</button></StepReveal>}</section>}


const psychologyReport="<article class=\"psych-report\"><p class=\"section-label\">고객 심리 · UI/UX 재설계 근거</p><h1>꽃을 잘 고르는 사람보다,<br>마음을 잘 전하는 사람이 되고 싶다.</h1><p><strong>위 문장은 검증할 핵심 가설입니다.</strong> 대전 거주 꽃 구매자를 직접 인터뷰하거나 구매 로그를 분석한 결과가 아닙니다. ‘대전 고객은 모두 이렇다’고 일반화하지 않습니다. 아래 심리 해석은 가설이며, 화면 관찰과 일반 선물 연구를 구분했습니다.</p>\n<h2>1. 현재 화면에서 확인한 것</h2><table><tr><th>코드·화면 구조 관찰</th><th>구매에 미칠 영향 가설 / 설계 대응</th></tr><tr><td>상품 탐색과 상황 탐색을 함께 제공</td><td>상품을 정한 고객과 처음 고르는 고객 모두의 진입로가 된다. 두 경로 유지.</td></tr><tr><td>전체 화면 랜딩을 통과한 뒤 상품 탐색</td><td>급한 고객에게 한 번의 불필요한 단계일 수 있다. 새 시안은 첫 화면부터 상품과 예산 접근.</td></tr><tr><td>기존 꽃 주문은 스타일을 먼저 선택해야 가격 확인</td><td>스타일 차이를 모르는 고객이 비용을 예상하기 어렵다. 사이즈별 두 스타일 가격을 먼저 노출.</td></tr><tr><td>S/M/L별 실제 사진 대부분 미등록</td><td>핵심 목적 ‘이 가격에 어느 크기인가’가 해결되지 않는다. 일반 제작사진을 M 사진으로 오인시키지 않고, 사이즈별 검증 사진 확보를 최우선 과제로 명시.</td></tr><tr><td>스타일 소개가 자리표시 문구이고 실제 비교사진 부족</td><td>고객이 이름만으로 차이를 판단하기 어렵다. 임의의 스타일 성격은 붙이지 않는다.</td></tr><tr><td>배송비·가능 일정은 확정 전, 외부 리뷰·지도 URL도 미입력</td><td>결정 마지막 단계에서 불확실성이 남는다. 픽업 제한과 추가비용·당일 상담 필요를 앞에 표시.</td></tr><tr><td>꽃다발 책 넘김과 클래스 현장사진 존재</td><td>설명과 현장 신뢰에 도움이 될 가능성이 있다. 책은 선택적으로 펼치고, 수업은 실제 현장을 보게 한다.</td></tr><tr><td>자동스크롤이 여러 선택에 적용</td><td>일부 고객에게 진행을 돕지만 연속 화면 이동은 위치를 잃게 할 수 있다. 명시적인 다음 선택에만 사용하고 감소 동작 설정 고려.</td></tr></table><p>픽셀 단위 브라우저 검수나 이탈률 측정 결과가 아닌, 소스 기반 UX 검토입니다.</p>\n<h2>2. 기능적·감정적·사회적 욕구</h2><table><tr><th>욕구</th><th>실제로 얻고 싶은 결과 — 가설</th><th>필요한 증거·기능</th></tr><tr><td>기능적</td><td>예산에 맞는 크기, 약속한 장소·일정에 수령, 상황에 맞는 구성, 설명 시간 절약</td><td>검증된 크기사진·가격·픽업/배송 조건·최종 총액·일정 확인</td></tr><tr><td>감정적</td><td>잘못 골랐다는 걱정을 줄이고, ‘내가 준비했다’는 안도감과 만족감</td><td>쉬운 요청 예시, 선택 수정, 사진과 실제 구성의 차이 안내, 부담 없는 상담</td></tr><tr><td>사회적</td><td>상대를 기억하는 사람, 예의를 갖춘 사람, 취향과 관심이 있는 사람으로 마음을 표현</td><td>받는 분의 취향·사용처 반영, 카드/리본, 행사에 맞는 선택 안내</td></tr></table><p>자기용 꽃에는 관계 표현보다 공간 취향과 일상의 즐거움이 중요할 수 있습니다. 근조 주문은 취향 과시보다 예의와 정확성이 우선이라는 가설로 별도 취급합니다.</p>\n<h2>3. 현재 모습과 되고 싶은 모습의 차이</h2><table><tr><th>구매 상황</th><th>현재 느끼는 차이 — 가설</th><th>되고 싶은 모습 — 가설</th><th>상품과 서비스가 돕는 범위</th></tr><tr><td>생일·감사 선물</td><td>마음은 있지만 무엇을 골라야 할지 모름</td><td>상대 취향과 날짜를 기억하는 사람</td><td>색감·사용처·메시지를 꽃과 카드로 구체화. 상대의 반응을 보장하지는 않음.</td></tr><tr><td>졸업·기념일</td><td>기념할 순간인데 준비가 막막함</td><td>중요한 날을 챙기는 사람</td><td>크기·예산·수령일 선택으로 준비 과정을 줄임. 사진과 함께 순간을 기록할 수 있음.</td></tr><tr><td>개업·인사이동</td><td>격식과 예산의 적정선을 모르겠음</td><td>관계를 세심하게 챙기는 사람</td><td>놓을 공간·메시지·관리조건을 확인한 상품 선택. 업무 성과나 평판 상승 보장은 불가.</td></tr><tr><td>웨딩·프로포즈</td><td>원하는 분위기는 있지만 구현 방법을 모름</td><td>우리다운 장면을 준비하는 사람</td><td>현장 조건·색감·연출 상담으로 취향을 시각화. 관계 성공과 상품 구매를 연결하지 않음.</td></tr><tr><td>자기용·클래스</td><td>취향을 즐기고 싶지만 경험이 적음</td><td>내 일상을 돌보고 직접 만들어보는 사람</td><td>꽃을 배치하거나 수업에서 작품을 만드는 구체적 경험. 심리치료 효과로 주장하지 않음.</td></tr></table>\n<h3>자기 이미지 카피 5개</h3><ol><li>소중한 사람을 잘 챙기고 싶은 날.</li><li>꽃 이름은 몰라도, 그 사람의 취향은 알고 있으니까.</li><li>큰 선물보다, 그 사람에게 어울리는 선물.</li><li>우리다운 순간을, 우리다운 꽃으로.</li><li>내 일상에도, 내가 좋아하는 꽃 한 자리.</li></ol><p>카피는 테스트 초안이며 전환 효과가 검증된 문구가 아닙니다. 2번은 상대 취향을 모르는 고객에게도 별도의 ‘함께 골라요’ 경로를 제공합니다.</p>\n<h2>4. 관심이 생기는 상황과 감정적 욕구</h2><table><tr><th>욕구</th><th>관심이 생기는 상황 — 가설</th><th>구매 가치 / 우선순위 가설</th></tr><tr><td>편안함</td><td>시간이 촉박하거나 꽃을 처음 고름</td><td>불확실성과 선택 부담을 줄임. 첫 구매의 우선 과제.</td></tr><tr><td>인정</td><td>감사 표현, 부모님 선물, 공식 행사</td><td>배려를 표현하고 알아주길 바람. 타인의 반응을 약속하지 않음.</td></tr><tr><td>자신감</td><td>예산·크기·스타일을 판단하기 어려움</td><td>내가 선택한 이유를 설명할 수 있음. 비교 정보가 우선.</td></tr><tr><td>성취감</td><td>행사 준비, 졸업 축하, 클래스 작품 완성</td><td>준비를 마치거나 직접 만든 결과를 확인.</td></tr><tr><td>소속감</td><td>가족 기념일, 모임, 함께하는 수업</td><td>함께하는 순간과 감사 표현에 참여. 꽃 구매가 소속의 조건은 아님.</td></tr></table>\n<h3>욕구별 판매 문구 — 각 3개</h3><h4>편안함</h4><ol><li>꽃 이름 대신, 전할 순간과 예산만 알려주세요.</li><li>픽업인지 배송인지, 받는 방법부터 확인해보세요.</li><li>고르기 어렵다면, 원하는 색감부터 함께 정해요.</li></ol><h4>인정</h4><ol><li>고마운 이유를 한 줄 남겨주세요. 꽃과 함께 전할 수 있어요.</li><li>그 사람이 좋아하는 색을, 이번 선물에 담아보세요.</li><li>기억하고 있다는 마음을, 그날의 꽃으로 전해보세요.</li></ol><h4>자신감</h4><ol><li>크기와 가격을 먼저 보고, 내 예산에 맞게 고르세요.</li><li>건네는 상황에 맞는 크기부터 살펴보세요.</li><li>꼭 원하는 꽃이 있다면, 제작 전에 가능 여부를 확인해보세요.</li></ol><h4>성취감</h4><ol><li>새로운 시작을 축하하는 꽃, 예산부터 차근차근 준비해보세요.</li><li>함께 정한 구성으로, 기다리던 날의 한 장면을 준비하세요.</li><li>내 손으로 완성한 꽃 한 작품. 클래스에서 시작해보세요.</li></ol><h4>소속감</h4><ol><li>함께 축하하는 자리에, 마음을 전할 꽃을 골라보세요.</li><li>우리 가족의 기념일에, 서로의 취향을 담아보세요.</li><li>꽃을 사이에 두고, 우리 모임의 시간을 만들어보세요.</li></ol>\n<h2>5. 갖고 싶은 이유를 합리적으로 판단하기</h2><table><tr><th>이유</th><th>동기 가설</th><th>실제 혜택·사용 가치</th><th>구매 판단 기준</th></tr><tr><td>희소성</td><td>계절감과 나에게 맞춘 구성이 특별하게 느껴질 수 있음</td><td>실제로 확보된 계절 소재·맞춤 색감이 있을 때만 유효</td><td>입고 가능 여부와 대체 소재를 확인. 희귀함만으로 추가 지출할 필요 없음. 한정 수량·마감 허위 표시 금지.</td></tr><tr><td>자기표현</td><td>나 또는 상대의 취향을 표현하고 싶음</td><td>색감, 크기, 카드 문구를 선택 가능</td><td>받는 분 취향과 공간에 맞는지, 요청이 제작 가능한지 확인.</td></tr><tr><td>편리함</td><td>방문·탐색·설명에 드는 시간을 줄이고 싶음</td><td>온라인 비교·픽업 선택·배송 상담</td><td>대전 안에서도 실제 이동 거리, 주차, 수령 시간, 배송비를 비교. 당일 가능 여부는 확인 전 보장하지 않음.</td></tr><tr><td>만족감</td><td>예상한 모습으로 선물하거나 감상하고 싶음</td><td>공간 장식·선물 전달·감상의 경험</td><td>최종 총액, 크기사진, 꽃 구성 변화, 관리 부담을 확인. 고가일수록 상대가 더 좋아한다고 단정하지 않음.</td></tr><tr><td>새로운 경험</td><td>직접 만들기·새로운 취향을 시도하고 싶음</td><td>클래스에서 배우고 만드는 과정, 결과물</td><td>수업시간·난이도·재료·인원·비용을 상담해 비교. 완제품만 필요하면 수업보다 완제품 구매가 맞을 수 있음.</td></tr></table>\n<h2>6. 새 홈페이지 설계</h2><ol><li><b>첫 화면:</b> ‘소중한 사람을 잘 챙기고 싶은 날’ + 바로 크기·가격 보기. 별도 입장 단계 생략.</li><li><b>상품 바로가기:</b> 이미 상품을 정한 사람의 동선을 유지.</li><li><b>상황 탐색:</b> 상품을 모르는 사람에게 생일·감사·졸업 등 선택 경로.</li><li><b>예산 비교:</b> S/M/L 상품 가격과 픽업 조건을 먼저 노출. 큰 사이즈 강요 없음.</li><li><b>제작사진:</b> 실제 제공 사진 사용. 확인되지 않은 사이즈 라벨을 붙이지 않음.</li><li><b>꽃다발 선택 도움:</b> 상황·예산·수령 기준의 단순 후보 제안. AI 진단·인기 순위처럼 포장하지 않음.</li><li><b>주문:</b> 크기/예산 → 스타일 → 제작 예시 → 수령/요청. 책 넘김 가이드는 필요할 때 펼침.</li><li><b>실무 불안 해소:</b> 당일 가능 여부·배송비·구성 변화·쇼핑백을 안내. 배송 총액 미확정 상태는 결제 완료처럼 표현하지 않음.</li><li><b>매장/관계:</b> 위치, 클래스, 비회원/회원 진입은 구매 흐름을 막지 않는 위치에 배치.</li></ol>\n<h2>7. 가설을 확인하는 방법</h2><p>대전 고객의 지역 자체보다 구매 목적·수령 조건·예산이 설명력이 높은지 먼저 확인합니다. 신규 고객 6~8명에게 생일·당일 픽업·공식 선물 과제를 제시해 탐색을 관찰하고, 결과는 탐색 자료로만 사용합니다.</p><ul><li>가격·수령 조건을 정확히 설명할 수 있는가?</li><li>같은 예산에서 스타일별 가격 차이를 이해하는가?</li><li>처음 망설인 지점과 결정을 도운 정보는 무엇인가?</li><li>실제 크기사진을 보았을 때 선택이 바뀌는가?</li><li>예산을 넘기는 추천으로 압박받는다고 느끼는가?</li></ul><p>운영 후에는 탐색 시작→상품 선택→수령 선택→상담/주문 완료를 비교합니다. 클릭 증가만으로 구매 효과를 결론내리지 않습니다. 취소·추가금 문의·기대와 실제 크기 차이도 함께 봅니다. 전환율 개선 수치는 현재 제시할 근거가 없습니다.</p>\n<h2>8. 참고한 일반 연구와 적용 한계</h2><p><a href=\"https://www.gsb.stanford.edu/faculty-research/publications/money-cant-buy-love-asymmetric-beliefs-about-link-between-gift-price\" target=\"_blank\" rel=\"noopener\">Flynn & Adams (2009), Money can’t buy love</a>: 선물 가격과 감사에 대한 주는 사람·받는 사람의 판단 차이를 다룬 연구. 높은 가격을 더 큰 사랑으로 연결하지 않는 설계에 참고했습니다.</p><p><a href=\"https://doi.org/10.1093/jcr/ucw067\" target=\"_blank\" rel=\"noopener\">Chan & Mogilner (2017), Experiential Gifts Foster Stronger Social Relationships Than Material Gifts</a>: 경험 선물과 관계 강화를 다룬 연구. 클래스 동기를 생각할 때 참고했으며 꽃다발 구매나 대전 고객에게 동일한 효과를 보장하지 않습니다.</p><p><strong>모든 지역 고객 심리·우선순위·카피 효과는 검증 전 가설입니다.</strong> 실제 사진의 사이즈 구분, 지도/채널 URL, 배송 조건, 운영 기능 연동은 별도 확인이 필요합니다.</p></article>\n";
