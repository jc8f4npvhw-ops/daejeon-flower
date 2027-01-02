import {test} from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {build} from 'esbuild'
test('today view mixes Naver and site orders, filters and opens details',async t=>{
 const result=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 import {storeToday,AdminOrderTimeline} from './src/frontend/admin-order-timeline'
 const date=storeToday()
 const site=[{requestedDate:date,requestedTime:'09:30',orderNo:'web1',productName:'일반 꽃다발',status:'NEW',id:1,fulfillment:'픽업'}]
 const api=async()=>({configured:true,review:[],rows:[{no:'1234567890',name:'김*님',product:'바이닐',date,time:'10:00',state:'NEW',note:'남색 포장',payment:'결제완료',amount:'57,000원'}]})
 createRoot(document.getElementById('root')).render(<AdminOrderTimeline api={api} onCalendar={()=>{}} live orders={site} setDetail={()=>{}}/>)
 `},bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'}})
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.com',runScripts:'outside-only',pretendToBeVisual:true})
 const w=dom.window,d=w.document
 w.matchMedia=(()=>({matches:false,addEventListener(){},removeEventListener(){}})) as any
 t.after(()=>w.close())
 w.eval(result.outputFiles[0].text)
 async function until(fn:any){for(let i=0;i<120;i++){if(fn())return;await new Promise(r=>setTimeout(r,50))}assert.fail(d.body.textContent)}
 await until(()=>d.querySelector('.nv-card'))
 assert.equal((d.querySelector('.nv-card') as HTMLDetailsElement).open,false)
 assert.equal(d.querySelector('.nv-card > summary .nv-head .nv-source')?.textContent,'네이버')
 assert.equal(d.querySelectorAll('.ot-timeline .nv-source').length,1)
 assert.equal(d.querySelector('.ot-order .nv-source'),null)
 assert.match(d.querySelector('.ot-timeline').textContent,/일반 꽃다발[\s\S]*바이닐/)
 ;([...d.querySelectorAll('button')].find(b=>b.textContent==='네이버') as HTMLElement).click()
 await until(()=>!d.querySelector('.ot-order'))
 ;(d.querySelector('.nv-card summary') as HTMLElement).click()
 assert.equal((d.querySelector('.nv-card') as HTMLDetailsElement).open,true)
 assert.match(d.querySelector('.nv-card').textContent,/남색 포장/)
})
