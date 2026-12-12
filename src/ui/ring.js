// SVG progress ring: ring(frac, { size, label }) -> element. The arc animates from 0 unless reduced motion.
const NS = 'http://www.w3.org/2000/svg';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ring(frac, { size = 44, stroke = 4, text = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`); svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('class', 'ring'); svg.setAttribute('aria-hidden', 'true');
  const mk = (cls) => {
    const e = document.createElementNS(NS, 'circle');
    e.setAttribute('cx', size / 2); e.setAttribute('cy', size / 2); e.setAttribute('r', r); e.setAttribute('class', cls);
    e.setAttribute('stroke-width', stroke); e.setAttribute('fill', 'none');
    return e;
  };
  const arc = mk('ring-arc');
  arc.setAttribute('stroke-dasharray', c.toFixed(2)); arc.setAttribute('stroke-linecap', 'round');
  arc.setAttribute('transform', `rotate(-90 ${size / 2} ${size / 2})`);
  const f = Math.max(0, Math.min(1, frac));
  const to = (c * (1 - f)).toFixed(2);
  arc.setAttribute('stroke-dashoffset', reduce() ? to : c.toFixed(2));
  svg.append(mk('ring-bg'), arc);
  if (!reduce()) requestAnimationFrame(() => requestAnimationFrame(() => arc.setAttribute('stroke-dashoffset', to)));
  if (text) {
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', size / 2); t.setAttribute('y', size / 2); t.setAttribute('class', 'ring-text');
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
    t.textContent = text;
    svg.append(t);
  }
  return svg;
}

// Counts the number inside `el` up from 0 (ease out). Final text is set at once under reduced motion.
export function countUp(el, to, { ms = 700, fmt = (v) => String(Math.round(v)) } = {}) {
  if (reduce() || !Number.isFinite(to)) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  el.textContent = fmt(0);
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1 && el.isConnected !== false) requestAnimationFrame(step); else el.textContent = fmt(to);
  };
  requestAnimationFrame(step);
}
