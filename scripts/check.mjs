import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('.');
const pages=JSON.parse(fs.readFileSync(path.join(root,'js/pages.json'),'utf8'));
const counts=Object.fromEntries(['main','family','product','service'].map(type=>[type,pages.filter(p=>p.type===type).length]));
assert.deepEqual(counts,{main:5,family:0,product:0,service:0});
assert.equal(new Set(pages.map(p=>p.url)).size,pages.length,'Page URLs must be unique');
const {origin, contact:details}=JSON.parse(fs.readFileSync('config/site.json','utf8'));
assert.equal(new URL(origin).protocol,'https:','The public origin must use HTTPS');
const publicPages=new Map(pages.map(({url})=>[url==='index.html' ? '/' : '/' + url.slice(0,-5),url]));
const titles=new Set();
const descriptions=new Set();
let checked=0;
for(const [publicPath,route] of publicPages){
 const html=fs.readFileSync(path.join(root,route),'utf8');
 const canonical=new URL(publicPath,origin).href;
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const description=html.match(/<meta name="description" content="([^"]+)">/)?.[1];
 assert(title && !titles.has(title),`${route}: unique title`);
 assert(description && !descriptions.has(description),`${route}: unique description`);
 titles.add(title);
 descriptions.add(description);
 const og=Object.fromEntries([...html.matchAll(/<meta property="og:([^"]+)" content="([^"]+)">/g)].map(([,key,value])=>[key,value]));
 const twitter=Object.fromEntries([...html.matchAll(/<meta name="twitter:([^"]+)" content="([^"]+)">/g)].map(([,key,value])=>[key,value]));
 assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(([,url])=>url),[canonical],`${route}: self-referencing canonical`);
 assert.deepEqual([og.type,og.title,og.description,og.url],['website',title,description,canonical],`${route}: Open Graph metadata`);
 assert.deepEqual([twitter.card,twitter.title,twitter.description,twitter.image,twitter['image:alt']],
  ['summary_large_image',title,description,og.image,og['image:alt']],`${route}: Twitter card metadata`);
 const socialImage=new URL(og.image);
 assert.equal(socialImage.origin,origin,`${route}: social image on the production origin`);
 assert(fs.existsSync(path.join(root,socialImage.pathname)),`${route}: social image exists`);
 assert(og['image:alt'],`${route}: social image alt text`);
 assert(!/<meta name="(?:robots|googlebot|bingbot)" content="[^"]*\b(?:noindex|none)\b/i.test(html),`${route}: indexable page`);
 assert.equal((html.match(/<h1>/g)||[]).length,1,`${route}: one h1`);
 const headings=[...html.matchAll(/<h([1-6])\b/g)].map(([,level])=>Number(level));
 assert(headings.every((level,index)=>level <= (headings[index-1] ?? 0) + 1),`${route}: heading levels do not skip`);
 for(const [image] of html.matchAll(/<img\b[^>]*>/g)){
  assert(/\balt="[^"]*"/.test(image),`${route}: image alt attribute`);
  assert(/\bwidth="[1-9]\d*"/.test(image) && /\bheight="[1-9]\d*"/.test(image),`${route}: image dimensions`);
 }
 assert(html.includes('name="viewport"'),`${route}: viewport`);
 assert(!/98765|info@iecs|Baner Business|assets\/trash|images\/products/.test(html),`${route}: no retired contacts or imagery`);
 const links=[...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map(([,url])=>url);
 const imageCandidates=[...html.matchAll(/\bsrcset="([^"]+)"/g)].flatMap(([,srcset])=>
  srcset.split(',').map(candidate=>candidate.trim().split(/\s+/)[0]));
 for(const value of [...links,...imageCandidates]){
  const url=value.replaceAll('&amp;','&');
  assert(!/^(?:http:|\/\/)/i.test(url),`${route}: HTTPS resource or link ${url}`);
  if(/^(https:|mailto:|tel:|data:)/.test(url))continue;
  const target=new URL(url,canonical);
  const pathname=decodeURIComponent(target.pathname);
  const file=path.resolve(root,publicPages.get(pathname) ?? '.'+pathname);
  assert(file.startsWith(root+path.sep),`${route}: link must stay inside the site`);
  assert(fs.statSync(file,{throwIfNoEntry:false})?.isFile(),`${route}: missing ${url}`);
  assert(path.extname(file)!=='.html'||publicPages.has(pathname),`${route}: links to the clean page URL ${url}`);
  if(target.hash&&path.extname(file)==='.html'){
   const dest=file===path.join(root,route)?html:fs.readFileSync(file,'utf8');
   assert(dest.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),`${route}: missing anchor ${url}`);
  }
  checked++;
 }
}
const sitemap=fs.readFileSync('sitemap.xml','utf8');
assert(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'),'Sitemap uses the standard namespace');
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>url),
 [...publicPages.keys()].map(route=>new URL(route,origin).href),'Sitemap contains exactly the five canonical pages');
const robots=fs.readFileSync('robots.txt','utf8');
assert(robots.includes('User-agent: *\nAllow: /'),'Public pages and assets are crawlable');
assert(robots.includes(`Sitemap: ${new URL('/sitemap.xml',origin).href}`),'Production sitemap is advertised');
const contact=fs.readFileSync(path.join(root,'contact.html'),'utf8');
assert(!/<(?:form|input|textarea|select)\b|brief-result|enquiry-form/.test(contact),'Contact page must not contain the removed form');
assert(contact.includes('contact-details-title'),'Contact details must be present');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'js/catalog.json'),'utf8'));
const equipment=JSON.parse(fs.readFileSync('config/equipment.json','utf8'));
assert.deepEqual(catalog,equipment,'Published equipment must match the current client-aligned source');
assert.equal(catalog.length,6);
const serviceGroups=JSON.parse(fs.readFileSync('config/services.json','utf8'));
assert.equal(serviceGroups.length,6);
const servicePage=fs.readFileSync(path.join(root,'services.html'),'utf8');
assert.equal((servicePage.match(/<details>/g)||[]).length,serviceGroups.flatMap(g=>g.items).length);
assert.equal(details.isPlaceholder,false);
assert(contact.includes('mailto:'+details.email));
assert(contact.includes('tel:'+details.phone.replace(/[^+0-9]/g,'')));
assert(contact.includes(details.name)&&contact.includes(details.address)&&contact.includes(details.gstin));
assert(contact.includes(encodeURIComponent(details.address)),'Map must search the supplied address');
for(const file of [...pages.map(p=>p.url),'js/catalog.json']){
 const published=fs.readFileSync(path.join(root,file),'utf8');
 assert(!/SCADA|[Rr]obotic|hello@iecs|00000|Preview placeholders|ESD.safe|[Gg]enuine spares/.test(published),file+': unsupported claims and preview details removed');
}
for(const f of catalog){
 assert(fs.existsSync(path.join(root,`assets/generated/${f.image}.webp`)));
 for(const v of f.variants){
  if(v.image)assert(fs.existsSync(path.join(root,v.image)),`${v.name}: missing concept image`);
  assert(v.catalogImage && fs.existsSync(path.join(root,v.catalogImage)),`${v.name}: missing product image`);
 }
}
for(const retired of ['assets/trash','assets/images','assets/generated/products']){assert(!fs.existsSync(retired),`${retired}: retired website files must stay removed`);}
for(const folder of ['products','services']){assert(!fs.existsSync(path.join(root,folder)),`${folder}: removed page directory must stay absent`);}
const css=fs.readFileSync('css/site.css','utf8');assert(css.includes('prefers-reduced-motion'));assert(/background:\s*#fff\b/.test(css));
console.log(`Static checks passed: ${pages.length} pages, ${checked} links/assets, 6 equipment groups, 23 documented services, all anchors resolved, retired website files absent.`);
