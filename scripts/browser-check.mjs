import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173/';
const pages=JSON.parse(fs.readFileSync(path.join(root,'js/pages.json'),'utf8'));
const errors=[];const results=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
const cleanRoute = file => file === 'index.html' ? './' : file.replace(/\.html(?=#|$)/, '');
const representatives=['index.html','products.html','services.html','about.html','contact.html'];
fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});
try{
 for(const width of (process.argv.includes('--flows-only')?[]:[320,390,768,1440])){
  await page.setViewportSize({width,height:900});
  for(const entry of pages){
   const url=new URL(cleanRoute(entry.url),base).href;
   const response=await page.goto(url,{waitUntil:'load'});
   assert.equal(response?.status(),200,url);
   assert.equal(page.url(),url);
   assert.equal(await page.title(),entry.title);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('h1').count(),1,entry.url);
   const layout=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,bg:getComputedStyle(document.body).backgroundColor}));
   assert(layout.width<=layout.viewport,`${entry.url} at ${width}px: overflow ${layout.width}`);
   assert.equal(layout.bg,'rgb(255, 255, 255)',entry.url);
   assert.equal(await page.locator('a.skip').getAttribute('href'),'#main');
   if(representatives.includes(entry.url)&&(width===390||width===1440)){
    await page.locator('main img').evaluateAll(images=>Promise.all(images.map(img=>{
     img.loading='eager';
     return img.decode();
    })));
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await page.waitForTimeout(150);
    await page.screenshot({path:path.join(root,'artifacts',entry.url.replaceAll('/','-').replace('.html',`-${width}.png`)),fullPage:true});
   }
  }
  const result=`All ${pages.length} pages at ${width}px: loaded, pure white background, one heading, no horizontal overflow`;
  results.push(result);console.log(result);
 }
 await page.goto(new URL(cleanRoute('products.html'),base).href);
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'js/catalog.json'),'utf8'));
 const productSections=page.locator('.catalog-group');
 assert.equal(await productSections.count(),catalog.length);
 await page.locator('.products-visual img').evaluate(img=>img.decode());
 const productImages=page.locator('.catalog-image');
 assert.equal(await productImages.count(),catalog.flatMap(family=>family.variants).length);
 const sizes=await productImages.evaluateAll(async images=>Promise.all(images.map(async img=>{
  img.loading='eager';
  await img.decode();
  return [img.naturalWidth,img.naturalHeight,img.clientWidth,img.clientHeight];
 })));
 assert.deepEqual(sizes[0].slice(0,2),[960,720]);
 for(const size of sizes)assert.deepEqual(size,sizes[0],'Every catalogue image has the same file and frame dimensions');
 for(const family of catalog){
  const section=page.locator(`#${family.id}`);
  assert.equal(await section.locator('h2').textContent(),family.name);
  assert.deepEqual(await section.locator('.catalog-list h3:visible').allTextContents(),family.variants.map(variant=>variant.name));
  assert.deepEqual(await section.locator('.catalog-list p:visible').allTextContents(),family.variants.map(variant=>variant.description));
  assert.deepEqual(await section.locator('.catalog-image').evaluateAll(images=>images.map(img=>new URL(img.src).pathname)),family.variants.map(variant=>new URL(variant.catalogImage,base).pathname));
  assert.equal(await section.locator('.catalog-item a[href="contact"]').count(),family.variants.length);
 }
 results.push('All six product sections and their capability descriptions are visible together');
 await page.setViewportSize({width:390,height:844});
 await page.goto(new URL(cleanRoute('products.html'),base).href);
 await page.locator('.catalog-index a[href="#testing"]').click();
 assert.equal(new URL(page.url()).hash,'#testing');
 await page.waitForFunction(()=>document.querySelector('.catalog-index [aria-current="location"]')?.hash==='#testing');
 assert.equal(await productSections.filter({visible:true}).count(),catalog.length);
 await page.getByRole('link',{name:'Enquire about Vision Testing System'}).click();
 assert(page.url().endsWith('/contact'));
 assert(await page.locator('#contact-details-title').isVisible());
 const staticContext=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce'});
 const staticPage=await staticContext.newPage();
 try{
  await staticPage.goto(new URL(cleanRoute('products.html#storage'),base).href);
  await staticPage.waitForFunction(()=>{
   const heading=document.querySelector('#storage h2').getBoundingClientRect();
   const header=document.querySelector('.site-header').getBoundingClientRect();
   return heading.top>=header.bottom && heading.bottom<=innerHeight;
  },null,{polling:100});
  assert.equal(await staticPage.locator('.catalog-list li:visible').count(),catalog.flatMap(family=>family.variants).length);
 }finally{await staticContext.close();}
 results.push('Product jump links, direct links without JavaScript, and the Contact link passed');
 await page.goto(new URL(cleanRoute('index.html'),base).href);
 await page.locator('[data-product="testing"]').click();await page.waitForSelector('dialog[open]');
 assert.equal(await page.locator('.variant').count(),catalog.find(family=>family.id==='testing').variants.length);
 await page.keyboard.press('Escape');await page.waitForFunction(()=>document.activeElement===document.querySelector('[data-product="testing"]'));
 await page.locator('[data-product="testing"]').click();await page.waitForSelector('dialog[open]');
 await page.locator('.variant .text-link').first().click();assert(page.url().endsWith('/contact'));assert.equal(await page.locator('form,input,select,textarea').count(),0);assert(await page.locator('#contact-details-title').isVisible());
 assert.equal(await page.locator('.contact-directory a[href^="tel:"]').getAttribute('href'),'tel:+919527380281');
 assert.equal(await page.locator('.contact-directory a[href^="mailto:"]').getAttribute('href'),'mailto:iecs.control@gmail.com');
 results.push('Home product dialog → contact details passed; form absent; dialog focus restoration passed');
 await page.goto(new URL(cleanRoute('services.html'),base).href);
 const expectedServices=JSON.parse(fs.readFileSync(path.join(root,'config/services.json'),'utf8')).flatMap(g=>g.items);
 const serviceDetails=page.locator('details');
 assert.equal(await serviceDetails.count(),expectedServices.length);
 for(let i=0;i<expectedServices.length;i++){
  const detail=serviceDetails.nth(i);
  await detail.locator('summary').click();
  assert.equal(await detail.getAttribute('open'),'');
  assert.equal(await detail.locator('p').textContent(),expectedServices[i].description);
  assert(await detail.locator('p').isVisible(),`${expectedServices[i].title}: description visible`);
  assert.equal(await detail.locator('a').getAttribute('href'),'contact');
  await detail.locator('summary').click();
 }
 results.push(`All ${expectedServices.length} service accordions: open, readable descriptions, contact links and close passed`);
 await serviceDetails.first().locator('summary').click();
 await page.locator('.menu-toggle').click();await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');assert(await page.locator('.menu-toggle').evaluate(el=>el===document.activeElement));
 await page.getByRole('link',{name:'Discuss your requirement'}).first().click();assert(page.url().endsWith('/contact'));assert(await page.locator('#contact-details-title').isVisible());
 results.push('Services accordion → contact details passed; mobile menu Escape and focus restoration passed');
 await page.goto(new URL(cleanRoute('products.html'),base).href);await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto');
 results.push('Reduced-motion preference respected');
 assert.deepEqual(errors,[],'No browser errors or failed asset requests');results.push('No JavaScript errors or failed asset requests');
 fs.writeFileSync(path.join(root,'artifacts/main-pages-browser-results.json'),JSON.stringify(results,null,2));
 console.log(results.join('\n'));
}finally{await browser.close();}
