// Sestavení popisků realizací. Používá ho hlavní stránka (Astro) i přepínání jazyka v prohlížeči.
import type { HomeProject } from '../data/projects';
import type { Dictionary } from './types';

type ProjectText = { type?: string; location?: string; duration?: string; scope?: string; text: string };

const NBSP = '\u00a0';

/** Popisek karty v pořadí: druh realizace · lokalita · rok · čí je zakázka. Chybějící údaje se vynechají. */
export function projectCaption(project: HomeProject, t: Dictionary): string {
  const text = (t.projects as Record<string, ProjectText>)[project.id];
  return [text.type, text.location, project.year, project.showKind ? t.projectKinds[project.kind] : undefined]
    .filter((part) => part !== undefined && part !== '')
    .join(NBSP + '· ');
}

/** Doplňující údaje do detailu (plocha, doba realizace, rozsah dodávky). Prázdný seznam = nic se nezobrazí. */
export function projectFacts(project: HomeProject, t: Dictionary, locale: string): string[] {
  const text = (t.projects as Record<string, ProjectText>)[project.id];
  const facts: string[] = [];
  if (project.area) facts.push(`${t.projectFacts.area} ${project.area.toLocaleString(locale)}${NBSP}m²`);
  if (text.duration) facts.push(`${t.projectFacts.duration} ${text.duration}`);
  if (text.scope) facts.push(`${t.projectFacts.scope}: ${text.scope}`);
  return facts;
}

export function projectText(project: HomeProject, t: Dictionary): string {
  return (t.projects as Record<string, ProjectText>)[project.id].text;
}
