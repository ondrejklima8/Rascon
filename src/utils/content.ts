import { getCollection, type CollectionEntry } from 'astro:content';
import { locales, type Locale } from '../i18n/locales';

/** Koncepty (status: draft) se sestaví jen s proměnnou prostředí SHOW_DRAFTS=true. */
export const showDrafts = process.env.SHOW_DRAFTS === 'true';

type Entry = CollectionEntry<'services'> | CollectionEntry<'projects'>;

/**
 * Jazyky, ve kterých stránka vznikne. Publikovaná stránka musí mít všech šest jazyků,
 * jinak sestavení skončí chybou (kontrola chybějících překladů).
 */
export function entryLocales(entry: Entry): Locale[] {
  const available = locales.filter((code) => entry.data.translations[code]);
  if (entry.data.status === 'published' && available.length !== locales.length) {
    const missing = locales.filter((code) => !available.includes(code));
    throw new Error(`${entry.collection}/${entry.id}: publikovaná stránka nemá překlad do: ${missing.join(', ')}`);
  }
  return available;
}

export async function visibleEntries<C extends 'services' | 'projects'>(collection: C) {
  const all = (await getCollection(collection)) as CollectionEntry<C>[];
  return all
    .filter((entry) => entry.data.status === 'published' || showDrafts)
    .sort((a, b) => a.data.order - b.data.order);
}
