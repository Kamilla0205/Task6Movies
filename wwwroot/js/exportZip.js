import { sanitizeFilename } from "./utils.js";
import { recordMovieTrailerWebm } from "./trailer/player.js";

export async function exportCurrentPageZip(appCtx, ui) {
  const { state, stopAllPlayers, showError, clearError } = appCtx;
  const { exportZipBtn, exportBanner, exportStatusText, exportProgressBar } = ui;

  if (state.exporting || state.tableItems.length === 0) return;
  if (state.viewMode !== "table") {
    showError("Switch to Table View to export the current page's trailers.");
    return;
  }
  if (typeof JSZip === "undefined" || typeof MediaRecorder === "undefined") {
    showError("Your browser does not support video export (MediaRecorder / JSZip required).");
    return;
  }

  clearError();
  stopAllPlayers();
  state.exporting = true;
  exportZipBtn.disabled = true;
  exportBanner.classList.remove("d-none");

  try {
    const zip = new JSZip();
    const items = state.tableItems;
    for (let i = 0; i < items.length; i++) {
      const m = items[i];
      const pct = Math.round(((i + 1) / items.length) * 100);
      exportStatusText.textContent = `Rendering trailer ${i + 1}/${items.length}: ${m.title}`;
      exportProgressBar.style.width = `${pct}%`;
      const blob = await recordMovieTrailerWebm(state, m);
      zip.file(`${m.index}_${sanitizeFilename(m.title)}.webm`, blob);
    }

    exportStatusText.textContent = "Compressing ZIP archive...";
    const zipBlob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trailers_${state.locale}_seed-${state.seed}_page-${state.page}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    showError(`Export failed: ${err.message}`);
  } finally {
    state.exporting = false;
    exportZipBtn.disabled = false;
    exportBanner.classList.add("d-none");
    exportProgressBar.style.width = "0%";
  }
}
