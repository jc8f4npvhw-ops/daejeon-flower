import {browserDialogs} from './dom-support';
import {webcrypto} from 'node:crypto';import {test} from 'node:test';import assert from 'node:assert/strict';import {build} from 'esbuild';import {JSDOM,VirtualConsole} from 'jsdom';import {IDBFactory} from 'fake-indexeddb';
test('admin registers an amount, customer enters checkout in one click, edits and hiding stay in sync without card charges',async(t)=>{
 const bundle=await build({stdin:{contents:"import{mount}from'./src/frontend/redesign';mount(document.getElementById('root'));",resolveDir:process.cwd(),loader:'tsx'},bundle:true,loader:{'.css':'empty'},write:false,format:'iife'});const errors:string[]=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{errors.push(e.message)});const dom=new JSDOM('<div id="root"></div>',{url:'https://preview.test/#admin',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});t.after(()=>dom.window.close());const w=dom.window,d=w.document;Object.defineProperty(w.crypto,'subtle',{value:webcrypto.subtle});Object.defineProperty(w,'TextEncoder',{value:TextEncoder});Object.defineProperty(w,'indexedDB',{value:new IDBFactory()});let requests=0,scrolled='';w.fetch=(async()=>{requests++;throw Error('No real request expected')}) as any;w.scrollTo=()=>{};w.matchMedia=(()=>({matches:false,addEventListener(){},removeEventListener(){}})) as any;w.HTMLElement.prototype.scrollIntoView=function(){scrolled=this.id};browserDialogs(w);w.eval(bundle.outputFiles[0].text);const wait=()=>new Promise(r=>setTimeout(r,160));await new Promise(r=>setTimeout(r,750));
 const click=async(text:string)=>{const b=[...d.querySelectorAll('button')].find(b=>b.textContent?.trim()===text) as HTMLButtonElement;assert(b,text);assert(!b.disabled,text);b.click();await wait()};const input=async(el:any,value:string)=>{Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value')!.set!.call(el,value);el.dispatchEvent(new w.Event('input',{bubbles:true}));await wait()};
 if(![...d.querySelectorAll("button")].some(e=>e.textContent?.trim()==="개인 결제창"))await click("고객·알림 관리＋");await click('개인 결제창');await click('＋ 새 결제창');await input(d.querySelector('form input[maxlength="80"]'),'기업·단체 꽃 주문');await input(d.querySelector('form input[inputmode="numeric"]'),'150000');await input(d.querySelector('form input[type=password]'),'flower2026');await click('등록하고 바로 공개');assert(d.querySelector('.ppMoney')?.textContent?.includes('150,000원'));await click('고객 화면 보기 ↗');
 const quick=[...d.querySelectorAll('.quick-item')].at(-1) as HTMLElement;assert(quick.textContent?.includes('개인고객결제창'));quick.click();await wait();assert(!d.querySelector('.private-payment-page .pp-code-input'));const card=d.querySelector('.pp-payment-card') as HTMLElement;assert(!card.textContent?.includes('150,000'));card.click();await wait();assert(!d.querySelector('.pp-checkout'));await input(d.querySelector('[aria-label="결제 비밀번호"]'),'wrong');await click('확인하고 결제 화면 열기');assert(d.querySelector('[role=alert]'));assert(!d.querySelector('.pp-checkout'));await input(d.querySelector('[aria-label="결제 비밀번호"]'),'flower2026');await click('확인하고 결제 화면 열기');assert.equal(scrolled,'private-payment-checkout');assert(d.querySelector('.pp-checkout'));assert(d.querySelector('.pp-receipt strong')?.textContent?.includes('150,000'));assert(d.querySelector('.pp-checkout .pp-feedback'));assert(!d.querySelector('.pp-checkout .solid-btn:not(:disabled)'));assert.equal(requests,0);
 await click('매장 관리');if(![...d.querySelectorAll("button")].some(e=>e.textContent?.trim()==="개인 결제창"))await click("고객·알림 관리＋");await click('개인 결제창');await input(d.querySelector('.ppDesk details input[type=number]'),'180000');await click('저장하고 적용');await click('네, 저장합니다');await click('고객 화면 보기 ↗');assert(d.querySelector('.private-payment-page'));(d.querySelector('.pp-payment-card') as HTMLElement).click();await wait();await input(d.querySelector('[aria-label="결제 비밀번호"]'),'flower2026');await click('확인하고 결제 화면 열기');assert(d.querySelector('.pp-receipt strong')?.textContent?.includes('180,000'));await click('← 결제 항목 다시 선택');assert(!d.querySelector('.pp-payment-card')?.textContent?.includes('180,000'));await click('매장 관리');if(![...d.querySelectorAll("button")].some(e=>e.textContent?.trim()==="개인 결제창"))await click("고객·알림 관리＋");await click('개인 결제창');(d.querySelector('.ppDesk details input[type=checkbox]') as HTMLElement).click();await wait();await click('저장하고 적용');await click('네, 저장합니다');await click('고객 화면 보기 ↗');assert(d.querySelector('.private-payment-page'));assert(!d.querySelector('.pp-payment-card'));assert(d.querySelector('.pp-list')?.textContent?.includes('등록된 결제 항목이 없어요'));assert.equal(errors.length,0,errors.join('\n'));assert.equal(requests,0);
});

test('a private payment with server proof requires both consents before card checkout',async t=>{
 const bundle=await build({
  stdin:{contents:`
   import React from 'react'
   import {createRoot} from 'react-dom/client'
   import {PrivatePaymentPage} from './src/frontend/private-payment-page'
   createRoot(document.getElementById('root')).render(<PrivatePaymentPage settings={{phone:'042-000-0000'}}
    entries={[{id:'demo',title:'테스트 주문',active:true}]} />)
  `,loader:'tsx',resolveDir:process.cwd()},
  plugins:[{name:'mock-payment-proof',setup(builder){
   builder.onResolve({filter:/^\.\/cms$/},()=>({path:'cms',namespace:'fixture'}))
   builder.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:`
    export const apiBase='/api'
    export async function unlockPrivatePayment(id){return {id,title:'테스트 주문',amount:150000,checkoutProof:'fixture-only'}}
   `}))
  }}],bundle:true,write:false,format:'iife',loader:{'.css':'empty'}
 })
 const dom=new JSDOM('<div id="root"></div>',{url:'https://preview.test',runScripts:'outside-only',pretendToBeVisual:true})
 t.after(()=>dom.window.close())
 const w=dom.window,d=w.document
 browserDialogs(w)
 w.eval(bundle.outputFiles[0].text)
 const settle=()=>new Promise(resolve=>setTimeout(resolve,120))
 await settle()
 d.querySelector<HTMLButtonElement>('.pp-payment-card')!.click()
 await settle()
 const input=d.querySelector<HTMLInputElement>('[aria-label="결제 비밀번호"]')!
 Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value')!.set!.call(input,'flower2026')
 input.dispatchEvent(new w.Event('input',{bubbles:true}))
 await settle()
 ;[...d.querySelectorAll('button')].find(x=>x.textContent==='확인하고 결제 화면 열기')!.click()
 await settle()
 const boxes=d.querySelectorAll<HTMLInputElement>('.pp-checkout .order-consent-checks input')
 const pay=d.querySelector<HTMLButtonElement>('.pp-checkout .solid-btn')!
 assert.equal(boxes.length,2)
 assert(pay.disabled)
 for(const [i,disabled] of [[0,true],[1,false],[0,true]] as const){
  boxes[i].click()
  await settle()
  assert.equal(pay.disabled,disabled)
 }
})
