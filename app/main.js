// Deal Radar's wiring: the filter state, the hash routes, and the one render pass that turns
// both into a screen. The deal data is in data.js, so nothing here goes over the network.
//
//   #/            the board, with search, category, store, discount and sort
//   #/deal/<id>   one deal in full
//
// window.__shotReady is false while a screen is being built and true once it is on the page,
// so a screenshot script knows when to take the shot.

import { DEALS, CHECKED_AT } from './data.js';
import { grid, resultLine, detail, missing } from './views.js';
import { pct, checkedAt } from './format.js';

const $ = (id) => document.getElementById(id);

/** Everything the board is filtered and sorted by. Categories are a set: none means all. */
const state = {
  query: '',
  categories: new Set(),
  store: '',
  minDiscount: 0,
  sort: 'score',
};

const SORTS = {
  score: (a, b) => b.score - a.score || b.save - a.save,
  discount: (a, b) => b.discount - a.discount || b.save - a.save,
  save: (a, b) => b.save - a.save || b.discount - a.discount,
  price: (a, b) => a.sale - b.sale,
  name: (a, b) => a.product.localeCompare(b.product),
};

const countBy = (key) => {
  const counts = {};
  for (const deal of DEALS) counts[deal[key]] = (counts[deal[key]] ?? 0) + 1;
  return counts;
};

/** A deal matches when every active filter lets it through. */
function matches(deal) {
  if (state.categories.size > 0 && !state.categories.has(deal.category)) return false;
  if (state.store && deal.store !== state.store) return false;
  if (deal.discount < state.minDiscount) return false;
  const q = state.query.trim().toLowerCase();
  if (q === '') return true;
  return `${deal.product} ${deal.store} ${deal.category}`.toLowerCase().includes(q);
}

function visible() {
  return DEALS.filter(matches).sort(SORTS[state.sort] ?? SORTS.score);
}

/** The category chips, each with how many deals it holds under the other active filters. */
function renderChips() {
  const host = $('cats');
  const counts = countBy('category');
  const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const chips = names.map((name) => {
    const pressed = state.categories.has(name) ? 'true' : 'false';
    return `<button type="button" class="chip" data-cat="${name}" aria-pressed="${pressed}">${name}<span class="n">${counts[name]}</span></button>`;
  });
  const all = `<button type="button" class="chip" data-cat="" aria-pressed="${state.categories.size === 0}">All deals<span class="n">${DEALS.length}</span></button>`;
  host.innerHTML = all + chips.join('');
}

/** The store menu, built once: a fixed list of the stores the board actually covers. */
function renderStores() {
  const select = $('store');
  const counts = countBy('store');
  const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  select.innerHTML =
    `<option value="">Any store (${DEALS.length})</option>` +
    names.map((name) => `<option value="${name}">${name} (${counts[name]})</option>`).join('');
}

/** The numbers in the masthead, each measured over the whole board and not the filtered view. */
function renderStats() {
  const deepest = DEALS.reduce((best, d) => (d.discount > best.discount ? d : best), DEALS[0]);
  $('stat-count').textContent = DEALS.length;
  $('stat-stores').textContent = new Set(DEALS.map((d) => d.store)).size;
  $('stat-deepest').textContent = pct(deepest.discount);
  $('stat-deepest').classList.add('hot');
  $('stat-checked').textContent = checkedAt(CHECKED_AT);
  $('foot-checked').textContent = checkedAt(CHECKED_AT);
  $('foot-checked').setAttribute('datetime', CHECKED_AT);
  const sources = [...new Map(DEALS.map((d) => [d.source, d.sourceName])).entries()];
  $('foot-src').innerHTML =
    'Read from ' +
    sources.map(([url, name]) => `<a href="${url}" rel="noopener noreferrer" target="_blank">${name}</a>`).join(' and ') +
    '.';
}

/** The board: the filtered deals, the line above them, and the empty state. */
function renderBoard() {
  const shown = visible();
  $('deals').innerHTML = grid(shown);
  $('result-line').innerHTML = resultLine(shown, DEALS.length);
  $('empty').hidden = shown.length > 0;
}

/** One screen, picked by the hash. */
function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  const board = document.querySelector('main');
  const controls = $('controls');

  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.product : 'No deal'} · Deal Radar`;
    board.innerHTML = found ? detail(found) : missing();
    controls.hidden = true;
  } else {
    document.title = 'Deal Radar · Black Friday 2026';
    board.innerHTML = `
      <p class="result-line" id="result-line"></p>
      <section class="grid" id="deals" aria-label="Deals"></section>
      <p class="empty" id="empty" hidden>No deal matches those filters. <button type="button" class="linkish" id="reset">Clear them</button>.</p>`;
    controls.hidden = false;
    renderBoard();
    $('reset').addEventListener('click', clearFilters);
  }

  window.scrollTo(0, 0);
  window.__shotReady = true;
}

/** Filter changes redraw the grid only, so the search box keeps its focus and caret. */
function refresh() {
  renderBoard();
}

function clearFilters() {
  state.query = '';
  state.categories.clear();
  state.store = '';
  state.minDiscount = 0;
  state.sort = 'score';
  $('q').value = '';
  $('store').value = '';
  $('discount').value = '0';
  $('sort').value = 'score';
  renderChips();
  refresh();
}

function wire() {
  $('q').addEventListener('input', (event) => {
    state.query = event.target.value;
    refresh();
  });

  $('store').addEventListener('change', (event) => {
    state.store = event.target.value;
    refresh();
  });

  $('discount').addEventListener('change', (event) => {
    state.minDiscount = Number(event.target.value);
    refresh();
  });

  $('sort').addEventListener('change', (event) => {
    state.sort = event.target.value;
    refresh();
  });

  // Chips toggle: none pressed means every category, more than one means any of them.
  $('cats').addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    const name = chip.dataset.cat;
    if (name === '') state.categories.clear();
    else if (state.categories.has(name)) state.categories.delete(name);
    else state.categories.add(name);
    renderChips();
    refresh();
  });

  // Ctrl/Cmd-K jumps to the search box, the way a shop's own site does.
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      $('q').focus();
      $('q').select();
    }
  });

  window.addEventListener('hashchange', render);
}

renderStores();
renderChips();
renderStats();
wire();
render();
