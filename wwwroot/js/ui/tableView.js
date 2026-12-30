import { escapeHtml } from "../utils.js";
import { wireTrailerControls } from "../trailer/player.js";
import { renderReviewsHtml } from "./shared.js";

export function renderTable(tableBody, items, appCtx, onToggleRow) {
  const { state } = appCtx;
  tableBody.innerHTML = "";

  for (const movie of items) {
    const isExpanded = state.expandedTableIndex === movie.index;

    const tr = document.createElement("tr");
    tr.className = "movie-row border-bottom border-secondary border-opacity-10";
    tr.innerHTML = `
      <td class="text-secondary fw-medium">${movie.index}</td>
      <td class="fw-semibold text-white">${escapeHtml(movie.title)}</td>
      <td class="small text-secondary">${escapeHtml(movie.actors.join(", "))}</td>
      <td class="text-secondary">${movie.year}</td>
      <td><span class="badge-genre">${escapeHtml(movie.genre)}</span></td>
      <td class="text-end text-secondary"><i class="bi bi-chevron-${isExpanded ? "up" : "down"}"></i></td>
    `;
    tr.addEventListener("click", () => onToggleRow(movie.index));
    tableBody.appendChild(tr);

    if (isExpanded) {
      const detailTr = document.createElement("tr");
      detailTr.className = "detail-panel border-bottom border-secondary border-opacity-25";
      const detailTd = document.createElement("td");
      detailTd.colSpan = 6;

      detailTd.innerHTML = `
        <div class="row g-3">
          <div class="col-md-5 col-lg-4">
            <canvas id="trailer-table-${movie.index}" class="trailer-canvas rounded" width="640" height="360"></canvas>
            <div class="d-flex align-items-center gap-2 mt-2">
              <button type="button" class="btn btn-play-pro play-btn">
                <i class="bi bi-play-fill me-1"></i>Play Trailer (${movie.trailer.durationSec}s)
              </button>
              <button type="button" class="btn btn-icon-pro mute-btn" title="Toggle sound">
                <i class="bi bi-volume-up"></i>
              </button>
              <span class="small text-secondary ms-auto">${escapeHtml(movie.trailer.filterPreset)} · ${escapeHtml(movie.trailer.transition)}</span>
            </div>
          </div>
          <div class="col-md-7 col-lg-8">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <h5 class="mb-0 fw-bold text-white">${escapeHtml(movie.title)}</h5>
              <span class="year-pill">${movie.year}</span>
              <span class="badge-genre">${escapeHtml(movie.genre)}</span>
              <span class="badge text-bg-danger ms-auto">
                <i class="bi bi-heart-fill me-1"></i>${movie.likes}
              </span>
            </div>
            <p class="small text-secondary mb-3"><strong class="text-light">Cast:</strong> ${escapeHtml(movie.actors.join(", "))}</p>
            <h6 class="small text-uppercase text-secondary fw-bold mb-2">Reviews (${movie.reviews.length})</h6>
            ${renderReviewsHtml(movie.reviews)}
          </div>
        </div>
      `;
      detailTr.appendChild(detailTd);
      tableBody.appendChild(detailTr);

      wireTrailerControls(
        detailTd.querySelector("canvas"),
        detailTd.querySelector(".play-btn"),
        detailTd.querySelector(".mute-btn"),
        movie,
        appCtx
      );
    }
  }
}
