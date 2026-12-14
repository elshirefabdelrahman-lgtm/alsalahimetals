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
const about = { path:'/من-نحن/', name:'من نحن', h1:'عن الصلاحي لأعمال الحدادة', title:'من نحن | الصلاحي لأعمال الحديد في مكة', description:'تعرّف على الصلاحي لأعمال الحدادة في مكة المكرمة، وكيف تجهّز تفاصيل طلب تفصيل الأبواب والشبابيك والمظلات وغيرها.' };
const faq = { path:'/أسئلة-شائعة/', name:'أسئلة وأجوبة', h1:'أسئلة شائعة عن أعمال الحدادة في مكة', title:'أسئلة عن تفصيل وتركيب الحديد في مكة | الصلاحي', description:'إجابات عن المعلومات اللازمة للتسعير، والمقاسات الأولية، واختيار تصميم الأبواب والمظلات وطريقة إرسال الصور للصلاحي.' };
const pages = [home, hub, ...services, about, faq, contact];
const navigation = [home, hub, about, faq, contact];
const questions = [
  ['ماذا أرسل للحصول على تقدير أولي؟','اذكر نوع العمل وموقعه داخل مكة، وأرسل صورة واضحة والمقاسات التقريبية. إذا عندك صورة لتصميم أعجبك، أرفقها.'],
  ['هل المقاسات التقريبية تكفي للتفصيل؟','تكفي لبدء النقاش. قبل التفصيل، يلزم الاتفاق على المقاسات النهائية ومراجعة نقاط التثبيت ومساحة الحركة في الموقع.'],
  ['لماذا يختلف السعر لقطعتين لهما المقاس نفسه؟','الخامة وطريقة التثبيت والتشطيب وحالة الموقع تؤثر على التكلفة، حتى لو كان عرض القطعتين وارتفاعهما متطابقين.'],
  ['كيف أختار بين مظلة وبرجولة؟','ابدأ بالاستخدام: موقف سيارة أو جلسة خارجية. وضّح مساحة الظل المطلوبة وهل تحتاج تغطية أكبر أم تفضّل سقفًا يسمح بمرور بعض الضوء.']
];
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const url = path => new URL(path, origin || 'https://example.invalid').pathname;
const absolute = path => origin + url(path);
const hero = assets.find(image => image.category === 'غلاف');
const logo = assets.find(image => image.category === 'هوية');
const imgPath = image => url('/' + image.path);
const imageTag = (image, eager = false) => `<img src="${imgPath(image)}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const buttons = page => {
  const topic = page.category ? page.name : 'أعمال الحدادة';
  const message = `السلام عليكم، أريد الاستفسار عن ${topic} في مكة. موقع العمل: … والمقاسات التقريبية: …`;
  return `<div class="actions"><a class="button gold" href="tel:+966569690321">اتصل الآن</a><a class="button outline" href="https://wa.me/966569690321?text=${encodeURIComponent(message)}">واتساب</a></div>`;
};
const link = page => `<a href="${url(page.path)}">${esc(page.name)}</a>`;
const section = (title, markup) => `<section class="wrap section"><h2>${esc(title)}</h2>${markup}</section>`;
const locationBlock = () => section('موقع الصلاحي على الخريطة', `
  <p>شاهد الموقع في مكة المكرمة وافتح اتجاهات الوصول من مكانك.</p>
  <iframe class="location-map" title="موقع الصلاحي في مكة المكرمة على خرائط Google" src="https://maps.google.com/maps?q=21.4434339%2C39.8216352&amp;z=16&amp;output=embed" width="800" height="360" loading="lazy"></iframe>
  <div class="actions"><a class="button outline" href="https://www.google.com/maps/search/?api=1&amp;query=21.4434339%2C39.8216352" target="_blank" rel="noopener noreferrer">افتح الموقع على خرائط Google</a></div>`);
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
<body><a class="skip" href="#main">تخطّ إلى المحتوى</a><header><div class="wrap bar"><a class="brand" href="/"><img src="${imgPath(logo)}" alt="" width="48" height="48"><span>الصلاحي<small>أعمال الحدادة · مكة</small></span></a><nav class="desktop-nav" aria-label="التنقل الرئيسي">${navigation.map(link).join('')}</nav><details class="mobile-menu"><summary>القائمة</summary><nav aria-label="التنقل على الهاتف">${navigation.map(link).join('')}</nav></details></div></header>
<main id="main">${body}${page === home || page === contact ? locationBlock() : ''}</main><footer class="wrap footer"><strong>الصلاحي لأعمال الحدادة في مكة المكرمة</strong><nav aria-label="روابط التذييل">${navigation.map(link).join('')}</nav><a dir="ltr" href="tel:+966569690321">+966 56 969 0321</a></footer><aside class="dock" aria-label="تواصل سريع">${buttons(page)}</aside></body></html>`;
};
const heading = page => `<div class="wrap intro"><nav class="crumb" aria-label="مسار الصفحة">${link(home)} ${page.category ? ' / '+link(hub) : ''} / ${esc(page.name)}</nav><h1>${esc(page.h1)}</h1><p>${esc(page.intro || page.description)}</p>${buttons(page)}</div>`;
const answers = () => `<div class="answers">${questions.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const content = page => {
  if (page === home) return `<section class="hero">${imageTag(hero,true)}<div class="wrap hero-copy"><p class="eyebrow">أعمال حديد في مكة المكرمة</p><h1>${home.h1}</h1><p>من بوابة المدخل إلى مظلة الفناء، اختر الخدمة المناسبة واستعرض النماذج قبل التواصل.</p>${buttons(page)}</div></section>` + section('خدمات الصلاحي',cardGrid()) + section('من نحن', '<p>الصلاحي لأعمال الحديد في مكة. تصفّح خيارات الأبواب والشبابيك والدرابزين والمظلات قبل اختيار التصميم المناسب لموقعك.</p>' + link(about)) + section('أسئلة وأجوبة', answers() + link(faq)) + section('جهّز طلبك', '<p>أرسل نوع العمل وصورة الموقع والمقاسات التقريبية. إذا عندك تصميم معيّن، شارك صورته عند التواصل.</p>' + buttons(page));
  if (page === about) return heading(page) + section('من فكرة التصميم إلى طلب واضح', '<p>ابدأ بتحديد وظيفة القطعة: حماية نافذة، خصوصية فناء، أو تغطية موقف. بعدها قارن بين النماذج في قسم الخدمة، وأرسل صورة موقع التركيب والأبعاد المتاحة. وجود صورة للفتحة أو الأرضية يساعد على مناقشة نقاط التثبيت والتشطيب قبل الاتفاق.</p>' + link(hub));
  if (page === faq) return heading(page) + section('قبل طلب التسعير والتركيب', answers() + link(hub));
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
