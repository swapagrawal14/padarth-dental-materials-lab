import { hinglish, setHinglish } from './state.js';

// Wires the static top bar / tab bar from index.html.
export function initShell() {
  const toggle = document.getElementById('hiToggle');
  toggle.checked = hinglish();
  toggle.addEventListener('change', () => setHinglish(toggle.checked));
}

export function setActiveNav(section) {
  document.body.dataset.route = section || 'home';
  document.querySelectorAll('.nav a').forEach((a) => {
    const on = a.dataset.nav === (section === 'lab' ? 'labs' : section);
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
