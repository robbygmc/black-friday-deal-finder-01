// Rendering: builds the deal cards, the head-to-head comparison panel and
// the result summary from the filtered list. All markup is created here so
// app.js only owns state and events.

import { CHECKED_AT } from './deals.js';
import { VERDICTS, discountPct, money, savings, valueScore } from './score.js';

const CATEGORY_MARKS = {
  Audio: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',
  TVs: 'M3 6h18v11H3zM9 21h6',
  Laptops: 'M5 5h14v10H5zM3 19h18',
  Tablets: 'M6 3h12v18H6zM11 18h2',
  'PC Parts': 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  Gaming: 'M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L15 15H9l-1.6 1.8A3 3 0 0 1 2 15v-2a4 4 0 0 1 4-4zM7 12v3M5.5 13.5h3M16 12h.01M18.5 14h.01',
  Phones: 'M7 2h10v20H7zM11 18h2',
  Wearables: 'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM9 3h6M9 21h6M10 8v2l2 2',
};

function mark(category) {
  const path = CATEGORY_MARKS[category] ?? CATEGORY_MARKS.Audio;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function dealCard(deal, rank) {
  const verdict = VERDICTS[deal.verdict];
  const score = valueScore(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="tile" aria-hidden="true">${mark(deal.category)}</span>
      <div class="card-tags">
        <span class="tag">${deal.category}</span>
        <span class="tag tag-store">${deal.store}</span>
      </div>
      <span class="verdict verdict-${verdict.tone}">${verdict.label}</span>
    </div>
    <h3>${deal.product}</h3>
    <p class="note">${deal.note}</p>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${discountPct(deal)}%</span>
    </div>
    <p class="saving">You save ${money(savings(deal))}</p>
    <div class="score" role="img" aria-label="Value score ${score} out of 100">
      <span class="score-label">Value score ${score}</span>
      <span class="score-bar"><span style="width:${score}%"></span></span>
    </div>
    <p class="evidence">${deal.evidence}</p>
    <p class="checked">Checked ${CHECKED_AT} · Price read at: ${deal.source}</p>
    <a class="buy" href="${deal.url}" target="_blank" rel="noopener noreferrer">See it at ${deal.store}</a>
    ${rank ? `<span class="rank">#${rank} by value</span>` : ''}
  </article>`;
}

export function renderGrid(container, deals, rankedIds) {
  if (deals.length === 0) {
    container.innerHTML = `
      <div class="empty">
        <h3>No deals match those filters</h3>
        <p>Try a lower discount threshold, another store, or clear the search.</p>
      </div>`;
    return;
  }
  container.innerHTML = deals
    .map((deal) => dealCard(deal, rankedIds.indexOf(deal.id) + 1))
    .join('');
}

export function renderComparison(container, deals) {
  const group = deals.filter((deal) => deal.compareGroup === 'ipad-a16');
  if (group.length < 2) {
    container.innerHTML = '';
    return;
  }
  const [winner, ...rest] = [...group].sort((a, b) => a.price - b.price);
  const rows = [winner, ...rest]
    .map(
      (deal) => `
      <div class="compare-row${deal === winner ? ' compare-winner' : ''}">
        <span class="compare-store">${deal.store}${deal === winner ? ' · cheapest' : ''}</span>
        <span class="compare-price">${money(deal.price)}</span>
        <a href="${deal.url}" target="_blank" rel="noopener noreferrer">View deal</a>
      </div>`,
    )
    .join('');
  const gap = money(rest[0].price - winner.price);
  container.innerHTML = `
    <h2>Same product, two stores</h2>
    <p class="compare-intro">Apple 11-inch iPad A16 (128GB) — ${winner.store} wins by ${gap}. Both prices checked ${CHECKED_AT}.</p>
    ${rows}`;
}

export function renderSummary(container, shown, total, sortLabel) {
  container.textContent =
    shown === total
      ? `Showing all ${total} checked deals · sorted by ${sortLabel}`
      : `Showing ${shown} of ${total} deals · sorted by ${sortLabel}`;
}
