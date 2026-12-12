// PYQ-style questions written for Padarth from docs/source-notes.md and the Atlas data. All carry reviewed:false.
// Mnemonics reuse the Atlas topic tip. Questions touching REVIEW.md items have underReview:true.
import part1 from './traps/part1.js';
import part2 from './traps/part2.js';
import { SRC } from './traps/util.js';
import { topicById } from './materials/index.js';

const count = {};
export const TRAPS = [...part1, ...part2].map((r) => {
  count[r.set] = (count[r.set] || 0) + 1;
  const tip = topicById(r.atlasId).tip;
  return {
    id: `t${r.set}-${count[r.set]}`, set: r.set, topic: r.topic, type: r.type, q: r.q, options: r.options, answer: r.answer,
    why: r.why, mnemonic: { en: tip.en, hi: tip.hi }, atlasId: r.atlasId, source: SRC, reviewed: false,
    bouncer: r.flags.includes('b'), underReview: r.flags.includes('u'),
  };
});
