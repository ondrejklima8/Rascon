import cs from './cs/index.ts';
import en from './en/index.ts';
import de from './de/index.ts';
import hu from './hu/index.ts';
import pl from './pl/index.ts';
import sv from './sv/index.ts';
import type { Dictionary } from './types';
import type { Locale } from './locales';

export const dictionaries: Record<Locale, Dictionary> = { cs, en, de, hu, pl, sv };

export function useTranslations(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Zkušenosti týmu se počítají od roku 2008 (RASCON byl založen v roce 2022). */
export const experienceSince = 2008;
export const yearsOfExperience = () => String(new Date().getFullYear() - experienceSince);

/** Statistiky s dopočítaným počtem let. */
export function resolveStats(t: Dictionary): string[][] {
  return t.stats.map(([value, label]) => [value === '{yearsOfExperience}' ? yearsOfExperience() : value, label]);
}

/** Popisek projektu: před „ · “ pevná mezera, aby se oddělovač nezalomil na začátek řádku. */
export const caption = (text: string) => text.replaceAll(' · ', '\u00a0· ');

/** Titulek a popis úvodní stránky (shodné s původním webem). */
export function homeMeta(t: Dictionary) {
  return {
    // Titulek a popis pro vyhledávače (zadání SEO). Slogan „Stavíme na důvěře.“ zůstává na stránce.
    title: t.homeSeo.title,
    description: t.homeSeo.description,
  };
}
