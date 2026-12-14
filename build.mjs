import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8');
const config = JSON.parse(read('site.json'));
const origin = config.origin ? new URL(config.origin).origin : '';
if (origin && (!origin.startsWith('https://') || origin !== config.origin)) {
  throw new Error('site.json origin must be an HTTPS origin without a trailing slash');
}
const assets = JSON.parse(read('image-inventory.json')).filter(image => image.ready);
const services = config.services.map(([slug, name, category, intro]) => ({
  path: '/خدمات/' + slug + '/', name, category, intro, h1: name + ' في مكة',
  title: name + ' في مكة | الصلاحي', description: name + ' في مكة المكرمة من الصلاحي. ' + intro
}));
const home = { path:'/', name:'الرئيسية', title:'حداد مكة | الصلاحي لأعمال الحديد والحدادة', h1:'الصلاحي | حداد مكة', description:'الصلاحي لأعمال الحدادة في مكة المكرمة. أبواب وبوابات، شبابيك حديد، سلالم ودرابزين، مظلات وبرجولات وسواتر وهناجر. تواصل مباشرة بالاتصال أو واتساب.' };
const hub = { path:'/خدمات/', name:'الخدمات', h1:'خدمات الحدادة في مكة', title:'خدمات الحدادة في مكة | الصلاحي', description:'استعرض خدمات الصلاحي في مكة، من أبواب الحديد وحماية الشبابيك إلى المظلات والسواتر والهناجر، مع صور توضح الخيارات.' };
const contact = { path:'/تواصل/', name:'التواصل', h1:'تواصل مع الصلاحي في مكة', title:'اتصل بالصلاحي | حداد مكة واتساب', description:'اتصل بالصلاحي لأعمال الحدادة في مكة المكرمة أو أرسل عبر واتساب صورة الموقع والمقاسات التقريبية لمناقشة طلبك.' };
const pages = [home, hub, ...services, contact];
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const url = path => new URL(path, origin || 'https://example.invalid').pathname;
const absolute = path => origin + url(path);
const hero = assets.find(image => image.category === 'غلاف');
const logo = assets.find(image => image.category === 'هوية');
const imgPath = image => url('/' + image.path);
const imageTag = (image, eager = false) => `<img src="${imgPath(image)}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const buttons = `<div class="actions"><a class="button gold" href="tel:+966569690321">اتصل الآن</a><a class="button outline" href="https://wa.me/966569690321">واتساب</a></div>`;
const link = page => `<a href="${url(page.path)}">${esc(page.name)}</a>`;
const section = (title, markup) => `<section class="wrap section"><h2>${esc(title)}</h2>${markup}</section>`;
const business = { '@type':'HomeAndConstructionBusiness', name:'الصلاحي لأعمال الحدادة', telephone:'+966569690321', areaServed:{ '@type':'City',name:'مكة المكرمة' }, ...(origin ? { '@id':origin + '/#business', url:origin + '/', logo:absolute('/' + logo.path), image:absolute('/' + hero.path) } : {}) };
const schema = page => {
  const graph = [business];
  if (page.category) graph.push({ '@type':'Service', name:page.h1, description:page.intro, areaServed:business.areaServed, provider:origin ? {'@id':business['@id']} : business });
  if (origin && page === home) graph.push({ '@type':'WebSite', name:'الصلاحي', url:origin + '/', inLanguage:'ar-SA' });
  if (origin && page !== home && pages.includes(page)) graph.push({ '@type':'BreadcrumbList', itemListElement:[home,...(page.category ? [hub] : []),page].map((item,i)=>({ '@type':'ListItem',position:i+1,name:item.name,item:absolute(item.path) })) });
  return JSON.stringify({ '@context':'https://schema.org','@graph':graph }).replaceAll('<','\\u003c');
};
const cardGrid = () => `<div class="grid">${services.map(page=>`<a class="card" href="${url(page.path)}">${imageTag(assets.find(image=>image.category===page.category))}<h3>${esc(page.name)}</h3></a>`).join('')}</div>`;
const layout = (page, body) => {
  const social = page.category ? assets.find(image=>image.category===page.category) : hero;
  const indexed = pages.includes(page);
  return `<!doctype html>
<html lang="ar-SA" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title)}</title><meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${origin && indexed ? 'index,follow' : 'noindex,follow'}">
${origin && indexed ? `<link rel="canonical" href="${absolute(page.path)}"><meta property="og:url" content="${absolute(page.path)}">` : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="ar_SA"><meta property="og:site_name" content="الصلاحي">
<meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(page.title)}"><meta name="twitter:description" content="${esc(page.description)}">
${origin ? `<meta property="og:image" content="${absolute('/' + social.path)}"><meta name="twitter:image" content="${absolute('/' + social.path)}">` : ''}
<link rel="icon" href="${imgPath(logo)}" type="image/webp"><link rel="stylesheet" href="/style.css">
${indexed ? `<script type="application/ld+json">${schema(page)}</script>` : ''}</head>
<body><a class="skip" href="#main">تخطّ إلى المحتوى</a><header><div class="wrap bar"><a class="brand" href="/"><img src="${imgPath(logo)}" alt="" width="48" height="48"><span>الصلاحي<small>أعمال الحدادة · مكة</small></span></a><nav aria-label="التنقل الرئيسي">${[home,hub,contact].map(link).join('')}</nav></div></header>
<main id="main">${body}</main><footer class="wrap footer"><strong>الصلاحي لأعمال الحدادة في مكة المكرمة</strong><a dir="ltr" href="tel:+966569690321">+966 56 969 0321</a></footer><aside class="dock" aria-label="تواصل سريع">${buttons}</aside></body></html>`;
};
const heading = page => `<div class="wrap intro"><nav class="crumb" aria-label="مسار الصفحة">${link(home)} ${page.category ? ' / '+link(hub) : ''} / ${esc(page.name)}</nav><h1>${esc(page.h1)}</h1><p>${esc(page.intro || page.description)}</p>${buttons}</div>`;
const content = page => {
  if (page === home) return `<section class="hero">${imageTag(hero,true)}<div class="wrap hero-copy"><p class="eyebrow">أعمال حديد في مكة المكرمة</p><h1>${home.h1}</h1><p>من بوابة المدخل إلى مظلة الفناء، اختر الخدمة المناسبة واستعرض النماذج قبل التواصل.</p>${buttons}</div></section>` + section('خدمات الصلاحي',cardGrid()) + section('جهّز طلبك', '<p>أرسل نوع العمل وصورة الموقع والمقاسات التقريبية. إذا عندك تصميم معيّن، شارك صورته عند التواصل.</p>' + buttons);
  if (page === hub) return heading(page) + section('استعرض الخدمات',cardGrid());
  if (page === contact) return heading(page) + section('ماذا ترسل عند التواصل؟','<p>اذكر الخدمة المطلوبة، وموقع العمل داخل مكة، وأرفق صورة ومقاسات تقريبية إن توفرت.</p>');
  return heading(page) + section('نماذج للخيارات والتصاميم', `<div class="grid">${assets.filter(image=>image.category===page.category).map(image=>`<figure class="card">${imageTag(image)}<figcaption>${esc(image.alt)}</figcaption></figure>`).join('')}</div>`) + section('خدمات أخرى',`<div class="related">${services.filter(other=>other!==page).map(link).join('')}${link(contact)}</div>`);
};
const output = (path, data) => {
  const target = join(root,'dist',path);
  mkdirSync(dirname(target), {recursive:true});
  writeFileSync(target,data);
};
for (const page of pages) output(page.path.slice(1)+'index.html',layout(page,content(page)));
output('404.html',layout({title:'الصفحة غير موجودة | الصلاحي',description:'العودة إلى موقع الصلاحي.'},'<div class="wrap intro"><h1>الصفحة غير موجودة</h1><p><a href="/">العودة إلى الرئيسية</a></p></div>'));
output('style.css',read('style.css'));
for (const image of assets) {
  const target = join(root,'dist',image.path);
  mkdirSync(dirname(target), {recursive:true});
  copyFileSync(join(root,image.path),target);
}
output('robots.txt','User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: '+origin+'/sitemap.xml\n' : ''));
output('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + (origin ? pages.map(page=>`  <url><loc>${esc(absolute(page.path))}</loc></url>\n`).join('') : '') + '</urlset>\n');
console.log(`Built ${pages.length} pages and ${assets.length} images in dist.`);
