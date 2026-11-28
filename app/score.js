// The "is it really a deal" rule, in one place. A discount on its own says little: what a
// category normally cuts on Black Friday is the yardstick, so a 20% cut on a TV (the field
// medians 39%) is weak, while a 20% cut on a laptop (median 27%) is ordinary and a 50% cut
// there is the find. Nothing here is a guess: the medians come from data.js, measured over
// the deals this site lists.

import { CATEGORY_MEDIAN, OVERALL_MEDIAN } from './data.js';

export const VERDICTS = {
  'true-low': {
    label: 'True low',
    // how much deeper than the category's normal cut it has to be
    says: 'well past what this category normally cuts',
  },
  strong: { label: 'Strong', says: 'past what this category normally cuts' },
  routine: { label: 'Routine', says: 'about what this category normally cuts' },
  weak: { label: 'Thin', says: 'under what this category normally cuts' },
};

/** The normal cut for a category, falling back to the whole board where a category is thin. */
export function medianFor(category) {
  const known = CATEGORY_MEDIAN[category];
  return typeof known === 'number' ? known : OVERALL_MEDIAN;
}

/** How many times the category's normal cut this deal's cut is: 1.0 is exactly typical. */
export function edge(deal) {
  const median = medianFor(deal.category);
  return median > 0 ? deal.discount / median : 1;
}

/** Why a deal got its verdict, in a shopper's words, with both numbers it was judged on. */
export function explain(deal) {
  const median = medianFor(deal.category);
  const times = edge(deal);
  const label = VERDICTS[deal.verdict]?.label ?? 'Unrated';
  const shape = times >= 1 ? `${times.toFixed(1)}× the` : `${times.toFixed(1)}× the`;
  return {
    label,
    line: `${label} — ${deal.discount.toFixed(0)}% off, ${shape} ${deal.category.toLowerCase()} norm of ${median.toFixed(0)}%.`,
  };
}

/** 0–100 on the score bar: how deep the cut is, then how far past its own category it runs. */
export function scorePercent(deal) {
  return Math.max(0, Math.min(100, deal.score));
}
