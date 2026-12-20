// Seznam jazyků webu. Pořadí odpovídá jazykovému menu.
export const locales = ['cs', 'en', 'de', 'hu', 'pl', 'sv'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'cs';

export const localeInfo: Record<Locale, { label: string; name: string; hreflang: string; og: string }> = {
  cs: { label: 'CZ', name: 'Čeština', hreflang: 'cs', og: 'cs_CZ' },
  en: { label: 'EN', name: 'English', hreflang: 'en', og: 'en_GB' },
  de: { label: 'DE', name: 'Deutsch', hreflang: 'de', og: 'de_DE' },
  hu: { label: 'HU', name: 'Magyar', hreflang: 'hu', og: 'hu_HU' },
  pl: { label: 'PL', name: 'Polski', hreflang: 'pl', og: 'pl_PL' },
  sv: { label: 'SV', name: 'Svenska', hreflang: 'sv', og: 'sv_SE' },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}
