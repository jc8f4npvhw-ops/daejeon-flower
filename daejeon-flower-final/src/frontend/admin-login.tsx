import React,{useEffect,useRef,useState} from 'react';
import {unlockOrderAlertAudio} from './order-alert-audio';

export const ADMIN_USERNAME_KEY='dfds-admin-username';
function supportsPasswordSave(){
 return typeof window!=='undefined' && window.isSecureContext===true &&
  typeof (window as any).PasswordCredential==='function' && typeof navigator.credentials?.store==='function';
}
export async function requestPasswordSave(id:string,password:string){
 const Credential=(window as any).PasswordCredential;
 if(!supportsPasswordSave())return;
 try{await navigator.credentials.store(new Credential({id,password}));}catch{}
}

export function AdminLogin({onLogin}:{onLogin:(input:{email:string,password:string,rememberMe:boolean})=>Promise<void>}){
 const username=useRef<HTMLInputElement>(null);
 const canRequestSave=supportsPasswordSave();
 const [rememberMe,setRememberMe]=useState(false),[saveId,setSaveId]=useState(false),[savePassword,setSavePassword]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{try{const saved=localStorage.getItem(ADMIN_USERNAME_KEY);if(saved){if(username.current&&!username.current.value)username.current.value=saved;setSaveId(true)}}catch{}},[]);
 return <div className="m-login"><small>DAEJEON FLOWER</small><h1>관리자 로그인</h1><p>등록된 관리자 계정으로 로그인하세요.</p>
 <form id="admin-login" name="admin-login" method="post" autoComplete="on" onSubmit={async e=>{e.preventDefault();if(busy)return;void unlockOrderAlertAudio().catch(()=>{});setBusy(true);setError('');try{
  // Read the final DOM values even when mobile AutoFill skipped input events.
  const fields=new FormData(e.currentTarget);
  const id=String(fields.get('username')??'').trim();
  const password=String(fields.get('password')??'');
  await onLogin({email:id,password,rememberMe});
  try{if(saveId)localStorage.setItem(ADMIN_USERNAME_KEY,id);else localStorage.removeItem(ADMIN_USERNAME_KEY)}catch{}
  if(savePassword)void requestPasswordSave(id,password);
  // AdminManager unmounts the form on success. Keep fields intact for the password manager.
 }catch(e){setError(e instanceof Error?e.message:'로그인하지 못했습니다. 다시 시도해주세요.')}finally{setBusy(false)}}}>
 <label className="m-field" htmlFor="admin-username"><span>아이디</span>
  <input ref={username} id="admin-username" name="username" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" required/>
 </label>
 <label className="m-field" htmlFor="admin-password"><span>비밀번호</span>
  <input id="admin-password" name="password" type="password" autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" required/>
 </label>
 <div className="m-login-options">
 <label><input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}/><span>로그인 상태 유지 <small>30일</small></span></label>
 <label><input type="checkbox" checked={saveId} onChange={e=>{setSaveId(e.target.checked);if(!e.target.checked)try{localStorage.removeItem(ADMIN_USERNAME_KEY)}catch{}}}/><span>아이디 저장</span></label>
 {canRequestSave&&<label><input type="checkbox" checked={savePassword} onChange={e=>setSavePassword(e.target.checked)}/><span>비밀번호 저장 <small>브라우저에 요청</small></span></label>}
 </div>
 <button type="submit" disabled={busy}>{busy?'로그인 중…':'로그인'}</button>
 <p role="alert">{error}</p>
 <p className="m-login-help">로그인 후 비밀번호 저장 안내가 뜨면 ‘저장’을 눌러주세요.<br/>다음부터 아이디 칸을 누르면 저장한 계정을 선택할 수 있어요.</p>
 <details className="m-login-help">
  <summary style={{cursor:'pointer',fontSize:16,fontWeight:600,padding:'8px 0'}}>비밀번호 저장 안내가 안 뜨나요?</summary>
  <p><strong>아이폰</strong><br/>설정에서 ‘자동 완성’을 검색해 암호 자동 완성을 켜주세요. 암호 앱에서 계정을 직접 추가할 수도 있어요.</p>
  <p><strong>갤럭시</strong><br/>Chrome 설정에서 Google 비밀번호 관리자의 ‘비밀번호 저장 제안’을 켜주세요. 삼성 인터넷을 사용하면 휴대폰 설정에서 ‘자동 입력’을 검색해 Samsung Pass 등 사용할 서비스를 확인해주세요.</p>
  <p>직접 추가할 때는 현재 사이트 주소와 관리자 아이디, 비밀번호를 입력하세요.</p>
 </details>
 <p className="m-login-help">로그인 상태 유지를 선택하지 않으면 8시간 동안 유지됩니다. 공용 기기에서는 저장 옵션을 해제하고 저장 안내도 거절해주세요.</p>
 </form></div>;
}
