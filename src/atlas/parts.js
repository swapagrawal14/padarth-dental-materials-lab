import { h } from '../ui/dom.js';

export const reviewBadge = (label = 'Under review') =>
  h('span', { class: 'badge review', title: 'Listed in REVIEW.md, awaiting confirmation by Dr. Swapnil' }, label);
