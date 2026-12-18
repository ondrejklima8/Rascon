# Rascon Construction — projekt

## Co je to
Jednostránkový statický web (čisté HTML/CSS/JS, žádný framework ani build) pro stavební firmu RASCON Construction s.r.o. Verze 13.
Live: https://ondrejklima8.github.io/Rascon/ (GitHub Pages z větve `main`)

## Soubory
- `index.html` — celá stránka
- `style.css` — veškeré styly
- `main.js` — logika (úvodní animace, rotující slovo, karusel fotek, menu, přepínání jazyků, šipka nahoru/dolů)
- `languages.js` — překlady: cs, en, de, hu, pl, sv
- `assets/` — fotky realizací (webp v několika velikostech), loga klientů, font Geist (licence `OFL.txt`), logo `mark.svg`

## Sekce
Úvod (hero) · karusel fotek · O nás · Služby (Retail, Stavby, Demolice, Interiéry) · Realizace (galerie/seznam) · Klienti · Kontakt · patička · cookies

## Mobil (≤ 720 px)
- Bez spodní lišty a bez tlačítka pro zvětšení fotky; fotka se zvětší klepnutím.
- Vpravo dole jedna šipka: nahoře míří dolů a vede ke galerii, po 48 px posunu se otočí o 180° a vede nahoru.
- Vlevo dole ikona cookies.

## Pohyb
`?motion=off` v URL nebo systémové „omezit pohyb“ vypne animace.

## Kontakt firmy
- Tel: +420 739 316 574 · Email: info@rascon.cz
- Hlučkova 813/12, Praha 9 — Letňany, 199 00 · IČO 14280299 · DIČ CZ14280299
