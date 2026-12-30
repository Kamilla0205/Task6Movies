import { hashStr, mulberry32 } from "../utils.js";

const TEXT_STYLES = [
  "slide-left", "slide-right", "rise", "drop",
  "zoom-slam", "tracking-expand", "glitch-reveal", "fade-zoom"
];

const grainCanvas = document.createElement("canvas");
grainCanvas.width = 128;
grainCanvas.height = 128;
(() => {
  const gctx = grainCanvas.getContext("2d");
  const img = gctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 18;
  }
  gctx.putImageData(img, 0, 0);
})();

export function filterPalette(preset, hueShift) {
  const base = {
    "noir": [18, 22, 32, 195],
    "teal-orange": [14, 185, 22, 26],
    "warm-vintage": [32, 26, 20, 42],
    "cyber-cool": [225, 250, 190, 185],
    "high-contrast": [0, 215, 14, 5]
  }[preset] || [210, 35, 15, 42];
  return {
    dark: `hsl(${(base[0] + hueShift + 360) % 360}, 38%, 11%)`,
    mid: `hsl(${(base[1] + hueShift + 360) % 360}, 48%, 22%)`,
    accent: `hsl(${(base[3] + hueShift + 360) % 360}, 85%, 62%)`,
    cssFilter: `hue-rotate(${hueShift}deg) contrast(${preset === "high-contrast" ? 1.3 : 1.12}) saturate(${preset === "noir" ? 0.12 : 1.22})`
  };
}

function drawCinemaBackdrop(ctx, w, h, palette, zoom, realVideo) {
  ctx.save();
  ctx.filter = palette.cssFilter;
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  if (realVideo && realVideo.readyState >= 2) {
    const vr = realVideo.videoWidth / realVideo.videoHeight;
    const cr = w / h;
    let dw = w, dh = h, dx = 0, dy = 0;
    if (vr > cr) {
      dw = h * vr;
      dx = (w - dw) / 2;
    } else {
      dh = w / vr;
      dy = (h - dh) / 2;
    }
    ctx.drawImage(realVideo, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = palette.dark || "#0b0f19";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  const ox = Math.floor(Math.random() * 128);
  const oy = Math.floor(Math.random() * 128);
  ctx.save();
  ctx.globalAlpha = realVideo && realVideo.readyState >= 2 ? 0.18 : 0.1;
  ctx.drawImage(grainCanvas, ox, oy, 128 - ox, 128 - oy, 0, 0, w, h);
  ctx.restore();

  const scrim = ctx.createLinearGradient(0, 0, 0, h);
  scrim.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  scrim.addColorStop(0.28, "rgba(0, 0, 0, 0.22)");
  scrim.addColorStop(0.72, "rgba(0, 0, 0, 0.28)");
  scrim.addColorStop(1, "rgba(0, 0, 0, 0.72)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);
}

function wrapLines(ctx, text, maxWidth) {
  if (/[\u4e00-\u9fff]/.test(text) || ctx.measureText(text).width <= maxWidth) {
    return [text];
  }
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

export function drawFreezeFrame(canvas, movie, realVideo = null) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const maxTextW = w * 0.80;
  const palette = filterPalette(movie.trailer.filterPreset, movie.trailer.hueShiftDeg);

  drawCinemaBackdrop(ctx, w, h, palette, 1.04, realVideo);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "rgba(226, 232, 240, 0.86)";
  ctx.font = `600 ${Math.round(h * 0.044)}px system-ui, sans-serif`;
  ctx.fillText(movie.trailer.tagline, w / 2, h * 0.28, maxTextW);

  let titleSize = Math.round(h * 0.11);
  ctx.font = `800 ${titleSize}px system-ui, sans-serif`;
  let lines = wrapLines(ctx, movie.title, maxTextW);

  while (
    titleSize > Math.round(h * 0.068) &&
    lines.some((line) => ctx.measureText(line).width > maxTextW)
  ) {
    titleSize -= 2;
    ctx.font = `800 ${titleSize}px system-ui, sans-serif`;
    lines = wrapLines(ctx, movie.title, maxTextW);
  }

  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
  ctx.shadowBlur = 14;
  const lineH = titleSize * 1.12;
  const startY = h * 0.50 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, w / 2, startY + i * lineH, maxTextW));
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
  ctx.font = `500 ${Math.round(h * 0.042)}px system-ui, sans-serif`;
  const subY = lines.length > 1 ? h * 0.78 : h * 0.70;
  ctx.fillText(`${movie.genre}  ·  ${movie.year}  ·  ${movie.trailer.featuredActor}`, w / 2, subY, maxTextW);
}

function drawAnimatedText(ctx, text, w, h, localT, style, fontSpec, colorRgb = "255,255,255") {
  const easeOut = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const enter = easeOut(localT * 2.8);
  const exit = localT > 0.8 ? Math.max(0, 1 - (localT - 0.8) / 0.2) : 1;
  const alpha = Math.min(1, localT * 4) * exit;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = fontSpec;
  ctx.shadowColor = "rgba(0,0,0,0.88)";
  ctx.shadowBlur = 16;

  let tx = w / 2;
  let ty = h / 2;
  let sx = 1;
  let sy = 1;

  if (style === "slide-left") tx += (1 - enter) * w * 0.22 - (1 - exit) * w * 0.1;
  else if (style === "slide-right") tx -= (1 - enter) * w * 0.22 - (1 - exit) * w * 0.1;
  else if (style === "rise") ty += (1 - enter) * h * 0.14;
  else if (style === "drop") ty -= (1 - enter) * h * 0.14;
  else if (style === "zoom-slam") sx = sy = Math.max(1, 1.6 - enter * 0.6);
  else if (style === "fade-zoom") sx = sy = 0.88 + localT * 0.16;
  else if (style === "glitch-reveal" && localT < 0.22) {
    tx += Math.sin(localT * 210) * 14;
    ty += Math.cos(localT * 170) * 4;
  } else if (style === "tracking-expand") {
    if (!/[\u4e00-\u9fff]/.test(text)) {
      const gap = (1 - enter) * 10 + 1;
      const chars = text.split("");
      const widths = chars.map((c) => ctx.measureText(c).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
      ctx.fillStyle = `rgba(${colorRgb},${alpha})`;
      let cursorX = w / 2 - totalW / 2;
      for (let i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], cursorX + widths[i] / 2, ty);
        cursorX += widths[i] + gap;
      }
      ctx.restore();
      return;
    }
    sx = 0.9 + enter * 0.1;
  }

  ctx.translate(tx, ty);
  ctx.scale(sx, sy);
  ctx.fillStyle = `rgba(${colorRgb},${alpha})`;
  ctx.fillText(text, 0, 0, w * 0.82);
  ctx.restore();
}

export function drawTrailerFrameAt(ctx, w, h, state, movie, t, palette, realVideos) {
  const clips = movie.trailer.clipIndices;
  const segmentLen = 1 / clips.length;
  const segIdx = Math.min(clips.length - 1, Math.floor(t / segmentLen));
  const segProgress = (t - segIdx * segmentLen) / segmentLen;
  const zoom = movie.trailer.zoomStart + (movie.trailer.zoomEnd - movie.trailer.zoomStart) * t;
  const activeVideo = realVideos[segIdx] || null;

  if (!activeVideo || activeVideo.readyState < 2) return;

  drawCinemaBackdrop(ctx, w, h, palette, zoom, activeVideo);

  if (segProgress < 0.16 && segIdx > 0) {
    const p = segProgress / 0.16;
    if (movie.trailer.transition === "flash-cut") {
      ctx.fillStyle = `rgba(255,255,255,${(1 - p) * 0.9})`;
      ctx.fillRect(0, 0, w, h);
    } else if (movie.trailer.transition === "wipe-left") {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w * (1 - p), h);
    } else {
      ctx.fillStyle = `rgba(0,0,0,${(1 - p) * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  const textRng = mulberry32(hashStr(`${state.seed}|${state.locale}|${movie.index}|text-anim`));
  const taglineStyle = TEXT_STYLES[Math.floor(textRng() * TEXT_STYLES.length)];
  const actorStyle = TEXT_STYLES[Math.floor(textRng() * TEXT_STYLES.length)];
  const titleStyle = movie.trailer.titleAnimation || TEXT_STYLES[Math.floor(textRng() * TEXT_STYLES.length)];

  if (t < 0.28) {
    drawAnimatedText(ctx, movie.trailer.tagline, w, h, t / 0.28, taglineStyle, `700 ${Math.round(h * 0.072)}px system-ui, sans-serif`);
  } else if (t < 0.56) {
    drawAnimatedText(ctx, movie.trailer.featuredActor, w, h, (t - 0.28) / 0.28, actorStyle, `600 ${Math.round(h * 0.064)}px system-ui, sans-serif`);
  } else {
    drawAnimatedText(ctx, movie.title, w, h, (t - 0.56) / 0.44, titleStyle, `800 ${Math.round(h * 0.11)}px system-ui, sans-serif`);
  }

  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, h - 4, w * t, 4);
}
