import {useRef,useState} from 'react';
import {christmasProducts,christmasPrice,type ChristmasProduct} from './christmas-products';
import './christmas.css';

const photo=(id:string)=>'/christmas/'+id+'.webp';
const title=(item:ChristmasProduct)=>item.name+' '+item.size;
const groups=['크리스마스 레드','눈사람 꽃다발','바구니와 화병'];

export function ChristmasBanner(){
  return <a className="noel-banner" href="/?category=CHRISTMAS">
    <img src={photo('cover')} alt="크리스마스 꽃다발과 눈사람 꽃바구니"/>
    <span>크리스마스 꽃 예약 <span aria-hidden="true">→</span></span>
  </a>;
}

export function ChristmasShop({data,order}:{data:any;order:(item:ChristmasProduct,price:number)=>React.ReactNode}){
  const [chosen,choose]=useState<ChristmasProduct|null>(null);
  const [photoItem,show]=useState<ChristmasProduct|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const form=useRef<HTMLDivElement>(null);
  const price=chosen&&christmasPrice(data,chosen);
  function reserve(item:ChristmasProduct){
    choose(item);
    requestAnimationFrame(()=>form.current?.scrollIntoView({
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
    }));
  }
  return <>
    <div className="noel" id="christmas-flowers">
      <header>
        <span aria-hidden="true">✧　 ✦　 ✧</span>
        <h1>크리스마스 꽃 예약</h1>
        <p>두 손에 건넬 꽃부터 식탁에 놓을 작은 겨울까지</p>
      </header>
      {groups.map((group,index)=><section key={group}>
        <h2>{group}</h2>
        <div className="noel-grid">{christmasProducts.slice(index*2,index*2+2).map(item=>{
          const value=christmasPrice(data,item);
          const selected=chosen===item;
          return <article key={item.id} data-chosen={selected}>
            <button type="button" className="noel-photo" aria-label={title(item)+' 사진 확대'} onClick={()=>{
              show(item);
              dialog.current?.showModal();
            }}><img src={photo(item.id)} alt={title(item)}/><span aria-hidden="true">＋</span></button>
            <button type="button" className="noel-buy" aria-pressed={selected} disabled={!value} onClick={()=>reserve(item)}>
              <strong>{title(item)}</strong><small>{item.note}</small>
              {value&&<b>{value.toLocaleString('ko-KR')}원</b>}
              <span>{!value?'예약 준비 중':selected?'✓ 선택한 상품':'예약하기'}</span>
            </button>
          </article>;
        })}</div>
      </section>)}
      <p className="noel-note">사진을 누르면 크게 볼 수 있어요. 꽃과 잎 소재는 입고 상황에 따라 조금씩 달라질 수 있어요.</p>
    </div>
    <dialog className="noel-dialog" ref={dialog} aria-label="제작 사진 확대" onClick={()=>dialog.current?.close()}>
      {photoItem&&<img src={photo(photoItem.id)} alt={title(photoItem)}/>}
      <button type="button">닫기 ×</button>
    </dialog>
    <div ref={form} className="noel-form">
      {chosen&&price&&<div key={chosen.id}>
        <div className="noel-choice"><img src={photo(chosen.id)} alt=""/><strong>{title(chosen)}<br/>{price.toLocaleString('ko-KR')}원</strong><a href="#christmas-flowers">상품 변경</a></div>
        {order(chosen,price)}
      </div>}
    </div>
  </>;
}

export function ChristmasAdmin({draft,busy,edit}:any){
  return <section className="m-card">
    <h2>크리스마스 꽃 예약</h2>
    <p>판매할 상품의 가격을 입력하고 ‘저장하고 적용’을 눌러주세요. 가격을 비우면 예약 준비 중으로 표시돼요.</p>
    <a href="/?category=CHRISTMAS" target="_blank" rel="noopener">고객 페이지 열기 ↗</a>
    {christmasProducts.map(item=><label className="noel-field" key={item.id}>
      <img src={photo(item.id)} alt=""/>
      <span>{title(item)}<input type="text" inputMode="numeric" disabled={busy} placeholder="가격 미정" maxLength={8}
        value={draft.christmasPrices?.[item.id]??''} onChange={event=>{
          const value=event.currentTarget.value.replace(/,/g,'').trim();
          if(!/^\d{0,8}$/.test(value))return;
          edit((data:any)=>{
            data.christmasPrices={...data.christmasPrices,[item.id]:value?Number(value):null};
          });
        }}/></span>원
    </label>)}
  </section>;
}
