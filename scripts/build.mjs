import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const families = JSON.parse(fs.readFileSync('config/equipment.json','utf8'));
const groups = JSON.parse(fs.readFileSync('config/services.json','utf8'));
const {origin, contact:contactDetails}=JSON.parse(fs.readFileSync('config/site.json','utf8'));
const escapeHtml=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const assetVersions = new Map();
// The font preload must use the same URL as the @font-face source.
const manropeFont = 'assets/fonts/manrope-latin-wght-normal.woff2';
function versionedAsset(file) {
  if (!assetVersions.has(file)) {
    const hash = createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
    assetVersions.set(file, hash);
  }
  return `${file}?v=${assetVersions.get(file)}`;
}
const icon = (name, fallback, extra = '') => `<i class="icon${extra ? ' ' + extra : ''}" data-lucide="${name}" aria-hidden="true">${fallback}</i>`;
const arrow = icon('arrow-up-right', '↗');
const partners = [
  ['saleri', 'Saleri'],
  ['williams-controls', 'Williams Controls'],
  ['mhatre-hitech-india', 'Mhatre Hitech India Pvt. Ltd.'],
  ['spal-automotive', 'SPAL Automotive'],
  ['opmobility', 'OPmobility'],
  ['sl-lumax', 'SL Lumax'],
];

function trustedPartners() {
  const logos = decorative => partners.map(([logo, name]) => `<li><img src="assets/partners/${logo}.webp" alt="${decorative ? '' : escapeHtml(name)}" width="576" height="200" fetchpriority="low" decoding="async"></li>`).join('\n          ');
  return `<section class="container trusted-partners" aria-labelledby="trusted-partners-title">
    <h2 id="trusted-partners-title">Our Trusted Partners</h2>
    <div class="partner-viewport">
      <div class="partner-track">
        <ul class="partner-logos" role="list">
          ${logos(false)}
        </ul>
        <ul class="partner-logos partner-logos-copy" aria-hidden="true">
          ${logos(true)}
        </ul>
      </div>
    </div>
  </section>`;
}

const link=(href,text,cls='button')=>`<a class="${cls}" href="${href}">${cls === 'text-link' ? `<span class="text-link-label">${text}</span>` : text}${arrow}</a>`;
const primaryPages = [['index', 'Home'], ['services', 'Services'], ['products', 'Products'], ['about', 'About']];
const pageHref = name => name === 'index' ? './' : name;
const phoneUrl = 'tel:' + contactDetails.phone.replace(/[^+0-9]/g, '');
const primaryLink = (href, text) => link(href, text, 'button button-orange');
const callButton = (text, extraClass = '') => `<a class="button button-orange${extraClass}" href="${phoneUrl}">${text}${icon('phone', '☎')}</a>`;
const whatsappMessage = 'Hi IECS, I found you through your website and would like to discuss a potential project.';
const whatsappUrl = `https://wa.me/${contactDetails.phone.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;
const addressQuery = encodeURIComponent(contactDetails.address);
const mapsUrl = `https://www.google.com/maps/search/?api=1&amp;query=${addressQuery}`;

function brand() {
  return `<a class="brand" href="./" aria-label="IECS home"><img src="assets/iecs-logo.svg" alt="IECS" width="403" height="205"></a>`;
}

function header(current) {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="container header-inner">
      ${brand()}
      <span class="brand-caption">Industrial Engineering<br>Control Services</span>
      <button class="menu-toggle" aria-expanded="false" aria-controls="navigation"><span>Menu</span>${icon('menu', '≡', 'menu-icon-open')}${icon('x', '×', 'menu-icon-close')}</button>
      <nav id="navigation" aria-label="Main navigation">
        ${primaryPages.map(([page, label]) => `<a href="${pageHref(page)}"${current === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        ${link('contact', 'Let’s talk', 'button button-small button-orange')}
      </nav>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        ${brand()}
        <p>Practical engineering.<br>Better production.</p>
        <nav class="footer-links" aria-label="Footer navigation">
          <a href="services">Services</a>
          <a href="products">Products</a>
          <a href="about">About IECS</a>
          <a href="contact">Start a conversation ${arrow}</a>
        </nav>
      </div>
      <div class="footer-contact">
        <p><strong>${escapeHtml(contactDetails.name)}</strong><br>
          <a href="${phoneUrl}">${escapeHtml(contactDetails.phone)}</a><br>
          <a href="mailto:${escapeHtml(contactDetails.email)}">${escapeHtml(contactDetails.email)}</a>
        </p>
        <p>${escapeHtml(contactDetails.address)}</p>
        <p>GSTIN: ${escapeHtml(contactDetails.gstin)}</p>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getUTCFullYear()} IECS. All rights reserved.</span>
        <span>Industrial Engineering Control Services</span>
        <a href="#top">Back to top ${icon('arrow-up', '↑')}</a>
      </div>
    </div>
  </footer>`;
}

function contactSection() {
  return `<section class="container contact-layout" aria-label="Contact IECS">
    <aside class="contact-aside">
      <p class="eyebrow">Contact IECS</p>
      <h2>Have a production<br>challenge in mind?</h2>
      <p>Talk to Prasad Bhole about your process, equipment or plant-support requirements.</p>
      <figure class="office-map">
        <iframe title="Google Maps view of the IECS address in Bhosari, Pune" src="https://www.google.com/maps?q=${addressQuery}&amp;output=embed" width="480" height="320" loading="lazy"></iframe>
        <figcaption>
          <span>Bhosari, Pune</span>
          <a href="${mapsUrl}" target="_blank" rel="noopener">Open in Google Maps ${arrow}</a>
        </figcaption>
      </figure>
    </aside>
    <section class="sample-details contact-directory" aria-labelledby="contact-details-title">
      <h2 id="contact-details-title">Let’s start a conversation.</h2>
      <dl>
        <dt>Contact person</dt><dd>${escapeHtml(contactDetails.name)}</dd>
        <dt>Email</dt><dd><a href="mailto:${escapeHtml(contactDetails.email)}">${escapeHtml(contactDetails.email)}</a></dd>
        <dt>Phone</dt><dd class="contact-phone">
          <a href="${phoneUrl}">${escapeHtml(contactDetails.phone)}</a>
          <a class="text-link whatsapp-link" href="${whatsappUrl}" target="_blank" rel="noopener"><span class="text-link-label">Chat on WhatsApp</span>${arrow}</a>
        </dd>
        <dt>Reg. Office Address</dt><dd>${escapeHtml(contactDetails.registeredOffice)}</dd>
        <dt>Bhosari Office Address</dt><dd>${escapeHtml(contactDetails.address)}</dd>
        <dt>GSTIN</dt><dd>${escapeHtml(contactDetails.gstin)}</dd>
      </dl>
    </section>
  </section>`;
}
function cta() {
  return `<section class="cta section">
    <div class="container cta-inner">
      <div><p class="eyebrow">Let’s make it work</p><h2>Planning a new machine<br>or improving a line?</h2></div>
      <a class="button button-whatsapp" href="${whatsappUrl}" target="_blank" rel="noopener">
        <img class="icon" src="assets/whatsapp.svg" alt="" width="20" height="20">Chat on WhatsApp
      </a>
    </div>
  </section>`;
}
function card(f,i){return `<article class="product-card" data-family="${f.id}"><button class="product-open" data-product="${f.id}" aria-label="Explore ${f.name}"><div class="product-image"><span class="product-number">0${i+1} /</span><img src="assets/generated/${f.image}.webp" alt="Illustrative ${f.name.toLowerCase()} equipment" width="1448" height="1086" loading="lazy" decoding="async"><span class="round-arrow">${arrow}</span></div><div class="product-info"><p class="eyebrow">${f.tags}</p><h3>${f.name}</h3><p>${f.desc}</p><span class="text-link"><span class="text-link-label">Explore capabilities</span>${arrow}</span></div></button></article>`;}
function processSteps(){return `<div class="process-grid">${[['Understand','Share your component, current process, available space and the change you need.'],['Engineer','Review the proposed approach and agree the scope and requirements before the build.'],['Build & integrate','Bring the mechanical work, controls and installation together for your application.'],['Keep it running','Plan commissioning and discuss maintenance needs for the equipment after handover.']].map(([t,d],i)=>`<article><span class="step-number">0${i+1}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>`;}
function intro(n,title,desc,action){return `<section class="page-intro container"><p class="eyebrow"><span class="orange-dot"></span>${n} / IECS</p><h1>${title}</h1><p class="intro-copy">${desc}</p>${action}</section>`;}
const heroImages = {
  home: {file: 'heroes/services', smallWidth: 1280, breakpoint: 640, slot: 640,
    alt: 'Illustrative special-purpose machine with conveyor and electrical control cabinet'},
  products: {file: 'heroes/product-lineup', smallWidth: 960, breakpoint: 520, slot: 480,
    alt: 'Illustrative lineup of a press machine, vision testing system, control panel, conveyor and mobile heated tank'},
  services: {file: 'services/hero', smallWidth: 1280, breakpoint: 640, slot: 640,
    alt: 'Illustrative production workshop with a guarded assembly cell, control cabinet and pallet conveyor'},
};

function heroImage(page) {
  const {file, smallWidth, breakpoint, slot, alt} = heroImages[page];
  const full = `assets/generated/${file}.webp`;
  const small = versionedAsset(`assets/generated/${file}-small.webp`);
  return `<img src="${full}" srcset="${small} ${smallWidth}w, ${versionedAsset(full)} 1672w" sizes="(max-width: ${breakpoint}px) ${slot}px, 1672px" alt="${escapeHtml(alt)}" width="1672" height="941" fetchpriority="high">`;
}

const home=`<section class="hero home-hero container"><div class="hero-heading"><div class="hero-title"><p class="eyebrow"><span class="orange-dot"></span>Engineering for the factory floor</p><h1>Make production<br>work <span class="accent">better.</span></h1></div><div class="hero-aside"><p>Need a new machine, a better assembly process or plant support? IECS brings automation, tooling, testing and electrical engineering together in Bhosari, Pune.</p><div class="home-hero-inquiry">${primaryLink('contact','Discuss your project')}</div>${callButton('Call IECS', ' home-hero-call')}</div></div><div class="hero-visual">${heroImage('home')}<div class="visual-label">${icon('plus', '+', 'label-cross')}<span>Machines, controls and assembly.<br><small>Automation / Engineering / Integration</small></span></div></div></section>
${trustedPartners()}
<section class="section container" id="capabilities"><div class="section-heading"><p class="eyebrow">01 / What we do</p><div><h2>From a single task<br>to a complete production setup.</h2><p>Find support for a new manufacturing process, a custom machine or equipment already on your floor. Explore the services to see where IECS can help.</p></div></div><div class="capability-list">${groups.map(g=>[g.title,g.desc,g.id]).map(([t,d,id],i)=>`<a class="capability-row" href="services#${id}"><span class="mono">0${i+1}</span><h3>${t}</h3><p>${d}</p><span class="row-arrow">${arrow}</span></a>`).join('')}</div></section>
<section class="section products-feature container"><div class="section-heading compact"><div><p class="eyebrow">02 / Built for your process</p><h2>Built around your process.</h2></div>${link('products','Explore our products','text-link')}</div><div class="product-grid home-products">${[families[0],families[2]].map(f=>card(f,families.indexOf(f))).join('')}</div></section>
<section class="section approach container"><div class="approach-copy"><p class="eyebrow">03 / The IECS approach</p><h2>Good engineering<br>starts with<br><span class="accent">understanding.</span></h2><p>Every factory works differently. We look at the process first, then design the equipment and controls to fit.</p>${link('about','Get to know IECS','text-link')}</div><div class="technical-visual"><picture><source media="(max-width: 760px)" srcset="${versionedAsset('assets/generated/workstation-mobile.webp')}" width="960" height="720"><img src="assets/generated/workstation-square.webp" alt="Illustrative modular workstation showing its aluminum frame and operator work area" width="1024" height="1024" loading="lazy" decoding="async"></picture><div class="technical-caption"><span class="mono">Designed around the operator</span>${icon('plus', '+')}</div></div></section>
<section class="section container"><div class="section-heading"><p class="eyebrow">04 / From concept to commissioning</p><h2>A clear path.<br>At every stage.</h2></div>${processSteps()}</section>${cta()}`;
function productSection(family) {
  const { id, name, variants } = family;
  return `<section class="catalog-group" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
    <h2 class="catalog-group-heading" id="${id}-title">${escapeHtml(name)}</h2>
    <ul class="catalog-list" role="list">
      ${variants.map(variant => `<li class="catalog-item">
        <img class="catalog-image" src="${escapeHtml(variant.catalogImage)}" alt="${escapeHtml(variant.imageAlt)}" width="960" height="720" loading="lazy" decoding="async">
        <div class="catalog-item-copy">
          <h3>${escapeHtml(variant.name)}</h3>
          <p>${escapeHtml(variant.description)}</p>
          <a class="text-link" href="contact" aria-label="Enquire about ${escapeHtml(variant.name)}"><span class="text-link-label">Enquire</span>${arrow}</a>
        </div>
      </li>`).join('\n      ')}
    </ul>
  </section>`;
}

function splitHeroHeading(label, heading, description, action) {
  return `<div class="hero-heading">
    <div class="hero-title">
      <p class="eyebrow"><span class="orange-dot"></span>${label}</p>
      <h1>${heading}</h1>
    </div>
    <div class="hero-aside">
      <p>${description}</p>
      ${action}
    </div>
  </div>`;
}

const products=`<section class="hero products-hero container">
  ${splitHeroHeading('Products / IECS','Built around<br><span class="accent">your production.</span>','Explore custom machines, tooling, panels, testing systems and production equipment. Each project starts with your process and requirements.',primaryLink('contact','Request a quote'))}
  <div class="hero-visual products-visual">
    ${heroImage('products')}
  </div>
</section>
<div class="container catalog-layout">
  <nav class="catalog-index" aria-labelledby="catalog-index-title">
    <p class="eyebrow" id="catalog-index-title">Product categories</p>
    ${families.map(({ id, name }) => `<a href="#${id}">${escapeHtml(name)}</a>`).join('\n    ')}
  </nav>
  <div class="catalog-content">
    ${families.map(productSection).join('\n    ')}
    <div class="catalog-services">${link('services', 'Explore engineering and plant services', 'text-link')}</div>
  </div>
</div>
${cta()}`;

const serviceImages = {
 automation: 'Illustrative PLC-controlled assembly station with sensors and a component fixture',
 machines: 'Illustrative precision tooling fixture and compact press in an engineering workshop',
 testing: 'Illustrative end-of-line inspection fixture with a barcode scanner and test instrumentation',
 electrical: 'Illustrative industrial control cabinet assembly and pneumatic controls',
 production: 'Illustrative ergonomic assembly workstation, roller conveyor and material trolley',
 support: 'Illustrative scene of technicians inspecting a guarded machine'
};
const services=`<section class="hero service-hero container"><div class="hero-heading"><div><p class="eyebrow"><span class="orange-dot"></span>Services / IECS</p><h1>Engineering support.<br><span class="accent">For your next production step.</span></h1></div><div class="hero-aside"><p>From a new manufacturing process to machine building and plant maintenance, explore the services below. Each group explains what IECS can help you develop, install or maintain.</p>${primaryLink('contact','Discuss your requirements')}</div></div><div class="hero-visual">${heroImage('services')}<div class="visual-label">${icon('plus', '+', 'label-cross')}<span>Connected engineering.<br><small>Develop / Build / Support</small></span></div></div></section><div class="hero-bottom container"><span>Support across the equipment lifecycle.</span><a href="#service-capabilities">Our capabilities ${icon('arrow-down', '↓')}</a></div><section class="container service-layout" id="service-capabilities"><aside class="service-index"><p class="eyebrow">Our capabilities</p>${groups.map((g,i)=>`<a href="#${g.id}"><span class="mono">0${i+1}</span>${g.title}</a>`).join('')}</aside><div>${groups.map((g,i)=>`<section class="service-group" id="${g.id}"><p class="eyebrow">0${i+1} / Capabilities</p><h2>${g.title}</h2><p class="service-summary">${g.desc}</p><figure class="service-image"><img src="assets/generated/services/${g.id}.webp" alt="${serviceImages[g.id]}" width="1672" height="941" loading="lazy" decoding="async"></figure>${g.items.map(it=>`<details><summary>${it.title}${icon('plus', '+', 'plus')}</summary><p>${it.description}</p>${link('contact','Discuss your requirement','text-link')}</details>`).join('')}</section>`).join('')}</div></section>${cta()}`;
const about=`<section class="hero about-hero container">
${splitHeroHeading('About IECS','Engineering grounded<br>in <span class="accent">real work.</span>','Based in Bhosari, Pune, Industrial Engineering Control Services brings manufacturing and maintenance experience to industrial automation, machine building and plant engineering.',primaryLink('contact','Talk to our team'))}
<figure class="about-image">
  <picture>
    <source media="(max-width: 760px)" srcset="${versionedAsset('assets/generated/facility/manufacturing-floor-mobile.webp')}" width="960" height="540">
    <img src="assets/generated/facility/manufacturing-floor.webp" alt="Illustrated IECS workshop with a glass office, technicians, wall-side machinery and material racks" width="1672" height="941" fetchpriority="high">
  </picture>
</figure>
</section><section class="section container story"><p class="eyebrow">Our perspective</p><div><h2>The process comes first.<br>The solution follows.</h2><p>IECS was founded by an electrical engineer with 10+ years of experience in manufacturing, maintenance and engineering solutions. Our work focuses on the equipment and processes manufacturers use every day.</p><p>Our services span industrial automation, special-purpose and press machines, mechanical tooling and fixtures, testing setups, control panels and industrial electrical work. We also develop control software, traceability solutions and hydraulic and pneumatic system controls.</p><p>From process development and prototyping to complete machine building, fabrication, installation and commissioning, IECS supports the equipment lifecycle. Plant services include annual maintenance, machine relocation, pneumatic pipeline work, and lifting hoist and jib crane installation.</p></div></section>
<section class="section container facility-section" aria-labelledby="facility-title">
  <div class="section-heading compact"><h2 id="facility-title">Workshop facilities</h2></div>
  <div class="product-grid facility-grid">
    <figure>
      <img src="assets/generated/facility/tool-room.webp" alt="Illustrated tool room with a milling machine, lathe and central workbench" width="1200" height="900" loading="lazy" decoding="async">
      <figcaption>Tool room</figcaption>
    </figure>
    <figure>
      <img src="assets/generated/facility/fabrication-area.webp" alt="Illustrated fabrication area with a welding station, metal stock and a cut-off saw" width="1200" height="900" loading="lazy" decoding="async">
      <figcaption>Fabrication area</figcaption>
    </figure>
  </div>
</section>
${trustedPartners()}
<section aria-labelledby="how-we-work"><div class="section container"><div class="section-heading"><p class="eyebrow">How we work</p><h2 id="how-we-work">Considered decisions.<br>Practical outcomes.</h2></div>${processSteps()}</div><div class="section container values"><article><span class="mono">01 / Fit for purpose</span><h3>Your process sets the brief.</h3><p>Equipment and controls should respond to your actual production needs.</p></article><article><span class="mono">02 / People in mind</span><h3>Think beyond the machine.</h3><p>Operator access, reach and day-to-day use belong in the design conversation.</p></article><article><span class="mono">03 / Connected thinking</span><h3>Consider the whole system.</h3><p>Mechanical details, controls and maintenance need to work together.</p></article></div></section>${contactSection()}`;
const contact=`${intro('Contact','Let’s work on<br><span class="accent">what’s next.</span>','Call or email Prasad Bhole about your automation, machine-building, electrical or plant-support requirement.',callButton('Call Prasad Bhole'))}${contactSection()}`;
const dialog=`<dialog id="product-dialog" aria-labelledby="dialog-title"><button class="dialog-close" aria-label="Close product details">${icon('x', '×')}</button><div id="dialog-content"></div></dialog>`;
const workshopCard = {
  file: 'about',
  alt: 'Illustration of an industrial workshop with technicians and equipment',
};
const pages = {
 index: {title:'IECS — Industrial Engineering in Bhosari, Pune', description:'Industrial automation, custom machines, testing, electrical systems and plant support from IECS in Bhosari, Pune.', card:{file:'home', alt:heroImages.home.alt}, body:home},
 products: {title:'Industrial Machines, Tooling & Control Panels — IECS', description:'Explore IECS special-purpose and press machines, tooling, control panels, testing systems, conveyors and material-handling capabilities.', card:{file:'products', alt:heroImages.products.alt}, body:products},
 services: {title:'Industrial Engineering Services — IECS', description:'Explore PLC automation, machine building, fixtures, end-of-line testing, electrical work, plant maintenance and machine relocation from IECS in Pune.', card:{file:'services', alt:heroImages.services.alt}, body:services},
 about: {title:'About IECS — Industrial Engineering Control Services', description:'IECS in Bhosari, Pune was founded by an electrical engineer with 10+ years of manufacturing, maintenance and engineering experience.', card:workshopCard, body:about},
 contact: {title:'Contact Prasad Bhole — IECS, Bhosari, Pune', description:'Contact IECS at +91 9527380281 or iecs.control@gmail.com. S. No. 121, Sadguru Nagar, Kate Estate, Bhosari, Pune 411039.', card:workshopCard, body:contact}
};
const canonicalUrl = name => new URL(pageHref(name), origin).href;

function pageMetadata(name, page) {
  const canonical = canonicalUrl(name);
  const image = new URL(`assets/generated/social/${page.card.file}.jpg`, origin).href;
  const {title, description} = page;
  const meta = (attribute, values) => Object.entries(values).map(([key, value]) =>
    `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`).join('\n');

  return `<title>${escapeHtml(title)}</title>
<link rel="canonical" href="${escapeHtml(canonical)}">
${meta('name', {description})}
${meta('property', {
    'og:site_name': 'IECS',
    'og:type': 'website',
    'og:title': title,
    'og:description': description,
    'og:url': canonical,
    'og:image': image,
    'og:image:type': 'image/jpeg',
    'og:image:width': 1200,
    'og:image:height': 630,
    'og:image:alt': page.card.alt,
  })}
${meta('name', {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': page.card.alt,
  })}`;
}

for(const [name,page]of Object.entries(pages)){
const prefix=path.relative(path.dirname(name+'.html'),'.').split(path.sep).join('/')+(name.includes('/')?'/':'');
const html=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
${pageMetadata(name, page)}
<link rel="icon" href="assets/iecs-logo.svg" type="image/svg+xml"><link rel="preload" href="${manropeFont}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="css/typography.css"><link rel="stylesheet" href="css/components.css"><link rel="stylesheet" href="css/site.css"><script id="lucide-cdn" src="https://unpkg.com/lucide@1.87.0/dist/umd/lucide.min.js" async></script><script src="js/site.js" defer></script></head><body id="top">${header(page.parent||name)}<main id="main">${page.body}</main>${footer()}${name === 'index' ? dialog : ''}</body></html>`;
fs.mkdirSync(path.dirname(name+'.html'),{recursive:true});
fs.writeFileSync(`${name}.html`, html.replace(
  /((?:href|src)=")(?!#|https?:|mailto:|tel:|data:)([^"]+)/g,
  (_, attr, url) => attr + prefix + (url !== manropeFont && /^(?:assets|css|js)\//.test(url) ? versionedAsset(url) : url),
));
}
fs.writeFileSync('js/catalog.json',JSON.stringify(families,null,2)+'\n');
fs.writeFileSync('js/pages.json',JSON.stringify(Object.entries(pages).map(([name,p])=>({url:name+'.html',title:p.title,type:p.type||'main'})),null,2));
const sitemap = Object.keys(pages).map(name => `  <url><loc>${escapeHtml(canonicalUrl(name))}</loc></url>`).join('\n');
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap}
</urlset>
`);
fs.writeFileSync('robots.txt', `User-agent: *
Allow: /

Sitemap: ${new URL('sitemap.xml', origin).href}
`);
console.log(`Generated ${Object.keys(pages).length} pages and the catalogue data in the project root.`);
