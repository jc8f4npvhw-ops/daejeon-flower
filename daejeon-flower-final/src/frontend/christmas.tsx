import {useRef,useState} from 'react';
import {christmasOpen,christmasProducts,christmasPrice,christmasSoldOut,type ChristmasProduct} from './christmas-products';
import './christmas.css';

const photo=(id:string)=>'/christmas/'+id+'.webp';
const title=(item:ChristmasProduct)=>item.name+' '+item.size;
const groups=['크리스마스 레드','눈사람 꽃다발','바구니와 화병'];

export function ChristmasBanner(){
  return <a className="noel-banner" href="/?category=CHRISTMAS">
    <img src={photo('cover')} alt="크리스마스 꽃다발과 눈사람 꽃바구니"/>
    <span className="noel-link-copy">
      <strong>크리스마스 꽃 예약</strong>
      <small>꽃다발 · 꽃바구니 · 화병</small>
    </span>
    <span className="noel-arrow" aria-hidden="true">→</span>
  </a>;
}

export function ChristmasShop({data,order}:{data:any;order:(item:ChristmasProduct,price:number)=>React.ReactNode}){
  const [chosen,choose]=useState<ChristmasProduct|null>(null);
  const [photoItem,show]=useState<ChristmasProduct|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const form=useRef<HTMLDivElement>(null);
  const price=chosen && !christmasSoldOut(data,chosen) && christmasPrice(data,chosen);
  function reserve(item:ChristmasProduct){
    choose(item);
    requestAnimationFrame(()=>form.current?.scrollIntoView({
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
    }));
  }
  return <>
    <div className="noel" id="christmas-flowers">
      <header className="noel-hero">
        <img src={photo('snow-m')} alt="하얀 꽃과 두 눈사람을 붉은 포장지로 감싼 크리스마스 꽃다발" fetchPriority="high"/>
        <div>
          <h1>크리스마스 꽃 예약</h1>
          <p>올겨울, 당신의 산타가 되어줄 꽃</p>
          <a href="#noel-products">여섯 가지 선물 둘러보기 ↓</a>
        </div>
      </header>
      <p className="noel-intro">사랑하는 사람에게 건네는 한 다발부터<br/>가족이 모이는 식탁 위 작은 겨울까지.<br/>대전꽃백화점의 겨울 한정 컬렉션을 만나보세요.</p>
      <p id="noel-products" className="noel-market">꽃시장 상황에 따라 꽃 구성이 변경될 수 있습니다.</p>
      {groups.map((group,index)=><section key={group} id={index===1?"noel-snow":undefined}>
        <h2>{group}</h2>
        <div className="noel-grid">{christmasProducts.slice(index*2,index*2+2).map(item=>{
          const value=christmasPrice(data,item);
          const soldOut=christmasSoldOut(data,item);
          const selected=chosen===item && !soldOut;
          return <article key={item.id} data-chosen={selected} data-sold-out={soldOut}>
            <button type="button" className="noel-photo" aria-label={title(item)+' 사진 확대'} onClick={()=>{
              show(item);
              dialog.current?.showModal();
            }}><img src={photo(item.id)} alt={title(item)}/>{soldOut&&<b className="noel-stock">품절</b>}<span aria-hidden="true">＋</span></button>
            <button type="button" className="noel-buy" aria-pressed={selected} disabled={!value||soldOut} onClick={()=>reserve(item)}>
              <strong>{title(item)}</strong><small>{item.note}</small>
              {value&&<b>{value.toLocaleString('ko-KR')}원</b>}
              <span>{soldOut?'품절':!value?'예약 준비 중':selected?'✓ 선택한 상품':'예약하기'}</span>
            </button>
          </article>;
        })}</div>
      </section>)}
      <article className="noel-story">
        <h2>꽃 사이에 찾아온 작은 눈사람</h2>
        <img src={photo('snowman-detail')} width={966} height={1288} loading="lazy"
          alt="빨간 털모자와 목도리를 두른 눈사람의 얼굴과 몸에 하얀 꽃잎이 겹겹이 보이는 모습"/>
        <h3>하얀 생화로 만든 눈사람이에요.</h3>
        <p>동그란 얼굴을 가까이 들여다보세요. 눈처럼 포근해 보이는 건 겹겹이 핀 하얀 꽃잎이에요.</p>
        <p>꽃송이 두 개를 포개고 작은 털모자를 씌운 뒤, 목도리를 둘러주었어요. 선물을 풀어 보는 순간 한 번 더 웃으시길 바라면서요.</p>
        <a href="#noel-snow">눈사람 선물 다시 보기 ↑</a>
      </article>
    </div>
    <dialog className="noel-dialog" ref={dialog} aria-label="제작 사진 확대" onClick={()=>dialog.current?.close()}>
      {photoItem&&<img src={photo(photoItem.id)} alt={title(photoItem)}/>}
      <button type="button">닫기 ×</button>
    </dialog>
    <div ref={form} className="noel-form">
      {chosen&&price&&<div key={chosen.id}>
        <div className="noel-choice"><img src={photo(chosen.id)} alt=""/><strong>{title(chosen)}<br/>{price.toLocaleString('ko-KR')}원</strong><a href="#noel-products">상품 변경</a></div>
        {chosen.id==='basket'&&<p className="noel-market">사진은 핑크 색상 예시예요. 원하시는 꽃 색상을 아래 요청사항에 적어주세요.</p>}
        {order(chosen,price)}
      </div>}
    </div>
  </>;
}

export function ChristmasAdmin({draft,busy,edit}:any){
  return <section className="m-card">
    <h2>크리스마스 꽃 예약</h2>
    <label style={{display:'flex',alignItems:'center',gap:12,background:'#edf3ee',padding:16,borderRadius:12,cursor:'pointer'}}>
      <input style={{width:24,height:24,flexShrink:0,margin:0}} type="checkbox" checked={christmasOpen(draft)} disabled={busy} onChange={event=>{
        const enabled=event.currentTarget.checked;
        edit((data:any)=>{data.christmasReservationsOpen=enabled});
      }}/>
      <strong style={{fontSize:18,color:'#174534'}}>고객 화면에 공개하고 예약 받기</strong>
    </label>
    <p>{christmasOpen(draft)?'저장하면 메인 배너와 예약 링크가 열립니다. 가격과 품절 표시를 먼저 확인해 주세요.':'비공개로 저장하면 메인 배너가 사라지고 기존 링크는 홈을 보여줍니다. 상품 정보와 주문 내역은 유지됩니다.'}</p>
    <p>변경 후 ‘저장하고 적용’을 눌러주세요. 가격을 비운 상품과 품절 상품은 예약할 수 없어요.</p>
    {christmasOpen(draft)&&<a href="/?category=CHRISTMAS" target="_blank" rel="noopener">저장 후 고객 페이지 확인 ↗</a>}
    {christmasProducts.map(item=><div className="noel-field" key={item.id}>
      <img src={photo(item.id)} alt=""/>
      <label className="noel-price">{title(item)} (원)<input type="text" inputMode="numeric" disabled={busy} placeholder="가격 미정 (원)" maxLength={8}
        value={draft.christmasPrices?.[item.id]??''} onChange={event=>{
          const value=event.currentTarget.value.replace(/,/g,'').trim();
          if(!/^\d{0,8}$/.test(value))return;
          edit((data:any)=>{
            data.christmasPrices={...data.christmasPrices,[item.id]:value?Number(value):null};
          });
        }}/></label>
      <label className="noel-toggle">
        <input type="checkbox" disabled={busy} checked={christmasSoldOut(draft,item)}
          aria-label={title(item)+' 품절'} onChange={event=>{
            const checked=event.currentTarget.checked;
            edit((data:any)=>{
              data.christmasSoldOut={...data.christmasSoldOut,[item.id]:checked};
            });
          }}/>
        품절
      </label>
    </div>)}
  </section>;
}
