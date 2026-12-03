// Static site generator for the E-RAIL website.
// Usage:  node src/build.mjs   → writes the finished site to ./dist
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { company, routes, serviceMeta, t } from './content.mjs';
import { imprint, privacy } from './legal.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const LANGS = ['de', 'en', 'tr'];
const YEAR = 2026;
const V = Date.now().toString(36); // cache-busting for css/js

// ── helpers ────────────────────────────────────────────────────────────────
const url = (lang, key) => `/${lang}/${routes[lang][key] ? routes[lang][key] + '/' : ''}`;
const abs = (lang, key) => company.domain + url(lang, key);
const img = (name) => `/assets/img/${name}.webp`;
const fmt = (lang, n) => n.toLocaleString(lang === 'en' ? 'en-GB' : lang === 'tr' ? 'tr-TR' : 'de-DE');
const pad = (i) => String(i + 1).padStart(2, '0');

const icon = {
  arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowDown: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  mail: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/></svg>',
  pin: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  clock: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  ext: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  globe: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  linkedin: '<svg class="i i--fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.84-2.05 3.8-2.05 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.84 0-2.12 1.43-2.12 2.9V21H9z"/></svg>',
};

// The E-RAIL symbol (geometry from the master artwork, 510 × 122 units).
const symbolPaths = '<rect x="109" y="0" width="293" height="26"/><rect x="109" y="48" width="293" height="26"/><rect x="109" y="96" width="293" height="26"/><path d="M0,0H95V26H27V48H95V74H27V96H95V122H0Z"/><path d="M510,0H416V26H484V48H416V74H484V96H416V122H510Z"/>';
const symbol = (cls = '') => `<svg class="${cls}" viewBox="0 0 510 122" aria-hidden="true">${symbolPaths}</svg>`;
const marks = '<span class="marks" aria-hidden="true"><i></i><i></i><i></i></span>';

const eyebrow = (text, light = false) => `<p class="eyebrow${light ? ' eyebrow--light' : ''}">${marks}${text}</p>`;

// ── shared layout ────────────────────────────────────────────────────────────
function head(lang, key, title, description, { noindex = false, image = 'hsr-line' } = {}) {
  const L = t[lang];
  const alternates = key
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${t[l].htmlLang}" href="${abs(l, key)}">`).join('\n  ') +
      `\n  <link rel="alternate" hreflang="x-default" href="${abs('de', key)}">`
    : '';
  const jsonld = key === 'home' ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization', name: 'E-RAIL', legalName: company.legalName,
    url: company.domain, logo: company.domain + '/assets/logo/logo.svg', email: company.germany.email,
    parentOrganization: { '@type': 'Organization', name: 'Emreray A.Ş.', url: company.turkey.web },
    address: { '@type': 'PostalAddress', streetAddress: company.germany.street, addressLocality: company.germany.city, addressCountry: 'DE' },
  })}</script>` : '';
  return `<!doctype html>
<html lang="${L.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}
  <meta name="theme-color" content="#063D52">
  ${key ? `<link rel="canonical" href="${abs(lang, key)}">` : ''}
  ${alternates}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="E-RAIL">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${L.locale}">
  <meta property="og:image" content="${company.domain}${img(image)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/styles.css?v=${V}">
  <script>document.documentElement.classList.add('js')</script>
  <script src="/assets/js/main.js?v=${V}" defer></script>
  ${jsonld}
</head>`;
}

function langSwitch(lang, key, cls = '') {
  return `<div class="lang ${cls}" role="group" aria-label="${t[lang].nav.lang}">
    ${LANGS.map((l) => `<a href="${key ? url(l, key) : `/${l}/`}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''} title="${t[l].langName}">${l.toUpperCase()}</a>`).join('')}
  </div>`;
}

function header(lang, key) {
  const N = t[lang].nav;
  const items = ['home', 'services', 'about', 'contact'];
  const link = (k) => `<a href="${url(lang, k)}"${k === key ? ' aria-current="page"' : ''}>${N[k]}</a>`;
  return `<a class="skip" href="#main">${N.skip}</a>
<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="hdr__logo" href="${url(lang, 'home')}" aria-label="E-RAIL – ${N.home}">
      <img class="logo-on-dark" src="/assets/logo/logo-horizontal-reverse.svg" alt="E-RAIL – ${t[lang].endorsement}" width="210" height="34">
      <img class="logo-on-light" src="/assets/logo/logo-horizontal.svg" alt="" aria-hidden="true" width="210" height="34">
    </a>
    <nav class="hdr__nav" aria-label="${N.menu}">${items.map(link).join('')}</nav>
    <div class="hdr__end">
      ${langSwitch(lang, key)}
      <a class="btn btn--sm btn--amber hdr__cta" href="${url(lang, 'contact')}">${N.cta}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${N.menu}" data-burger><span></span><span></span></button>
    </div>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="wrap menu__in" aria-label="${N.menu}">
      ${items.map((k, i) => `<a href="${url(lang, k)}"${k === key ? ' aria-current="page"' : ''}><small>${pad(i)}</small>${N[k]}</a>`).join('')}
      <div class="menu__foot">${langSwitch(lang, key, 'lang--big')}<a class="btn btn--amber" href="${url(lang, 'contact')}">${N.cta} ${icon.arrow}</a></div>
    </nav>
  </div>
</header>`;
}

function ctaBand(lang) {
  const C = t[lang].cta;
  return `<section class="cta">
  <div class="cta__sym" aria-hidden="true">${symbol()}</div>
  <div class="wrap cta__in reveal">
    <div>
      ${eyebrow(C.eyebrow, true)}
      <h2 class="h2">${C.title}</h2>
      <p class="cta__text">${C.text}</p>
    </div>
    <div class="cta__actions">
      <a class="btn btn--amber btn--lg" href="${url(lang, 'contact')}">${C.button} ${icon.arrow}</a>
      <a class="cta__mail" href="mailto:${company.germany.email}">${icon.mail}${company.germany.email}</a>
    </div>
  </div>
</section>`;
}

function footer(lang, key) {
  const L = t[lang], F = L.footer;
  return `<footer class="ftr">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        <img src="/assets/logo/logo-reverse.svg" alt="E-RAIL – ${L.endorsement}" width="180" height="106">
        <p>${F.claim}</p>
      </div>
      <div>
        <h3>${F.sitemap}</h3>
        <ul>${['home', 'services', 'about', 'contact'].map((k) => `<li><a href="${url(lang, k)}">${L.nav[k]}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>${F.servicesTitle}</h3>
        <ul>${L.services.map((s, i) => `<li><a href="${url(lang, 'services')}#${serviceMeta[i].id}">${s.nav}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>${F.contactTitle}</h3>
        <ul class="ftr__contact">
          <li><a href="mailto:${company.germany.email}">${icon.mail}${company.germany.email}</a></li>
          <li><a href="tel:${company.germany.phone.replace(/\s/g, '')}">${icon.phone}${company.germany.phone}</a></li>
          <li><a href="${company.turkey.web}" rel="noopener" target="_blank">${icon.globe}${F.group}</a></li>
          <li><a href="${company.linkedin}" rel="noopener" target="_blank">${icon.linkedin}LinkedIn</a></li>
        </ul>
      </div>
    </div>
    <div class="ftr__bottom">
      <p>© ${YEAR} ${company.legalName} · ${L.endorsement}</p>
      <nav aria-label="Legal"><a href="${url(lang, 'imprint')}">${F.imprint}</a><a href="${url(lang, 'privacy')}">${F.privacy}</a></nav>
      ${langSwitch(lang, key)}
    </div>
  </div>
</footer>`;
}

const page = (lang, key, title, desc, body, opts = {}) =>
  `${head(lang, key, title, desc, opts)}
<body class="${opts.bodyClass || ''}">
${header(lang, key)}
<main id="main">
${body}
</main>
${footer(lang, key)}
</body>
</html>`;

function pageHero(lang, eyebrowText, h1, lead, image) {
  return `<section class="phero">
  <img class="phero__bg" src="${img(image)}" alt="" fetchpriority="high">
  <div class="phero__shade"></div>
  <div class="phero__sym" aria-hidden="true">${symbol()}</div>
  <div class="wrap phero__in">
    ${eyebrow(eyebrowText, true)}
    <h1 class="h1">${h1}</h1>
    ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
  </div>
</section>`;
}

const sectionHead = (eb, title, lead = '', { light = false, center = false } = {}) => `<div class="shead${center ? ' shead--center' : ''} reveal">
  ${eyebrow(eb, light)}
  <h2 class="h2">${title}</h2>
  ${lead ? `<p class="shead__lead">${lead}</p>` : ''}
</div>`;

// ── pages ─────────────────────────────────────────────────────────────────
function home(lang) {
  const L = t[lang], H = L.home, C = L.common;
  const body = `
<section class="hero">
  <video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="${img('hsr-line')}" data-hero-video aria-hidden="true">
    <source src="/assets/video/hero.mp4" type="video/mp4">
  </video>
  <div class="hero__shade"></div>
  <div class="hero__pattern" aria-hidden="true"></div>
  <div class="wrap hero__in">
    <p class="hero__eyebrow"><span class="amber-bar"></span>${H.eyebrow}</p>
    <h1 class="hero__h1"><span>${H.h1[0]}</span> <span>${H.h1[1]}</span></h1>
    <p class="hero__lead">${H.lead}</p>
    <div class="hero__actions">
      <a class="btn btn--amber btn--lg" href="${url(lang, 'services')}">${H.ctaPrimary} ${icon.arrow}</a>
      <a class="btn btn--ghost btn--lg" href="${url(lang, 'contact')}">${H.ctaSecondary}</a>
    </div>
  </div>
  <div class="hero__rail">
    <div class="wrap hero__rail-in">
      ${H.disciplines.map((d, i) => `<a href="${url(lang, 'services')}#${serviceMeta[i].id}"><small>${pad(i)}</small>${d}</a>`).join('')}
    </div>
  </div>
</section>

<section class="section intro">
  <div class="wrap intro__grid">
    <div class="intro__media reveal">
      <img src="${img('catenary-mast')}" alt="" loading="lazy" class="intro__img1">
      <img src="${img('track-works')}" alt="" loading="lazy" class="intro__img2">
      <div class="intro__badge"><b>${YEAR - 1994}+</b><span>${H.badge}</span></div>
    </div>
    <div class="intro__text reveal">
      ${eyebrow(H.introEyebrow)}
      <h2 class="h2">${H.introTitle[0]}<br><span class="steel">${H.introTitle[1]}</span></h2>
      <p class="lead">${H.introP1}</p>
      <p>${H.introP2}</p>
      <a class="link" href="${url(lang, 'about')}">${C.aboutLink} ${icon.arrow}</a>
    </div>
  </div>
</section>

${dataSection(lang)}

<section class="section">
  <div class="wrap">
    <div class="shead-row">
      ${sectionHead(H.servicesEyebrow, H.servicesTitle)}
      <a class="link reveal" href="${url(lang, 'services')}">${C.allServices} ${icon.arrow}</a>
    </div>
    <div class="cards">
      ${L.services.map((s, i) => `<a class="card reveal" href="${url(lang, 'services')}#${serviceMeta[i].id}">
        <div class="card__img"><img src="${img(serviceMeta[i].img)}" alt="" loading="lazy"></div>
        <div class="card__body">
          <small class="card__no">${pad(i)}</small>
          <h3>${s.title}</h3>
          <p>${s.short}</p>
          <span class="card__more">${C.more} ${icon.arrow}</span>
        </div>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section section--mist">
  <div class="wrap">
    ${sectionHead(H.valuesEyebrow, H.valuesTitle)}
    <div class="values">
      ${L.values.map((v, i) => `<div class="value reveal">
        <span class="value__sq value__sq--${i}"></span>
        <small>${pad(i)}</small>
        <h3>${v.title}</h3>
        <p>${v.text}</p>
      </div>`).join('')}
    </div>
  </div>
</section>

${ctaBand(lang)}`;
  return page(lang, 'home', H.title, H.description, body, { bodyClass: 'is-home' });
}

function services(lang) {
  const L = t[lang], P = L.servicesPage, C = L.common;
  const body = `
${pageHero(lang, P.eyebrow, P.h1, P.lead, 'catenary-portal')}
<nav class="subnav" aria-label="${P.eyebrow}" data-subnav>
  <div class="wrap subnav__in">
    ${L.services.map((s, i) => `<a href="#${serviceMeta[i].id}"><small>${pad(i)}</small>${s.nav}</a>`).join('')}
  </div>
</nav>
${L.services.map((s, i) => `<section class="svc${i % 2 ? ' svc--flip' : ''}" id="${serviceMeta[i].id}">
  <div class="wrap svc__grid">
    <div class="svc__media reveal">
      <img class="svc__img" src="${img(serviceMeta[i].img)}" alt="" loading="lazy">
      <img class="svc__img2" src="${img(serviceMeta[i].alt2)}" alt="" loading="lazy">
      <span class="svc__no" aria-hidden="true">${pad(i)}</span>
    </div>
    <div class="svc__text reveal">
      ${eyebrow(s.tagline)}
      <h2 class="h2">${s.title}</h2>
      <p class="lead">${s.lead}</p>
      <p>${s.body}</p>
      <h3 class="svc__scope-t">${C.scope}</h3>
      <ul class="scope">${s.scope.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </div>
</section>`).join('')}
<section class="section section--navy">
  <div class="numbers__pattern" aria-hidden="true"></div>
  <div class="wrap">
    ${sectionHead(P.processEyebrow, P.processTitle, '', { light: true })}
    <ol class="process">
      ${P.process.map((p, i) => `<li class="reveal"><small>${pad(i)}</small><h3>${p.title}</h3><p>${p.text}</p></li>`).join('')}
    </ol>
  </div>
</section>
${ctaBand(lang)}`;
  return page(lang, 'services', P.title, P.description, body, { image: 'catenary-portal' });
}

function about(lang) {
  const L = t[lang], A = L.aboutPage, H = L.home;
  const body = `
${pageHero(lang, A.eyebrow, A.h1, A.lead, 'track-snow')}
<section class="section">
  <div class="wrap story">
    <div class="story__text reveal">
      ${eyebrow(A.storyEyebrow)}
      <h2 class="h2">${A.storyTitle}</h2>
      ${A.story.map((p, i) => `<p${i === 0 ? ' class="lead"' : ''}>${p}</p>`).join('')}
    </div>
    <figure class="quote reveal">
      <span class="quote__mark" aria-hidden="true">“</span>
      <blockquote>${A.quote}</blockquote>
      <figcaption>${A.quoteBy}</figcaption>
    </figure>
  </div>
</section>

<section class="section section--mist">
  <div class="wrap name">
    <div class="name__logo reveal">
      <img src="/assets/logo/logo.svg" alt="E-RAIL – ${L.endorsement}" width="420" height="248" loading="lazy">
    </div>
    <div class="reveal">
      <h2 class="h2">${H.introTitle[0]}<br><span class="steel">${H.introTitle[1]}</span></h2>
      <p>${H.introP2}</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead(A.groupEyebrow, A.groupTitle)}
    <div class="facts">
      ${A.groupFacts.map((f) => `<div class="fact reveal"><b>${f.k}</b><p>${f.v}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="vm">
  <img class="vm__bg" src="${img('catenary-mast')}" alt="" loading="lazy">
  <div class="vm__shade"></div>
  <div class="wrap vm__grid">
    <div class="vm__item reveal">${eyebrow(A.visionEyebrow, true)}<p>${A.vision}</p></div>
    <div class="vm__item reveal">${eyebrow(A.missionEyebrow, true)}<p>${A.mission}</p></div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead(H.valuesEyebrow, H.valuesTitle)}
    <div class="values">
      ${L.values.map((v, i) => `<div class="value reveal"><span class="value__sq value__sq--${i}"></span><small>${pad(i)}</small><h3>${v.title}</h3><p>${v.text}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section--mist">
  <div class="wrap timeline-wrap">
    ${sectionHead(A.timelineEyebrow, A.timelineTitle)}
    <ol class="timeline">
      ${A.timeline.map((x, i, arr) => `<li class="reveal${i === arr.length - 1 ? ' is-now' : ''}"><b>${x.year}</b><p>${x.text}</p></li>`).join('')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap certs-wrap">
    ${sectionHead(A.certsEyebrow, A.certsTitle)}
    <div class="certs">
      ${A.certs.map((c) => `<div class="cert reveal">${symbol('cert__sym')}<b>${c.code}</b><span>${c.label}</span></div>`).join('')}
    </div>
    <p class="refs__note">${A.certsNote}</p>
  </div>
</section>
${ctaBand(lang)}`;
  return page(lang, 'about', A.title, A.description, body, { image: 'track-snow' });
}

function contact(lang) {
  const L = t[lang], P = L.contactPage, C = L.common, g = company.germany, tr = company.turkey;
  const topics = [...L.services.map((s) => s.nav), P.fields.other];
  const body = `
${pageHero(lang, P.eyebrow, P.h1, P.lead, 'curve-line')}
<section class="section">
  <div class="wrap contact">
    <form class="form reveal" novalidate data-form data-to="${g.email}" data-subject="${P.subject}">
      <h2 class="h3">${P.formTitle}</h2>
      <div class="form__row">
        <label class="field"><span>${P.fields.name}</span><input name="name" autocomplete="name" required data-err="${P.errors.name}"></label>
        <label class="field"><span>${P.fields.company}</span><input name="company" autocomplete="organization"></label>
      </div>
      <div class="form__row">
        <label class="field"><span>${P.fields.email}</span><input name="email" type="email" autocomplete="email" required data-err="${P.errors.email}"></label>
        <label class="field"><span>${P.fields.phone}</span><input name="phone" type="tel" autocomplete="tel"></label>
      </div>
      <label class="field"><span>${P.fields.topic}</span>
        <select name="topic"><option value="">${P.fields.choose}</option>${topics.map((x) => `<option>${x}</option>`).join('')}</select>
      </label>
      <label class="field"><span>${P.fields.message}</span><textarea name="message" rows="6" required minlength="10" data-err="${P.errors.message}"></textarea></label>
      <label class="check"><input type="checkbox" name="consent" required data-err="${P.errors.consent}"><span>${P.consent.replace('{privacy}', url(lang, 'privacy'))}</span></label>
      <div class="form__foot">
        <small>${P.required}</small>
        <button class="btn btn--navy btn--lg" type="submit">${P.send} ${icon.arrow}</button>
      </div>
      <p class="form__ok" role="status" hidden>${P.sent}</p>
    </form>

    <div class="offices">
      <div class="office reveal">
        <div class="office__head"><span class="flag flag--de" aria-hidden="true"></span><h2 class="h3">${P.germanyTitle}</h2></div>
        <p class="office__name">${P.germanyLabel}</p>
        <ul class="office__list">
          <li>${icon.pin}<span>${g.street}<br>${g.city}</span></li>
          <li>${icon.phone}<a href="tel:${g.phone.replace(/\s/g, '')}">${g.phone}</a></li>
          <li>${icon.mail}<a href="mailto:${g.email}">${g.email}</a></li>
          <li>${icon.clock}<span>${P.hours}</span></li>
        </ul>
      </div>

      <div class="office office--tr reveal">
        <div class="office__head"><span class="flag flag--tr" aria-hidden="true"></span><h2 class="h3">${P.turkeyTitle}</h2></div>
        <p class="office__sub">${P.turkeyLead}</p>
        ${tr.offices.map((o) => `<div class="office__block">
          <p class="office__name">${P.offices[o.key]}</p>
          <ul class="office__list">
            <li>${icon.pin}<span>${o.address.join('<br>')}</span></li>
          </ul>
          <a class="link link--sm" href="${o.map}" target="_blank" rel="noopener">${P.map} ${icon.ext}</a>
        </div>`).join('')}
        <ul class="office__list office__list--top">
          <li>${icon.phone}<a href="tel:${tr.phoneHref}">${tr.phone}</a></li>
          <li>${icon.mail}<a href="mailto:${tr.email}">${tr.email}</a></li>
          <li>${icon.globe}<a href="${tr.web}" target="_blank" rel="noopener">www.emreray.com</a></li>
        </ul>
      </div>
    </div>
  </div>
</section>`;
  return page(lang, 'contact', P.title, P.description, body, { image: 'curve-line' });
}

function legal(lang, key, P, html) {
  const body = `
<section class="lhero"><div class="wrap">${eyebrow('E-RAIL')}<h1 class="h1">${P.h1}</h1></div></section>
<section class="section section--tight"><div class="wrap"><div class="legal">${html}</div></div></section>`;
  return page(lang, key, P.title, P.description, body, { bodyClass: 'is-solid' });
}

function notFound() {
  const L = t.de, N = L.notFound;
  const body = `<section class="nf"><div class="wrap">${symbol('nf__sym')}<h1 class="h1">${N.h1}</h1><p>${N.text}</p>
  <p class="nf__langs"><a class="btn btn--navy" href="/de/">${N.back}</a> <a class="link" href="/en/">${t.en.notFound.back}</a> <a class="link" href="/tr/">${t.tr.notFound.back}</a></p></div></section>`;
  return page('de', null, N.title, N.text, body, { noindex: true, bodyClass: 'is-solid' });
}

// Emreray Group figures as charts (data-viz section on the home page).
function dataSection(lang) {
  const L = t[lang], H = L.home, D = H.charts, C = L.common;
  const n = (v) => fmt(lang, v);
  const pct = (v) => (lang === 'tr' ? `%${v}` : lang === 'de' ? `${v} %` : `${v}%`);
  const conv = 2679, hsr = 811, total = conv + hsr, p1 = 20000, p2 = 6000, share = 80, from = 1994, now = 2026;
  const seg = (cls, val, max, label, tip) =>
    `<span class="bar__seg ${cls}" style="--w:${((val / max) * 100).toFixed(2)}%" tabindex="0" data-tip="${label}: ${tip}" aria-label="${label}: ${tip}"></span>`;
  const legend = (items) => `<ul class="bar__legend">${items.map(([cls, label, val]) =>
    `<li><i class="${cls}"></i><span>${label}</span><b>${val}</b></li>`).join('')}</ul>`;
  const ticks = (vals, max, unit) => `<div class="bar__ticks" aria-hidden="true">${vals.map((v) =>
    `<span style="left:${(v / max) * 100}%">${n(v)}${unit}</span>`).join('')}</div>`;
  const big = (v, unit, pre = '') => `<b class="dv__v">${pre ? `<small>${pre}</small>` : ''}<span data-count="${v}" data-locale="${lang}">${n(v)}</span><small>${unit}</small></b>`;
  const rows = [
    [`${D.track} – ${D.conv}`, `${n(conv)} km`], [`${D.track} – ${D.hsr}`, `${n(hsr)} km`], [D.track, `${n(total)} km`],
    [D.share, `${D.approx} ${pct(share)}`], [`${D.prod} – ${D.plant1}`, `${n(p1)} m²`], [`${D.prod} – ${D.plant2}`, `${n(p2)} m²`],
    [D.years, `${now - from}+ (${from}–${now})`],
  ];
  return `<section class="numbers">
  <div class="numbers__pattern" aria-hidden="true"></div>
  <div class="wrap">
    ${sectionHead(H.numbersEyebrow, H.numbersTitle, D.lead, { light: true })}
    <div class="dv">
      <figure class="dv__card dv__card--wide reveal">
        <figcaption class="dv__t">${D.track}</figcaption>
        ${big(total, ' km')}
        <div class="bar bar--lg" role="img" aria-label="${D.track}: ${D.conv} ${n(conv)} km, ${D.hsr} ${n(hsr)} km">
          ${seg('c-1', conv, total, D.conv, `${n(conv)} km`)}${seg('c-2', hsr, total, D.hsr, `${n(hsr)} km`)}
        </div>
        ${ticks([0, 1000, 2000, 3000], total, '')}
        ${legend([['c-1', D.conv, `${n(conv)} km · ${pct(Math.round((conv / total) * 100))}`], ['c-2', D.hsr, `${n(hsr)} km · ${pct(Math.round((hsr / total) * 100))}`]])}
      </figure>
      <figure class="dv__card reveal">
        <figcaption class="dv__t">${D.share}</figcaption>
        <b class="dv__v"><small>${D.approx}</small>${lang === 'tr' ? `<small>%</small><span data-count="${share}" data-locale="${lang}">${share}</span>` : `<span data-count="${share}" data-locale="${lang}">${share}</span><small>${lang === 'de' ? ' %' : '%'}</small>`}</b>
        <div class="bar" role="img" aria-label="${D.share}: ${D.approx} ${pct(share)}">
          ${seg('c-2', share, 100, 'Emreray', `${D.approx} ${pct(share)}`)}${seg('c-0', 100 - share, 100, D.shareOther, `${D.approx} ${pct(100 - share)}`)}
        </div>
        ${legend([['c-2', 'Emreray', pct(share)], ['c-0', D.shareOther, pct(100 - share)]])}
      </figure>
      <figure class="dv__card reveal">
        <figcaption class="dv__t">${D.prod}</figcaption>
        ${big(p1 + p2, ' m²')}
        <div class="bar" role="img" aria-label="${D.prod}: ${D.plant1} ${n(p1)} m², ${D.plant2} ${n(p2)} m²">
          ${seg('c-1', p1, p1 + p2, D.plant1, `${n(p1)} m²`)}${seg('c-3', p2, p1 + p2, D.plant2, `${n(p2)} m²`)}
        </div>
        ${legend([['c-1', D.plant1, `${n(p1)} m²`], ['c-3', D.plant2, `${n(p2)} m²`]])}
      </figure>
      <figure class="dv__card reveal">
        <figcaption class="dv__t">${D.years}</figcaption>
        ${big(now - from, '', '')}
        <div class="years" role="img" aria-label="${D.since} – ${D.now}">
          <span class="years__line"></span>
          <span class="years__pt years__pt--a"></span><span class="years__pt years__pt--b"></span>
        </div>
        <div class="years__lbl"><span>${from}<small>${D.since}</small></span><span>${now}<small>${D.now}</small></span></div>
      </figure>
    </div>
    <table class="sr-only"><caption>${D.table}</caption><thead><tr><th>${D.colItem}</th><th>${D.colValue}</th></tr></thead>
      <tbody>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>
    <p class="numbers__note">${C.groupNote}</p>
  </div>
</section>`;
}

// Root page: always German. (Vercel also redirects / → /de/ server-side.)
function rootRedirect() {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>E-RAIL – Tochterunternehmen von Emreray</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=/de/">
<link rel="canonical" href="${abs('de', 'home')}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>location.replace('/de/');</script>
<style>body{margin:0;background:#063D52}</style>
</head>
<body><p style="font-family:sans-serif;color:#fff;padding:2rem"><a style="color:#fff" href="/de/">E-RAIL</a></p></body>
</html>`;
}

// Track pattern (rows of bars) derived from the symbol: bar 26, gap 22, joint 14.
function trackPattern(fill, opacity) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const W = 1200, rows = 12;
  let out = '';
  for (let r = 0; r < rows; r++) {
    const y = r * 48;
    let x = -Math.round(rnd() * 120);
    while (x < W) {
      const len = 80 + Math.round(rnd() * 360);
      const x0 = Math.max(0, x), x1 = Math.min(W, x + len);
      if (x1 > x0) out += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="26"/>`;
      x += len + 14;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${rows * 48}" viewBox="0 0 ${W} ${rows * 48}"><g fill="${fill}" fill-opacity="${opacity}">${out}</g></svg>`;
}

// ── write ───────────────────────────────────────────────────────────────────
function write(path, content) {
  const full = join(DIST, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const lang of LANGS) {
  const L = t[lang];
  write(`${lang}/index.html`, home(lang));
  write(`${lang}/${routes[lang].services}/index.html`, services(lang));
  write(`${lang}/${routes[lang].about}/index.html`, about(lang));
  write(`${lang}/${routes[lang].contact}/index.html`, contact(lang));
  write(`${lang}/${routes[lang].imprint}/index.html`, legal(lang, 'imprint', L.imprintPage, imprint(lang, company, url(lang, 'privacy'))));
  write(`${lang}/${routes[lang].privacy}/index.html`, legal(lang, 'privacy', L.privacyPage, privacy(lang, company)));
}
write('index.html', rootRedirect());
write('404.html', notFound());

// assets
cpSync(join(ROOT, 'src/assets/img'), join(DIST, 'assets/img'), { recursive: true });
cpSync(join(ROOT, 'src/assets/fonts'), join(DIST, 'assets/fonts'), { recursive: true });
cpSync(join(ROOT, 'src/assets/logo'), join(DIST, 'assets/logo'), { recursive: true });
cpSync(join(ROOT, 'src/assets/hero.mp4'), join(DIST, 'assets/video/hero.mp4'));
write('assets/css/styles.css', readFileSync(join(ROOT, 'src/styles.css'), 'utf8'));
write('assets/js/main.js', readFileSync(join(ROOT, 'src/main.js'), 'utf8'));
write('assets/img/pattern-steel.svg', trackPattern('#7795AD', 0.16));
write('assets/img/pattern-mist.svg', trackPattern('#063D52', 0.05));
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#063D52"/><g transform="translate(8 26.3) scale(0.0941)" fill="#7795AD">${symbolPaths}</g></svg>`);

// SEO files
const keys = ['home', 'services', 'about', 'contact', 'imprint', 'privacy'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.flatMap((l) => keys.map((k) => `  <url><loc>${abs(l, k)}</loc>${LANGS.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${abs(a, k)}"/>`).join('')}</url>`)).join('\n')}
</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${company.domain}/sitemap.xml\n`);

console.log(`✓ Built ${LANGS.length * keys.length + 2} pages → dist/`);
