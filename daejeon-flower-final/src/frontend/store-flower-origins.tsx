import React from 'react';
import './store-flower-origins.css';

const flowerOrigins = [
  ['국화', '국내산, 중국산'],
  ['카네이션', '국내산, 중국산, 콜롬비아산'],
  ['장미', '국내산, 중국산, 콜롬비아산'],
  ['백합', '국내산, 중국산'],
  ['글라디올러스', '국내산, 중국산'],
  ['튤립', '국내산, 중국산, 네덜란드산, 콜롬비아산'],
  ['아이리스', '국내산, 네덜란드산'],
  ['프리지아', '국내산, 중국산'],
  ['칼라', '국내산, 중국산'],
  ['안개꽃', '국내산, 중국산'],
];

export function StoreFlowerOrigins() {
  return (
    <section className="section store-flower-origins" aria-labelledby="store-flower-origins-title">
      <h2 id="store-flower-origins-title" className="section-title">매장 취급 절화 원산지</h2>
      <table aria-labelledby="store-flower-origins-title">
        <thead>
          <tr><th scope="col">품목</th><th scope="col">원산지</th></tr>
        </thead>
        <tbody>
          {flowerOrigins.map(([flower, origins]) => (
            <tr key={flower}><th scope="row">{flower}</th><td>{origins}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
