// Theme: 'auto' follows the system, 'light' and 'dark' are explicit. Saved in localStorage (padarth.theme).
// index.html applies the saved value before first paint; this module keeps it in sync afterwards.
const KEY = 'padarth.theme';
const mq = matchMedia('(prefers-color-scheme: dark)');
let mode = 'auto';
try { const v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') mode = v; } catch { /* storage blocked */ }

export const themeMode = () => mode;
export const isDark = () => document.documentElement.dataset.theme === 'dark';

function apply() {
  const dark = mode === 'dark' || (mode === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.content = dark ? '#071426' : '#e9f7fd'; m.removeAttribute('media'); });
  document.dispatchEvent(new CustomEvent('padarth-theme', { detail: dark ? 'dark' : 'light' }));
}

export function setTheme(m) {
  mode = m === 'light' || m === 'dark' ? m : 'auto';
  try { if (mode === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, mode); } catch { /* ignore */ }
  apply();
}

export function initTheme() {
  mq.addEventListener('change', () => { if (mode === 'auto') apply(); });
  apply();
}
