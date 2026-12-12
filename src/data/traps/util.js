// Builder for trap questions. flags: 'b' = bouncer (a TRAP / BOUNCER line of the notes), 'u' = under review (REVIEW.md).
// Mnemonics are taken from the matching Atlas topic tip (see ../traps.js), so no new wording or numbers are introduced.
export const SRC = "Dr. Swapnil's Master Cheat Codes (PYQ-style, written for Padarth)";
const TF = ['True', 'False'];

export const mc = (set, atlasId, topic, q, options, answer, why, flags = '') =>
  ({ set, atlasId, topic, type: 'mcq', q, options, answer, why, flags });

// answer is a boolean: is the statement true?
export const tf = (set, atlasId, topic, q, isTrue, why, flags = '') =>
  ({ set, atlasId, topic, type: 'truefalse', q, options: TF, answer: isTrue ? 0 : 1, why, flags });
