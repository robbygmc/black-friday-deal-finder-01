// Page state and filtering: reads the controls (and shareable URL
// parameters such as ?q=airpods&category=Audio&min=40), filters the checked
// deals by search text, category, store, discount and signal, sorts them,
// and hands the result to render.js.

import { DEALS } from './deals.js';
import { SORTERS, discountPct, valueScore } from './score.js';
import { renderComparison, renderGrid, renderSummary } from './render.js';

const SORT_LABELS = {
  score: 'value score',
  discount: 'biggest discount',
  saving: 'biggest dollar saving',
  price: 'lowest price',
};

const CAUTION_VERDICTS = new Set(['beaten', 'inflated', 'routine']);

const els = {
  search: document.querySelector('#search'),
  category: document.querySelector('#category'),
  store: document.querySelector('#store'),
  minDiscount: document.querySelector('#min-discount'),
  signal: document.querySelector('#signal'),
  sort: document.querySelector('#sort'),
  grid: document.querySelector('#grid'),
  summary: document.querySelector('#summary'),
  comparison: document.querySelector('#comparison'),
  reset: document.querySelector('#reset'),
  stats: document.querySelector('#stats'),
};

function fillOptions(select, values, allLabel) {
  select.innerHTML =
    `<option value="">${allLabel}</option>` +
    values.map((value) => `<option value="${value}">${value}</option>`).join('');
}

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  if (params.has('q')) els.search.value = params.get('q');
  if (params.has('category')) els.category.value = params.get('category');
  if (params.has('store')) els.store.value = params.get('store');
  if (params.has('min')) els.minDiscount.value = params.get('min');
  if (params.has('signal')) els.signal.value = params.get('signal');
  if (params.has('sort')) els.sort.value = params.get('sort');
}

function matchesSignal(deal, signal) {
  if (!signal) return true;
  if (signal === 'strong') return !CAUTION_VERDICTS.has(deal.verdict);
  if (signal === 'caution') return CAUTION_VERDICTS.has(deal.verdict);
  return deal.verdict === signal;
}

function applyFilters() {
  const query = els.search.value.trim().toLowerCase();
  const category = els.category.value;
  const store = els.store.value;
  const minDiscount = Number(els.minDiscount.value || 0);
  const signal = els.signal.value;
  const sortKey = SORTERS[els.sort.value] ? els.sort.value : 'score';

  const filtered = DEALS.filter((deal) => {
    const haystack = `${deal.product} ${deal.brand} ${deal.category} ${deal.store}`.toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (category && deal.category !== category) return false;
    if (store && deal.store !== store) return false;
    if (discountPct(deal) < minDiscount) return false;
    if (!matchesSignal(deal, signal)) return false;
    return true;
  }).sort(SORTERS[sortKey]);

  const rankedIds = [...DEALS].sort(SORTERS.score).map((deal) => deal.id);
  renderGrid(els.grid, filtered, rankedIds);
  renderSummary(els.summary, filtered.length, DEALS.length, SORT_LABELS[sortKey]);
}

function renderStats() {
  const stores = new Set(DEALS.map((deal) => deal.store)).size;
  const categories = new Set(DEALS.map((deal) => deal.category)).size;
  const best = Math.max(...DEALS.map((deal) => discountPct(deal)));
  const topScore = Math.max(...DEALS.map((deal) => valueScore(deal)));
  els.stats.innerHTML = `
    <span><strong>${DEALS.length}</strong> checked deals</span>
    <span><strong>${stores}</strong> stores</span>
    <span><strong>${categories}</strong> categories</span>
    <span>up to <strong>${best}%</strong> off</span>
    <span>top value score <strong>${topScore}</strong></span>`;
}

fillOptions(els.category, [...new Set(DEALS.map((deal) => deal.category))].sort(), 'All categories');
fillOptions(els.store, [...new Set(DEALS.map((deal) => deal.store))].sort(), 'All stores');
stateFromUrl();
renderStats();
renderComparison(els.comparison, DEALS);
applyFilters();

for (const control of [els.search, els.category, els.store, els.minDiscount, els.signal, els.sort]) {
  control.addEventListener('input', applyFilters);
  control.addEventListener('change', applyFilters);
}

els.reset.addEventListener('click', () => {
  els.search.value = '';
  els.category.value = '';
  els.store.value = '';
  els.minDiscount.value = '0';
  els.signal.value = '';
  els.sort.value = 'score';
  applyFilters();
});
