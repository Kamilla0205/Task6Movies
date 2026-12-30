import { escapeHtml } from "../utils.js";

export function renderReviewsHtml(reviews) {
  if (!reviews || reviews.length === 0) {
    return `<p class="small text-secondary fst-italic mb-0">No reviews.</p>`;
  }
  return reviews.map((r) => `
    <div class="review-item mb-2">
      <div class="small fw-semibold text-light">
        ${escapeHtml(r.author)}
        <span class="text-warning ms-1"><i class="bi bi-star-fill"></i> ${r.rating}</span>
      </div>
      <div class="small text-secondary">${escapeHtml(r.text)}</div>
    </div>
  `).join("");
}
