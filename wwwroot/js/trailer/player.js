import { tryLoadRealClip } from "./clips.js";
import { startTrailerAudio } from "./audio.js";
import { filterPalette, drawFreezeFrame, drawTrailerFrameAt } from "./renderer.js";

export function wireTrailerControls(canvas, playBtn, muteBtn, movie, appCtx) {
  const { state, activePlayers, stopAllPlayers, showError, clearError } = appCtx;
  drawFreezeFrame(canvas, movie);
  let isPlaying = false;
  let isMuted = false;
  let audioCtrl = null;
  let loadedVideos = [null, null, null];
  let prefetchedFirst = false;

  const updateMuteBtn = () => {
    muteBtn.innerHTML = isMuted
      ? `<i class="bi bi-volume-mute-fill text-danger"></i>`
      : `<i class="bi bi-volume-up"></i>`;
    muteBtn.setAttribute("aria-pressed", String(isMuted));
    muteBtn.title = isMuted ? "Unmute sound" : "Mute sound";
  };
  updateMuteBtn();

  const prefetchFirstClip = () => {
    if (prefetchedFirst) return;
    prefetchedFirst = true;
    const firstIdx = movie.trailer.clipIndices[0];
    tryLoadRealClip(firstIdx).then((v) => {
      if (v && v.readyState >= 2) {
        loadedVideos[0] = v;
        if (!isPlaying) drawFreezeFrame(canvas, movie, v);
      }
    });
  };

  const cardHost = canvas.closest(".gallery-card") || canvas;
  cardHost.addEventListener("mouseenter", prefetchFirstClip, { once: true });

  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    updateMuteBtn();
    if (audioCtrl) audioCtrl.setMuted(isMuted);
  });

  playBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (isPlaying) {
      const stop = activePlayers.get(canvas.id);
      if (stop) stop();
      activePlayers.delete(canvas.id);
      return;
    }

    stopAllPlayers();
    playBtn.disabled = true;
    playBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Loading video...`;

    const indices = movie.trailer.clipIndices;
    const firstVid = await tryLoadRealClip(indices[0]);

    if (!firstVid || firstVid.readyState < 2) {
      playBtn.disabled = false;
      playBtn.innerHTML = `<i class="bi bi-arrow-clockwise me-1"></i>Retry Video`;
      showError(`Pixabay video failed to load for "${movie.title}".`);
      return;
    }

    loadedVideos[0] = firstVid;
    firstVid.currentTime = 0;
    firstVid.playbackRate = movie.trailer.playbackRate;
    firstVid.play().catch(() => {});

    for (let i = 1; i < indices.length; i++) {
      tryLoadRealClip(indices[i]).then((v) => {
        if (v && v.readyState >= 2) {
          loadedVideos[i] = v;
          if (isPlaying) {
            v.currentTime = 0;
            v.playbackRate = movie.trailer.playbackRate;
            v.play().catch(() => {});
          }
        }
      });
    }

    clearError();
    playBtn.disabled = false;
    isPlaying = true;
    playBtn.innerHTML = `<i class="bi bi-stop-fill me-1"></i>Stop`;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const palette = filterPalette(movie.trailer.filterPreset, movie.trailer.hueShiftDeg);
    const totalMs = movie.trailer.durationSec * 1000;
    const startTime = performance.now();
    let rafId = 0;
    audioCtrl = startTrailerAudio(state, movie, isMuted);

    function stop() {
      isPlaying = false;
      cancelAnimationFrame(rafId);
      if (audioCtrl) {
        audioCtrl.stop();
        audioCtrl = null;
      }
      loadedVideos.forEach((v) => { if (v) v.pause(); });
      playBtn.innerHTML = `<i class="bi bi-play-fill me-1"></i>Play${canvas.id.includes("table") ? ` Trailer (${movie.trailer.durationSec}s)` : ""}`;
      drawFreezeFrame(canvas, movie, loadedVideos[0]);
    }
    activePlayers.set(canvas.id, stop);

    function frame(now) {
      const elapsed = now - startTime;
      if (elapsed >= totalMs || !isPlaying) {
        stop();
        activePlayers.delete(canvas.id);
        return;
      }
      drawTrailerFrameAt(ctx, w, h, state, movie, elapsed / totalMs, palette, loadedVideos);
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  });
}

export async function recordMovieTrailerWebm(state, movie, width = 640, height = 360) {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d");
  const palette = filterPalette(movie.trailer.filterPreset, movie.trailer.hueShiftDeg);
  const vids = await Promise.all(movie.trailer.clipIndices.map(tryLoadRealClip));
  const allReady =
    vids.length === movie.trailer.clipIndices.length &&
    vids.every((v) => v && v.readyState >= 2);
  if (!allReady) {
    throw new Error(`Pixabay video failed to load for "${movie.title}".`);
  }

  await Promise.all(vids.map((v) => {
    v.currentTime = 0;
    v.playbackRate = movie.trailer.playbackRate;
    return v.play().catch(() => {});
  }));

  const stream = off.captureStream(24);
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : "video/webm";
  const recorder = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

  const done = new Promise((resolve) => {
    recorder.onstop = () => {
      vids.forEach((v) => { if (v) v.pause(); });
      resolve(new Blob(chunks, { type: "video/webm" }));
    };
  });

  recorder.start();
  const durationMs = 3000;
  const start = performance.now();
  await new Promise((resolve) => {
    function step(now) {
      const t = Math.min(1, (now - start) / durationMs);
      drawTrailerFrameAt(ctx, width, height, state, movie, t, palette, vids);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    }
    requestAnimationFrame(step);
  });
  recorder.stop();
  return done;
}
