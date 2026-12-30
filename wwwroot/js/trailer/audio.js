import { hashStr, mulberry32 } from "../utils.js";
import { COMPOSITIONS, pickStyle } from "./audio/styles.js";
import { createSilkyReverb, createNoiseBuffer } from "./audio/fx.js";
import { playKick, playRiser } from "./audio/instruments.js";
import { arrangeBar } from "./audio/arrangements.js";

export function startTrailerAudio(state, movie, initialMuted = false) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return { stop: () => {}, setMuted: () => {} };

  const ctx = new AudioCtx();
  const rng = mulberry32(hashStr(`${state.seed}|${state.locale}|${movie.index}|music-v8`));
  const style = pickStyle(movie, rng);
  const compData = COMPOSITIONS[style];
  const duration = movie.trailer.durationSec;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 18;
  comp.ratio.value = 4.5;

  const masterVol = ctx.createGain();
  masterVol.gain.value = 0.62;

  const muteGain = ctx.createGain();
  muteGain.gain.value = initialMuted ? 0 : 1;

  comp.connect(masterVol).connect(muteGain).connect(ctx.destination);

  const dryBus = ctx.createGain();
  dryBus.gain.value = 0.82;
  dryBus.connect(comp);

  const reverb = ctx.createConvolver();
  reverb.buffer = createSilkyReverb(
    ctx,
    style === "tectonic-deep" || style === "orchestral-epic" ? 2.8 : 1.8,
    2.7
  );
  const wetBus = ctx.createGain();
  wetBus.gain.value =
    style === "tectonic-deep" || style === "orchestral-epic" || style === "classical-waltz" ? 0.4 :
    style === "tecktonik-electro" || style === "cyber-rock" || style === "electric-rock" ? 0.22 : 0.28;
  reverb.connect(wetBus).connect(comp);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.value = style === "tecktonik-electro" ? 0.23 : style === "synthwave" ? 0.27 : 0.32;
  const delayFb = ctx.createGain();
  delayFb.gain.value = 0.22;
  const delayLP = ctx.createBiquadFilter();
  delayLP.type = "lowpass";
  delayLP.frequency.value = 1500;
  delay.connect(delayLP).connect(delayFb).connect(delay);
  delayLP.connect(wetBus);

  const sendMusic = ctx.createGain();
  sendMusic.connect(dryBus);
  sendMusic.connect(reverb);
  sendMusic.connect(delay);

  const noiseBuf = createNoiseBuffer(ctx, 1.0);
  const startAt = ctx.currentTime + 0.04;

  const keyPool = [45, 47, 48, 50, 52, 53, 55];
  const root = keyPool[Math.floor(rng() * keyPool.length)];
  const chords = compData.chords;
  const melody = compData.melody;
  const barLen = duration / chords.length;

  // Sync impact hits to visual clip cuts & title reveal
  const clipCount = Math.max(1, movie.trailer.clipIndices?.length || 3);
  const cutStep = duration / clipCount;
  for (let c = 1; c < clipCount; c++) {
    playKick(ctx, reverb, startAt + c * cutStep, style === "tectonic-deep" ? 0.4 : 0.22, 108, 34, 0.34);
  }
  const titleRevealTime = startAt + duration * 0.56;
  playRiser(ctx, noiseBuf, reverb, titleRevealTime, Math.min(0.95, duration * 0.17), 0.085);
  playKick(ctx, reverb, titleRevealTime, 0.46, 122, 30, 0.48);

  chords.forEach((c, idx) => {
    arrangeBar({
      ctx,
      style,
      idx,
      t0: startAt + idx * barLen,
      barLen,
      root,
      midi: c.map((o) => root + o),
      melody,
      dryBus,
      reverb,
      sendMusic,
      noiseBuf
    });
  });

  masterVol.gain.setValueAtTime(0.62, startAt + Math.max(0.1, duration - 0.6));
  masterVol.gain.exponentialRampToValueAtTime(0.0001, startAt + duration + 0.35);

  return {
    style,
    setMuted(muted) {
      try {
        muteGain.gain.cancelScheduledValues(ctx.currentTime);
        muteGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.02);
      } catch {}
    },
    stop() {
      try {
        masterVol.gain.cancelScheduledValues(ctx.currentTime);
        masterVol.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
      } catch {}
      setTimeout(() => ctx.close().catch(() => {}), 140);
    }
  };
}
