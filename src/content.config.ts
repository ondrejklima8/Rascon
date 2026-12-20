// Obsah podstránek služeb a realizací. Každá služba/realizace = jeden soubor YAML
// v src/content/services/ nebo src/content/projects/. Šablona se při přidání nového
// souboru nemění. Schéma níže obsah při sestavení kontroluje (chybějící povinné údaje = chyba).
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { locales } from './i18n/locales';

const localeEnum = z.enum(locales);
/** Text v jednotlivých jazycích. Čeština je povinná, ostatní se doplňují. */
const perLocale = <T extends z.ZodType>(item: T) => z.partialRecord(localeEnum, item);

const seo = z.object({ title: z.string().optional(), description: z.string().optional() }).optional();

const photo = z.object({
  /** Cesta k souboru ve složce public/, např. assets/intersport-teplice.webp */
  src: z.string(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: perLocale(z.string()).optional(),
});

/** Stav: draft = stránka se nepublikuje (lze zobrazit při SHOW_DRAFTS=true), published = je na webu. */
const status = z.enum(['draft', 'published']).default('draft');

const services = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/services' }),
  schema: z.object({
    status,
    order: z.number().int(),
    /** Pořadí služby v sekci Služby na hlavní stránce (0 Retail, 1 Kanceláře, 2 Demolice). */
    homeIndex: z.number().int().min(0).optional(),
    /** Vlastní adresa v jednotlivých jazycích (jinak se použije název souboru). */
    slug: perLocale(z.string().regex(/^[a-z0-9-]+$/)).optional(),
    /** Název komponenty interaktivního výkresu v src/components/animations/ (připravuje se). */
    animation: z.string().optional(),
    hero: photo.optional(),
    translations: perLocale(
      z.object({
        title: z.string(),
        intro: z.string().optional(),
        phases: z.array(z.object({ title: z.string(), text: z.string().optional() })).optional(),
        experience: z.array(z.string()).optional(),
        faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
        seo,
      }),
    ).refine((t) => !!t.cs, 'Chybí český text (translations.cs).'),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/projects' }),
  schema: z.object({
    status,
    order: z.number().int(),
    /** rascon = zakázka společnosti RASCON, team = předchozí zkušenost členů týmu. */
    kind: z.enum(['rascon', 'team']),
    client: z.string().optional(),
    location: z.string().optional(),
    year: z.number().int().min(1990).max(2100).optional(),
    /** Plocha v m². */
    area: z.number().positive().optional(),
    services: z.array(reference('services')).default([]),
    slug: perLocale(z.string().regex(/^[a-z0-9-]+$/)).optional(),
    /** Odkaz na zdroj/fotografa, pokud fotky nejsou naše. */
    credit: z.object({ name: z.string(), url: z.string().url() }).optional(),
    photos: z
      .object({ before: z.array(photo).default([]), during: z.array(photo).default([]), after: z.array(photo).default([]) })
      .default({ before: [], during: [], after: [] }),
    /** Název komponenty vlastní animace v src/components/animations/ (připravuje se). */
    animation: z.string().optional(),
    translations: perLocale(
      z.object({
        title: z.string(),
        /** Druh zakázky, např. „Propojení dvou jednotek“. */
        projectType: z.string().optional(),
        /** Doba realizace, např. „6 týdnů“. */
        duration: z.string().optional(),
        summary: z.string().optional(),
        initialState: z.string().optional(),
        brief: z.string().optional(),
        scope: z.array(z.string()).optional(),
        solution: z.string().optional(),
        result: z.string().optional(),
        seo,
      }),
    ).refine((t) => !!t.cs, 'Chybí český text (translations.cs).'),
  }),
});

export const collections = { services, projects };
