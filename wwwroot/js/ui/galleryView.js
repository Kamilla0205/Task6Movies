import { escapeHtml } from "../utils.js";
import { wireTrailerControls } from "../trailer/player.js";
import { renderReviewsHtml } from "./shared.js";

export function appendGalleryCards(galleryGrid, items, appCtx) {
  for (const movie of items) {
    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-lg-4 col-xl-3";
    const collapseId = `gallery-details-${movie.index}`;

    col.innerHTML = `
      <article class="card h-100 gallery-card">
        <div class="poster-wrap">
          <canvas id="trailer-gallery-${movie.index}" class="trailer-canvas" width="480" height="270"></canvas>
          <span class="index-badge">#${movie.index}</span>
        </div>
        <div class="card-body-pro">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h6 class="movie-title-text mb-0" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h6>
            <span class="year-pill">${movie.year}</span>
          </div>
          <div class="mb-2">
            <span class="badge-genre">${escapeHtml(movie.genre)}</span>
          </div>
          <div class="cast-line" title="${escapeHtml(movie.actors.join(", "))}">
            ${escapeHtml(movie.actors.join(", "))}
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-play-pro play-btn">
              <i class="bi bi-play-fill me-1"></i>Play
            </button>
            <button type="button" class="btn btn-icon-pro mute-btn" title="Toggle sound">
              <i class="bi bi-volume-up"></i>
            </button>
            <button type="button" class="btn btn-icon-pro ms-auto toggle-details-btn">
              Details <i class="bi bi-chevron-down ms-1"></i>
            </button>
          </div>
          <div id="${collapseId}" class="mt-3 pt-2 border-top border-secondary border-opacity-25 d-none">
            <div class="small mb-2 d-flex align-items-center gap-2">
              <span class="badge text-bg-danger"><i class="bi bi-heart-fill me-1"></i>${movie.likes} likes</span>
              <span class="badge text-bg-secondary">${movie.reviews.length} reviews</span>
            </div>
            <div class="small" style="max-height: 150px; overflow-y: auto;">
              ${renderReviewsHtml(movie.reviews)}
            </div>
          </div>
        </div>
      </article>
    `;
    galleryGrid.appendChild(col);

    wireTrailerControls(
      col.querySelector("canvas"),
      col.querySelector(".play-btn"),
      col.querySelector(".mute-btn"),
      movie,
      appCtx
    );

    const toggleBtn = col.querySelector(".toggle-details-btn");
    const detailsEl = col.querySelector(`#${collapseId}`);
    toggleBtn.addEventListener("click", () => {
      const isHidden = detailsEl.classList.toggle("d-none");
      toggleBtn.innerHTML = isHidden
        ? `Details <i class="bi bi-chevron-down ms-1"></i>`
        : `Hide <i class="bi bi-chevron-up ms-1"></i>`;
    });
  }
}
