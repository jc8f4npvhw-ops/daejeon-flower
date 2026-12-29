import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
// Parse data literals only. Do not execute embedded page scripts.
function literal(source,name){
 const start=source.indexOf('const '+name+'=')
 if(start<0)throw Error('가이드 데이터 확인 필요 '+name)
 const text=source.slice(start+name.length+7).trimStart()
 let quoted=false,depth=0
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quoted && c==='\\'){i++;continue}
  if(c==='"')quoted=!quoted
  if(quoted)continue
  if(c==='['||c==='{')depth++
  if((c===']'||c==='}')&&!--depth)return JSON.parse(text.slice(0,i+1))
 }
 throw Error(name)
}
export function readGuides(folder){
 const src=name=>readFileSync(join(folder,name+'.html'),'utf8')
 const flowers=src('flower-meanings'),pics=literal(flowers,'pics')
 const list=new Map()
 for(const [name,color,meaning,feeling,occasion] of literal(flowers,'rows')){
  if(!list.has(name))list.set(name,{name,img:'/'+pics[name].replace(/^\//,''),items:[]})
  list.get(name).items.push({color,meaning,feeling,occasion})
 }
 const plants=literal(src('plant-care'),'plants').map(({name,id,latin,intro,pic,water,sun,temp,sources})=>({
  name,id,latin,intro,img:pic,sections:[water,sun,temp].map(({title,sections})=>({title,sections})),sources
 }))
 return {plants,flowers:[...list.values()]}
}
