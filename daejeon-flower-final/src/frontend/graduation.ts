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
