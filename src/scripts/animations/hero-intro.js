// Mobilní úvod (jen ≤ 720 px): budova RASCON se postaví, chvíli stojí, rozebere se
// a pomocná kóta pod základnou se protáhne přes celý displej. Stane se horní hranou
// fotky INTERSPORTU a vyjede s ní nahoru pod slogan.
//
// Rozvržení stránky se během úvodu nemění: galerie má od začátku konečnou výšku,
// krémový kryt s výkresem ji jen dočasně překrývá (src/styles/14-mobile-intro.css).
// Úvod spouští třída html.hero-build z BaseLayout.astro. Při prvním posunu, ovládání
// galerie (plynule), změně šířky nebo omezení pohybu skončí. Při posunu stránky doběhne sám.
import { motionPreference } from '../core/motion.js';
import { SCENE_LENGTH } from './assembly.js';

const root = document.documentElement;
// Časy v sekundách od prvního snímku stavby.
const BUILD = 4.2;        // 0–4,2 s stavba (stejné pořadí jako na desktopu, jen rychleji)
const HOLD_END = 5.7;     // 4,2–5,7 s hotová budova v klidu
const TAKE = 1.8;         // 5,7–7,5 s rozebrání
const EXTEND = [7.1, 7.42]; // kóta se protáhne přes celou šířku
const LIFT = [7.32, 7.8];   // kóta s fotkou vyjede nahoru
const END = 7.8;
// Pořadí demontáže: nápis, fasáda, střecha, nosná konstrukce, základy (sekundy od 5,7 s).
// Nápis RASCON je ve výkresu na samostatné desce na fasádě.
const GROUPS = [
  ['sign', piece => piece.el.querySelector('.facade-name'), [0, .34]],
  ['facade', piece => piece.el.closest('.facade'), [.22, .88]],
  ['roof', piece => piece.el.closest('.roof'), [.74, 1.08]],
  ['frame', piece => piece.el.closest('.lobby,.floorplate'), [.94, 1.46]],
  ['base', piece => piece.el.closest('.foundation'), [1.36, 1.8]],
];
const PIECE = .3; // jak dlouho jeden díl odchází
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
  const helpers = [...svg.querySelectorAll('.axes,.traces')].map(el => ({ el, base: +(el.getAttribute('opacity') || 1) }));
  const startY = scrollY;
  const delay = root.classList.contains('intro') ? 1.26 : 0; // počká na úvodní logo jako desktop
  let frame = 0, ended = false, t0 = performance.now(), coverHeight = 0;

  const events = [
    // Posun stránky úvod nepřeruší: doběhne sám, rozvržení se nemění, takže nic neposkočí.
    [window, 'pagehide', end],
    [document, 'visibilitychange', () => { if (document.hidden) end(); }],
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
    for (const { el } of helpers) el.style.opacity = '';
    if (cover) cover.style.height = '';
    if (stage) stage.style.removeProperty('--drop');
    if (line) line.removeAttribute('style');
    button.style.clipPath = '';
    button.style.opacity = '';
    model.still();
    if (onEnd) onEnd();
  }

  // Pozdě načtený skript, skrytá karta nebo už posunutá stránka: rovnou konečný stav.
  if (!cover || !line || !stage || !narrow.matches || !motionPreference.autoplay || document.hidden
      || startY > 2 || performance.now() > 3000
      // Telefon na šířku: výkres by se hrál až pod okrajem obrazovky.
      || hero.getBoundingClientRect().bottom > innerHeight - 120) { end(); return; }

  // Každému dílu spočítá okamžik odchodu (v rámci skupiny nejdřív ty osazené nejpozději).
  const used = new Set();
  for (const [, belongs, [from, to]] of GROUPS) {
    const group = model.members.filter(piece => !used.has(piece) && belongs(piece));
    group.sort((a, b) => (b.at + b.duration) - (a.at + a.duration));
    group.forEach((piece, i) => {
      used.add(piece);
      piece.leave = from + (group.length > 1 ? i / (group.length - 1) : 0) * (to - from - PIECE);
    });
  }
  for (const piece of model.members) if (!used.has(piece)) piece.leave = TAKE - PIECE;

  for (const [target, type, fn] of events) target && target.addEventListener(type, fn, { passive: true });
  narrow.addEventListener('change', end);
  motionPreference.addEventListener('change', end);

  function step() {
    const time = (performance.now() - t0) / 1000 - delay;
    if (time >= END) { end(); return; }
    if (!coverHeight) coverHeight = cover.getBoundingClientRect().height;
    const width = button.getBoundingClientRect().width;
    const position = Math.max(0, time) * SCENE_LENGTH.building / BUILD;

    if (time < HOLD_END) model.paint(position);
    else {
      const t = time - HOLD_END;
      model.pose(piece => 1 - (t - piece.leave) / PIECE);
      const fade = 1 - smooth((t - 1.3) / .45);
      for (const { el, base } of helpers) el.style.opacity = String(base * fade);
    }

    // Kóta pod základnou: objeví se se základy, pak se protáhne do stran.
    const box = button.getBoundingClientRect(), shell = hero.getBoundingClientRect();
    const center = box.left - shell.left + width * CORNER_X;
    const half = width * .26, full = shell.width;
    const grow = smooth((time - EXTEND[0]) / (EXTEND[1] - EXTEND[0]));
    const left = (center - half) * (1 - grow);
    const right = (center + half) + (full - center - half) * grow;
    line.style.left = left.toFixed(1) + 'px';
    line.style.width = (right - left).toFixed(1) + 'px';
    line.style.opacity = String(time < HOLD_END ? clamp(position / 1.27) : 1);

    // Kóta s fotkou vyjede nahoru; výkres pod kótou se ořízne.
    const rest = coverHeight * (1 - smooth((time - LIFT[0]) / (LIFT[1] - LIFT[0])));
    cover.style.height = rest.toFixed(1) + 'px';
    stage.style.setProperty('--drop', rest.toFixed(1) + 'px');
    const below = box.bottom - (shell.bottom + rest);
    button.style.clipPath = below > 0 ? `inset(0 0 ${below.toFixed(1)}px 0)` : '';

    frame = requestAnimationFrame(step);
  }
  model.paint(0);
  frame = requestAnimationFrame(step);
}
