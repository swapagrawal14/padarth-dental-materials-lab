// Small status toast (achievements, level ups). Polite live region, auto hides.
let box = null;
export function toast(title, text, kind = '') {
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  const b = document.createElement('b'); b.textContent = title;
  const s = document.createElement('span'); s.textContent = text;
  el.append(b, s);
  box.append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3600);
}
