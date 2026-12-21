// Mobilní úvod (jen ≤ 720 px): budova RASCON se postaví a hned potom se pomocná kóta
// pod základnou protáhne přes celý displej. Stane se horní hranou fotky INTERSPORTU,
// vyjede s ní plynule nahoru pod slogan a fotka přitom budovu překryje.
//
// Rozvržení stránky se během úvodu nemění: galerie má od začátku konečnou výšku,
// krémový kryt s výkresem ji jen dočasně překrývá (src/styles/14-mobile-intro.css).
// Úvod spouští třída html.hero-build z BaseLayout.astro. Při posunu stránky doběhne sám,
// ovládání galerie ho plynule ukončí, změna šířky nebo omezení pohybu okamžitě.
import { motionPreference } from '../core/motion.js';
import { SCENE_LENGTH } from './assembly.js';

const root = document.documentElement;
// Časy v sekundách od prvního snímku stavby.
const BUILD = 4.2;           // 0–4,2 s stavba (stejné pořadí jako na desktopu, jen rychleji)
const EXTEND = [4.35, 4.7];  // kóta se protáhne přes celou šířku
const LIFT = [4.6, 5.45];    // kóta s fotkou vyjede nahoru a překryje budovu
const END = 5.45;
// Přední roh základny ve výkresu (viewBox 0 -6 385 335) a výška kóty pod ním.
const CORNER_X = 181 / 385;

const clamp = x => Math.max(0, Math.min(x, 1));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

export function heroIntro({ model, svg, narrow, onEnd }) {
  if (!root.classList.contains('hero-build')) return;
  const hero = svg.closest('.hero');
  const button = svg.closest('.model');
  const cover = hero.querySelector('.intro-cover');
  const line = cover && cover.querySelector('.intro-line');
  const stage = document.querySelector('.showcase .stage');
  const startY = scrollY;
  // Počká na úvodní logo jako desktop; když se skript načetl pozdě (pomalá síť), logo už dohrálo.
  let delay = root.classList.contains('intro') ? Math.max(0, 1.26 - performance.now() / 1000) : 0;
  let frame = 0, ended = false, started = false, t0 = performance.now(), coverHeight = 0;

  const events = [
    // Posun stránky úvod nepřeruší: doběhne sám, rozvržení se nemění, takže nic neposkočí.
    [window, 'pagehide', end],
    [document, 'visibilitychange', () => { if (document.hidden && started) end(); }],
    [document.querySelector('.showcase'), 'pointerdown', settle],
    [cover, 'pointerdown', settle],
  ];
  // Návštěvník začal ovládat galerii: výkres zmizí a fotka plynule
  // doklouže pod slogan (0,55 s). Stránka se přitom neposouvá, dotyky nic neblokuje.
  let settling = false;
  function settle() {
    if (ended || settling) return;
    settling = true;
    cancelAnimationFrame(frame);
    for (const [target, type, fn] of events) target && target.removeEventListener(type, fn);
    const from = cover.getBoundingClientRect().height;
    const lineFrom = line.getBoundingClientRect();
    const shell = hero.getBoundingClientRect();
    const left0 = lineFrom.left - shell.left, right0 = left0 + lineFrom.width;
    const begin = performance.now();
    const out = x => 1 - (1 - clamp(x)) ** 3;
    function glide() {
      if (ended) return;
      const k = (performance.now() - begin) / 550;
      if (k >= 1) { end(); return; }
      button.style.opacity = String(1 - smooth(k / .35));
      const grow = out(k / .4), width = hero.getBoundingClientRect().width;
      line.style.left = (left0 * (1 - grow)).toFixed(1) + 'px';
      line.style.width = (right0 + (width - right0) * grow - left0 * (1 - grow)).toFixed(1) + 'px';
      line.style.opacity = '1';
      const rest = from * (1 - out(k));
      cover.style.height = rest.toFixed(1) + 'px';
      stage.style.setProperty('--drop', rest.toFixed(1) + 'px');
      frame = requestAnimationFrame(glide);
    }
    frame = requestAnimationFrame(glide);
  }
  function end() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    for (const [target, type, fn] of events) target && target.removeEventListener(type, fn);
    narrow.removeEventListener('change', end);
    motionPreference.removeEventListener('change', end);
    root.classList.remove('hero-build');
    if (cover) cover.style.height = '';
    if (stage) stage.style.removeProperty('--drop');
    if (line) line.removeAttribute('style');
    button.style.clipPath = '';
    button.style.opacity = '';
    model.still();
    if (onEnd) onEnd();
  }

  // Už posunutá stránka nebo hodně pozdě načtený skript: rovnou konečný stav.
  // Na telefonu s pomalejší sítí se skript běžně načte až po 3 s, proto limit 10 s (iPhone, 2026-12-21).
  if (!cover || !line || !stage || !narrow.matches || !motionPreference.autoplay
      || startY > 2 || performance.now() > 10000
      // Telefon na šířku: výkres by se hrál až pod okrajem obrazovky.
      || hero.getBoundingClientRect().bottom > innerHeight - 120) { end(); return; }

  for (const [target, type, fn] of events) target && target.addEventListener(type, fn, { passive: true });
  narrow.addEventListener('change', end);
  motionPreference.addEventListener('change', end);

  function step() {
    const time = (performance.now() - t0) / 1000 - delay;
    if (time >= END) { end(); return; }
    if (!coverHeight) coverHeight = cover.getBoundingClientRect().height;
    const width = button.getBoundingClientRect().width;
    const position = Math.max(0, time) * SCENE_LENGTH.building / BUILD;

    model.paint(position);

    // Kóta pod základnou: objeví se se základy, pak se protáhne do stran.
    const box = button.getBoundingClientRect(), shell = hero.getBoundingClientRect();
    const center = box.left - shell.left + width * CORNER_X;
    const half = width * .26, full = shell.width;
    const grow = smooth((time - EXTEND[0]) / (EXTEND[1] - EXTEND[0]));
    const left = (center - half) * (1 - grow);
    const right = (center + half) + (full - center - half) * grow;
    line.style.left = left.toFixed(1) + 'px';
    line.style.width = (right - left).toFixed(1) + 'px';
    line.style.opacity = String(clamp(position / 1.27));

    // Kóta s fotkou vyjede nahoru; výkres pod kótou se ořízne, takže ho fotka překryje.
    const rest = coverHeight * (1 - smooth((time - LIFT[0]) / (LIFT[1] - LIFT[0])));
    cover.style.height = rest.toFixed(1) + 'px';
    stage.style.setProperty('--drop', rest.toFixed(1) + 'px');
    const below = box.bottom - (shell.bottom + rest);
    button.style.clipPath = below > 0 ? `inset(0 0 ${below.toFixed(1)}px 0)` : '';

    frame = requestAnimationFrame(step);
  }
  model.paint(0);
  // Stránka otevřená na pozadí (např. odkaz z aplikace): stavba začne, až bude karta vidět.
  function start() {
    if (ended || started || document.hidden) return;
    // CSS pojistka (14-mobile-intro.css) po 16 s schová kryt, pak už stavbu nehrát.
    if (scrollY > 2 || performance.now() > 14000) { end(); return; }
    started = true;
    document.removeEventListener('visibilitychange', start);
    t0 = performance.now();
    frame = requestAnimationFrame(step);
  }
  if (document.hidden) { delay = 0; document.addEventListener('visibilitychange', start); }
  else start();
}
