// Builds the site that GitHub Pages publishes: a copy of redesign/ plus
//   - one copy of index.html per address (/air/, /explore/kenya/nairobi/, /about/ ...),
//     each with its own <base>, title, description and canonical link,
//   - redirect pages for the old sensors.africa addresses (/air/about, /air/city/nairobi ...),
//   - 404.html, the same page with an absolute <base>, for addresses not built yet,
//   - sitemap.xml.
//
//   SITE_URL=https://codeforafrica.github.io/sensors.AFRICA/ node .github/scripts/build-site.mjs redesign _site
//
// The page reads its own address and keeps it in step (see parseRoute and routeFor
// in index.html), so every copy is the same page; only the <head> differs.
// Run it after grafana-data.mjs: cities and countries come from data/live.json.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [src = 'redesign', out = '_site'] = process.argv.slice(2);
const SITE = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/*$/, '/') : '';
const BASE_PATH = SITE ? new URL(SITE).pathname : '/';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Same as slug() in index.html.
const slug = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const up = path => '../'.repeat(path.split('/').filter(Boolean).length) || './';

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

const page = readFileSync(join(src, 'index.html'), 'utf8');
for (const marker of ['<base href="./">', '<title>']) if (!page.includes(marker)) throw new Error(`index.html has no ${marker}`);

const liveFile = join(src, 'data/live.json');
const live = existsSync(liveFile) ? JSON.parse(readFileSync(liveFile, 'utf8')) : { cities: [] };
const cities = live.cities || [];
const updated = live.generatedAt ? live.generatedAt.slice(0, 10) : null;

// Measure names and descriptions, read from TYPES in index.html.
const measures = [...page.matchAll(/(\w+): \{ id: '(\w+)', name: '([^']+)'[\s\S]*?desc: '([^']+)'/g)].map(m => ({ id: m[2], name: m[3], desc: m[4] }));
if (measures.length < 5) throw new Error(`found ${measures.length} measures in index.html, expected 5`);

const HOME_DESC = 'sensors.AFRICA is a pan-African citizen science initiative that uses low-cost sensors to monitor air, sound and water pollution, giving citizens actionable, open data about their cities.';
const routes = [
  { path: '', title: 'sensors.AFRICA · Open citizen data', desc: HOME_DESC },
  ...measures.map(m => ({ path: m.id + '/', title: `${m.name} · sensors.AFRICA`, desc: m.desc })),
  { path: 'explore/', title: 'Explore data · sensors.AFRICA', desc: 'Every sensors.AFRICA sensor on one map, with the latest readings for each city.', live: true },
  { path: 'stories/', title: 'Stories · sensors.AFRICA', desc: 'Reporting that turns sensors.AFRICA readings into stories cities can act on.' },
  { path: 'about/', title: 'About · sensors.AFRICA', desc: HOME_DESC },
  { path: 'data/', title: 'Open data · sensors.AFRICA', desc: 'Every sensors.AFRICA reading, free to download, query and republish.' },
  { path: 'host-a-sensor/', title: 'Host a sensor · sensors.AFRICA', desc: 'Host a low-cost sensors.AFRICA sensor at your home, school or office.' },
];
const countries = [...new Set(cities.map(c => c.country).filter(Boolean))].sort();
for (const k of countries) routes.push({ path: `explore/${slug(k)}/`, title: `${k} · sensors.AFRICA`, desc: `Live readings from sensors.AFRICA's citizen sensors in ${k}.`, live: true });
for (const c of cities) routes.push({ path: `explore/${slug(c.country)}/${c.id}/`, title: `${c.name}, ${c.country} · sensors.AFRICA`, desc: `Live readings from sensors.AFRICA's citizen sensors in ${c.name}, ${c.country}.`, live: true });

const head = (base, r) => page
  .replace('<base href="./">', `<base href="${esc(base)}">`)
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>` +
    (r.desc ? `\n<meta name="description" content="${esc(r.desc)}">` : '') +
    (SITE && r.path != null ? `\n<link rel="canonical" href="${esc(SITE + r.path)}">` : ''));
const write = (path, html) => { mkdirSync(join(out, path), { recursive: true }); writeFileSync(join(out, path, 'index.html'), html); };

for (const r of routes) write(r.path, head(up(r.path), r));
writeFileSync(join(out, '404.html'), head(BASE_PATH, { title: routes[0].title }));

// Old sensors.africa addresses. Cities without sensors now go to their country, or to the map.
const built = new Set(routes.map(r => r.path));
const cityPath = id => { const c = cities.find(x => x.id === id); return c && `explore/${slug(c.country)}/${c.id}/`; };
const OLD_CITIES = { nairobi: 'kenya', nakuru: 'kenya', kisumu: 'kenya', lagos: 'nigeria', 'dar-es-salaam': 'tanzania', abuja: 'nigeria', ilorin: 'nigeria', maiduguri: 'nigeria', 'port-harcourt': 'nigeria', 'kano-city': 'nigeria', awka: 'nigeria' };
const redirects = { 'air/about/': 'about/', 'air/data/': 'data/', 'air/join-network/': 'host-a-sensor/', 'air/how-sensors-work/': 'air/', 'air/health-and-climate-impact/': 'air/' };
for (const [id, k] of Object.entries(OLD_CITIES)) {
  const country = `explore/${k}/`;
  redirects[`air/city/${id}/`] = cityPath(id === 'kano-city' ? 'kano' : id) || (built.has(country) ? country : 'explore/');
}
for (const [from, to] of Object.entries(redirects)) {
  if (built.has(from)) continue;
  const rel = up(from) + to;
  write(from, `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Moved · sensors.AFRICA</title>
<meta name="robots" content="noindex">
${SITE ? `<link rel="canonical" href="${esc(SITE + to)}">\n` : ''}<meta http-equiv="refresh" content="0; url=${esc(rel)}">
<script>location.replace(${JSON.stringify(rel)} + location.search + location.hash);</script>
</head>
<body><p>This page has moved to <a href="${esc(rel)}">${esc(to || 'the home page')}</a>.</p></body>
</html>
`);
}

if (SITE) writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <url><loc>${esc(SITE + r.path)}</loc>${r.live && updated ? `<lastmod>${updated}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);

console.log(`Built ${out}: ${routes.length} pages (${countries.length} countries, ${cities.length} cities), ${Object.keys(redirects).length} redirects${SITE ? ', sitemap.xml for ' + SITE : ', no sitemap (SITE_URL not set)'}`);
