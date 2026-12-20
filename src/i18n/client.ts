// Překlady pro skripty v prohlížeči (přepnutí jazyka bez načtení stránky).
// Tvar objektů odpovídá původnímu languages.js, aby se skripty nemusely přepisovat.
import { dictionaries, resolveStats } from './index';
import { locales, type Locale } from './locales';
import type { Dictionary } from './types';

type Legacy = Omit<Dictionary, 'stats'> & { stats: string[][] };
const build = <T>(pick: (t: Dictionary, code: Locale) => T) =>
  Object.fromEntries(locales.map((code) => [code, pick(dictionaries[code], code)])) as Record<Locale, T>;

export const translations = build<Legacy>((t) => ({ ...t, stats: resolveStats(t) }));
export const privacyCopy = build((t) => t.privacy);
export const photoAlts = build((t) => t.photoAlts);
export const albumText = build((t) => t.albums);
export const animationNames = build((t) => t.animation);
export const clientTitles = build((t) => t.clients);
export const officeLabels = build((t) => t.office);
