import React,{useEffect,useRef,useState} from 'react';
import {useAdminConfirm} from './admin-dialog';

const labels:Record<string,string>={PENDING:'발송 대기',WAITING_SETUP:'미발송 · 설정 대기',SENDING:'발송 요청 중',ACCEPTED:'솔라피 접수 · 결과 대기',SENT:'발송 성공',FAILED:'발송 실패',UNKNOWN:'결과 미확정 · 재발송 금지',CANCELLED:'발송 제외'};
const reasons:Record<string,string>={TEST_RECIPIENT_ONLY:'이전 테스트 발송 제한으로 대기했던 건입니다. 발송 설정이 정상이라면 자동 처리됩니다.',INVALID_ORDERER_PHONE:'주문자 연락처를 확인해주세요.',PHOTO_LINK_CONFIGURATION:'사진 확인 주소 설정이 필요합니다.',PROVIDER_REJECTED:'SOLAPI에서 요청이 거절되었습니다. 발송 내역을 확인해주세요.',PROVIDER_DELIVERY_FAILED:'SOLAPI에서 전달 실패로 확인됐습니다.',NETWORK_RESULT_UNKNOWN:'접수됐을 가능성이 있습니다. SOLAPI 발송 내역을 먼저 확인해주세요.',UNCONFIRMED_RESPONSE:'요청 결과를 확정하지 못했습니다. SOLAPI 발송 내역을 확인해주세요.',INTERRUPTED_REQUEST:'요청 중 연결이 종료됐습니다. SOLAPI 발송 내역을 확인해주세요.',ORDER_NO_LONGER_ELIGIBLE:'주문 상태 또는 사진 등록 상태가 바뀌었습니다.'};
const connectionMessages:Record<string,string>={CONNECTED:'SOLAPI 인증·통신 정상. 실제 알림톡 발송 여부는 별도입니다.',MISSING_CREDENTIALS:'API Key와 Secret 등록을 확인해주세요.',CREDENTIAL_WHITESPACE:'API Key 또는 Secret에 불필요한 공백·줄바꿈이 있습니다. 서버 비밀값을 다시 등록해주세요.',HTTP_401:'인증이 거절됐습니다. API Key와 Secret을 확인해주세요.',HTTP_403:'접근이 거절됐습니다. SOLAPI의 허용 IP와 API 권한을 확인해주세요.',CONNECTION_TIMEOUT:'SOLAPI 연결 확인 시간이 초과됐습니다.',CONNECTION_EXCEPTION:'SOLAPI 요청 처리 중 예외가 발생했습니다. 서버 실행환경과 연결을 점검해야 합니다.'};
function koreanTimestamp(value:string) {
  const date=new Date(value.includes('T')?value:value.replace(' ','T')+'Z');
  return Number.isNaN(date.getTime())?value:date.toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
}

export function AdminDeliveryNotifications({api,live}:any) {
  const [data,setData]=useState<any>(null),[page,setPage]=useState(1),[error,setError]=useState(''),[busy,setBusy]=useState(false),[connection,setConnection]=useState('');
  const [search,setSearch]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('');
  const [providerTimes,setProviderTimes]=useState<Record<string,{providerSentAt?:string;providerCompletedAt?:string}>>({});
  const requestNumber=useRef(0);
  const currentView=useRef({page,query,filter});
  currentView.current={page,query,filter};
  const {ask,dialog}=useAdminConfirm();
  async function load(){
    if(!live)return;
    const seq=++requestNumber.current;
    const view=currentView.current;
    const params=new URLSearchParams({page:String(view.page),q:view.query,status:view.filter});
    try{
      const result=await api('/admin/delivery-notifications?'+params);
      if(seq===requestNumber.current){setData(result);setError('')}
    }catch(e:any){if(seq===requestNumber.current)setError(e.message)}
  }
  useEffect(()=>{void load();if(!live)return;const timer=setInterval(load,15000);return()=>{clearInterval(timer);requestNumber.current++}},[page,query,filter,live]);
  async function checkConnection(){setBusy(true);setConnection('');try{const result=await api('/admin/delivery-notifications/connection-check','POST',{});setConnection(connectionMessages[result.code]||('연결 점검 결과: '+result.code))}catch(e:any){setError(e.message)}finally{setBusy(false)}}
  async function retry(row:any){if(!await ask('배송완료 알림을 다시 시도하시겠습니까?','고객에게 카카오톡 발송을 요청합니다.','네, 다시 시도합니다'))return;setBusy(true);try{await api('/admin/delivery-notifications/'+row.id+'/retry','POST',{confirm:true});setProviderTimes(previous=>{const next={...previous};delete next[row.id];return next});await load()}catch(e:any){setError(e.message)}finally{setBusy(false)}}
  async function checkResult(row:any) {
    setBusy(true);setConnection('');setError('');
    try {
      const result=await api('/admin/delivery-notifications/'+row.id+'/check-result','POST',{});
      setProviderTimes(previous=>({...previous,[row.id]:result}));
      await load();
      setConnection(row.order_no+' · '+(labels[result.status]||'결과 확인 필요')+(result.providerSentAt?'':' · 솔라피 발송 시각 기록 없음'));
    } catch(e:any){setError(e.message)} finally{setBusy(false)}
  }
  return <section className="m-panel delivery-log">{dialog}
    <div className="m-editor-title"><h2>알림 발송 내역</h2><button type="button" onClick={load} disabled={!live||busy}>새로고침</button></div>
    {!live?<p>관리자 서버 연결 후 발송 상태를 확인할 수 있습니다.</p>:<>
      {data&&<>
        {!data.config.ready&&<p role="status">발송 연결 설정을 확인해주세요.</p>}
        <form className="delivery-log-search" onSubmit={event=>{event.preventDefault();setPage(1);setQuery(search.trim())}}>
          <input type="search" aria-label="주문자 이름, 주문번호 또는 전화번호 끝 4자리" placeholder="주문자 · 주문번호 · 전화번호 끝 4자리" value={search} onChange={event=>{setSearch(event.target.value);if(!event.target.value){setPage(1);setQuery('')}}}/>
          <button type="submit">검색</button>
        </form>
        <div className="delivery-log-filters" role="group" aria-label="발송 상태">
          {[['','전체'],['sent','발송 성공'],['pending','진행 중'],['failed','실패·확인 필요']].map(([value,label])=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>{setPage(1);setFilter(value)}}>{label}</button>)}
        </div>
        <p className="delivery-log-count">검색 결과 {data.total}건 · 한국시간</p>
      </>}
      {connection&&<p role="status">{connection}</p>}{error&&<p role="alert">{error}</p>}
      {data&&<>
        {!data.rows.length&&<p className="m-empty">{query||filter?'조건에 맞는 발송 내역이 없어요.':'아직 발송 내역이 없어요.'}</p>}
        {data.rows.map((row:any)=>{
          const provider=providerTimes[row.id];
          const primaryTime=provider?.providerSentAt||(row.status==='SENT'?row.sent_at:null)||row.created_at;
          const timeLabel=provider?.providerSentAt?'솔라피 발송 시각':row.status==='SENT'&&row.sent_at?'성공 확인 시각':'발송 등록 시각';
          return <article className="m-order delivery-result-row" key={row.id}>
            <div className="delivery-result-heading"><div><b>{row.orderer_name||'주문자 이름 없음'}</b><span>연락처 {row.recipient_phone}</span></div><strong data-status={row.status}>{labels[row.status]||row.status}</strong></div>
            <div className="delivery-log-time"><span>{timeLabel}</span><strong>{koreanTimestamp(primaryTime)}</strong></div>
            {row.failure_code&&<p>{reasons[row.failure_code]||'솔라피 설정과 발송 내역을 확인해주세요.'}</p>}
            <details><summary>주문번호 · 발송 상세</summary>
              <p>주문번호 {row.order_no} · 요청 {row.attempts}회</p>
              {provider?.providerCompletedAt&&<p>솔라피 처리 완료 · {koreanTimestamp(provider.providerCompletedAt)}</p>}
              {row.provider_group_id&&<p>그룹 ID · {row.provider_group_id}</p>}
              {row.provider_message_id&&<p>메시지 ID · {row.provider_message_id}</p>}
              {row.failure_code&&<p>오류 코드 · {row.failure_code}</p>}
            </details>
            {['ACCEPTED','SENT','FAILED'].includes(row.status)&&row.provider_group_id&&<button type="button" disabled={busy} onClick={()=>checkResult(row)}>{row.status==='ACCEPTED'?'솔라피 결과 조회':'솔라피 발송 시각 조회'}</button>}
            {['FAILED','WAITING_SETUP'].includes(row.status)&&row.attempts<5&&<button type="button" disabled={busy||!data.config.ready} onClick={()=>retry(row)}>알림 다시 시도</button>}
          </article>;
        })}
        <nav className="aw-pagination" aria-label="발송 내역 페이지"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>이전</button><span>{page} / {Math.max(1,Math.ceil(data.total/25))}</span><button disabled={page*25>=data.total} onClick={()=>setPage(p=>p+1)}>다음</button></nav>
        <details className="delivery-log-settings"><summary>발송 연결 설정</summary>
          <dl className="ap-info"><div><dt>발송 연결</dt><dd>{data.config.ready?'연결 설정됨':'설정 필요'}</dd></div><div><dt>발송 범위</dt><dd>배송 완료 사진을 등록한 주문의 주문자</dd></div><div><dt>사진 확인 주소</dt><dd>{data.config.originConfigured?'설정됨':'설정 필요'}</dd></div><div><dt>API Key / Secret</dt><dd>{data.config.keyConfigured&&data.config.secretConfigured?'등록됨':'서버 비밀값 등록 필요'}</dd></div></dl>
          <button disabled={busy} onClick={checkConnection}>솔라피 연결 점검</button>
        </details>
      </>}
    </>}
  </section>;
}
