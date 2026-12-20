// Informace o cookies se při první návštěvě otevře hned a zavře se až tlačítkem „Rozumím“.
// Potvrzení si pamatujeme v localStorage (jen tento příznak, nic jiného), aby se okno
// při dalších návštěvách neotevíralo znovu. Ikonou cookies jde okno kdykoli otevřít a zavřít.
const KEY = 'rascon-cookies-ok';

function acknowledged() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function setupCookieNotice(panel) {
  if (!panel) return;
  const ok = panel.querySelector('.cookie-ok');
  const required = () => panel.classList.contains('required');
  // Esc, klik mimo okno ani křížek okno nezavřou, dokud návštěvník nepotvrdí.
  panel.addEventListener('cancel', (e) => { if (required()) e.preventDefault(); });
  panel.addEventListener('close', () => { if (required()) panel.showModal(); });
  ok?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch {}
    panel.classList.remove('required');
    panel.close();
  });
  if (!acknowledged()) {
    panel.classList.add('required');
    ok?.setAttribute('autofocus', '');
    panel.showModal();
    panel.scrollTop = 0;
    ok?.focus({ preventScroll: true });
  }
}
