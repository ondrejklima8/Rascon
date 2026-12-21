// Podstránka služby: šest fází s interaktivním výkresem a zvětšení fotek příběhu.
// Fázi vybírá čtenář (tlačítka 01–06, šipky na klávesnici, klepnutí na výkres = další fáze).
// Výkres nic nepřehrává sám a neblokuje posun stránky. Při omezeném pohybu se fáze mění hned.
// Délky přechodů a polohy převzaty z prototypu kreativního týmu (Sluzby-pro-Claude.zip).
import { $, $$ } from './core/dom.js';
import { motionPreference } from './core/motion.js';
import { officeDrawing } from './animations/office.js';
import { shopSequence } from './animations/shop-sequence.js';

const page = $('.svc');
const board = $('.svc-board');
if (page && board && page.dataset.times) setup();
lightbox();

function setup() {
  const kind = page.dataset.animation;
  const times = JSON.parse(page.dataset.times);
  const buttons = $$('.svc-steps button', board);
  const panels = $$('.svc-explain > div', board);
  const drawing = $('.svc-drawing', board);
  const accButtons = $$('.svc-acc button', board);
  const instant = () => !motionPreference.autoplay || motionPreference.gentle;
  const model = kind === 'office'
    ? officeDrawing($('canvas', drawing), motionPreference)
    : shopSequence($('svg', drawing), kind === 'retail');
  const durations = {
    retail: [2050, 2180, 2900, 2650, 1840, 1720], // 03 zpomaleno na přání Ondřeje (původně 1500 ms)
    demolition: [1840, 1580, 1750, 1050, 1560, 1860],
  };
  let t = times[0];
  let current = 0;
  let frame = 0;
  let observer;

  function choose(k, now = false) {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    current = k;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
    accButtons.forEach((b, j) => b.setAttribute('aria-expanded', String(j === k)));
    panels.forEach((p, j) => { p.hidden = j !== k; });
    page.dataset.phase = String(k + 1);
    const start = t;
    const end = times[k];
    const duration = kind === 'office' ? Math.min(2350, 290 + Math.abs(end - start) * 232) : durations[kind][k];
    if (now || instant() || start === end) {
      model.paint((t = end), k, 1);
      return;
    }
    const began = performance.now();
    function render() {
      const u = Math.min(1, Math.max(0, (performance.now() - began) / duration));
      model.paint((t = u === 1 ? end : start + (end - start) * u), k, u);
      if (u < 1) frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
  }

  buttons.forEach((button, k) => {
    button.addEventListener('click', () => choose(k));
    button.addEventListener('keydown', (e) => {
      const next = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: 5 }[e.key];
      if (next == null) return;
      e.preventDefault();
      const n = (next + 6) % 6;
      buttons[n].focus();
      choose(n);
    });
  });
  // Mobilní rozbalovací seznam kroků (Demolice): otevře krok, přepne výkres, druhé klepnutí krok zavře.
  accButtons.forEach((button, k) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') { button.setAttribute('aria-expanded', 'false'); return; }
      // Krok otevřený nad tímto se zavře, takže tlačítko po animaci poskočí nahoru o jeho výšku.
      const open = accButtons.findIndex((b) => b.getAttribute('aria-expanded') === 'true');
      const shift = open > -1 && open < k ? $$('.svc-acc-panel', board)[open].getBoundingClientRect().height : 0;
      choose(k);
      // Otevřený krok má být vidět pod výkresem, který drží nahoře.
      const sticky = $('.svc-blueprint', board).getBoundingClientRect();
      const top = button.getBoundingClientRect().top - shift;
      const delta = top - sticky.bottom - 4;
      if (delta < 0 || top > innerHeight - 160) window.scrollBy({ top: delta, behavior: instant() ? 'instant' : 'smooth' });
    });
    button.addEventListener('keydown', (e) => {
      const next = { ArrowDown: k + 1, ArrowUp: k - 1, Home: 0, End: 5 }[e.key];
      if (next == null) return;
      e.preventDefault();
      accButtons[(next + 6) % 6].focus();
    });
  });
  drawing.addEventListener('click', () => choose((current + 1) % 6));
  choose(0, true);

  // Retail 01: podklady projektu se rozloží, až když výkres poprvé uvidíte.
  if (kind === 'retail' && !instant() && 'IntersectionObserver' in window) {
    model.paint(t, 0, 0);
    observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      const began = performance.now();
      function open() {
        const u = Math.min(1, Math.max(0, (performance.now() - began) / 980));
        model.paint(t, 0, u);
        if (u < 1) frame = requestAnimationFrame(open);
      }
      frame = requestAnimationFrame(open);
    }, { threshold: 0.24 });
    observer.observe(drawing);
  }
  motionPreference.addEventListener('change', () => { cancelAnimationFrame(frame); model.paint((t = times[current]), current, 1); });
}

// Dvojice fotek (INTERSPORT): každá se zvětší zvlášť.
function lightbox() {
  const dialog = $('.svc-lightbox');
  if (!dialog) return;
  const img = $('img', dialog);
  for (const button of $$('.svc-enlarge')) {
    button.addEventListener('click', () => {
      const pic = $('img', button);
      img.src = button.dataset.full;
      img.alt = pic.alt;
      $('span', dialog).textContent = button.dataset.caption;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target === img) dialog.close(); });
}

// Případová studie: přepínač Před / Během / Po u schématu (stav nese atribut data-step).
const caseBlue = $('.case-blue');
if (caseBlue) {
  const buttons = $$('.case-switch button', caseBlue);
  const steps = $$('.case-desc article', caseBlue);
  const step = (i) => {
    caseBlue.dataset.step = String(i);
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    steps.forEach((a, j) => { a.hidden = i !== j; });
  };
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => step(i));
    button.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const j = (i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
      buttons[j].focus();
      step(j);
    });
  });
}
