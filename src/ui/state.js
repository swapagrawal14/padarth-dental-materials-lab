// Hinglish tips preference, persisted in localStorage.
const KEY = 'padarth.hinglish';
let on = false;
try { on = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked: stay off */ }

export const hinglish = () => on;

export function setHinglish(v) {
  on = !!v;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('hinglish', { detail: on }));
}
