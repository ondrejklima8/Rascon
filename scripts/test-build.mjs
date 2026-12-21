// Kontrola hotového webu ve složce dist/ (spouští `npm test` po sestavení):
// - existují všechny jazykové verze, mají správný jazyk, titulek, popis, canonical a hreflang,
// - všechny odkazy na soubory a interní stránky vedou na existující soubory,
// - sitemap.xml a robots.txt jsou na místě.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = ('/' + (process.env.BASE_PATH || '/Rascon/').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
const locales = ['cs', 'en', 'de', 'hu', 'pl', 'sv'];
const errors = [];
const fail = (msg) => errors.push(msg);

const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
})(dist);

for (const code of locales) {
  const file = join(dist, code === 'cs' ? '' : code, 'index.html');
  if (!existsSync(file)) { fail(`chybí úvodní stránka ${code}`); continue; }
  const html = readFileSync(file, 'utf8');
  if (!html.includes(`<html lang="${code}">`)) fail(`${code}: špatný atribut lang`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${code}: chybí <title>`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${code}: chybí meta description`);
  if (!/<link rel="canonical" href="https?:\/\/[^"]+"/.test(html)) fail(`${code}: chybí canonical`);
  const hreflangs = html.match(/rel="alternate" hreflang="/g) || [];
  if (hreflangs.length !== locales.length + 1) fail(`${code}: hreflang ${hreflangs.length} místo ${locales.length + 1}`);
  if (!html.includes('application/ld+json')) fail(`${code}: chybí strukturovaná data`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${code}: stránka má mít právě jeden <h1>`);
}

const toFile = (url) => {
  const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (!clean.startsWith(base)) return null;
  const rel = clean.slice(base.length);
  return join(dist, rel.endsWith('/') || rel === '' ? join(rel, 'index.html') : rel);
};
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const urls = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .concat([...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])));
  for (const url of urls) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(url)) continue;
    const target = toFile(url);
    if (!target) fail(`${file.replace(dist, '')}: odkaz mimo web nebo bez podadresáře ${base}: ${url}`);
    else if (!existsSync(target)) fail(`${file.replace(dist, '')}: neexistující soubor ${url}`);
  }
}

for (const f of ['sitemap.xml', 'robots.txt']) if (!existsSync(join(dist, f))) fail(`chybí ${f}`);
const sitemap = existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '';
if (process.env.NOINDEX !== 'true') for (const code of locales) if (!sitemap.includes(`hreflang="${code}"`)) fail(`sitemap: chybí jazyk ${code}`);
const site = process.env.SITE_URL;
if (sitemap && !sitemap.startsWith('<?xml') ) fail('sitemap: není XML');
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const u = new URL(loc);
  if (site && u.origin !== new URL(site).origin) fail(`sitemap: adresa mimo web ${loc}`);
  const target = toFile(u.pathname);
  if (!target || !existsSync(target)) fail(`sitemap: odkazuje na neexistující stránku ${loc}`);
}
if (!sitemap.includes('<loc>') && process.env.NOINDEX !== 'true') fail('sitemap: neobsahuje žádné stránky');
if (sitemap.includes('<loc>') && process.env.NOINDEX === 'true') fail('sitemap: testovací verze nemá posílat adresy');
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (process.env.NOINDEX === 'true') {
  // Testovací verze procházení nezakazuje, aby roboti viděli noindex v každé stránce.
  if (/Disallow: \/\s*$/m.test(robots)) fail('robots.txt: testovací verze nesmí zakázat procházení (roboti by neviděli noindex)');
  for (const f of htmlFiles) if (!/<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8'))) fail(`noindex: chybí v ${f}`);
} else {
  const m = robots.match(/^Sitemap: (\S+)$/m);
  if (!m) fail('robots.txt: chybí odkaz na sitemap');
  else if (!existsSync(toFile(new URL(m[1]).pathname) ?? '')) fail(`robots.txt: sitemap ${m[1]} neexistuje`);
  else if (site && new URL(m[1]).origin !== new URL(site).origin) fail(`robots.txt: sitemap na jiné doméně ${m[1]}`);
  if (/Disallow: \/\s*$/m.test(robots)) fail('robots.txt: produkční verze nesmí zakazovat indexaci');
  for (const f of htmlFiles) if (/<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8'))) fail(`noindex: veřejná stránka ${f} nesmí mít noindex`);
  // Produkční sestavení (vlastní doména): v SEO značkách nesmí zbýt adresy GitHub Pages ani náhledu.
  if (site && !site.includes('github.io')) for (const f of htmlFiles) {
    const head = readFileSync(f, 'utf8').split('</head>')[0];
    if (/github\.io|\/Rascon\/|\/nahled\//.test(head)) fail(`produkce: ${f} obsahuje v <head> adresu GitHub Pages nebo náhledu`);
  }
}

if (errors.length) { console.error('✗ Chyby:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`✓ Web v dist/ je v pořádku (${htmlFiles.length} stránek, podadresář ${base}).`);
