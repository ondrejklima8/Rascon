// Realizace na hlavní stránce: neměnné údaje, které nezávisí na jazyce.
// Texty (druh realizace, lokalita, popis, doba, rozsah) jsou v src/i18n/<jazyk>/index.ts pod klíčem `projects`.
// Neznámé údaje nevyplňuj: chybějící pole se na webu nezobrazí (žádné pomlčky ani prázdná místa).
// Nevymýšlej čísla. Plochu uváděj jen doloženou a jen pro rozsah naší dodávky, ne pro celý objekt.

export type ProjectId = 'ca' | 'hervis' | 'lagardere' | 'hamleys' | 'intersport' | 'centralMost' | 'centralBistro';

export interface HomeProject {
  id: ProjectId;
  /** Pořadí v poli photoAlts a v úvodní galerii (nemění se). */
  index: number;
  /** Název klienta tak, jak se zobrazí na kartě. */
  client: string;
  /** rascon = zakázka společnosti RASCON, team = zkušenost členů týmu před založením firmy (2022). */
  kind: 'rascon' | 'team';
  /** Zobrazit na kartě, čí je zakázka (nutné tam, kde by se dalo splést, např. Central Most 2020 / 2023). */
  showKind?: boolean;
  /** Rok realizace. */
  year?: number;
  /** Doložená plocha naší dodávky v m². */
  area?: number;
  /** Počet fotografií v detailu. Počítadlo se zobrazí jen u více než jedné. */
  photos: number;
}

export const homeProjects: HomeProject[] = [
  // 596 m² = celková plocha nové prodejny (zaokrouhleno), ne prodejní plocha (Ondřej 2026-12-21).
  { id: 'intersport', index: 4, client: 'INTERSPORT', kind: 'rascon', area: 596, photos: 1 },
  { id: 'lagardere', index: 2, client: 'Lagardère', kind: 'rascon', photos: 1 },
  { id: 'hamleys', index: 3, client: 'Hamleys', kind: 'rascon', photos: 1 },
  { id: 'hervis', index: 1, client: 'Hervis', kind: 'rascon', photos: 1 },
  { id: 'ca', index: 0, client: 'C&A', kind: 'rascon', photos: 1 },
  // Central Most: autorství (rascon) zůstává v datech, dovětek „Zakázka RASCONu“ se na kartě nezobrazuje (Ondřej 2026-12-21).
  { id: 'centralMost', index: 5, client: 'Central Most', kind: 'rascon', year: 2023, photos: 4 },
  { id: 'centralBistro', index: 6, client: 'Central Bistro', kind: 'team', showKind: true, year: 2020, photos: 10 },
];

export const projectById = Object.fromEntries(homeProjects.map((p) => [p.id, p])) as Record<ProjectId, HomeProject>;
