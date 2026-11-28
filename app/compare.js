// The cross-store comparison page: one table per product that more than one
// store sells, cheapest price first, winner highlighted, so a shopper can
// see in one glance where to buy each thing.

import { money, discountPct, dollarsSaved, comparePairs } from "./filters.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function compareView(deals, checkedLabel) {
  const pairs = comparePairs(deals);
  const tables = pairs
    .map((p) => {
      const rows = p.deals
        .map(
          (d, i) => `<tr class="${i === 0 ? "winner" : ""}">
      <td>${esc(d.store)}${i === 0 ? " ★" : ""}</td>
      <td class="num">${money(d.price)}</td>
      <td class="num">${money(d.was)}</td>
      <td class="num">−${discountPct(d)}%</td>
      <td class="num">Save ${money(dollarsSaved(d))}</td>
      <td><a href="${esc(d.url)}" target="_blank" rel="noopener">Buy ↗</a></td>
    </tr>`
        )
        .join("");
      const head = p.tie
        ? "Every store matches — buy wherever it's in stock."
        : `${esc(p.deals[0].store)} wins by ${money(p.gap)} — the cheapest price for this product.`;
      return `<section class="compare-table">
  <h2><a href="#/deal/${p.deals[0].id}">${esc(p.title)}</a></h2>
  <p class="compare-head">${head}</p>
  <table>
    <thead><tr><th>Store</th><th class="num">Sale</th><th class="num">Usual</th><th class="num">Off</th><th class="num">You save</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</section>`;
    })
    .join("");
  return `<p class="crumbs"><a href="#/">← All deals</a></p>
<h1 class="page-title">Price battles</h1>
<p class="page-intro">Five products that more than one store sells, priced side by side. The cheapest price is marked; where every store matches, say so rather than pretending one wins. ${esc(checkedLabel)}.</p>
${tables}`;
}
