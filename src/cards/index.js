// Flashcards (#/cards): tap to flip, then "Yaad tha" or "Bhool gayi". Forgotten cards come back in the same session.
import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';
import { hinglish } from '../ui/state.js';
import { session, grade, stats } from './deck.js';
import { confetti } from '../ui/confetti.js';

export function renderCards(el) {
  let set = 0; let onMenu = true;
  const menu = () => {
    onMenu = true;
    const s = stats(); const hi = hinglish();
    el.replaceChildren(h('section', { class: 'cards-page' },
      h('header', { class: 'graphs-hero cards-hero' },
        h('div', null,
          h('p', { class: 'eyebrow' }, hi ? 'Flip karo, yaad karo' : 'Flip it, remember it'),
          h('h1', null, 'Flashcards'),
          h('p', { class: 'lead' }, hi ? 'Jo bhoologi woh jaldi wapas aayega, jo yaad hai woh der se. Roz 5 minute kaafi hai.' : 'Cards you forget come back soon; cards you know come back later. Five minutes a day is enough.'),
          h('div', { class: 'card-stats' },
            stat(s.due, hi ? 'Aaj due' : 'Due today'), stat(s.mastered, hi ? 'Pakke' : 'Mastered'), stat(s.total, hi ? 'Total cards' : 'Total cards')),
          h('div', { class: 'hero-cta' }, h('button', { type: 'button', class: 'btn', onclick: () => play(), disabled: !s.due }, s.due ? (hi ? 'Shuru karo' : 'Start session') : (hi ? 'Aaj ke saare ho gaye' : 'All done for today')))),
        h('img', { src: 'media/topics/gypsum-products.webp', alt: '', width: 720, height: 402, decoding: 'async' })),
      h('div', { class: 'leitner', 'aria-label': 'Cards per box' }, s.boxes.map((n, i) => h('div', { class: 'lb', style: `--h:${Math.max(6, (n / s.total) * 100)}%` }, h('i'), h('b', null, String(n)), h('span', null, i ? `Box ${i}` : 'New')))),
      h('h2', null, hi ? 'Ek Set chuno' : 'Pick one Set'),
      h('div', { class: 'chips wrap' },
        h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!set), onclick: () => { set = 0; menu(); } }, 'All'),
        SETS.map((x) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(set === x.n), onclick: () => { set = x.n; play(); } }, `Set ${x.n}`)))));
  };
  const stat = (n, l) => h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, l), h('strong', null, String(n)));

  function play() {
    onMenu = false;
    const q = session(15, set); if (!q.length) { menu(); return; }
    let i = 0; let flipped = false; let known = 0; const total = q.length;
    const draw = () => {
      const c = q[i]; const hi = hinglish();
      const face = h('div', { class: `flash${flipped ? ' flipped' : ''}`, style: `--c:${c.set.color}`, role: 'button', tabindex: '0', 'aria-label': flipped ? `Answer: ${c.back}` : `Question: ${c.front}. Tap to flip`,
        onclick: () => { if (!flipped) { flipped = true; draw(); } }, onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !flipped) { e.preventDefault(); flipped = true; draw(); } } },
        h('div', { class: 'side front' },
          h('img', { src: `media/topics/${c.topic.id}.webp`, alt: '', width: 720, height: 402, decoding: 'async' }),
          h('p', { class: 'small set-tag' }, `Set ${c.set.n} · ${c.topic.title}`),
          h('h2', null, c.front),
          h('p', { class: 'muted small' }, hi ? 'Tap karke ulta karo' : 'Tap to flip')),
        h('div', { class: 'side back' },
          h('p', { class: 'small set-tag' }, c.front),
          h('h2', { class: 'ans' }, c.back),
          c.review ? h('span', { class: 'badge review' }, 'Under review') : null,
          h('p', { class: 'tipline' }, hi ? c.topic.tip.hi : c.topic.tip.en),
          h('a', { href: `#/atlas/${c.topic.id}`, class: 'small' }, hi ? 'Atlas mein padho' : 'Read in Atlas')));
      el.replaceChildren(h('section', { class: 'cards-play' },
        h('div', { class: 'quiz-top' }, h('button', { type: 'button', class: 'btn ghost', onclick: menu }, hi ? 'Band karo' : 'Quit'), h('span', { class: 'progress', role: 'status' }, `${i + 1} / ${q.length}`)),
        h('div', { class: 'trap-quiz' }, h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(i / q.length) * 100}%` }))),
        face,
        h('div', { class: 'grade', hidden: !flipped },
          h('button', { type: 'button', class: 'btn ghost forgot', onclick: () => next(false) }, hi ? 'Bhool gayi' : 'Forgot'),
          h('button', { type: 'button', class: 'btn', onclick: () => next(true) }, hi ? 'Yaad tha' : 'Knew it'))));
    };
    const next = (k) => {
      const c = q[i]; grade(c, k);
      if (k) known++; else q.push(c); // forgotten cards return at the end of this session
      i++; flipped = false;
      if (i >= q.length) return done();
      draw();
    };
    const done = () => {
      const hi = hinglish();
      if (known === total) confetti();
      el.replaceChildren(h('section', { class: 'cards-done card' },
        h('h1', null, hi ? 'Session khatam!' : 'Session done!'),
        h('p', { class: 'lead' }, hi ? `${total} cards, ${known} pehli baar mein yaad.` : `${total} cards, ${known} known on first try.`),
        h('div', { class: 'hero-cta' }, h('button', { type: 'button', class: 'btn', onclick: () => play() }, hi ? 'Aur karo' : 'Another round'), h('button', { type: 'button', class: 'btn ghost', onclick: menu }, 'Menu'))));
    };
    draw();
  }

  const onHi = () => { if (onMenu) menu(); };
  document.addEventListener('hinglish', onHi);
  menu();
  return () => document.removeEventListener('hinglish', onHi);
}
