// Všechny odkazy a cesty k souborům skládejte přes tyto funkce.
// Díky tomu funguje web stejně v podadresáři /Rascon/ (GitHub Pages) i v kořeni domény (rascon.cz).

const rawBase = import.meta.env.BASE_URL || '/';
/** Podadresář webu, vždy začíná i končí lomítkem: "/Rascon/" nebo "/". */
export const base = ('/' + rawBase.replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');

/** Cesta k souboru ve složce public/, např. asset('assets/rascon.webp'). */
export function asset(path: string): string {
  return base + path.replace(/^\/+/, '');
}

/** Interní stránka: page('en/') → "/Rascon/en/". Prázdný řetězec = úvodní stránka. */
export function page(path = ''): string {
  const clean = path.replace(/^\/+/, '');
  return base + (clean && !clean.endsWith('/') && !clean.includes('#') ? clean + '/' : clean);
}

/** Absolutní adresa (pro canonical, hreflang, sitemap, Open Graph). */
export function absolute(path: string, site: URL | undefined): string {
  if (!site) throw new Error('V astro.config.mjs chybí "site" (proměnná SITE_URL).');
  return new URL(path, site).href;
}
