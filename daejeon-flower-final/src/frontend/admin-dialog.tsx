import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
export function AdminPanelDialog({title,onClose,children,className='',initialFocus='button',footer,fitVisualViewport=false}:any){
 const ref=useRef<HTMLDivElement>(null),backdrop=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  const prior=document.activeElement as HTMLElement,overflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  ref.current?.querySelector<HTMLElement>(initialFocus)?.focus({preventScroll:fitVisualViewport});
  const viewport=fitVisualViewport?window.visualViewport:null;
  const resize=()=>{
   if(!viewport)return;
   backdrop.current?.style.setProperty('--notice-viewport-height',viewport.height+'px');
   backdrop.current?.style.setProperty('--notice-viewport-top',viewport.offsetTop+'px');
  };
  resize();
  viewport?.addEventListener('resize',resize);
  viewport?.addEventListener('scroll',resize);
  const key=(e:KeyboardEvent)=>{
   if(document.querySelector('.ac-backdrop')||(ref.current?.classList.contains('admin-order-sheet')&&document.querySelector('.ot-modal-backdrop')))return;
   if(e.key==='Escape'){e.preventDefault();close.current()}
   if(e.key==='Tab'){
    const all=ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],summary');
    if(!all?.length)return;
    const first=all[0],last=all[all.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
   }
  };
  document.addEventListener('keydown',key);
  return()=>{
   document.body.style.overflow=overflow;
   document.removeEventListener('keydown',key);
   viewport?.removeEventListener('resize',resize);
   viewport?.removeEventListener('scroll',resize);
   if(prior?.isConnected&&(!fitVisualViewport||!prior.matches('input,textarea,[contenteditable="true"]')))prior.focus();
  };
 },[fitVisualViewport,initialFocus]);
 return createPortal(
  <div ref={backdrop} className={'ap-backdrop'+(fitVisualViewport?' notice-review-backdrop':'')}>
   <div ref={ref} className={'ap-dialog '+className} role="dialog" aria-modal="true" aria-label={title}>
    <header><h2>{title}</h2><button type="button" aria-label={fitVisualViewport?'닫기':undefined} onClick={onClose}>{fitVisualViewport?'×':'닫기 ×'}</button></header>
    <div className="ap-body">{children}</div>
    {footer&&<footer className="ap-footer">{footer}</footer>}
   </div>
  </div>,document.body)

}
export function useAdminConfirm(){
 const [request,setRequest]=useState<any>(null);const resolver=useRef<((v:boolean)=>void)|null>(null),box=useRef<HTMLDivElement>(null);
 const ask=(title:string,description='',confirmLabel='네, 진행합니다',cancelLabel='아니요, 취소')=>new Promise<boolean>(resolve=>{if(resolver.current){resolve(false);return;}resolver.current=resolve;setRequest({title,description,confirmLabel,cancelLabel})});
 const answer=(v:boolean)=>{const resolve=resolver.current;resolver.current=null;setRequest(null);resolve?.(v)};
 useEffect(()=>()=>{resolver.current?.(false);resolver.current=null},[]);
 useEffect(()=>{if(!request)return;const prior=document.activeElement as HTMLElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';box.current?.querySelector<HTMLButtonElement>('button')?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();answer(false)}if(e.key==='Tab'){const all=box.current?.querySelectorAll<HTMLButtonElement>('button');if(!all?.length)return;const first=all[0],last=all[all.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener('keydown',key,true);return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',key,true);prior?.isConnected&&prior.focus()}},[request]);
 return {ask,dialog:request?createPortal(<div className="ac-backdrop"><div ref={box} className="ac-dialog" role="dialog" aria-modal="true" aria-labelledby="ac-title"><h2 id="ac-title">{request.title}</h2>{request.description&&<p>{request.description}</p>}<div><button onClick={()=>answer(false)}>{request.cancelLabel}</button><button className="ac-primary" onClick={()=>answer(true)}>{request.confirmLabel}</button></div></div></div>,document.body):null};
}
