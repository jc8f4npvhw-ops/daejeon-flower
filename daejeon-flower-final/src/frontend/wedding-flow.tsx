import {PhoneInput} from './phone-input';
import {RecentProductPhotos} from './size-photo-gallery';
import {NoticeImport} from './notice-import';
import {NoticeLinkInput} from './notice-link-input';
import {goToStep} from "./step-motion";
import {WreathCheckout} from "./wreath-checkout";
import {WreathProductOptions} from "./wreath-product-options";
import {SchedulePicker} from "./schedule-picker";
import React,{useState} from 'react';
const labels=['화환 선택','예식장','주문자','리본 문구','최종 확인'];
export function WeddingFlow({variants,phone,times}:any){
 const [step,setStep]=useState(0),[selected,setSelected]=useState(''),[form,setForm]=useState<Record<string,string>>({message:'祝結婚 (축결혼)'}),[payment,setPayment]=useState(false);
 const [method,setMethod]=useState('manual'),[attachment,setAttachment]=useState<{name:string;src:string}|null>(null),[fileError,setFileError]=useState('');
 const [sharedText,setSharedText]=useState('');
 const linkValid=/^https?:\/\/[^\s]+$/i.test(form.noticeUrl||'');const evidence=method==='link'?linkValid:method==='capture'?!!attachment:false;
 const variant=variants.find((v:any)=>v.size===selected);const update=(k:string,v:string)=>{setForm(f=>({...f,[k]:v}));setPayment(false);const owner=['name','phone'].includes(k)?2:['sender','message'].includes(k)?3:1;setStep(s=>Math.min(s,owner))};
 const next=(current:number)=>{setStep(current+1);goToStep('wreath-step-'+(current+1))};
 const field=(key:string,label:string,placeholder='',optional=false)=><label className="w-flow-field" key={key}><span>{label} {!optional&&<em>*</em>}</span><PhoneInput telephone={key.toLowerCase().includes('phone')} type={key==='phone'?'tel':key==='departureDate'?'date':key==='departureTime'?'time':'text'} autoComplete={key==='phone'?'tel':key==='name'?'name':'off'} value={form[key]||''} placeholder={placeholder} onChange={e=>update(key,e.target.value)}/></label>;

 return <section className="wreath-flow" id="wreath-order" data-wreath-kind="wedding" aria-label="축하화환 단계별 주문"><div className="w-flow-heading"><span className="wreath-kicker">마음을 전하는 순서</span><h2>하나씩 알려주세요.</h2><p>상품과 배송 정보를 확인하고 결제로 이어집니다.</p></div><ol className="w-flow-progress" aria-label="진행 단계">{labels.map((label,i)=><li key={label} aria-current={step===i?'step':undefined} data-complete={i<step||undefined}><span>{i<step?'✓':i+1}</span><small>{label}</small></li>)}</ol>
 {labels.map((label,i)=>i<=step?<section className="w-flow-panel" data-current={step===i||undefined} id={'wreath-step-'+i} key={label} aria-label={label}>
 <span className="wreath-kicker">STEP 0{i+1} / 05</span>
 {i===0&&<><h3>보내실 화환을 선택해주세요.</h3><p className="help">상품 금액입니다. 배송 가능 여부와 배송비는 장소 확인 후 안내합니다.</p><RecentProductPhotos product="축하화환" style="" size={selected||undefined} heading="최근에 전해드린 축하화환"/><WreathProductOptions product="축하화환" variants={variants} selected={selected} onSelect={size=>{setSelected(size);setPayment(false);next(0)}}/></>}
 {i===1&&<><h3>어느 예식장으로 전할까요?</h3><p className="help">청첩장에 적힌 장소와 예식홀을 확인해주세요.</p><div className="notice-methods" role="group" aria-label="청첩장 정보 입력 방법">{[['link','청첩장 링크 붙여넣기'],['capture','청첩장 캡처 첨부'],['manual','직접 입력']].map(([id,label])=><button type="button" className={`option-card ${method===id?'selected':''}`} aria-pressed={method===id} key={id} onClick={()=>{setMethod(id);setPayment(false);setStep(s=>Math.min(s,1))}}>{label}</button>)}</div>
 {method==='link'&&<NoticeLinkInput label="청첩장 링크" value={form.noticeUrl||''} valid={linkValid} onChange={(url,text)=>{setSharedText(text||'');update('noticeUrl',url)}}/>}
 {method==='capture'&&<div className="notice-capture"><label className="capture-upload">사진 선택하기<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024){setFileError('JPG·PNG·WEBP 이미지 8MB 이하로 선택해주세요.');e.target.value='';return}setFileError('');const reader=new FileReader();reader.onload=()=>{setAttachment({name:file.name,src:String(reader.result)});setPayment(false);setStep(s=>Math.min(s,1))};reader.readAsDataURL(file)}}/></label>{fileError&&<p role="alert">{fileError}</p>}{attachment&&<><img src={attachment.src} alt="첨부한 청첩장 캡처 미리보기"/><p>{attachment.name}</p><button type="button" className="text-link" onClick={()=>{setAttachment(null);setPayment(false);setStep(s=>Math.min(s,1))}}>사진 삭제</button></>}<p className="help">캡처는 자동 읽기에 사용되고, 주문 시 비공개로 첨부됩니다.</p></div>}
 <NoticeImport kind="wedding" method={method} url={form.noticeUrl} sharedText={sharedText} onUseCapture={()=>{setMethod('capture');setPayment(false);setStep(s=>Math.min(s,1))}} attachment={attachment} current={form} onApply={(values:any)=>{setForm(f=>({...f,...values}));setPayment(false);setStep(s=>Math.min(s,1))}}/>
 {field('hall','예식장 이름','예: ○○예식장')}{field('address','예식장 주소')}{field('room','예식홀','예: 3층 그랜드홀')}{field('person','신랑 / 신부 성함')}
 <fieldset className="w-ribbon-choice">
   <legend>어느 쪽에 보내시나요? <span aria-hidden="true">*</span></legend>
   {['신랑측','신부측'].map(side=><label key={side}>
     <input type="radio" name="wedding-side" value={side} checked={form.weddingSide===side} onChange={()=>update('weddingSide',side)}/>
     {side}
   </label>)}
 </fieldset><SchedulePicker mode="배송" label="예식 날짜와 시간" date={form.date||''} setDate={(v:string)=>update('date',v)} time={form.time||''} setTime={(v:string)=>update('time',v)} times={[...new Set([...times,...(form.time?[form.time]:[])])].sort()} nextStepId="wedding-venue-confirm" motion={false}/><div id="wedding-venue-confirm" className="order-input-step"><p className="w-flow-note">예식 날짜와 시간을 기준으로 배송 정보를 확인합니다.</p><button type="button" className="solid-btn w-flow-next" disabled={!['hall','address','room','person','date','time','weddingSide'].every(k=>form[k]?.trim())||(method!=='manual'&&!evidence)} onClick={()=>next(i)}>장소 확인했어요 →</button></div></>}
 {i===2&&<><h3>주문하시는 분을 알려주세요.</h3>{field('name','주문자 성함')}{field('phone','주문자 연락처','010-0000-0000')}<p className="help">주문 내용과 배송 관련 확인을 위한 연락처입니다.</p><button type="button" className="solid-btn w-flow-next" disabled={!form.name?.trim()||!/^0\d{8,10}$/.test((form.phone||'').replace(/[^0-9]/g,''))} onClick={()=>next(i)}>주문자 확인했어요 →</button></>}
 {i===3&&<><h3>리본에 어떤 마음을 담을까요?</h3>{field('sender','리본에 표시할 보내는 분','상호 · 직함 · 성함을 정확히 적어주세요')}<fieldset className="w-ribbon-choice"><legend>축하 문구</legend>{['祝結婚 (축결혼)','祝華婚 (축화혼)'].map(m=><label key={m}><input type="radio" name="wreath-message" checked={form.message===m} onChange={()=>update('message',m)}/>{m}</label>)}</fieldset><div className="w-ribbon-preview" aria-label="리본 문구 미리보기"><div><small>보내는 분</small><p>{form.sender||'보내는 분을 입력해주세요'}</p></div><div><small>축하 문구</small><p>{form.message}</p></div></div><button type="button" className="solid-btn w-flow-next" disabled={!form.sender?.trim()} onClick={()=>next(i)}>리본 문구 확인했어요 →</button></>}
 {i===4&&<><h3>전달할 내용을 확인해주세요.</h3><dl className="w-flow-review">{[['상품',selected],['상품 금액',`${variant?.price.toLocaleString('ko-KR')}원`],['청첩장',method==='link'?form.noticeUrl:method==='capture'?(attachment?.name||'미첨부'):'직접 입력'],['예식장',[form.hall,form.room].filter(Boolean).join(' · ')||'상담 시 확인'],['주소',form.address],['신랑 / 신부',form.person],['보내는 쪽',form.weddingSide],['예식 일정',`${form.date||'상담 시 확인'} ${form.time||''}`],['주문자',`${form.name} · ${form.phone}`],['보내는 분',form.sender],['축하 문구',form.message]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p className="w-flow-note">아직 주문이 접수된 상태가 아닙니다. 결제를 완료하면 주문이 접수됩니다.</p>{payment?<WreathCheckout product="축하화환" variant={variant} form={form} method={method} attachment={attachment}/>:<button type="button" className="solid-btn w-flow-next" onClick={()=>setPayment(true)}>주문·결제로 이동 →</button>}<a className="wreath-phone" href={'tel:'+phone.replace(/[^+0-9]/g,'')}>전화로 문의하기 · {phone}</a></>}
 {i===step&&i>0&&<button type="button" className="text-link" onClick={()=>goToStep('wreath-step-'+(i-1))}>↑ 이전 내용 보기</button>}</section>:null)}
 </section>
}
