import Client from './client';
import HomeAnalytics from './home-analytics';

import { homeHeroImages } from '../src/frontend/home-hero-assets';
import { optimizedMedia } from '../src/frontend/optimized-media';

import {meta,HomeIndex} from './search-data'
export const dynamic='force-dynamic'
export const generateMetadata=()=>meta('/')
export default function Page() {
  const initialPhoto = homeHeroImages[0];
  const variants = optimizedMedia[initialPhoto];
  const initialSrcSet = variants?.map(variant => variant.src + ' ' + variant.width + 'w').join(', ');

  return (
    <>
      <>
        <Client initialPhoto={initialPhoto} initialSrcSet={initialSrcSet} />
        <HomeAnalytics />
      </>
      <HomeIndex />
    </>
  );
}
