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

/** Text s volitelným zvýrazněním: poslední znak nadpisu (tečka, otazník) se obarví. */
const block = z.object({ title: z.string(), text: z.array(z.string()) });

const services = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/services' }),
  schema: z.object({
    status,
    order: z.number().int(),
    /** Pořadí služby v sekci Služby na hlavní stránce (0 Retail, 1 Kanceláře, 2 Demolice). */
    homeIndex: z.number().int().min(0).optional(),
    /** Vlastní adresa v jednotlivých jazycích (jinak se použije název souboru). Pole se nesmí jmenovat „slug“, to by Astro použilo jako id položky. */
    slugs: perLocale(z.string().regex(/^[a-z0-9-]+$/)).optional(),
    /** Interaktivní výkres postupu: retail / office / demolition (src/scripts/service-page.js). */
    animation: z.enum(['retail', 'office', 'demolition']).optional(),
    /** Poloha výkresu pro fáze 01–06 (u retailu a demolic poloha sestavy, u kanceláří sekundy). */
    times: z.array(z.number()).length(6).optional(),
    /** Úvodní obrázek: fotografie, nebo ilustrační řez (illustration: office-section). */
    hero: photo.extend({ position: z.string().optional() }).optional(),
    heroIllustration: z.enum(['office-section']).optional(),
    /** Odkaz na zdroj úvodní fotografie, pokud není naše. */
    credit: z.object({ name: z.string(), url: z.string().url() }).optional(),
    /** Příběh pod výkresem: dvojice fotek (duo), čtyři fotky toalet (grid) nebo jedna fotka (photo). */
    story: z
      .object({
        layout: z.enum(['duo', 'grid', 'photo']),
        photos: z.array(photo).min(1),
        /** Odkaz na zdroj (např. Central Most). */
        source: z.object({ name: z.string(), url: z.string().url(), year: z.number().int().optional() }).optional(),
        /** Realizace s podrobnou případovou studií (odkaz „Příběh přestavby“). */
        project: z.string().optional(),
      })
      .optional(),
    /** Odkaz na další službu dole na stránce. */
    next: z.string().optional(),
    translations: perLocale(
      z.object({
        title: z.string(),
        /** Velký nadpis na dva řádky, druhý řádek je modře. */
        heading: z.tuple([z.string(), z.string()]).optional(),
        lead: z.string().optional(),
        intro: z.string().optional(),
        heroAlt: z.string().optional(),
        heroCaption: z.string().optional(),
        /** Otázka a odpověď mezi úvodem a postupem (kanceláře: akustika, demolice: rozsah Shell & Core). */
        agreement: block.optional(),
        process: z.string().optional(),
        phases: z.array(z.object({ title: z.string(), text: z.string().optional() })).optional(),
        story: block.extend({ label: z.string(), captions: z.array(z.string()).default([]), link: z.string().optional() }).optional(),
        experience: z.array(z.string()).optional(),
        faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
        next: z.object({ question: z.string(), label: z.string() }).optional(),
        /** Výzva v kontaktu dole (nadpis a krátký pokyn). */
        contact: z.object({ title: z.string(), text: z.string() }).optional(),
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
    slugs: perLocale(z.string().regex(/^[a-z0-9-]+$/)).optional(),
    /** Odkaz na zdroj/fotografa, pokud fotky nejsou naše. */
    credit: z.object({ name: z.string(), url: z.string().url() }).optional(),
    photos: z
      .object({ before: z.array(photo).default([]), during: z.array(photo).default([]), after: z.array(photo).default([]) })
      .default({ before: [], during: [], after: [] }),
    /** Název komponenty vlastní animace v src/components/animations/ (připravuje se). */
    animation: z.string().optional(),
    /** Vlastní podoba případové studie (schéma s přepínačem Před / Během / Po). */
    caseStudy: z.enum(['intersport-teplice']).optional(),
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
        /** Texty případové studie (ProjectLayout → CaseStudy). */
        caseStudy: z
          .object({
            heading: z.tuple([z.string(), z.string()]),
            lead: z.string(),
            place: z.string(),
            caption: z.string(),
            process: z.string(),
            steps: z.array(z.object({ label: z.string(), title: z.string(), text: z.string() })).length(3),
            note: z.string(),
            schematic: z.object({ alt: z.string(), original: z.string(), unitA: z.string(), unitB: z.string(), joined: z.string(), floors: z.tuple([z.string(), z.string()]) }),
            proof: z.object({ label: z.string(), title: z.string(), text: z.string(), captions: z.array(z.string()) }),
            contact: z.object({ title: z.string(), text: z.string() }),
          })
          .optional(),
        seo,
      }),
    ).refine((t) => !!t.cs, 'Chybí český text (translations.cs).'),
  }),
});

export const collections = { services, projects };
