import { hinglish, setHinglish } from './state.js';
import { soundOn, setSound } from './sound.js';
import { initTopbar } from './topbar.js';

// Wires the static top bar / tab bar from index.html.
export function initShell() {
  const toggle = document.getElementById('hiToggle');
  toggle.checked = hinglish();
  toggle.addEventListener('change', () => setHinglish(toggle.checked));
  // Sound and vibration toggle. Off by default; nothing plays until it is turned on.
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path'); svg.append(path);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'snd'; btn.id = 'soundToggle';
  btn.append(svg);
  const draw = () => {
    const on = soundOn();
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
    btn.title = on ? 'Sound on' : 'Sound off';
    path.setAttribute('d', on ? 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5');
  };
  btn.addEventListener('click', () => setSound(!soundOn()));
  document.addEventListener('padarth-sound', draw);
  draw();
  toggle.closest('.switch').after(btn);
  initTopbar(toggle.closest('.switch'), btn);
}

export function setActiveNav(section) {
  document.body.dataset.route = section || 'home';
  document.querySelectorAll('.nav a').forEach((a) => {
    const on = a.dataset.nav === (section === 'lab' ? 'labs' : section);
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
