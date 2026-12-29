import React,{useState} from 'react'
import {pages,base,validPhoto} from './search-catalog'
export function SearchEditor({data,edit}:any){
 const [path,setPath]=useState('/')
 const [open,toggle]=useState(false)
 if(!open)return <button type="button" onClick={()=>toggle(true)}>검색 노출 관리 열기</button>
 const list=pages(data)
 const p=list.find(v=>v.path===path)||list[0]
 const custom=data.settings.searchPages?.[p.path]||{}
 const set=(key:string,value:any)=>edit((d:any)=>{
  const all=d.settings.searchPages??={}
  all[p.path]={...all[p.path],[key]:value}
 })
 return <section style={{padding:'18px 0',display:'grid',gap:14,overflowWrap:'anywhere'}}>
 <h2>검색 노출 관리</h2>
 <p>비워 두면 상품 정보로 자동 작성해요. 변경 후 위의 ‘저장하고 적용’을 눌러 주세요.</p>
 <label>페이지 선택<select style={{width:'100%'}} value={p.path} onChange={e=>setPath(e.target.value)}>{list.map(x=><option value={x.path} key={x.path}>{x.hide?'[검색 제외] ':''}{x.name}</option>)}</select></label>
 <div style={{padding:16,borderRadius:14,background:'#f6f8f6'}}><small>검색 결과 예시 · 실제 표시와 다를 수 있어요</small>
 <div style={{color:'#294a92',fontSize:19,fontWeight:700}}>{p.title}</div><p>{p.desc}</p>
 {p.img?<img src={p.img} width={92} alt={p.alt}/>:<b>대표 사진을 확인해 주세요.</b>}</div>
 {Object.entries({title:'검색 제목',desc:'검색 설명',img:'대표 사진 경로',alt:'대표 사진 설명'}).map(([key,label])=><label key={key}>{label}<input style={{width:'100%'}} placeholder={p[key]||'자동'} maxLength={key==='title'?80:220} value={custom[key]||''} onChange={e=>set(key,e.target.value)}/></label>)}
 {custom.img&&!validPhoto(custom.img)&&<p role="alert">사이트 내부의 공개 사진 경로만 사용할 수 있어요. 현재 자동 사진이 적용됩니다.</p>}
 <label><input type="checkbox" checked={!!custom.hide} onChange={e=>set('hide',e.target.checked)}/> 검색 결과와 사이트맵에서 제외</label>
 <p>주소로 접속하거나 주문하는 기능은 유지돼요. 검색엔진 반영에는 시간이 걸려요.</p>
 <p>공개 검색 페이지 {list.filter(x=>!x.hide).length}개 · 사진 확인 필요 {list.filter(x=>!x.img).length}개</p><a href="/sitemap.xml" target="_blank" rel="noreferrer">사이트맵 확인 ↗</a>
 <a href={base+p.path} target="_blank" rel="noreferrer">운영 페이지 보기 ↗</a>
 <button type="button" onClick={()=>edit((d:any)=>{if(d.settings.searchPages)delete d.settings.searchPages[p.path]})}>이 페이지 자동 설정으로 복원</button>
 <button type="button" onClick={()=>toggle(false)}>검색 노출 관리 닫기</button></section>
}
