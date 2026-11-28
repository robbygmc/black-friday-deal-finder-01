// Deal maths: discount, savings, the honest-signal labels and the value
// score that orders the page. The score rewards a deep percentage cut and a
// large dollar saving, then adjusts for the verdict — an inflated list price
// or a routine sale is pushed down even when its headline percentage is big.

export const VERDICTS = {
  'new-low': { label: 'New low', tone: 'great', bonus: 8 },
  strong: { label: 'Strong price', tone: 'good', bonus: 5 },
  beaten: { label: 'Beaten elsewhere', tone: 'warn', bonus: -6 },
  inflated: { label: 'Inflated list price', tone: 'warn', bonus: -18 },
  routine: { label: 'Routine sale', tone: 'warn', bonus: -8 },
};

export function savings(deal) {
  return Math.round((deal.usual - deal.price) * 100) / 100;
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function valueScore(deal) {
  const pctPart = discountPct(deal) * 0.75;
  const dollarsPart = Math.min(savings(deal) / 10, 20);
  const verdictPart = VERDICTS[deal.verdict]?.bonus ?? 0;
  const raw = Math.round(pctPart + dollarsPart + verdictPart);
  return Math.max(1, Math.min(99, raw));
}

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const SORTERS = {
  score: (a, b) => valueScore(b) - valueScore(a),
  discount: (a, b) => discountPct(b) - discountPct(a),
  saving: (a, b) => savings(b) - savings(a),
  price: (a, b) => a.price - b.price,
};
