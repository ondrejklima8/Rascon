// @ts-check
import { defineConfig } from 'astro/config';

// Kam se web sestavuje, se řídí proměnnými prostředí, ne úpravou kódu:
//   SITE_URL  – adresa webu bez podadresáře (např. https://rascon.cz)
//   BASE_PATH – podadresář (např. /Rascon/ pro GitHub Pages, / pro rascon.cz)
// Výchozí hodnoty odpovídají současnému vývojovému webu na GitHub Pages.
const site = process.env.SITE_URL || 'https://ondrejklima8.github.io';
const base = process.env.BASE_PATH || '/Rascon/';
// Složka pro CSS/JS. Náhled ve větvi main (GitHub Pages s Jekyllem) nesmí mít složku začínající podtržítkem.
const assets = process.env.ASSETS_DIR || '_astro';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    assets,
    // Stejné chování jako původní web: CSS v samostatném souboru, ne vložené do HTML.
    inlineStylesheets: 'never',
  },
  // Zachovat bílé znaky v HTML přesně jako v původní ručně psané stránce.
  compressHTML: false,
  devToolbar: { enabled: false },
});
