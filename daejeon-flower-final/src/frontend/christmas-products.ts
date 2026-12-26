// Existing catalogs stay closed until the manager explicitly opens the season.
export function christmasOpen(data:any):boolean {
  return data?.christmasReservationsOpen === true;
}

export const christmasProducts = [
  {id:'red-s', product:'꽃다발', size:'S', name:'레드 꽃다발', note:'크리스마스 데이트에 가볍게 건네는 한 다발'},
  {id:'red-m', product:'꽃다발', size:'M', name:'레드 꽃다발', note:'연인과의 저녁을 특별하게 해 줄 풍성한 붉은 장미'},
  {id:'snow-s', product:'꽃다발', size:'S', name:'눈사람 꽃다발', note:'귀여운 선물을 좋아하는 친구에게, 초록 모자 눈사람 하나'},
  {id:'snow-m', product:'꽃다발', size:'M', name:'눈사람 꽃다발', note:'둘이 함께 맞는 크리스마스에 눈사람 한 쌍'},
  {id:'basket', product:'꽃바구니', size:'S', name:'눈사람 꽃바구니', note:'가족에게 선물할 꽃을 원하는 색으로 요청해 보세요.'},
  {id:'vase', product:'화병꽃이', size:'S', name:'눈사람 화병꽂이', note:'내 방이나 식탁 한쪽에 작은 겨울을 들이고 싶을 때'},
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
  if(data.christmasReservationsOpen!==undefined && typeof data.christmasReservationsOpen!=='boolean')throw Error('크리스마스 예약 공개 설정을 확인해 주세요.');
  for(const item of christmasProducts){
    const soldOut=data.christmasSoldOut?.[item.id];
    if(soldOut!=null && typeof soldOut!=='boolean')throw Error('품절 설정을 확인해 주세요.');
    if(data.christmasPrices?.[item.id]!=null && !christmasPrice(data,item)){
      throw Error(item.name+' '+item.size+' 가격은 1원부터 99,999,999원까지 입력해 주세요.');
    }
  }
}
