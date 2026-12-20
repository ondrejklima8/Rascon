// Kontrola překladů před sestavením: každý jazyk musí mít stejnou strukturu jako čeština
// (stejné klíče, stejný počet položek v seznamech, žádné prázdné texty).
// Spouští se automaticky v `npm run build` a `npm run check`.
import { readdirSync } from 'node:fs';

const dir = new URL('../src/i18n/', import.meta.url);
const locales = ['cs', 'en', 'de', 'hu', 'pl', 'sv'];
const load = async (code) => (await import(new URL(`${code}/index.ts`, dir))).default;
const reference = await load('cs');
const errors = [];
// Části vět, které mohou být v některém jazyce prázdné kvůli slovosledu (např. maďarština začíná zvýrazněným slovem).
const mayBeEmpty = new Set(['t.claim[0]', 't.claim[2]']);

function compare(a, b, path, code) {
  if (typeof a === 'string') {
    if (typeof b !== 'string') errors.push(`${code}: ${path} má být text`);
    else if (!b.trim() && !mayBeEmpty.has(path)) errors.push(`${code}: ${path} je prázdné`);
    return;
  }
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return errors.push(`${code}: ${path} má být seznam`);
    if (a.length !== b.length) errors.push(`${code}: ${path} má ${b.length} položek místo ${a.length}`);
    a.forEach((item, i) => b[i] !== undefined && compare(item, b[i], `${path}[${i}]`, code));
    return;
  }
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return errors.push(`${code}: ${path} má být objekt`);
    for (const key of Object.keys(a)) {
      if (!(key in b)) errors.push(`${code}: chybí ${path}.${key}`);
      else compare(a[key], b[key], `${path}.${key}`, code);
    }
    for (const key of Object.keys(b)) if (!(key in a)) errors.push(`${code}: navíc ${path}.${key} (není v češtině)`);
  }
}

const folders = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const code of locales) if (!folders.includes(code)) errors.push(`chybí složka src/i18n/${code}/`);
for (const code of locales.slice(1)) compare(reference, await load(code), 't', code);

if (errors.length) {
  console.error('✗ Chyby v překladech:\n  ' + errors.join('\n  '));
  process.exit(1);
}
console.log(`✓ Překlady jsou úplné (${locales.join(', ')}).`);
