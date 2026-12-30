import test from 'node:test'
import assert from 'node:assert/strict'
import {quotePrice} from '../lib/server/orders'
import {cmsSeed} from '../src/frontend/cms-seed'

test('graduation bear, shopping bag and paid pick have independent prices until the KST cutoff',t=>{
  const clock=t.mock.method(Date,'now',()=>Date.parse('2027-02-20T23:59:59+09:00'))
  const data=structuredClone(cmsSeed) as any
  const sku={product:'꽃다발',style:'대전꽃백화점 스타일',size:'M'}
  const product=data.products.find((p:any)=>p.id===sku.product)
  const base=product.variants.find((v:any)=>v.style===sku.style&&v.size===sku.size).price
  const order={sku,mode:'픽업',date:'2027-02-20',graduationOrder:true,graduationBearAdd:true,optionTotal:base+5000}
  const price=(overrides={})=>quotePrice(data,{...order,...overrides})
  assert.equal(price().total,base+5000)
  assert.equal(price().pick,'included')
  assert.equal(price({bag:true,card:'졸업 축하해',graduationPickAdd:true,optionTotal:base+8000}).total,base+8000)
  assert.throws(()=>price({optionTotal:base}),/금액/)
  assert.throws(()=>price({graduationOrder:false}),/곰돌이/)
  assert.throws(()=>price({date:'2027-02-21'}),/곰돌이/)
  data.settings.graduationBearEnabled=false
  assert.throws(()=>price(),/곰돌이/)
  data.settings.graduationBearEnabled=true
  clock.mock.mockImplementation(()=>Date.parse('2027-02-21T00:00:00+09:00'))
  assert.throws(()=>price(),/곰돌이/)
  assert.equal(price({graduationBearAdd:false,optionTotal:base}).total,base)
})
