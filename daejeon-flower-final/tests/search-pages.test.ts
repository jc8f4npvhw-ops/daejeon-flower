import test from 'node:test'
import assert from 'node:assert/strict'
import {pages} from '../src/frontend/search-catalog'
import {sitemap} from '../lib/server/search-index'
import {cmsSeed} from '../src/frontend/cms-seed'
import {readFileSync,existsSync} from 'node:fs'
import guides from '../lib/server/guide-links.json'
const copy=()=>JSON.parse(JSON.stringify(cmsSeed))
test('search price follows enabled variants and catalog visibility',()=>{
 const c=copy(),p=c.products.find((x:any)=>x.id==='꽃다발')
 p.variants[0].price=12345
 assert.equal(pages(c).find(x=>x.path==='/daejeon-bouquet').min,12345)
 p.variants[0].active=false
 assert.doesNotMatch(JSON.stringify(pages(c)),/12345/)
 p.active=false
 assert.doesNotMatch(sitemap(c),/daejeon-bouquet/)
})
test('search overrides, image allowlist and private payment isolation',()=>{
 const c=copy()
 c.settings.searchPages={'/':{title:'가오동 꽃집',img:'/api/media/private/a.jpg'},'/daejeon-bouquet':{hide:true}}
 c.privatePayments=[{title:'neverindexthis'}]
 assert.equal(pages(c)[0].title,'가오동 꽃집')
 assert.doesNotMatch(JSON.stringify(pages(c)),/neverindexthis|media\/private/)
 assert.doesNotMatch(sitemap(c),/daejeon-bouquet|privatePayment|\/admin/)
})
test('guide links, image sources, markup and titles',()=>{
 const titles=new Set()
 for(const url of guides){
  const html=readFileSync('public'+decodeURIComponent(url),'utf8')
  const title=html.match(/<title>([^<]+)<\/title>/)![1]
  assert.ok(!titles.has(title));titles.add(title)
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
  assert.match(html,/name="description"/)
  if(url.split('/').length===3){
   assert.ok(existsSync('public'+html.match(/<img [^>]*src="([^"]+)"/)![1]),url)
   assert.ok(readFileSync('public/'+url.split('/')[1]+'.html','utf8').includes(url))
  }
 }
})
