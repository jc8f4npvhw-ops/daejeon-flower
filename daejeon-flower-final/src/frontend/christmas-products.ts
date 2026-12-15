export const christmasProducts = [
  {id:'red-s', product:'꽃다발', size:'S', name:'레드 꽃다발', note:'붉은 튤립과 겨울 열매를 한 손에'},
  {id:'red-m', product:'꽃다발', size:'M', name:'레드 꽃다발', note:'장미 사이로 솔방울이 보이는 풍성한 한 다발'},
  {id:'snow-s', product:'꽃다발', size:'S', name:'눈사람 꽃다발', note:'초록 모자를 쓴 작은 눈사람 하나'},
  {id:'snow-m', product:'꽃다발', size:'M', name:'눈사람 꽃다발', note:'하얀 꽃 사이에 나란히 앉은 눈사람 둘'},
  {id:'basket', product:'꽃바구니', size:'S', name:'눈사람 꽃바구니', note:'원하는 꽃 색상을 요청사항에 적어주세요.'},
  {id:'vase', product:'화병꽃이', size:'S', name:'눈사람 화병꽂이', note:'식탁 한쪽을 밝히는 유리 화병과 겨울 가지'},
] as const;

export type ChristmasProduct = typeof christmasProducts[number];
export function christmasSoldOut(data:any, item:ChristmasProduct):boolean {
  return data.christmasSoldOut?.[item.id] === true;
}

export function christmasPrice(data:any, item:ChristmasProduct):number|null {
  const value=data.christmasPrices?.[item.id];
  return Number.isSafeInteger(value) && value>0 && value<=99999999 ? value : null;
}
export function validateChristmas(data:any) {
  for(const item of christmasProducts){
    const soldOut=data.christmasSoldOut?.[item.id];
    if(soldOut!=null && typeof soldOut!=='boolean')throw Error('품절 설정을 확인해 주세요.');
    if(data.christmasPrices?.[item.id]!=null && !christmasPrice(data,item)){
      throw Error(item.name+' '+item.size+' 가격은 1원부터 99,999,999원까지 입력해 주세요.');
    }
  }
}
