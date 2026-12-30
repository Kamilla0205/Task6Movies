import { clampNum, random64BitSeed } from "./utils.js";
import { loadLocales, fetchMovies } from "./api.js";
import { renderTable } from "./ui/tableView.js";
import { appendGalleryCards } from "./ui/galleryView.js";
import { exportCurrentPageZip } from "./exportZip.js";

const PAGE_SIZE = 20;

const state = {
  locale: "en-US",
  seed: "987654321098765",
  likes: 3.5,
  reviews: 2.0,
  viewMode: "table",
  page: 1,
  galleryPage: 0,
  galleryLoading: false,
  expandedTableIndex: null,
  tableItems: [],
  requestSeq: 0,
  exporting: false
};

const activePlayers = new Map();

const el = {
  localeSelect: document.getElementById("localeSelect"),
  seedInput: document.getElementById("seedInput"),
  randomSeedBtn: document.getElementById("randomSeedBtn"),
  likesRange: document.getElementById("likesRange"),
  likesInput: document.getElementById("likesInput"),
  reviewsRange: document.getElementById("reviewsRange"),
  reviewsInput: document.getElementById("reviewsInput"),
  exportZipBtn: document.getElementById("exportZipBtn"),
  exportBanner: document.getElementById("exportBanner"),
  exportStatusText: document.getElementById("exportStatusText"),
  exportProgressBar: document.getElementById("exportProgressBar"),
  tableViewBtn: document.getElementById("tableViewBtn"),
  galleryViewBtn: document.getElementById("galleryViewBtn"),
  tableSection: document.getElementById("tableSection"),
  gallerySection: document.getElementById("gallerySection"),
  tableBody: document.getElementById("tableBody"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  currentPageBadge: document.getElementById("currentPageBadge"),
  pageInfo: document.getElementById("pageInfo"),
  galleryGrid: document.getElementById("galleryGrid"),
  gallerySentinel: document.getElementById("gallerySentinel"),
  gallerySpinner: document.getElementById("gallerySpinner"),
  galleryStatusText: document.getElementById("galleryStatusText"),
  statusBanner: document.getElementById("statusBanner")
};

const showError = (msg) => {
  el.statusBanner.textContent = msg;
  el.statusBanner.classList.remove("d-none");
};
const clearError = () => el.statusBanner.classList.add("d-none");
const stopAllPlayers = () => {
  for (const stopFn of activePlayers.values()) stopFn();
  activePlayers.clear();
};

const appCtx = { state, activePlayers, stopAllPlayers, showError, clearError };

function onParametersChanged() {
  stopAllPlayers();
  state.page = 1;
  state.expandedTableIndex = null;
  state.galleryPage = 0;

  if (state.viewMode === "table") {
    loadTablePage();
  } else {
    el.galleryGrid.innerHTML = "";
    window.scrollTo({ top: 0, behavior: "instant" });
    loadNextGalleryPage();
  }
}

let debounceTimer = null;
const scheduleReload = () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(onParametersChanged, 120);
};

function handleToggleRow(index) {
  stopAllPlayers();
  state.expandedTableIndex = state.expandedTableIndex === index ? null : index;
  renderTable(el.tableBody, state.tableItems, appCtx, handleToggleRow);
}

async function loadTablePage() {
  clearError();
  stopAllPlayers();
  const seq = ++state.requestSeq;
  try {
    const data = await fetchMovies({
      locale: state.locale,
      seed: state.seed,
      page: state.page,
      pageSize: PAGE_SIZE,
      likes: state.likes,
      reviews: state.reviews
    });
    if (seq !== state.requestSeq) return;
    state.tableItems = data.items;
    renderTable(el.tableBody, data.items, appCtx, handleToggleRow);
    const start = (state.page - 1) * PAGE_SIZE + 1;
    el.pageInfo.textContent = `Page ${state.page} (${start}–${start + data.items.length - 1})`;
    el.currentPageBadge.textContent = String(state.page);
    el.prevPageBtn.disabled = state.page <= 1;
  } catch (err) {
    if (seq === state.requestSeq) showError(err.message);
  }
}

async function loadNextGalleryPage() {
  if (state.galleryLoading || state.viewMode !== "gallery") return;
  state.galleryLoading = true;
  el.gallerySpinner.classList.remove("d-none");
  el.galleryStatusText.textContent = "Loading movies...";
  clearError();

  const seq = state.requestSeq;
  const nextPage = state.galleryPage + 1;
  try {
    const data = await fetchMovies({
      locale: state.locale,
      seed: state.seed,
      page: nextPage,
      pageSize: PAGE_SIZE,
      likes: state.likes,
      reviews: state.reviews
    });
    if (seq !== state.requestSeq || state.viewMode !== "gallery") return;
    state.galleryPage = nextPage;
    appendGalleryCards(el.galleryGrid, data.items, appCtx);
    el.galleryStatusText.textContent = "Scroll to load more movies...";
  } catch (err) {
    if (seq === state.requestSeq) showError(err.message);
    el.galleryStatusText.textContent = "Error loading movies.";
  } finally {
    if (seq === state.requestSeq) {
      state.galleryLoading = false;
      el.gallerySpinner.classList.add("d-none");
    }
  }
}

new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && state.viewMode === "gallery") loadNextGalleryPage();
}, { rootMargin: "250px" }).observe(el.gallerySentinel);

// Event wiring
el.exportZipBtn.addEventListener("click", () => exportCurrentPageZip(appCtx, el));
el.localeSelect.addEventListener("change", () => { state.locale = el.localeSelect.value; onParametersChanged(); });
el.seedInput.addEventListener("input", () => { state.seed = el.seedInput.value.trim(); scheduleReload(); });
el.randomSeedBtn.addEventListener("click", () => {
  state.seed = random64BitSeed();
  el.seedInput.value = state.seed;
  onParametersChanged();
});

const bindSlider = (range, input, key, fallback) => {
  const sync = (val) => {
    state[key] = clampNum(val, 0, 10, fallback);
    range.value = state[key];
    input.value = state[key];
    scheduleReload();
  };
  range.addEventListener("input", () => sync(range.value));
  input.addEventListener("input", () => sync(input.value));
};
bindSlider(el.likesRange, el.likesInput, "likes", 3.5);
bindSlider(el.reviewsRange, el.reviewsInput, "reviews", 2.0);

el.tableViewBtn.addEventListener("click", () => {
  if (state.viewMode === "table") return;
  stopAllPlayers();
  state.viewMode = "table";
  el.tableViewBtn.className = "btn btn-primary active";
  el.galleryViewBtn.className = "btn btn-outline-primary";
  el.tableSection.classList.remove("d-none");
  el.gallerySection.classList.add("d-none");
  state.page = 1;
  state.expandedTableIndex = null;
  loadTablePage();
});

el.galleryViewBtn.addEventListener("click", () => {
  if (state.viewMode === "gallery") return;
  stopAllPlayers();
  state.viewMode = "gallery";
  el.galleryViewBtn.className = "btn btn-primary active";
  el.tableViewBtn.className = "btn btn-outline-primary";
  el.gallerySection.classList.remove("d-none");
  el.tableSection.classList.add("d-none");
  state.galleryPage = 0;
  el.galleryGrid.innerHTML = "";
  window.scrollTo({ top: 0, behavior: "instant" });
  loadNextGalleryPage();
});

el.prevPageBtn.addEventListener("click", () => {
  if (state.page > 1) { state.page--; state.expandedTableIndex = null; loadTablePage(); }
});
el.nextPageBtn.addEventListener("click", () => {
  state.page++; state.expandedTableIndex = null; loadTablePage();
});

(async () => {
  try {
    const locales = await loadLocales();
    el.localeSelect.innerHTML = locales.map((l) => `<option value="${l.id}">${l.displayName}</option>`).join("");
    if (locales.length > 0) {
      state.locale = locales[0].id;
      el.localeSelect.value = state.locale;
    }
    await loadTablePage();
  } catch (err) {
    showError(err.message);
  }
})();
