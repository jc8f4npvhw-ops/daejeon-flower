import {AdminIphoneOrderPush} from './admin-iphone-order-push';
import React,{useEffect,useRef,useState} from 'react';
import {AdminPanelDialog} from './admin-dialog';
import {orderAlertAudio,ORDER_ALERT_REPEAT_MS} from './order-alert-audio';
import {customerOrderDate} from './customer-order-date';
const volumeKey='dfds-order-alert-volume-v2';
export function AdminOrderAlerts({api,live,settingsOpen,compact=false,onSettings,onInspect,onOrdersChanged}:any){
 const [feed,setFeed]=useState<any>({orders:[],total:0}),[error,setError]=useState(''),[checkedAt,setCheckedAt]=useState(''),[expanded,setExpanded]=useState(false),[enabled,setEnabled]=useState(false),[audioError,setAudioError]=useState(''),[volume,setVolume]=useState(()=>{try{const raw=localStorage.getItem(volumeKey),n=Number(raw);return raw!==null&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):100}catch{return 100}}),[muteUntil,setMuteUntil]=useState(0),[now,setNow]=useState(Date.now()),[busy,setBusy]=useState<number|null>(null),[testing,setTesting]=useState(false);
 const sound=useRef<ReturnType<typeof orderAlertAudio>|null>(null),lastIds=useRef(new Set<number>()),epoch=useRef(0),mounted=useRef(true);const blocked=useRef(false),deferred=useRef(false),changedCallback=useRef(onOrdersChanged);changedCallback.current=onOrdersChanged;
 const audio=()=>sound.current??(sound.current=orderAlertAudio());
 const accept=(r:any)=>{if(!r||!Array.isArray(r.orders)||!Number.isSafeInteger(r.total)||r.total<0||typeof r.checkedAt!=='string')throw Error('주문 알림 응답을 확인하지 못했습니다.');const ids=new Set<number>(r.orders.map((o:any)=>o.id)),fresh=r.orders.some((o:any)=>!lastIds.current.has(o.id));const changed=ids.size!==lastIds.current.size||r.orders.some((o:any)=>!lastIds.current.has(o.id));lastIds.current=ids;setFeed(r);if(changed)changedCallback.current?.();setCheckedAt(r.checkedAt);setError('');if(fresh)deferred.current=true;if(deferred.current&&r.total&&!document.querySelector('.ap-backdrop,.ac-backdrop,.ot-modal-backdrop')){setExpanded(true);deferred.current=false}if(!r.total){setExpanded(false);deferred.current=false}};
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;epoch.current++;sound.current?.close();sound.current=null}},[]);
 useEffect(()=>{if(!live)return;let running=false,active=true,timer:any,controller:AbortController|null=null,failures=0;const run=async()=>{if(running||!active)return;running=true;clearTimeout(timer);const version=epoch.current;controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),10000);try{const r=await api('/admin/order-alerts','GET',undefined,{signal:controller.signal});if(active&&version===epoch.current){accept(r);failures=0}}catch(e:any){if(active&&version===epoch.current){setError(e.name==='AbortError'?'주문 확인 연결 시간이 초과되었습니다.':e.message);failures++}}finally{running=false;clearTimeout(timeout);if(active)timer=setTimeout(run,Math.min(30000,5000*Math.max(1,failures)))}};const offline=()=>setError('인터넷 연결이 끊겼습니다. 주문 도착 여부를 확인할 수 없습니다.');const resume=()=>{if(!document.hidden)void run()};
 window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume);window.addEventListener('pageshow',resume);
 window.addEventListener('offline',offline);run();return()=>{active=false;window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume);window.removeEventListener('pageshow',resume);clearTimeout(timer);controller?.abort();window.removeEventListener('offline',offline)}},[live]);
 useEffect(()=>{audio().volume(volume/100);try{localStorage.setItem(volumeKey,String(volume))}catch{}},[volume]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[]);
 const muted=muteUntil>now;const stale=live&&checkedAt&&now-new Date(checkedAt).getTime()>20000;
 const play=()=>{try{audio().play();setAudioError('')}catch(e:any){setEnabled(false);setAudioError(e.message)}};
 useEffect(()=>{if(!enabled||muted||!feed.total||volume===0){sound.current?.stop();return}play();const timer=setInterval(play,ORDER_ALERT_REPEAT_MS);return()=>{clearInterval(timer);sound.current?.stop()}},[enabled,muted,feed.total,volume]);
 const starting=useRef(0);
 const start=async(testSound=true)=>{const seq=++starting.current;try{await audio().start();if(!mounted.current||seq!==starting.current)return;audio().volume(volume/100);setAudioError('');setEnabled(true);if(testSound&&!muted&&volume>0&&(enabled||!feed.total))audio().play()}catch(e:any){if(mounted.current&&seq===starting.current){setEnabled(false);setAudioError(e.message||'화면 알림음 재생 제한')}}};
 const autoStart=useRef(start);autoStart.current=start;
 useEffect(()=>{
  if(!live)return;
  let lastTry=0;
  const resume=(event?:Event)=>{
   if(document.hidden&&!feed.total)return;
   if(audio().running()){setEnabled(true);setAudioError('');return}
   setEnabled(false);
   if(!event&&Date.now()-lastTry<15000)return;
   lastTry=Date.now();
   void autoStart.current(false);
  };
  const gesture=(e:Event)=>{if(e.isTrusted&&!audio().running())resume(e)};
  const actions=['pointerup','click','touchend','keydown'];
  const wake=['pageshow','focus','online'];
  // Defer first initialization until after React's development remount.
  const init=setTimeout(()=>resume(),0);
  const watch=setInterval(()=>resume(),5000);
  actions.forEach(k=>window.addEventListener(k,gesture,true));
  wake.forEach(k=>window.addEventListener(k,resume));
  document.addEventListener('visibilitychange',resume);
  return()=>{clearTimeout(init);clearInterval(watch);
   actions.forEach(k=>window.removeEventListener(k,gesture,true));
   wake.forEach(k=>window.removeEventListener(k,resume));
   document.removeEventListener('visibilitychange',resume)};
 },[live,feed.total]);
 const acknowledge=async(id:number)=>{if(blocked.current)return;blocked.current=true;setBusy(id);epoch.current++;try{if(testing){setFeed({orders:[],total:0});setTesting(false);setExpanded(false);sound.current?.stop()}else{const r=await api('/admin/order-alerts/'+id+'/acknowledge','POST',{});epoch.current++;if(mounted.current)accept(r)}}catch(e:any){if(mounted.current)setError(e.message)}finally{blocked.current=false;if(mounted.current)setBusy(null)}};
 const silence=()=>{setMuteUntil(Date.now()+60000);sound.current?.stop()};
 const testAlert=()=>{setTesting(true);setFeed({orders:[{id:-1,order_no:'알림 테스트',orderer_name:'테스트 고객',product_name:'꽃다발 M · 테스트',fulfillment_type:'PICKUP',fulfillment_at:new Date(Date.now()+9*3600000).toISOString().slice(0,10)+' 15:00:00',total_krw:50000}],total:1});setExpanded(true)};
 const controls=<div className="oa-controls"><button onClick={()=>void start()}>소리 테스트</button><label><span>알림 음량 · {volume}%</span><input aria-label="주문 알림 음량" type="range" min="0" max="100" step="5" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label><button onClick={silence}>소리만 1분 끄기</button>{muted&&<button onClick={()=>setMuteUntil(0)}>소리 다시 켜기</button>}</div>;
 return <section className={'oa-root'+(compact?' oa-compact':'')} aria-label="주문 알림"><div className={'oa-status '+(feed.total?'pending':'')+(error||stale?' disconnected':'')}><div><b>{testing?'알림 테스트':feed.total?'미확인 주문 '+feed.total+'건':compact&&live&&checkedAt&&!error&&!stale&&enabled&&!muted&&volume>0?'화면 알림음 켜짐':'주문 알림'}</b><span className={compact&&live&&checkedAt&&!error&&!stale&&enabled&&!muted&&volume>0?'oa-healthy':''}>{error?'주문 확인 연결 끊김':stale?'주문 확인 연결 지연':live?(checkedAt?'주문 수신 확인 중':'주문 수신 연결 중'):'실시간 연결 대기'}</span>{checkedAt&&live&&(!compact||error||stale)&&<small>최근 확인 · {new Date(checkedAt).toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul'})}</small>}</div><div>{feed.total>0&&<button className="oa-primary" onClick={()=>setExpanded(true)}>미확인 주문 크게 보기</button>}<button onClick={onSettings}>알림 설정</button></div></div>{error&&<p className="oa-error" role="alert">{error} · 미확인 주문은 확인 처리하지 않고 유지합니다.</p>}{(audioError||muted||volume===0||(!compact&&enabled))&&<p className="oa-sound-status" role="status">{volume===0?'음량 0% · 화면 소리 꺼짐':muted?`소리만 일시 정지 · ${Math.max(0,Math.ceil((muteUntil-now)/1000))}초 남음`:audioError||`화면 알림음 켜짐 · 음량 ${volume}%`}</p>}{live&&<AdminIphoneOrderPush api={api} open={settingsOpen} onSettings={onSettings}/>}
 {settingsOpen&&<div className="m-panel"><h2>주문 알림 설정</h2><p>결제 완료된 미확인 주문을 알립니다. ‘주문 확인’을 누를 때까지 2.5초 간격으로 알림음을 계속 반복합니다. 관리자 페이지가 열려 있을 때 반복됩니다.</p>{controls}<p>기본 음량은 100%입니다. 음량을 바꾸면 이 기기에 저장합니다. 화면 알림음은 자동으로 시작합니다. 소리가 나지 않으면 사이트의 소리 및 자동 재생 권한을 확인해 주세요. PC·브라우저 자체의 음소거와 스피커도 확인해주세요.</p><p>관리자 화면을 열어둔 동안 약 5초 간격으로 새 주문과 다른 관리자의 확인 결과를 조회합니다. 화면 종료·절전 중에는 알림을 보장하지 않습니다.</p>{!live&&<button onClick={testAlert}>알림창 테스트</button>}{!live&&<p className="m-help">알림창 테스트는 주문을 만들거나 외부로 전송하지 않습니다.</p>}</div>}{expanded&&feed.total>0&&<AdminPanelDialog title={testing?'주문 알림 테스트':'새 주문을 확인해주세요'} onClose={()=>setExpanded(false)}>{error&&<p className="oa-error" role="alert">{error}</p>}<div className="oa-big-count">{feed.total}<span>건의 미확인 주문</span></div>{controls}{muted&&<p>소리만 일시 정지 · {Math.max(0,Math.ceil((muteUntil-now)/1000))}초 남음</p>}{audioError&&<p role="alert">{audioError}</p>}{feed.orders.map((o:any)=><article className="oa-order" key={o.id}><p>{o.order_no}</p><h3>{o.product_name||'상품 확인 필요'}</h3><strong>{o.fulfillment_type==='PICKUP'?'매장 픽업':'배송'} · {customerOrderDate(o.fulfillment_at)}</strong><p>{o.orderer_name} 고객님 · {Number(o.total_krw).toLocaleString('ko-KR')}원</p><div>{!testing&&<button disabled={busy!==null} onClick={()=>{setExpanded(false);onInspect(o.id)}}>예약 세부정보 보기</button>}<button className="oa-primary" disabled={busy!==null} onClick={()=>acknowledge(o.id)}>{busy===o.id?'확인 저장 중…':testing?'테스트 알림 확인':'주문 확인'}</button></div></article>)}{feed.total>feed.orders.length&&<p>오래된 주문부터 {feed.orders.length}건을 표시합니다. 확인하면 다음 주문을 이어서 보여드립니다.</p>}<p>‘주문 확인’을 누르기 전까지 2.5초 간격으로 알림음이 반복됩니다. 관리자 페이지를 닫으면 반복음은 멈춥니다. 음량 0% 또는 소리만 1분 끄기는 소리만 멈추며 주문은 미확인으로 남습니다. ‘주문 확인’은 제작·배송 완료 처리와 별개입니다.</p></AdminPanelDialog>}</section>;
}
