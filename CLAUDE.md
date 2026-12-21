# Rascon Construction — web

Společná dokumentace (struktura, spouštění, testy, nasazení, rozdělení práce s ChatGPT) je v **[AGENTS.md](AGENTS.md)**. Čti ji jako první.

Pravidla značky (RASCON Brand System 1.1) jsou v **[RASCON-AI.md](RASCON-AI.md)**. Respektuj je při každé práci na webu: fakta, tón, názvy služeb, barvy a typografii. Nevymýšlej chybějící údaje o firmě, zakázkách ani klientech. Náměty „jen k vyzkoušení“ připrav jen jako náhled.

## Stručně
- Astro 7 + TypeScript, statický výstup do `dist/` (bez Node.js na serveru). Hosting: GitHub Pages `/Rascon/` (vývoj), FORPSI `rascon.cz` (produkce, zatím neaktivní).
- Hlavní stránka v 6 jazycích: `/`, `/en/`, `/de/`, `/hu/`, `/pl/`, `/sv/`. Texty v `src/i18n/<jazyk>/index.ts`.
- Animace jsou samostatné soubory v `src/components/animations/` a `src/scripts/animations/` (spravuje kreativní tým / ChatGPT).
- Podstránky služeb a realizací se generují z `src/content/` (zatím koncepty, `status: draft`).
- Původní ručně psaný web (před Astro) je v gitu ve větvi `puvodni-web-v13`.
- Vývojová verze se po každé změně v `main` sama zveřejní na GitHub Pages. FORPSI se nasazuje jen ručně workflow „Nasazení na FORPSI“ (povinná šifrovaná záloha, návrat k předchozí verzi). Ostrý web rascon.cz a DNS neměnit bez pokynu.

## Úkoly Claude
Architektura, komponenty, datová struktura, výkon, technické SEO, testy, nasazení a údržba. Neměnit design, animace ani marketingové texty bez zadání.

## Před odevzdáním změny
1. `npm test` (překlady, typy, sestavení, kontrola odkazů a SEO).
2. Při změně vzhledu: `npm run screenshots` proti předchozí verzi.
3. Commit do vlastní větve, sloučení přes pull request.

## Kontakt firmy
- Tel: +420 739 316 574 · Email: info@rascon.cz
- Hlučkova 813/12, Praha 9 — Letňany, 199 00 · IČO 14280299 · DIČ CZ14280299
