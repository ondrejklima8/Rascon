// Porovnání vzhledu: původní web (složka nebo adresa) × nová Astro verze.
// Použití:
//   npm run build && node scripts/screenshots.mjs --old http://localhost:8080/orig/ --new http://localhost:8080/Rascon/
// Výsledky (screenshoty a rozdílové obrázky) se uloží do ./screenshots/.
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'node:fs';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const oldBase = arg('old'); const newBase = arg('new');
const out = arg('out', 'screenshots');
const executablePath = arg('chrome', process.env.CHROME_PATH || '/usr/bin/google-chrome');
if (!oldBase || !newBase) { console.error('Zadejte --old a --new.'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
const langs = ['cs', 'en', 'de', 'hu', 'pl', 'sv'];
const only = arg('langs', 'cs,en').split(',');
const oldUrl = (l) => `${oldBase}?motion=off${l === 'cs' ? '' : `&lang=${l}`}`;
const newUrl = (l) => `${newBase}${l === 'cs' ? '' : `${l}/`}?motion=off`;

const browser = await chromium.launch({ executablePath, args: ['--hide-scrollbars'] });
const report = [];
for (const [device, vp] of Object.entries(viewports)) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1, reducedMotion: 'reduce' });
  // Okno s informací o cookies by zakrylo stránku; ve srovnávacích snímcích ho bereme jako potvrzené.
  await context.addInitScript(() => { try { localStorage.setItem('rascon-cookies-ok', '1'); } catch {} });
  for (const lang of langs.filter((l) => only.includes(l))) {
    const shots = {};
    for (const [which, url] of [['old', oldUrl(lang)], ['new', newUrl(lang)]]) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        // Načíst líně načítané obrázky a vrátit se nahoru.
        for (const img of document.images) img.loading = 'eager';
        for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        await Promise.race([Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.addEventListener('load', r); img.addEventListener('error', r); })))), new Promise((r) => setTimeout(r, 4000))]);
        scrollTo(0, 0); await document.fonts.ready; await new Promise((r) => setTimeout(r, 400));
      });
      const file = `${out}/${device}-${lang}-${which}.png`;
      await page.screenshot({ path: file, fullPage: true });
      shots[which] = file;
      if (errors.length) report.push(`${device} ${lang} ${which}: chyby v konzoli: ${errors.join(' | ')}`);
      await page.close();
    }
    const a = PNG.sync.read(fs.readFileSync(shots.old)); const b = PNG.sync.read(fs.readFileSync(shots.new));
    const width = Math.min(a.width, b.width), height = Math.min(a.height, b.height);
    const crop = (img) => { const c = new PNG({ width, height }); PNG.bitblt(img, c, 0, 0, width, height, 0, 0); return c; };
    const diff = new PNG({ width, height });
    const changed = pixelmatch(crop(a).data, crop(b).data, diff.data, width, height, { threshold: 0.1 });
    fs.writeFileSync(`${out}/${device}-${lang}-diff.png`, PNG.sync.write(diff));
    report.push(`${device} ${lang}: velikost původní ${a.width}×${a.height}, nová ${b.width}×${b.height}, odlišných pixelů ${changed} (${(changed / (width * height) * 100).toFixed(3)} %)`);
  }
  await context.close();
}
await browser.close();
fs.writeFileSync(`${out}/report.txt`, report.join('\n') + '\n');
console.log(report.join('\n'));
