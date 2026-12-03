export const graduationPath = '/daejeon-graduation-bouquet';
export const graduationHero = '/graduation/vinyl-m.webp';
export const graduationStyles = [
  { id: 'classic', name: '대전꽃백화점 스타일', cards: [
    {size: 'S', price: 35000, note: '작은 손에 쥐여 줄 첫 졸업 선물'},
    {size: 'M', price: 50000, note: '가족사진에 함께 담을 꽃다발'},
    {size: 'L', price: 70000, note: '온 가족의 축하를 한 아름'},
  ]},
  { id: 'vinyl', name: '바이닐 스타일', cards: [
    {size: 'S', price: 37000, note: '단짝에게 건네는 작은 축하'},
    {size: 'M', price: 57000, note: '졸업 가운에 더하는 부드러운 색감'},
    {size: 'L', price: 93000, note: '졸업 독사진을 위한 풍성한 선물'},
  ]},
] as const;

export function graduationOrderHref(style?:string, size?:string) {
  const query = new URLSearchParams({category:'FLOWER', product:'꽃다발', from:'graduation'});
  if (style && size) {
    query.set('style',style);
    query.set('size',size);
  }
  return '/?' + query.toString();
}
export function graduationSelection(query:URLSearchParams) {
  const style = graduationStyles.find(item => item.id === query.get('style'));
  const card = style?.cards.find(item => item.size === query.get('size'));
  return style && card ? {style:style.name, size:card.size} : {};
}

export const outfitColors = [
  {id:'gown', outfit:'검정·남색 가운', color:'크림·연분홍', image:'/graduation/vinyl-m.webp', caption:'어두운 가운 위에 밝은 꽃잎의 윤곽이 또렷하게 보여요.'},
  {id:'uniform', outfit:'교복·짙은 재킷', color:'노랑·살구', image:'/graduation/classic-s.webp', caption:'짙은 재킷에 따뜻한 노랑을 더하면 얼굴 옆이 한결 화사해 보여요.'},
  {id:'light', outfit:'아이보리·밝은 옷', color:'블루·화이트', image:'/graduation/vinyl-l-blue.webp', caption:'아이보리와 밝은 옷에 선명한 파랑을 더하면 꽃다발이 또렷하게 보여요.'},
] as const;

export function outfitRequest(id:string|null) {
  const look = outfitColors.find(item=>item.id===id);
  return look ? look.outfit+'에 어울리는 '+look.color+' 계열을 원해요.' : '';
}

export const outfitPhotoKey = (id:string) => 'graduation-outfit-cutout:'+id;
