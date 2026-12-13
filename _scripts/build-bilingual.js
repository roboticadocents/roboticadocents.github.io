#!/usr/bin/env node
'use strict';

/**
 * Composa la web bilingüe a partir de dos builds ja generats:
 *   /      -> valencià (build de `main`)
 *   /es/   -> castellà (build de la branca `traduccion-es`)
 *
 * Incorpora la compilació castellana al dist valencià acabat de generar.
 * build.js crida aquesta funció mentre manté el bloqueig de compilació.
 */
const fs = require('node:fs');
const path = require('node:path');
const { publishSpanishSimulator, movementSlugs } = require('./lib/localize-simulator');

// Les rutes i els slugs traduïts es mantenen a la branca castellana.
function translatedPath(page, legacy) {
  if (page === '/sim/muntatge-barrera/') return '/sim/montaje-barrera/';
  if (page === '/sim/muntatges-spike/') return '/sim/montajes-spike/';
  const [section, slug, ...rest] = page.split('/').filter(Boolean);
  if (!section) return '/';
  const category = legacy.routes[section] || legacy.catalogs[section] || section;
  const translated = legacy.slugs[category]?.[slug] || slug;
  return '/' + [category, translated, ...rest].filter(Boolean).join('/') + '/';
}

function sitePages(dir) {
  const pages = new Map();
  function visit(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('_')) visit(file);
      } else if (entry.name === 'index.html') {
        const html = fs.readFileSync(file, 'utf8');
        if (!html.includes('data-legacy-redirect=') && !/http-equiv=["']refresh["']/i.test(html)) {
          const route = '/' + path.relative(dir, folder).split(path.sep).filter(Boolean).join('/');
          pages.set(route === '/' ? route : route + '/', file);
        }
      }
    }
  }
  visit(dir);
  return pages;
}

function inject(file, target, { lang, equivalent, legacy }) {
  const otherLang = lang === 'ca' ? 'es' : 'ca';
  const label = lang === 'ca' ? 'Castellano' : 'Valencià';
  const current = `<strong aria-current="true">${lang === 'ca' ? 'VA' : 'ES'}</strong>`;
  const other = `<a href="${target}" hreflang="${otherLang}" lang="${otherLang}" aria-label="${label}" title="${label}">${otherLang === 'ca' ? 'VA' : 'ES'}</a>`;
  const parts = lang === 'ca' ? [current, other] : [other, current];
  const selector = '<div class="lang-switch" role="group" aria-label="Idioma">' + parts.join('<span aria-hidden="true">|</span>') + '</div>';
  const head = '<link rel="stylesheet" href="/_css/lang-switch.css">' +
    (equivalent ? `<link rel="alternate" hreflang="${otherLang}" href="${target}">` : '');
  let html = fs.readFileSync(file, 'utf8');
  if (lang === 'es') {
    // Els enllaços absoluts del Markdown (p. ex., exercicis del simulador) són locals a /es/.
    html = html.replace(/(\s(?:href|src|poster)=["'])\/(?!\/|es\/)/g, '$1/es/');
  }
  html = html.replace('</head>', head + '\n</head>');
  const insertion = html.includes('class="sim-topbar-end"') ? '<div class="sim-topbar-end">' : '</nav>';
  if (!html.includes(insertion)) throw new Error(`Capçalera desconeguda: ${file}`);
  html = html.replace(insertion, insertion === '</nav>' ? selector + insertion : insertion + selector);
  if (target === '/sim/' || target === '/es/sim/') {
    const pairs = Object.entries(legacy.slugs.actividad);
    const slugs = Object.fromEntries(lang === 'ca' ? pairs : pairs.map(([ca, es]) => [es, ca]));
    html = html.replace('</body>', `<script>{
      const link = document.querySelector('.lang-switch a');
      const url = new URL(link.href);
      url.search = location.search;
      const activity = url.searchParams.get('activity');
      const slugs = ${JSON.stringify(slugs)};
      if (Object.hasOwn(slugs, activity)) url.searchParams.set('activity', slugs[activity]);
      link.href = url.href;
    }</script></body>`);
  }
  fs.writeFileSync(file, html);
}

function compose(dist, spanishRoot) {
  const esDist = path.join(spanishRoot, 'dist');
  const legacy = JSON.parse(fs.readFileSync(path.join(spanishRoot, '_scripts/legacy-content-map.json'), 'utf8'));
  Object.assign(legacy.slugs.actividad, movementSlugs);
  const ca = sitePages(dist);
  const esOut = path.join(dist, 'es');
  fs.cpSync(esDist, esOut, { recursive: true });
  publishSpanishSimulator(dist, esOut, spanishRoot);
  const es = sitePages(esOut);
  if (!ca.has('/') || !es.has('/')) throw new Error('Falta la portada d’un dels dos idiomes.');
  const inverse = new Map();
  for (const [page, source] of ca) {
    const translated = translatedPath(page, legacy);
    const equivalent = es.has(translated);
    if (equivalent) {
      if (inverse.has(translated)) throw new Error(`Traducció duplicada: ${translated}`);
      inverse.set(translated, page);
    } else {
      console.warn(`Sense traducció castellana: ${page}`);
    }
    const target = equivalent ? '/es' + translated : '/es/';
    inject(source, target, { lang: 'ca', equivalent, legacy });
  }
  for (const [page, source] of es) {
    inject(source, inverse.get(page) || '/', {
      lang: 'es', equivalent: inverse.has(page), legacy
    });
  }
  console.log(`Web bilingüe: ${inverse.size} parelles, ${ca.size} pàgines VA i ${es.size} pàgines ES.`);
}

module.exports = { compose };
