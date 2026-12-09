import React,{useEffect,useState} from 'react';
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
  const {ask,dialog}=useAdminConfirm();
  async function load(){if(!live)return;setError('');try{setData(await api('/admin/delivery-notifications?page='+page))}catch(e:any){setError(e.message)}}
  useEffect(()=>{load();if(!live)return;const timer=setInterval(load,15000);return()=>clearInterval(timer)},[page,live]);
  async function checkConnection(){setBusy(true);setConnection('');try{const result=await api('/admin/delivery-notifications/connection-check','POST',{});setConnection(connectionMessages[result.code]||('연결 점검 결과: '+result.code))}catch(e:any){setError(e.message)}finally{setBusy(false)}}
  async function retry(row:any){if(!await ask('배송완료 알림을 다시 시도하시겠습니까?','고객에게 카카오톡 발송을 요청합니다.','네, 다시 시도합니다'))return;setBusy(true);try{await api('/admin/delivery-notifications/'+row.id+'/retry','POST',{confirm:true});await load()}catch(e:any){setError(e.message)}finally{setBusy(false)}}
  async function checkResult(row:any) {
    setBusy(true);setConnection('');setError('');
    try {
      const result=await api('/admin/delivery-notifications/'+row.id+'/check-result','POST',{});
      await load();
      setConnection(row.order_no+' · '+(labels[result.status]||'결과 확인 필요'));
    } catch(e:any){setError(e.message)} finally{setBusy(false)}
  }
  return <section className="m-panel">{dialog}<div className="m-editor-title"><h2>배송완료 카카오 알림</h2><button onClick={load} disabled={!live||busy}>새로고침</button></div><p>사진을 등록하고 배송완료하면, 주문자에게 배송사진 확인 링크를 보냅니다.</p>{!live?<p>관리자 서버 연결 후 실제 발송 상태를 확인할 수 있습니다.</p>:<>
    <button disabled={busy} onClick={checkConnection}>{busy?'처리 중…':'SOLAPI 연결 점검 · 메시지 발송 없음'}</button>{connection&&<p role="status">{connection}</p>}{error&&<p role="alert">{error}</p>}{data&&<><dl className="ap-info"><div><dt>발송 연결</dt><dd>{data.config.ready?'연결 설정됨':'설정 필요'}</dd></div><div><dt>발송 범위</dt><dd>사진을 등록한 배송 완료 주문의 주문자</dd></div><div><dt>사진 확인 주소</dt><dd>{data.config.originConfigured?'설정됨':'설정 필요'}</dd></div><div><dt>API Key / Secret</dt><dd>{data.config.keyConfigured&&data.config.secretConfigured?'등록됨':'서버 비밀값 등록 필요'}</dd></div></dl><p className="m-help">‘접수됨’은 고객 전달 완료와 다릅니다. 결과가 미확정인 건은 중복 발송을 막기 위해 재시도할 수 없습니다.</p>

    {!data.rows.length&&<p>아직 발송 대상이 없습니다. 결제 완료된 배송 주문에 사진을 등록하고 배송완료 처리하면 표시됩니다.</p>}
    {data.rows.map((row:any)=><article className="m-order delivery-result-row" key={row.id}>
      <div className="delivery-result-heading"><b>{row.order_no}</b><strong data-status={row.status}>{labels[row.status]||row.status}</strong></div>
      <span>주문자 연락처 {row.recipient_phone}</span>
      <small>등록 {koreanTimestamp(row.created_at)} · 요청 {row.attempts}회</small>
      {row.sent_at&&row.status==='SENT'&&<span>발송 성공 확인 · {koreanTimestamp(row.sent_at)}</span>}
      {row.provider_group_id&&<details><summary>솔라피 조회 정보</summary><p>그룹 ID · {row.provider_group_id}</p>{row.provider_message_id&&<p>메시지 ID · {row.provider_message_id}</p>}</details>}
      {row.failure_code&&<p>{reasons[row.failure_code]||'SOLAPI 설정 및 발송 내역을 확인해주세요.'} <small>({row.failure_code})</small></p>}
      {row.status==='ACCEPTED'&&row.provider_group_id&&<button type="button" disabled={busy} onClick={()=>checkResult(row)}>솔라피 결과 조회</button>}
      {['FAILED','WAITING_SETUP'].includes(row.status)&&row.attempts<5&&<button disabled={busy||!data.config.ready} onClick={()=>retry(row)}>알림 다시 시도</button>}
    </article>)}
    <nav className="aw-pagination"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>이전</button><span>{page} / {Math.max(1,Math.ceil(data.total/25))}</span><button disabled={page*25>=data.total} onClick={()=>setPage(p=>p+1)}>다음</button></nav></>}
  </>}</section>;
}
