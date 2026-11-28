// Every screen is built here, as HTML strings. One rule: nothing from the data reaches the
// page unescaped, and every link that leaves the site carries rel="noopener".

import { usd, pct, checkedAt, hostOf, usdShort } from './format.js';
import { explain, scorePercent, medianFor } from './score.js';
import { CHECKED_AT, DEALS } from './data.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** The discount badge carries the verdict's colour, so the deepest cuts read at a glance. */
function offClass(deal) {
  if (deal.discount >= 50) return 'off';
  if (deal.discount >= 30) return 'off mid';
  return 'off low';
}

/** One deal, as a card in the grid. */
export function card(deal) {
  const why = explain(deal);
  const note = deal.note ? `<p class="note">${escape(deal.note)}</p>` : '';
  return `<article class="card${deal.rank <= 3 ? ' is-top' : ''}">
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="cat">${escape(deal.category)}</span>
    <span class="rank">#${deal.rank}</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.product)}</a></h2>
  <div class="prices">
    <span class="sale">${usd(deal.sale)}</span>
    <span class="was">${usd(deal.usual)}</span>
    <span class="${offClass(deal)}">${pct(deal.discount)} off</span>
  </div>
  <div class="verdict v-${escape(deal.verdict)}">
    <span class="dot" aria-hidden="true"></span>
    <span>${escape(why.line)}</span>
  </div>
  <div class="bar" role="img" aria-label="Deal score ${deal.score} of 100">
    <i style="width:${scorePercent(deal)}%"></i>
  </div>
  ${note}
  <div class="card-foot">
    <span class="checked">Checked ${escape(checkedAt(deal.checkedAt ?? CHECKED_AT))}</span>
    <a class="go" href="${escape(deal.url)}" rel="noopener noreferrer" target="_blank">${escape(deal.store)} →</a>
  </div>
</article>`;
}

/** The grid, or nothing at all when the filters emptied it. */
export function grid(deals) {
  return deals.map(card).join('');
}

/** The line above the grid: how many are showing and what their savings add up to. */
export function resultLine(shown, total) {
  if (shown.length === 0) return `No deals match — <b>${total}</b> on the board.`;
  const save = shown.reduce((sum, d) => sum + d.save, 0);
  return `Showing <b>${shown.length}</b> of ${total} deals · <b>${usdShort(Math.round(save))}</b> off the usual prices together`;
}

/** One deal on its own page: the numbers, where each came from, and the way to the store. */
export function detail(deal) {
  const why = explain(deal);
  const median = medianFor(deal.category);
  const note = deal.note
    ? `<div class="panel"><h2>Before you buy</h2><p class="note">${escape(deal.note)}</p></div>`
    : '';
  return `<article class="detail">
  <a class="back" href="#/">← All deals</a>
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="cat">${escape(deal.category)}</span>
  </div>
  <h1>${escape(deal.product)}</h1>
  <div class="prices">
    <span class="sale">${usd(deal.sale)}</span>
    <span class="was">${usd(deal.usual)}</span>
    <span class="${offClass(deal)}">${pct(deal.discount)} off</span>
  </div>

  <div class="panel">
    <h2>Is it really a deal?</h2>
    <div class="verdict v-${escape(deal.verdict)}">
      <span class="dot" aria-hidden="true"></span>
      <span>${escape(why.line)}</span>
    </div>
    <div class="bar" style="margin-top:.7rem" role="img" aria-label="Deal score ${deal.score} of 100">
      <i style="width:${scorePercent(deal)}%"></i>
    </div>
    <p class="note" style="margin-top:.7rem">Deal score ${deal.score.toFixed(1)} of 100. Ranked #${deal.rank} of ${DEALS.length} on this board.</p>
  </div>

  <div class="panel">
    <h2>The numbers</h2>
    <dl class="kv">
      <dt>Sale price</dt><dd>${usd(deal.sale)}</dd>
      <dt>Usual price</dt><dd>${usd(deal.usual)}</dd>
      <dt>You save</dt><dd>${usd(deal.save)} (${pct(deal.discount)})</dd>
      <dt>${escape(deal.category)} norm</dt><dd>${median.toFixed(1)}% off — the middle of this category's cuts</dd>
      <dt>Price checked</dt><dd>${escape(checkedAt(deal.checkedAt ?? CHECKED_AT))}</dd>
      <dt>Read from</dt><dd><a href="${escape(deal.source)}" rel="noopener noreferrer" target="_blank">${escape(deal.sourceName)}</a></dd>
      <dt>Store</dt><dd>${escape(hostOf(deal.url) || deal.store)}</dd>
    </dl>
  </div>

  ${note}

  <a class="cta" href="${escape(deal.url)}" rel="noopener noreferrer" target="_blank">Open it at ${escape(deal.store)} →</a>
</article>`;
}

/** A hash that matches nothing. */
export function missing() {
  return `<article class="detail">
  <a class="back" href="#/">← All deals</a>
  <h1>No deal at this address</h1>
  <p class="note">The board has ${DEALS.length} deals. <a href="#/">See them all</a>.</p>
</article>`;
}
