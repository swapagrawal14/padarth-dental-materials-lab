import s1 from './set01-properties.js';
import s2 from './set02-metals.js';
import s3 from './set03-impression.js';
import s4 from './set04-casting.js';
import s5 from './set05-polymers.js';
import s6 from './set06-ceramics.js';
import s7 from './set07-gypsum.js';
import s8 from './set08-cements.js';
import s9 from './set09-soldering.js';
import s10 from './set10-bonding.js';

export const TOPICS = [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8, ...s9, ...s10];
export const topicById = (id) => TOPICS.find((t) => t.id === id);

// True when any fact, trap or cause/fix row of the topic is flagged in REVIEW.md.
export const isUnderReview = (t) =>
  [...t.keyFacts, ...t.traps, ...(t.causeFix || [])].some((x) => x.underReview);
