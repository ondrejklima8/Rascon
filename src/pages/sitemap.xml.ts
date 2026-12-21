// XML sitemap se všemi jazykovými verzemi a odkazy hreflang mezi nimi.
import type { APIRoute } from 'astro';
import { localeInfo, locales, defaultLocale, type Locale } from '../i18n/locales';
import { alternatesFor, type Route } from '../i18n/routes';
import { visibleEntries, entryLocales } from '../utils/content';
import { page, absolute } from '../utils/paths';

export const GET: APIRoute = async ({ site }) => {
  const groups: Record<string, string>[] = [];
  // Testovací verze (NOINDEX=true) nemá do vyhledávačů posílat žádné adresy.
  const noindex = process.env.NOINDEX === 'true';
  const add = (route: Route, available: readonly Locale[] = locales) =>
    groups.push(alternatesFor(route, available) as Record<string, string>);
  if (!noindex) add({ type: 'home' });
  if (!noindex) for (const entry of await visibleEntries('services')) add({ type: 'service', id: entry.id, slug: entry.data.slugs }, entryLocales(entry));
  if (!noindex) for (const entry of await visibleEntries('projects')) add({ type: 'project', id: entry.id, slug: entry.data.slugs }, entryLocales(entry));

  const url = (path: string) => absolute(page(path), site);
  const body = groups
    .flatMap((alts) =>
      Object.values(alts).map((path) => {
        const links = Object.entries(alts)
          .map(([code, p]) => `    <xhtml:link rel="alternate" hreflang="${localeInfo[code as Locale].hreflang}" href="${url(p)}"/>`)
          .concat(alts[defaultLocale] !== undefined ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${url(alts[defaultLocale])}"/>`] : [])
          .join('\n');
        return `  <url>\n    <loc>${url(path)}</loc>\n${links}\n  </url>`;
      }),
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
