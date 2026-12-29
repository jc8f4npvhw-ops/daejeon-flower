import paths from './guide-links.json'
import {pages,base} from '../../src/frontend/search-catalog'
export function sitemap(data:any){
 const urls=new Set([...pages(data).filter(p=>!p.hide).map(p=>p.path),...paths])
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>'
}
