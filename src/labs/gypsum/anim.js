// Small tween runner. Self-driven by requestAnimationFrame only while a tween is active, so an idle lab costs nothing.
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const lerp = (a, b, t) => a + (b - a) * t;

export function createTweens(onTick) {
  const list = [];
  let raf = 0, last = 0, dead = false;
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (now) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    for (const tw of list.slice()) {
      tw.t += dt;
      const p = Math.min(1, tw.t / tw.dur);
      tw.fn(tw.ease(p), p);
      if (p >= 1) { list.splice(list.indexOf(tw), 1); tw.done(); }
    }
    onTick();
    if (list.length) { raf = requestAnimationFrame(step); }
  };
  return {
    // Runs fn(easedProgress, rawProgress) over `dur` seconds. Resolves when finished.
    run(dur, fn, ease = easeInOut) {
      return new Promise((done) => {
        list.push({ t: 0, dur: Math.max(0.01, reduce ? dur * 0.15 : dur), fn, ease, done });
        if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(step); }
      });
    },
    // Finish everything at once (used when the lab is reset or left).
    flush() { for (const tw of list.splice(0)) { tw.fn(1, 1); tw.done(); } },
    dispose() { dead = true; cancelAnimationFrame(raf); for (const tw of list.splice(0)) tw.done(); },
  };
}
