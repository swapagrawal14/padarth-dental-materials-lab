// PYQ-style questions written for Padarth from docs/source-notes.md and the Atlas data. All carry reviewed:false.
// Mnemonics reuse the Atlas topic tip. Questions touching REVIEW.md items have underReview:true.
import part1 from './traps/part1.js';
import part2 from './traps/part2.js';
import { SRC } from './traps/util.js';
import { topicById } from './materials/index.js';

// Stable id: a hash of the Atlas topic and question text, so adding or reordering questions never remaps saved ids.
function stableId(r) {
  let h = 5381;
  for (const c of `${r.atlasId}|${r.q}`) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return `t${r.set}-${h.toString(36)}`;
}

const seen = new Set();
export const TRAPS = [...part1, ...part2].map((r) => {
  const id = stableId(r);
  if (seen.has(id)) throw new Error(`Duplicate trap question id ${id}`);
  seen.add(id);
  const tip = topicById(r.atlasId).tip;
  return {
    id, set: r.set, topic: r.topic, type: r.type, q: r.q, options: r.options, answer: r.answer,
    why: r.why, mnemonic: { en: tip.en, hi: tip.hi }, atlasId: r.atlasId, source: SRC, reviewed: false,
    bouncer: r.flags.includes('b'), underReview: r.flags.includes('u'),
  };
});
