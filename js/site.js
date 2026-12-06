'use strict';
const siteRoot = new URL('../',document.currentScript.src);
const siteUrl = value => new URL(value,siteRoot).href;
function resolveDialogLinks(){document.querySelectorAll('#dialog-content [href],#dialog-content [src]').forEach(el=>{for(const attr of ['href','src'])if(el.hasAttribute(attr))el.setAttribute(attr,siteUrl(el.getAttribute(attr)));});}
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
function renderIcons(root = document) {
  window.lucide?.createIcons({ root, attrs: { 'stroke-width': 1.5 } });
}
$('#lucide-cdn').addEventListener('load', () => renderIcons(), { once: true });
renderIcons();
const menu = $('.menu-toggle');
const nav = $('#navigation');
const mobileNavigation = matchMedia('(max-width: 760px)');

function setMenuOpen(open) {
  nav.toggleAttribute('data-open', open);
  nav.inert = mobileNavigation.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
}

setMenuOpen(false);
menu.addEventListener('click', () => {
  setMenuOpen(!nav.hasAttribute('data-open'));
});
nav.addEventListener('click', event => {
  if (nav.hasAttribute('data-open') && event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (!nav.hasAttribute('data-open')) return;
  if (event.key === 'Escape') {
    setMenuOpen(false);
    menu.focus();
  }
  if (event.key !== 'Tab') return;
  const last = $$('a', nav).at(-1);
  if (event.shiftKey && document.activeElement === menu) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    menu.focus();
  }
});
mobileNavigation.addEventListener('change', () => setMenuOpen(false));

// Highlight the section at the current reading position.
const sectionLinks=$$('.service-index a, .catalog-index a');
if(sectionLinks.length){
 const indexedSections=sectionLinks.map(link=>document.getElementById(link.hash.slice(1)));
 let activeSection=null,indexFrame=0;
 function updateActiveSection(){
  indexFrame=0;
  const top=$('.site-header').getBoundingClientRect().bottom+16;
  const readingLine=top+(innerHeight-top)*.25;
  const visible=indexedSections.map(section=>({section,rect:section.getBoundingClientRect()})).filter(({rect})=>rect.bottom>top&&rect.top<innerHeight);
  const current=(visible.find(({rect})=>rect.top<=readingLine&&rect.bottom>readingLine)||visible[0])?.section.id||null;
  if(current===activeSection)return;
  activeSection=current;
  sectionLinks.forEach(link=>{
   if(link.hash==='#'+current)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  });
 }
 function scheduleIndexUpdate(){if(!indexFrame)indexFrame=requestAnimationFrame(updateActiveSection);}
 addEventListener('scroll',scheduleIndexUpdate,{passive:true});
 addEventListener('resize',scheduleIndexUpdate);
 if('ResizeObserver'in window){const observer=new ResizeObserver(scheduleIndexUpdate);indexedSections.forEach(section=>observer.observe(section));}
 updateActiveSection();
}
const dialog = $('#product-dialog');
const dialogContent = $('#dialog-content');
const dialogClose = $('.dialog-close');
let catalogPromise;
let opener;
let loadingProduct = false;

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function openProduct(id, button) {
  if (loadingProduct || dialog.open) return;
  loadingProduct = true;
  opener = button;
  button.disabled = true;

  try {
    catalogPromise ??= fetch(siteUrl('js/catalog.json'), { cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('Could not load catalogue');
        return response.json();
      })
      .catch(error => {
        catalogPromise = null;
        throw error;
      });
    const catalog = await catalogPromise;
    const f = catalog.find(family => family.id === id);
    if (!f) throw new Error('Unknown product family');
    dialogContent.innerHTML = `<div class="dialog-hero"><img src="assets/generated/${esc(f.image)}.webp" alt="Illustrative ${esc(f.name)} equipment" width="1448" height="1086"><div><p class="eyebrow">IECS / Equipment capability</p><h2 id="dialog-title">${esc(f.name)}</h2><p>${esc(f.desc)}</p><a class="text-link" href="contact.html"><span class="text-link-label">Discuss your application</span><i class="icon" data-lucide="arrow-up-right" aria-hidden="true">↗</i></a></div></div><div class="dialog-body"><h3>What we can develop</h3><div class="variant-grid">${f.variants.map(v=>`<article class="variant">${v.image && v.image !== `assets/generated/${f.image}.webp` ? `<img src="${esc(v.image)}" alt="${esc(v.imageAlt)}" loading="lazy" width="${v.imageWidth ?? 960}" height="${v.imageHeight ?? 720}">` : ''}<h4>${esc(v.name)}</h4><p>${esc(v.description)}</p><a class="text-link" href="contact.html"><span class="text-link-label">Enquire about this</span><i class="icon" data-lucide="arrow-up-right" aria-hidden="true">↗</i></a></article>`).join('')}</div><p class="dialog-note">Some images are illustrative. Final configuration and specifications are agreed for your application.</p></div>`;
  } catch {
    dialogContent.innerHTML = '<div class="dialog-error"><h2 id="dialog-title">The catalogue could not load.</h2><p>Please try again, or tell us what you need.</p><a class="text-link" href="contact.html"><span class="text-link-label">Start a conversation</span><i class="icon" data-lucide="arrow-up-right" aria-hidden="true">↗</i></a></div>';
  } finally {
    button.disabled = false;
    loadingProduct = false;
  }

  resolveDialogLinks();
  renderIcons(dialogContent);
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
  dialogClose.focus();
}

$$('[data-product]').forEach(button => {
  button.addEventListener('click', () => {
    openProduct(button.dataset.product, button);
  });
});
dialogClose?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  const outside = event.clientX < left || event.clientX > right ||
    event.clientY < top || event.clientY > bottom;
  if (outside) dialog.close();
});
dialog?.addEventListener('close', () => {
  if (dialog.open) return;
  document.body.classList.remove('dialog-open');
  opener?.focus({ preventScroll: true });
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: .08 });

  const sections = $$('.section-heading, .capability-row, .process-grid article, .values article');
  sections.forEach(section => observer.observe(section));
}
