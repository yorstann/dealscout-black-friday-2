// Pure helpers for the DealScout 2 board. Nothing here touches the DOM: every
// function takes plain data and returns plain data, so the numbers the page
// shows can be checked from a shell without a browser.

export const STORES = [
  "Amazon",
  "Best Buy",
  "Walmart",
  "Target",
  "Kohl's",
  "Newegg",
  "Home Depot",
];

export const CATEGORIES = [
  "TVs",
  "Laptops & PCs",
  "PC Parts",
  "Audio",
  "Home",
  "Tools",
  "Toys & Games",
  "Fashion",
];

export function money(n) {
  const s = n.toFixed(2).replace(/\.00$/, "");
  const [int, dec] = s.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return "$" + (dec ? grouped + "." + dec : grouped);
}

export function dollarsSaved(d) {
  return d.was - d.price;
}

export function discountPct(d) {
  return Math.round((d.was - d.price) / d.was * 100);
}

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  routine: "Routine",
};

export function verdictRank(d) {
  return d.verdict === "new-low" ? 2 : d.verdict === "strong" ? 1 : 0;
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "pct") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a));
  } else if (sort === "saved") {
    list.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || discountPct(b) - discountPct(a));
  } else if (sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else {
    list.sort((a, b) => verdictRank(b) - verdictRank(a) || dollarsSaved(b) - dollarsSaved(a));
  }
  return list;
}

export function filterDeals(deals, state) {
  return deals.filter((d) => {
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (state.q) {
      const q = state.q.toLowerCase();
      const hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// Board totals: how many deals, how much money saved, how many new lows,
// and the biggest percent cut anywhere on the board.
export function boardTotals(deals) {
  const totalSaved = deals.reduce((s, d) => s + dollarsSaved(d), 0);
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const biggest = deals.reduce((m, d) => Math.max(m, discountPct(d)), 0);
  const stores = new Set(deals.map((d) => d.store)).size;
  return {
    count: deals.length,
    totalSaved,
    newLows,
    biggest,
    stores,
  };
}

// Group the compare-linked deals into pairs, one per product. Each pair
// carries its deals sorted cheapest first, and a note on whether the
// cheapest store actually wins or whether every store matches.
export function comparePairs(deals) {
  const byId = new Map(deals.map((d) => [d.id, d]));
  const seen = new Set();
  const pairs = [];
  for (const d of deals) {
    if (!d.compare || seen.has(d.id)) continue;
    const other = byId.get(d.compare);
    if (!other) continue;
    seen.add(d.id);
    seen.add(other.id);
    const list = [d, other].sort((a, b) => a.price - b.price);
    const gap = list[1].price - list[0].price;
    pairs.push({
      title: d.title,
      deals: list,
      gap,
      tie: gap < 1,
    });
  }
  pairs.sort((a, b) => b.gap - a.gap);
  return pairs;
}
