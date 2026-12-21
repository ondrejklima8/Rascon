# RASCON Construction — společná dokumentace pro AI asistenty

Tento soubor čtou **Claude** i **ChatGPT** (a kdokoli další, kdo na webu pracuje). Popisuje strukturu projektu, rozdělení práce a pravidla, aby na sebe změny navazovaly.

**Pravidla značky:** před každou prací na webu nebo obsahu si přečtěte [RASCON-AI.md](RASCON-AI.md) (RASCON Brand System 1.1: fakta, tón, barvy, typografie, rozhodnutí pro web). Podrobný manuál `01-Manual.pdf` má Ondřej; v repozitáři není kvůli velikosti. Náměty označené v manuálu „jen k vyzkoušení“ se připravují jako náhled a na web se zavádějí až po schválení.

## Rozdělení práce

| Claude (technika) | ChatGPT (kreativa) |
|---|---|
| Architektura, Astro a TypeScript | Kreativní směr, vizuální identita, UX/UI |
| Komponenty, datová struktura, překladový systém | Návrhy stránek, ilustrace a výkresy |
| Výkon, technické SEO, přístupnost | Animace a jejich choreografie |
| Testy, sestavení, nasazení, údržba | Marketingové texty a případové studie |

Kreativní změny dělejte v souborech označených níže jako **kreativní**. Technické soubory měňte jen po dohodě, jinak se změny přepíší nebo rozbijí sestavení.

## Technologie

- [Astro](https://astro.build) 7, statický výstup (`output: 'static'`) – výsledek je obyčejné HTML/CSS/JS ve složce `dist/`, server nepotřebuje Node.js.
- TypeScript pro architekturu (`src/i18n`, `src/utils`, `src/content.config.ts`). Skripty animací jsou čistý JavaScript (ES moduly), aby šly snadno upravovat.
- CSS bez frameworku, font Geist (lokálně), SVG a Canvas pro animace. Bez databáze, serveru, WordPressu i Three.js.

## Struktura

```
src/
├── components/
│   ├── layout/        Header, Footer, IntroScreen (úvodní logo), PageTools (cookies + šipka)
│   ├── sections/      sekce hlavní stránky: Hero, Showcase (karusel), About, Services, Projects, References, Contact
│   ├── animations/    ★ kreativní: výkresy a animace (každá ve vlastním souboru)
│   │   ├── BuildingModel.astro        výstavba budovy RASCON v úvodu
│   │   ├── RetailScene.astro          služba Retail
│   │   ├── OfficeScene.astro          služba Kanceláře (canvas, kreslí scripts/animations/office.js)
│   │   ├── DemolitionScene.astro      služba Demolice
│   │   └── milestones/                milníky v sekci O nás (4 výkresy)
│   ├── navigation/    LanguageDialog (jazykové menu), CookieDialog, Breadcrumbs
│   ├── ui/            Logo, PencilUnderline (ručně kreslené podtržení), AnswerCopy, ProjectDetailDialog
│   └── HomePage.astro  složení hlavní stránky
├── layouts/
│   ├── BaseLayout.astro      <head>, SEO, globální styly
│   ├── SubpageLayout.astro   rámec podstránek (hlavička, drobečková navigace, patička)
│   ├── ServiceLayout.astro   šablona podstránky služby
│   └── ProjectLayout.astro   šablona případové studie
├── content/           ★ kreativní: obsah podstránek (YAML)
│   ├── services/      retail.yaml, kancelare-a-prumyslove-prostory.yaml, demolice.yaml
│   └── projects/      intersport-teplice.yaml, central-most.yaml, …
├── content.config.ts  schéma (kontrola) obsahu služeb a realizací
├── i18n/
│   ├── cs/ en/ de/ hu/ pl/ sv/   ★ kreativní: texty v jednotlivých jazycích (index.ts)
│   ├── locales.ts     seznam jazyků
│   ├── routes.ts      lokalizované adresy (/sluzby/ × /en/services/ …)
│   ├── index.ts       pomocné funkce
│   └── client.ts      překlady pro skripty v prohlížeči
├── pages/             adresy webu: index.astro (čeština), [locale]/ (ostatní jazyky), [...path].astro (podstránky), sitemap.xml, robots.txt
├── scripts/
│   ├── main.js        logika hlavní stránky (slogan, menu, galerie, služby, přepínání jazyka)
│   ├── site.js        ovládání podstránek
│   ├── core/          motion.js (vypnutí pohybu), dom.js
│   └── animations/    ★ kreativní: assembly.js (přehrávač SVG výkresů), office.js, milestones.js
├── styles/            ★ kreativní: global.css importuje 01-…11-*.css (pořadí je důležité)
├── data/company.ts    firemní údaje (adresa, IČO, telefon, sociální sítě)
└── assets/fonts/      Geist + licence
public/assets/         fotografie a loga (kopírují se beze změny)
deploy/forpsi/         .htaccess pro FORPSI
scripts/               check-i18n.mjs, test-build.mjs, screenshots.mjs, deploy.sh (nasazení na FORPSI)
```

## Jak upravit animaci (příklad: kanceláře)

1. Kresba a časování jsou v `src/scripts/animations/office.js` (canvas), plátno je `src/components/animations/OfficeScene.astro`.
2. Přehrávání, opakování kliknutím a spuštění při doscrollování zajišťuje `playDrawing` v `src/scripts/main.js` – to není potřeba měnit.
3. Animace musí vracet objekt `{ paint(časVSekundách) → hotovo?, still() }`. Délku si určuje sama.
4. SVG výkresy (budova, Retail, Demolice) používají atributy `data-fit="začátek délka posunX posunY"` a `data-light="čas"`; délky scén jsou v `SCENE_LENGTH` v `scripts/animations/assembly.js`.
5. Respektujte `motionPreference` (`scripts/core/motion.js`): při „omezit pohyb“ se má zobrazit konečný stav.

Novou animaci přidejte jako nový soubor v `src/components/animations/` (+ případně skript v `src/scripts/animations/`) a vložte ji do sekce nebo šablony.

## Mobilní úvod (jen ≤ 720 px)
Budova se postaví (0–4,2 s) a hned potom se kóta pod základnou protáhne přes displej a vyjede s fotkou INTERSPORTU pod slogan; fotka budovu překryje (do 5,45 s). Bourání Ondřej zamítl. Logika `src/scripts/animations/hero-intro.js`, vzhled `src/styles/14-mobile-intro.css`, spouští třída `html.hero-build` z `BaseLayout.astro`. Galerie má od začátku konečnou výšku, krémový kryt ji jen překrývá, takže stránka nikdy neposkočí. Při posunu stránky úvod doběhne sám (Ondřejovo přání). Ovládání galerie ho ukončí plynulým doklouznutím fotky (0,55 s); změna šířky, skrytá karta nebo omezení pohybu okamžitě. Neopakuje se. Bez JavaScriptu a s omezeným pohybem je pod sloganem rovnou fotka. Desktop se nemění.

## Texty a jazyky

- Texty hlavní stránky: `src/i18n/<jazyk>/index.ts`. Čeština je vzor; každý jazyk musí mít **stejné klíče a stejný počet položek**. `npm run build` to kontroluje a při chybě skončí.
- Sekce O nás: `about.title` (nadpis na dvou řádcích) a `about.text` (odstavce). Odstavce se vykreslují ze seznamu při sestavení i při přepnutí jazyka, takže stačí upravit texty. Rozložení je v `src/styles/12-about.css` (notebook 37 % / 4 % / 59 %, tablet a telefon pod sebou).
- Adresy: čeština v kořeni (`/`), ostatní `/en/`, `/de/`, `/hu/`, `/pl/`, `/sv/`. Názvy sekcí v adrese se překládají v `src/i18n/routes.ts`.
- Zapamatovaný jazyk: po ručním přepnutí se volba uloží v prohlížeči (`localStorage` klíč `rascon-lang`, nic jiného). Česká hlavní stránka pak přesměruje na uložený jazyk (skript v `BaseLayout.astro`); adresy `/en/` apod. se vždy otevřou v daném jazyce. Text v okně cookies to popisuje.
- Na hlavní stránce přepne jazyk text bez načtení stránky a změní adresu; staré odkazy `?lang=en` fungují dál.
- Při přepnutí jazyka zůstává návštěvník na stejné podstránce (jazykové menu má pro každý jazyk adresu té samé stránky).
- Neměňte marketingové texty bez schválení (kreativní tým).

## Realizace na hlavní stránce

- Neměnné údaje (klient, rok, plocha v m², počet fotek, čí je zakázka) jsou v `src/data/projects.ts`. Texty v jazycích (druh realizace, lokalita, popis, doba realizace, rozsah dodávky) jsou v `src/i18n/<jazyk>/index.ts` pod `projects`.
- Popisek karty se skládá v pořadí **druh realizace · lokalita · rok** (`src/i18n/projects.ts`), u Central Most a Central Bistro navíc „Zakázka RASCONu“ / „Zkušenost týmu“. Chybějící údaje se vynechají bez pomlček. Plocha, doba a rozsah se zobrazí v detailu, jakmile se doplní.
- Počítadlo fotek se zobrazí jen u realizací s více fotkami (`photos` > 1).
- Central Bistro 2020 je zkušenost týmu před založením RASCONu, Central Most 2023 (toalety) je zakázka RASCONu. Toto rozlišení musí zůstat ve všech jazycích.

## Podstránky služeb a realizací

- Nová realizace = nový soubor `src/content/projects/<adresa>.yaml`. Šablona se nemění. Pole popisuje `src/content.config.ts`; všechny údaje kromě názvu jsou volitelné a nevyplněné se nezobrazí.
- `kind: rascon` = zakázka RASCONu, `kind: team` = předchozí zkušenost členů týmu.
- `status: draft` = koncept, na webu není. Náhled konceptů: `SHOW_DRAFTS=true npm run dev`.
- `status: published` vyžaduje texty ve všech šesti jazycích, jinak sestavení skončí chybou.
- Šablony `ServiceLayout` a `ProjectLayout` jsou zatím jen technický základ bez finálního designu.
- **Nevymýšlet** reference, hodnocení, certifikace ani údaje o zakázkách. Používat jen ověřená fakta.

## Spuštění a kontrola

```bash
npm install            # poprvé
npm run dev            # vývojový server na http://localhost:4321/Rascon/
npm run build          # kontrola překladů + sestavení do dist/
npm test               # překlady, typy, sestavení a kontrola výsledku (odkazy, SEO značky)
npm run screenshots -- --old <adresa předchozí verze> --new <adresa nové verze>   # porovnání vzhledu
```

Porovnání vzhledu před a po změně: sestavte předchozí verzi (např. `git worktree add ../rascon-pred main`, tam `npm ci && npm run build`), obě složky `dist/` zpřístupněte lokálním serverem (`npx http-server`) a spusťte `npm run screenshots`. Původní ručně psaný web před převodem na Astro je v gitu ve větvi `puvodni-web-v13`.

Parametry v URL: `?motion=off` vypne animace, `?sluzba=retail|stavby|demolice` otevře danou službu.

## Prostředí a nasazení

| Prostředí | Adresa | Sestavení | Jak se nasazuje |
|---|---|---|---|
| Vývojová verze | ondrejklima8.github.io/Rascon/ | `npm run build:pages` | automaticky po každé změně v main (`.github/workflows/pages.yml`) |
| Testovací (FORPSI) | např. test.rascon.cz | proměnné prostředí `staging` | `.github/workflows/deploy-forpsi.yml`, ručně (zatím nenastaveno) |
| Produkce (FORPSI) | rascon.cz | `npm run build:production` | stejný workflow, **zatím vypnuto** (DNS ani ostrý web se nemění) |

- Doménu a podadresář určují proměnné `SITE_URL` a `BASE_PATH` (žádná úprava kódu). Odkazy v kódu vždy přes `asset()` a `page()` z `src/utils/paths.ts`.
- `NOINDEX=true` zakáže indexaci (testovací prostředí): značka `noindex` ve stránkách a `Disallow: /` v robots.txt.
- `sitemap.xml` a `robots.txt` se generují při sestavení (`src/pages/`). Vyhledávače čtou robots.txt jen z kořene domény, takže na GitHub Pages (podadresář /Rascon/) se neuplatní; plně funguje až na rascon.cz. `npm test` kontroluje, že sitemap obsahuje jen existující stránky a robots.txt na ni správně odkazuje.
- Přístupy k FTP/SFTP jsou jen v GitHub Secrets prostředí `staging`/`production`, nikdy v kódu.
- Nasazení na FORPSI (`scripts/deploy.sh`, workflow „Nasazení na FORPSI“):
  - přenos jen šifrovaně (SFTP nebo FTPS s ověřením certifikátu), nejdřív nové soubory, pak HTML, nakonec smazání starých,
  - **před každým nahráním povinná záloha celého serveru**; když se nepovede, je prázdná nebo chybí heslo `BACKUP_PASSPHRASE`, nasazení se zastaví a server zůstane beze změny,
  - záloha se ukládá **zašifrovaná** (AES-256) jako artefakt GitHub Actions na 30 dní; bez hesla je nečitelná ani u veřejného repozitáře,
  - návrat: `mode: deploy` + `ref: deploy-<prostředí>-<datum>` (předchozí verze z gitu), nebo `mode: restore` + `backup_run: <číslo běhu>` (přesný původní stav serveru, např. starý web). Obojí ověřeno proti zkušebnímu SFTP i FTPS serveru.
- Přechod na rascon.cz (DNS, ostrý web) se dělá až na pokyn, ne automaticky.

## Pravidla

- Zachovat schválený vzhled: krémové pozadí, modrá, černobílá typografie, Geist, technické výkresy, kótovací čáry, logo a jeho proporce.
- Nové soubory a cesty vždy přes `src/utils/paths.ts` (funguje v podadresáři i v kořeni domény).
- Přístupnost WCAG 2.2 AA: popisky tlačítek, ovládání klávesnicí, `alt` u fotografií, respektovat „omezit pohyb“.
- Jedna stránka = jeden `<h1>`.
- Po změně spusťte `npm test`. Změny dělejte ve vlastní větvi a slučujte přes pull request.

## Podstránky služeb (Etapa 2)
- Adresy: `/sluzby/retail/`, `/sluzby/kancelare-a-prumyslove-prostory/`, `/sluzby/demolice/` (ostatní jazyky viz `slugs` v `src/content/services/*.yaml`; pole se nesmí jmenovat `slug`, Astro by ho vzalo jako id).
- Texty všech šesti jazyků jsou v YAML (čeština od kreativního týmu, ostatní překlady). Šablona `src/layouts/ServiceLayout.astro`, vzhled `src/styles/15-service-pages.css` (vše pod `.svc`).
- Výkres se šesti fázemi: `scripts/service-page.js`. Retail a Demolice = SVG `src/components/animations/service/*.svg` + `scripts/animations/shop-sequence.js` (postup.js od kreativního týmu, atributy `data-*` nesmí odstranit optimalizátor). Kanceláře = stejné plátno jako na hlavní stránce (`office.js`), časy fází v YAML `times`.
- Fázi vybírá čtenář (tlačítka, šipky, klik na výkres). Nic se nepřehrává samo, posun stránky se neblokuje, při omezeném pohybu se fáze mění hned.
- Hlavní stránka: v rozbalené službě odkaz „Více o …“ (`servicePage.more` v překladech). Při přepnutí jazyka bez načtení ho přepisuje `main.js`.
- Příběh přestavby INTERSPORT: `src/content/projects/intersport-teplice.yaml` (`caseStudy`), komponenta `src/components/case/CaseStudy.astro`, vzhled `16-case-study.css`.
