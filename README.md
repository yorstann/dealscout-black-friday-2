# DealScout — Black Friday 2026 deals, checked live

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/yorstann/dealscout-black-friday-2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/yorstann/dealscout-black-friday-2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealScout is a Black Friday 2026 deal finder with **80 real deals** across **7 stores** (Amazon, Best Buy, Walmart, Target, Kohl's, Newegg, Home Depot) and **8 categories** (TVs, Laptops & PCs, PC Parts, Audio, Home, Tools, Toys & Games, Fashion). Total savings on the board: **$14,077.65**, including **13 new all-time lows** and a biggest cut of 79%.

Every deal names its store, its sale price and its usual price in US dollars, a link to the product at the store, when its price was checked and the source that showed it, plus an honest verdict: *New low* (the lowest price the sources have ever recorded), *Strong deal* (a real cut of 25% or more, or a large dollar saving), or *Routine* (a genuine cut, but small — shop around first). Forty deals were checked live Friday 27 November 2026; forty more were checked live Saturday 28 November 2026, and two of the forty were re-checked and corrected the same day — the MacBook Pro 14 (M6) dropped to $1,779, and the Apple Watch Series 12 is $299 at Best Buy, not $329 at Amazon as first listed.

## What the site does

- **Search, filter, sort** — live search across products and stores, category and store chips, a verdict filter, and sorting by verdict, biggest % off, most dollars saved, or price.
- **Price battles** — five products that more than one store sells, priced side by side on a dedicated comparison page (`#/compare`), cheapest first and winner highlighted. Where every store matches, the site says so instead of pretending one wins: MacBook Air 13 (M5) is $60 cheaper at Amazon than Best Buy; the Apple Watch Series 12 is $30 cheaper at Best Buy than Amazon; the Beats Studio Pro is $41 cheaper at Walmart than Amazon; AirPods Pro 3 and the Dyson V9 are the same price everywhere.
- **Deal detail pages** — the full note, the source, the check time, and the same-product comparison for the product.
- **Fast first load** — the deal list is loaded by dynamic import after the shell is on screen, so the first load is only the index page, the stylesheet, and the small modules. Plain HTML, CSS, and JavaScript; no framework, no web font.

## Run it

```sh
deno run --allow-net --allow-read serve.ts
# open http://localhost:8123/
```

## License

MIT — see [LICENSE](LICENSE).
