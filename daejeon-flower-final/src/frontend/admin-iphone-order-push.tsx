import React, {useEffect,useRef,useState} from 'react';

type Call = (path:string,method?:string,body?:unknown,options?:{signal?:AbortSignal})=>Promise<any>;
const prefix='/admin/order-push/';
const ios = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
const android = () => /Android/i.test(navigator.userAgent);
const standalone = () => window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & {standalone?:boolean}).standalone===true;
const keyBytes = (value:string) => Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));

type Link={reg:ServiceWorkerRegistration;key:string;pref:string};
const read=(name:string)=>{try{return localStorage.getItem(name)}catch{return null}};
const remember=(name:string,value:string)=>{try{localStorage.setItem(name,value)}catch{}};
const subscribe=(l:Link)=>l.reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(l.key)});
const edgeWindows=()=>/Windows NT/i.test(navigator.userAgent)&&/Edg\//i.test(navigator.userAgent);
const connectionError=(e:any)=>/이 브라우저의 푸시 연결을 지원하지 않습니다/.test(e?.message||'')
 ? '이 기기의 푸시 주소를 등록할 수 없어요. 관리자 사이트의 배포 상태와 브라우저 업데이트를 확인해 주세요.'
 : e?.message;
const denied=()=>edgeWindows()?'Edge 주소창 왼쪽의 사이트 정보에서 알림을 허용하고 이 페이지를 새로고침해 주세요.':ios()?'아이폰 설정에서 관리자 앱의 알림을 허용해 주세요.':'기기 설정과 현재 브라우저에서 사이트 알림을 허용해 주세요.';
export function AdminIphoneOrderPush({api,open=true,onSettings}:{api:Call;open?:boolean;onSettings?:()=>void}) {
 const [link,setLink]=useState<Link|null>(null),[status,setStatus]=useState('연결 확인 중'),
  [connected,setConnected]=useState(false),[note,setNote]=useState(''),[busy,setBusy]=useState(false);
 const lock=useRef(false),checkNow=useRef(()=>{}),mounted=useRef(true);
 const mobile=ios()||android();
 const support=ios()&&!standalone()?'아이폰은 Safari에서 관리자를 홈 화면에 추가한 뒤 해당 아이콘으로 열어주세요.':
  !window.isSecureContext||!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)?
  '이 환경은 푸시를 지원하지 않아요. 지원되는 브라우저에서 열어주세요.':'';
 useEffect(()=>{
  mounted.current=true;
  if(support)return;
  let queued=false;
  let active=true;
  async function check(){
   if(!active||document.hidden)return;
   if(lock.current){queued=true;return}
   queued=false;
   lock.current=true;
   let timer:ReturnType<typeof setTimeout>|undefined;
   try{
    const config=await api(prefix+'config','GET',undefined,{signal:AbortSignal.timeout(15000)});
    if(!active)return;
    if(!config?.publicKey||!config.adminId)throw Error('푸시 서버 설정과 배포 버전을 확인해 주세요.');
    const reg=await navigator.serviceWorker.register('/admin-order-push-sw.js',{scope:'/admin'});
    if(!reg.active)await Promise.race([navigator.serviceWorker.ready,new Promise<never>((_,reject)=>{
     timer=setTimeout(()=>reject(Error('푸시 준비 지연 · 자동으로 다시 확인합니다.')),12000);
    })]);
    if(!active)return;
    const pref='dfds-push-wanted-v1-'+config.adminId;
    const current={pref,reg,key:config.publicKey};
    setLink(current);
    if(Notification.permission!=='granted'){
     setConnected(false);setStatus(Notification.permission==='denied'?denied():'최초 허용 필요');return;
    }
    let sub=await reg.pushManager.getSubscription();
    const state=sub?await api(prefix+'status','POST',{endpoint:sub.endpoint},{signal:AbortSignal.timeout(15000)}):null;
    if(!active)return;
    if(sub&&typeof state?.enabled!=='boolean')throw Error('푸시 연결 응답을 확인하지 못했어요.');
    if(state?.enabled){
     remember(pref,'on');remember(pref+'-registered',await fingerprint(sub!));setConnected(true);setNote('');setStatus(state.delayed?'발송 지연 · 미확인 주문 확인 필요':'연결됨');return;
    }
    setConnected(false);
    if(read(pref)!=='on'){setStatus('연결 안 됨');return}
    setStatus('재연결 중');
    // A stale endpoint may have been removed after a 404/410. Do not recycle it.
    if(sub&&read(pref+'-registered')===await fingerprint(sub)){
     if(!active||read(pref)!=='on')return;
     await sub.unsubscribe();sub=null;
    }
    if(!active||read(pref)!=='on')return;
    if(!sub)sub=await subscribe(current);
    if(!active||read(pref)!=='on')return;
    await save(current,sub);
    if(active){setConnected(true);setStatus('연결됨');setNote('푸시를 다시 연결했어요. 미확인 주문도 확인해 주세요.')}
   }catch(e:any){
    if(active){setStatus('연결 확인 필요');setNote(connectionError(e)||'설정에서 다시 연결해 주세요.')}
   }finally{clearTimeout(timer);lock.current=false;if(active&&queued)void check()}
  }
  checkNow.current=()=>void check();
  const initial=setTimeout(check,0);
  const timer=setInterval(check,180000);
  document.addEventListener('visibilitychange',check);window.addEventListener('online',check);window.addEventListener('pageshow',check);
  return()=>{active=false;mounted.current=false;clearTimeout(initial);clearInterval(timer);document.removeEventListener('visibilitychange',check);
   window.removeEventListener('online',check);window.removeEventListener('pageshow',check)};
 },[api,support]);
 async function fingerprint(sub:PushSubscription){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sub.endpoint));
  return Array.from(new Uint8Array(hash)).join('.');
 }
 async function save(l:Link,sub:PushSubscription){
  await api(prefix+'subscribe','POST',{...sub.toJSON(),expectedAdminId:Number(l.pref.split('-').pop())});
  remember(l.pref,'on');remember(l.pref+'-registered',await fingerprint(sub));
 }
 async function run(action:'enable'|'test'|'disable'){
  if(!link)return;
  if(lock.current){setNote('연결 확인 중이에요. 잠시 후 다시 눌러주세요.');return}
  lock.current=true;setBusy(true);setNote('');
  try{
   if(action==='enable'){
    if(edgeWindows()&&Notification.permission==='default'){
     const permission=await Notification.requestPermission();
     if(permission!=='granted'){setStatus(permission==='denied'?denied():'알림 허용 필요');return}
    }
    const sub=await subscribe(link);
    await save(link,sub);setConnected(true);setStatus('연결됨');setNote('테스트 푸시 보내기를 누르고 기기 알림창을 확인해 주세요.');
   }else{
    const sub=await link.reg.pushManager.getSubscription();
    if(!sub){setConnected(false);setStatus('재연결 필요');if(action==='disable')remember(link.pref,'off');return}
    if(action==='disable'){
     await api(prefix+'unsubscribe','POST',{endpoint:sub.endpoint});
     remember(link.pref,'off');setConnected(false);setStatus('연결 안 됨');await sub.unsubscribe();
    }else{
     await api(prefix+'test','POST',{endpoint:sub.endpoint});
     setNote('푸시 서비스가 요청을 접수했어요. 실제 기기 알림창에 표시됐는지 확인해 주세요.');
    }
   }
  }catch(e:any){
   setNote(Notification.permission==='denied'?denied():connectionError(e)||'연결 상태를 다시 확인해 주세요.');
   if(action==='test'&&/만료|먼저 이 기기/.test(String(e.message))){
    setConnected(false);setStatus('재연결 필요');
    setTimeout(()=>{if(mounted.current)checkNow.current()},0);
   }
  }finally{lock.current=false;if(mounted.current)setBusy(false)}
 }
 if(!open&&!mobile&&!edgeWindows()&&!connected&&(!link||read(link.pref)!=='on'))return null;
 const label=support||status;
 return <div className={open?'oa-push-settings m-panel':''} style={{padding:open?16:'6px 0',fontSize:14,lineHeight:1.6,color:label==='연결됨'?'#23553c':'#853c15'}}>
  <strong role="status">기기 푸시 · {label}</strong>
  {!open&&label!=='연결됨'&&onSettings&&<> <button type="button" onClick={onSettings}>푸시 설정</button></>}
  {open&&!support&&<>
   {edgeWindows()&&<div style={{background:'#eff4ee',padding:14,borderRadius:12,color:'#203d32',marginTop:10}}>
    <b>Windows · Microsoft Edge</b>
    <p style={{margin:'5px 0'}}>{connected?'테스트 푸시를 보내고 Windows 알림 센터에서 확인해 주세요.':'이 기기 푸시 켜기를 누르고 Edge 알림을 허용해 주세요.'}</p>
    <details><summary style={{cursor:'pointer'}}>알림이나 소리가 안 들릴 때</summary>
     <p>Edge 주소창 왼쪽의 사이트 정보에서 알림이 허용되어 있는지 확인해 주세요.</p>
     <p>Windows 설정 → 시스템 → 알림에서 Microsoft Edge 또는 설치한 관리자 앱의 알림 배너와 소리를 켜 주세요. 방해 금지 모드도 확인해 주세요.</p>
    </details></div>}
   <p>기기 푸시는 관리자 화면을 닫아도 새 결제 주문을 알려요. 화면 반복음과 별도로 동작해요.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
    {connected?<><button type="button" disabled={busy} onClick={()=>void run('test')}>테스트 푸시 보내기</button>
    <button type="button" disabled={busy} onClick={()=>void run('disable')}>이 기기 푸시 끄기</button></>:
    <button type="button" disabled={busy||!link} onClick={()=>void run('enable')}>이 기기 푸시 켜기</button>}
    <button type="button" disabled={busy} onClick={()=>checkNow.current()}>연결 다시 확인</button>
   </div>
   {note&&<p role="status">{note}</p>}
  </>}
 </div>;
}
