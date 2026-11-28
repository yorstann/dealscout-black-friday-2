// DealScout 2 shell: loads the deal list lazily, then renders the board,
// the detail pages, and the comparison page from the hash route. The deal
// data arrives by dynamic import so the first load is only the shell: the
// index page, the stylesheet, and these small modules.

import { listView, detailView } from "./views.js";
import { compareView } from "./compare.js";

const app = document.getElementById("app");

const state = {
  q: "",
  store: "All",
  category: "All",
  verdict: "All",
  sort: "verdict",
};

let deals = null;
let checkedLabel = "";

async function loadDeals() {
  if (deals) return;
  const mod = await import("./deals.js");
  deals = mod.DEALS;
  checkedLabel = mod.CHECKED_LABEL;
}

function render() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/deal/")) {
    app.innerHTML = detailView(deals, hash.slice(7), checkedLabel);
  } else if (hash === "#/compare") {
    app.innerHTML = compareView(deals, checkedLabel);
  } else {
    app.innerHTML = listView(deals, state, checkedLabel);
    wireControls();
  }
  window.scrollTo(0, 0);
}

function wireControls() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.q = q.value;
      refreshGrid();
    });
  }
  const sort = document.getElementById("sort");
  if (sort) {
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      refreshGrid();
    });
  }
  const verdict = document.getElementById("verdict-filter");
  if (verdict) {
    verdict.addEventListener("change", () => {
      state.verdict = verdict.value;
      refreshGrid();
    });
  }
  app.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.category;
      app.querySelectorAll("[data-category]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      refreshGrid();
    });
  });
  app.querySelectorAll("[data-store]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.store = btn.dataset.store;
      app.querySelectorAll("[data-store]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      refreshGrid();
    });
  });
}

// Re-render only the grid and the count line, so typing in the search box
// never loses focus or scroll position.
function refreshGrid() {
  const full = listView(deals, state, checkedLabel);
  const doc = new DOMParser().parseFromString(`<div>${full}</div>`, "text/html");
  const grid = doc.querySelector(".grid, .empty");
  const count = doc.querySelector(".count-line");
  const currentGrid = app.querySelector(".grid, .empty");
  const currentCount = app.querySelector(".count-line");
  if (grid && currentGrid) currentGrid.replaceWith(grid);
  if (count && currentCount) currentCount.replaceWith(count);
}

window.addEventListener("hashchange", () => {
  loadDeals().then(render);
});

loadDeals()
  .then(render)
  .catch(() => {
    app.innerHTML = `<p class="empty">The deal board failed to load. Please reload the page.</p>`;
  });
