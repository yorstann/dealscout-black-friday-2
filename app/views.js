// Renders the DealScout 2 board and detail pages as plain HTML strings.
// These functions take the deals as a parameter: they never import the data
// themselves, so the first load of the page stays small and the deal list is
// only fetched once the shell is already on screen.

import { money, dollarsSaved, discountPct, VERDICT_LABEL, sortDeals, filterDeals, boardTotals, comparePairs, CATEGORIES, STORES } from "./filters.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function dealLink(d) {
  return `#/deal/${d.id}`;
}

// One compact card: title, store and category, the price story, the
// verdict, and the source. The long note lives on the detail page, not here,
// so the cover shows nine cards instead of three.
function cardView(d) {
  const pct = discountPct(d);
  return `<article class="card">
  <a class="card-title" href="${dealLink(d)}">${esc(d.title)}</a>
  <div class="card-meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
  <div class="card-price"><span class="sale">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="pct">−${pct}%</span></div>
  <div class="card-save">Save ${money(dollarsSaved(d))} <span class="verdict ${d.verdict}">${VERDICT_LABEL[d.verdict]}</span></div>
  <div class="card-source">Source: ${esc(d.source)}</div>
  <a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">Buy at ${esc(d.store)} ↗</a>
</article>`;
}

// One compact teaser line for the price battles: the three biggest wins,
// so the board shows the comparison on first open without spending 200px
// on the full strip. The full tables live on the comparison page.
function teaserBar(pairs) {
  const wins = pairs.filter((p) => !p.tie).slice(0, 3);
  const bits = wins.map((p) => {
    const w = p.deals[0];
    const short = p.title.length > 44 ? p.title.slice(0, 44).replace(/\s+\S*$/, "") + "…" : p.title;
    return `${esc(short)} — ${esc(w.store)} wins by ${money(p.gap)}`;
  });
  return `<p class="teaser">⚡ <strong>Price battles:</strong> ${bits.join(" · ")} · <a href="#/compare">Full comparison →</a></p>`;
}

export function listView(deals, state, checkedLabel) {
  const totals = boardTotals(deals);
  const pairs = comparePairs(deals);
  const filtered = sortDeals(filterDeals(deals, state), state.sort);
  const stats = `<section class="stats">
  <div class="stat"><strong>${totals.count}</strong><span>verified deals</span></div>
  <div class="stat"><strong>${money(totals.totalSaved)}</strong><span>total savings</span></div>
  <div class="stat"><strong>${totals.newLows}</strong><span>new all-time lows</span></div>
  <div class="stat"><strong>${totals.biggest}%</strong><span>biggest cut</span></div>
  <div class="stat"><strong>${totals.stores}</strong><span>stores checked</span></div>
</section>`;
  const battles = teaserBar(pairs);
  const catButtons = ["All", ...CATEGORIES]
    .map((c) => `<button class="chip${state.category === c ? " active" : ""}" data-category="${esc(c)}">${esc(c)}</button>`)
    .join("");
  const storeButtons = ["All", ...STORES]
    .map((s) => `<button class="chip${state.store === s ? " active" : ""}" data-store="${esc(s)}">${esc(s)}</button>`)
    .join("");
  const controls = `<section class="controls">
  <input id="q" type="search" placeholder="Search a product or store…" value="${esc(state.q)}" aria-label="Search deals">
  <div class="chips" role="group" aria-label="Category">${catButtons}</div>
  <div class="chips" role="group" aria-label="Store">${storeButtons}</div>
  <div class="sort-row">
    <label>Sort
      <select id="sort">
        <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
        <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off</option>
        <option value="saved"${state.sort === "saved" ? " selected" : ""}>Most dollars saved</option>
        <option value="price-asc"${state.sort === "price-asc" ? " selected" : ""}>Lowest price</option>
        <option value="price-desc"${state.sort === "price-desc" ? " selected" : ""}>Highest price</option>
      </select>
    </label>
    <label>Verdict
      <select id="verdict-filter">
        <option value="All"${state.verdict === "All" ? " selected" : ""}>All verdicts</option>
        <option value="new-low"${state.verdict === "new-low" ? " selected" : ""}>New lows only</option>
        <option value="strong"${state.verdict === "strong" ? " selected" : ""}>Strong deals only</option>
        <option value="routine"${state.verdict === "routine" ? " selected" : ""}>Routine only</option>
      </select>
    </label>
  </div>
</section>`;
  const grid = filtered.length
    ? `<section class="grid">${filtered.map(cardView).join("")}</section>`
    : `<p class="empty">No deals match that search. Try a different word, or clear the filters.</p>`;
  return `${stats}
${battles}
${controls}
<p class="count-line">Showing ${filtered.length} of ${deals.length} deals · ${esc(checkedLabel)} · Prices move during Black Friday — confirm at checkout.</p>
${grid}`;
}

// The detail page: the full note, the source, the check time, and, where the
// same product is cheaper (or matched) somewhere else, the comparison block.
export function detailView(deals, id, checkedLabel) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    return `<p class="empty">That deal is not on this board any more. <a href="#/">Back to all deals</a></p>`;
  }
  const other = d.compare ? deals.find((x) => x.id === d.compare) : null;
  const tie = other && d.price === other.price;
  const compareBlock = other
    ? `<section class="compare-box">
    <h2>Same product, another store</h2>
    <div class="compare-rows">
      <div class="compare-row${d.price <= other.price ? " win" : ""}"><span>${esc(d.store)}</span><strong>${money(d.price)}</strong><span>${tie ? "← same price" : d.price < other.price ? "← cheapest" : ""}</span></div>
      <div class="compare-row${other.price <= d.price ? " win" : ""}"><span>${esc(other.store)}</span><strong>${money(other.price)}</strong><span>${tie ? "← same price" : other.price < d.price ? "← cheapest" : ""}</span></div>
    </div>
    <p class="compare-note">${d.price === other.price
      ? "Both stores list the identical price — buy wherever it's in stock."
      : d.price < other.price
        ? `${esc(d.store)} is ${money(other.price - d.price)} cheaper than ${esc(other.store)} for the same product.`
        : `${esc(other.store)} is ${money(d.price - other.price)} cheaper than ${esc(d.store)} for the same product.`}</p>
    <a class="compare-link" href="${dealLink(other.id)}">See the ${esc(other.store)} listing →</a>
  </section>`
    : "";
  return `<p class="crumbs"><a href="#/">← All deals</a> · <a href="#/compare">Price battles</a></p>
<article class="detail">
  <h1>${esc(d.title)}</h1>
  <div class="detail-meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span><span class="verdict ${d.verdict}">${VERDICT_LABEL[d.verdict]}</span></div>
  <div class="detail-price"><span class="sale">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="pct">−${discountPct(d)}%</span></div>
  <p class="detail-save">You save ${money(dollarsSaved(d))} — ${discountPct(d)}% off the usual price.</p>
  <p class="detail-note">${esc(d.note)}</p>
  <p class="detail-source">Source: ${esc(d.source)}. ${esc(checkedLabel)}.</p>
  <a class="buy big" href="${esc(d.url)}" target="_blank" rel="noopener">Buy at ${esc(d.store)} ↗</a>
</article>
${compareBlock}`;
}
