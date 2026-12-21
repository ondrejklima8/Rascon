// Lokalizované adresy. Čeština je v kořeni (/), ostatní jazyky mají předponu (/en/, /de/ …).
// Názvy sekcí v adrese (sluzby, realizace …) se překládají zde; adresu konkrétní
// služby nebo realizace lze pro jazyk přepsat polem `slugs` v jejím souboru v src/content/.
import { defaultLocale, locales, type Locale } from './locales';

export const sectionSlugs = {
  services: { cs: 'sluzby', en: 'services', de: 'leistungen', hu: 'szolgaltatasok', pl: 'uslugi', sv: 'tjanster' },
  projects: { cs: 'realizace', en: 'projects', de: 'projekte', hu: 'projektek', pl: 'realizacje', sv: 'projekt' },
  privacy: { cs: 'ochrana-osobnich-udaju', en: 'privacy', de: 'datenschutz', hu: 'adatvedelem', pl: 'polityka-prywatnosci', sv: 'integritet' },
  cookies: { cs: 'cookies', en: 'cookies', de: 'cookies', hu: 'sutik', pl: 'cookies', sv: 'kakor' },
} satisfies Record<string, Record<Locale, string>>;

export type Route =
  | { type: 'home' }
  | { type: 'service' | 'project'; id: string; slug?: Partial<Record<Locale, string>> }
  | { type: 'privacy' | 'cookies' };

/** Cesta stránky bez podadresáře webu, např. "en/services/retail/" (úvod češtiny = ""). */
export function routePath(locale: Locale, route: Route): string {
  const prefix = locale === defaultLocale ? '' : `${locale}/`;
  switch (route.type) {
    case 'home':
      return prefix;
    case 'service':
      return `${prefix}${sectionSlugs.services[locale]}/${route.slug?.[locale] ?? route.id}/`;
    case 'project':
      return `${prefix}${sectionSlugs.projects[locale]}/${route.slug?.[locale] ?? route.id}/`;
    default:
      return `${prefix}${sectionSlugs[route.type][locale]}/`;
  }
}

/** Cesty téže stránky ve všech jazycích (pro hreflang a přepínač jazyka). */
export function alternatesFor(route: Route, available: readonly Locale[] = locales): Record<Locale, string> {
  return Object.fromEntries(available.map((code) => [code, routePath(code, route)])) as Record<Locale, string>;
}
