// Ovládání společné pro podstránky: mobilní menu, výběr jazyka (přechod na adresu
// v jiném jazyce) a panel cookies. Hlavní stránka má vlastní, bohatší logiku v main.js.
import { $, $$ } from './core/dom.js';
import { translations } from '../i18n/client';

const locale = translations[document.documentElement.lang] || translations.cs;
const toggle = $('.mobile-toggle');
const nav = $('#nav');
function menu(open) {
  if (!toggle || !nav) return;
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  $('span', toggle).textContent = open ? locale.ui[4] : locale.ui[3];
}
toggle?.addEventListener('click', () => menu(!nav.classList.contains('open')));
// Odkaz v menu (např. místní #kontakt): menu se zavře, stránka sjede na sekci.
nav?.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });

const languagePanel = $('#languages');
const cookiePanel = $('#cookies');
$('.locale')?.addEventListener('click', () => { menu(false); languagePanel.showModal(); $('[aria-current]', languagePanel)?.focus(); });
for (const choice of $$('#languages [data-code]')) {
  choice.addEventListener('click', () => { try { localStorage.setItem('rascon-lang', choice.dataset.code); } catch {} location.href = choice.dataset.href; });
}
$$('[aria-controls="cookies"]').forEach((opener) => opener.addEventListener('click', () => { menu(false); cookiePanel.showModal(); }));
for (const sheet of [languagePanel, cookiePanel]) {
  if (!sheet) continue;
  $('.dismiss', sheet)?.addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
}
