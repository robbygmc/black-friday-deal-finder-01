# DealCheck — Black Friday 2026 deal finder

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/robbygmc/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/robbygmc/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder with 29 checked deals
across five stores (Best Buy, Walmart, Target, Amazon, Newegg) and eight
categories. Every deal was found and
checked on 28 Nov 2026; each card shows the product, store, store link, sale
price, usual price, discount, when the price was checked, where it was read,
and an honest signal on whether the deal is really a deal (new low, strong
price, beaten elsewhere, inflated list price, or routine sale).

## Features

- Search plus filters by category, store, minimum discount and deal signal
- Sorting by value score, discount, dollar saving or price
- A value score that rewards deep cuts and large savings, then penalises
  inflated list prices and routine sales
- A head-to-head panel comparing the same product across two stores
- Works on desktop and phone; loads nothing from the network

## Run it

```sh
node serve.ts          # preview at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell and filter controls
- `app/style.css` — all styling (system fonts, no external assets)
- `app/deals.js` — the checked deal records
- `app/score.js` — discount, savings, verdicts and the value score
- `app/render.js` — card, comparison and summary rendering
- `app/app.js` — filter state, URL parameters and events
- `main.ts` — copies `app/` and `screenshots/` to the output and writes the dossier
