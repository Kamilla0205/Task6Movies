import {
  playGuitar, playElectroLead, playCowbellLead, playRhodes,
  playBass, playFlute, playSynthPluck, playPad,
  playKick, playSnare, playHat
} from "./instruments.js";

export function arrangeBar(p) {
  const { ctx, style, idx, t0, barLen, root, midi, melody, dryBus, reverb, sendMusic, noiseBuf } = p;
  const q = barLen / 4;
  const eighth = barLen / 8;
  const sixteenth = barLen / 16;

  if (style === "tecktonik-electro") {
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * eighth;
      if (s % 2 === 0) playKick(ctx, dryBus, t, 0.42, 148, 42, 0.18);
      else {
        playBass(ctx, dryBus, t, midi[0] - 12, eighth * 0.85, 0.18, 920, 5.5);
        playHat(ctx, noiseBuf, dryBus, t, 0.028, 7400, 0.075);
      }
      if (s === 2 || s === 6) playSnare(ctx, noiseBuf, reverb, t, 0.12, 2300, 0.11);
      if (s === 0 || s === 3 || s === 4 || s === 6 || s === 7) {
        playElectroLead(ctx, sendMusic, t, root + melody[(idx * 2 + s) % melody.length], eighth * 0.72, 0.082, Math.sin(s) * 0.4, 3000);
      }
    }
  } else if (style === "cyber-rock") {
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * eighth;
      playGuitar(ctx, dryBus, t, midi[0] - 12, eighth * 0.9, 0.078, -0.4, true, 7.5);
      playGuitar(ctx, dryBus, t, midi[1] - 12, eighth * 0.9, 0.072, 0.4, true, 7.5);
      playBass(ctx, dryBus, t, midi[0] - 12 + (s % 2 === 1 ? 12 : 0), eighth * 0.85, 0.15, 760, 3.5);
      if (s === 0 || s === 3 || s === 4 || s === 5) playKick(ctx, dryBus, t, 0.38, 140, 42, 0.18);
      if (s === 2 || s === 6) playSnare(ctx, noiseBuf, dryBus, t, 0.13, 2000, 0.13);
      playHat(ctx, noiseBuf, dryBus, t, 0.022, 6800, 0.04);
    }
    playElectroLead(ctx, sendMusic, t0, root + melody[(idx * 2) % melody.length], q * 1.4, 0.07, 0, 2400);
  } else if (style === "drum-and-bass") {
    for (let s = 0; s < 16; s++) {
      const t = t0 + s * sixteenth;
      if (s === 0 || s === 10) playKick(ctx, dryBus, t, 0.38, 145, 44, 0.16);
      if (s === 4 || s === 12) playSnare(ctx, noiseBuf, dryBus, t, 0.125, 2400, 0.1);
      if (s % 2 === 0) playHat(ctx, noiseBuf, dryBus, t, s % 4 === 2 ? 0.026 : 0.014, 7800, 0.038);
    }
    playBass(ctx, dryBus, t0, midi[0] - 12, q * 1.8, 0.2, 680, 3.0);
    playBass(ctx, dryBus, t0 + q * 2.5, midi[2] - 12, q * 1.4, 0.18, 620, 3.0);
    playSynthPluck(ctx, sendMusic, t0, midi[1] + 12, q * 0.9, 0.068, -0.3, 2200);
    playSynthPluck(ctx, sendMusic, t0 + q * 1.5, midi[2] + 12, q * 0.9, 0.068, 0.3, 2200);
  } else if (style === "phonk-drift") {
    playBass(ctx, dryBus, t0, midi[0] - 12, q * 1.9, 0.22, 420, 6.0);
    playBass(ctx, dryBus, t0 + q * 2.5, midi[0] - 12, q * 1.3, 0.2, 420, 6.0);
    for (let s = 0; s < 16; s++) {
      const t = t0 + s * sixteenth;
      if (s === 0 || s === 6 || s === 10) playKick(ctx, dryBus, t, 0.38, 132, 38, 0.22);
      if (s === 4 || s === 12) playSnare(ctx, noiseBuf, dryBus, t, 0.11, 2100, 0.1);
      playHat(ctx, noiseBuf, dryBus, t, s >= 12 ? 0.026 : 0.016, 7600, 0.032);
    }
    for (let s = 0; s < 8; s++) {
      if (s !== 3 && s !== 7) {
        playCowbellLead(ctx, sendMusic, t0 + s * eighth, root + 12 + melody[(idx + s) % melody.length], eighth * 0.9, 0.085, Math.cos(s) * 0.3);
      }
    }
  } else if (style === "electric-rock") {
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * eighth;
      if (s % 2 === 0 || s === 5) {
        playGuitar(ctx, dryBus, t, midi[0] - 12, eighth * 1.4, 0.082, -0.35, true, 6.5);
        playGuitar(ctx, dryBus, t, midi[1] - 12, eighth * 1.4, 0.075, 0.35, true, 6.5);
      }
      playBass(ctx, dryBus, t, midi[0] - 12, eighth * 0.9, 0.15, 620, 2.5);
      if (s === 0 || s === 4 || s === 5) playKick(ctx, dryBus, t, 0.36, 136, 42, 0.2);
      if (s === 2 || s === 6) playSnare(ctx, noiseBuf, dryBus, t, 0.12, 1950, 0.13);
      playHat(ctx, noiseBuf, dryBus, t, 0.022, 6800, 0.045);
    }
  } else if (style === "tectonic-deep") {
    playPad(ctx, sendMusic, t0, midi, barLen, 0.11, 520, true);
    playBass(ctx, dryBus, t0, midi[0] - 24, barLen * 0.92, 0.24, 280, 4.5);
    playKick(ctx, reverb, t0, 0.48, 96, 28, 0.68);
    playKick(ctx, reverb, t0 + q * 2.5, 0.38, 92, 30, 0.5);
    playSnare(ctx, noiseBuf, reverb, t0 + q * 2, 0.095, 1100, 0.22);
  } else if (style === "orchestral-epic") {
    playPad(ctx, reverb, t0, midi, barLen, 0.065, 1100, false);
    playPad(ctx, reverb, t0, midi.slice(0, 3), barLen, 0.05, 580, true);
    playKick(ctx, reverb, t0, 0.36, 95, 32, 0.55);
    playFlute(ctx, sendMusic, t0 + 0.05, root + melody[(idx * 2) % melody.length], barLen * 0.5, 0.075, 0.1);
    playFlute(ctx, sendMusic, t0 + barLen * 0.52, root + melody[(idx * 2 + 1) % melody.length], barLen * 0.48, 0.08, -0.1);
  } else if (style === "synthwave") {
    playPad(ctx, reverb, t0, midi, barLen, 0.036, 720, false);
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * eighth;
      playBass(ctx, dryBus, t, midi[0] - 12, eighth * 0.85, 0.14, 620, 1.5);
      playSynthPluck(ctx, sendMusic, t, midi[s % midi.length] + 12, eighth * 1.1, 0.062, Math.sin(s) * 0.4);
      if (s % 4 === 0) playKick(ctx, dryBus, t, 0.32, 125, 42, 0.22);
      if (s % 4 === 2) playSnare(ctx, noiseBuf, reverb, t, 0.09, 1650, 0.17);
    }
  } else if (style === "hiphop-boombap") {
    midi.forEach((m) => playRhodes(ctx, sendMusic, t0, m, barLen * 0.9, 0.05, -0.15));
    playBass(ctx, dryBus, t0, midi[0] - 12, q * 1.5, 0.17, 360);
    playKick(ctx, dryBus, t0, 0.34, 118, 42, 0.22);
    playSnare(ctx, noiseBuf, dryBus, t0 + q, 0.095, 1500, 0.12);
    playKick(ctx, dryBus, t0 + q * 2.5, 0.28, 112, 42, 0.2);
    playSnare(ctx, noiseBuf, dryBus, t0 + q * 3, 0.095, 1500, 0.12);
    for (let s = 0; s < 8; s++) playHat(ctx, noiseBuf, dryBus, t0 + s * eighth, 0.016, 6200, 0.04);
  } else if (style === "funk-groove") {
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * eighth;
      if (s === 0 || s === 3 || s === 6) playBass(ctx, dryBus, t, midi[0] - 12 + (s === 6 ? 12 : 0), eighth * 0.85, 0.16, 780);
      if (s === 2 || s === 5) midi.slice(0, 3).forEach((m) => playGuitar(ctx, sendMusic, t, m + 12, eighth * 0.7, 0.05, 0.25));
      if (s === 0 || s === 4) playKick(ctx, dryBus, t, 0.3, 125, 48, 0.18);
      if (s === 2 || s === 6) playSnare(ctx, noiseBuf, dryBus, t, 0.088, 2200, 0.1);
      playHat(ctx, noiseBuf, dryBus, t, s % 2 === 1 ? 0.024 : 0.014, 7000, 0.04);
    }
  } else if (style === "jazz-lounge") {
    [0, 2, 1, 3].forEach((ci, bi) => playBass(ctx, dryBus, t0 + bi * q, midi[ci % midi.length] - 12, q * 0.9, 0.16, 420));
    midi.forEach((m) => {
      playRhodes(ctx, sendMusic, t0, m, q * 1.4, 0.046, -0.2);
      playRhodes(ctx, sendMusic, t0 + q * 1.66, m, q * 1.2, 0.04, 0.2);
    });
    for (let b = 0; b < 4; b++) {
      playHat(ctx, noiseBuf, dryBus, t0 + b * q, 0.02, 5400, 0.065);
      if (b % 2 === 1) playHat(ctx, noiseBuf, dryBus, t0 + b * q + q * 0.66, 0.014, 5800, 0.045);
    }
  } else if (style === "blues-soul") {
    [0, 1, 2, 3].forEach((b) => playBass(ctx, dryBus, t0 + b * q, midi[b % midi.length] - 12, q * 0.8, 0.16, 480));
    playRhodes(ctx, sendMusic, t0, midi[0], q * 2.8, 0.045, -0.2);
    playGuitar(ctx, sendMusic, t0 + q * 0.66, root + melody[(idx * 2) % melody.length], q * 1.1, 0.075, 0.25, true, 4.5);
    playKick(ctx, dryBus, t0, 0.26, 110, 44, 0.22);
    playSnare(ctx, noiseBuf, dryBus, t0 + q * 2, 0.065, 1400, 0.11);
  } else if (style === "bossa-latin") {
    [0, 1.5, 3].forEach((b) => midi.forEach((m) => playGuitar(ctx, sendMusic, t0 + b * q, m, q * 1.1, 0.042, -0.2)));
    playBass(ctx, dryBus, t0, midi[0] - 12, q * 1.4, 0.15, 420);
    for (let s = 0; s < 8; s++) playHat(ctx, noiseBuf, dryBus, t0 + s * eighth, 0.015, 5400, 0.045);
    playFlute(ctx, sendMusic, t0 + q * 0.5, root + melody[(idx * 2) % melody.length], q * 2.2, 0.068, 0.2);
  } else if (style === "classical-waltz") {
    const w = barLen / 3;
    playBass(ctx, dryBus, t0, midi[0] - 12, w * 0.9, 0.14, 420);
    [1, 2].forEach((b) => midi.slice(1).forEach((m) => playRhodes(ctx, sendMusic, t0 + b * w, m, w * 0.75, 0.045, b === 1 ? -0.2 : 0.2)));
    playPad(ctx, reverb, t0, midi, barLen, 0.042, 920, false);
    playFlute(ctx, sendMusic, t0 + 0.04, root + melody[(idx * 2) % melody.length], w * 1.9, 0.072, 0.12);
  } else if (style === "country-acoustic") {
    playBass(ctx, dryBus, t0, midi[0] - 12, q * 1.4, 0.14, 420);
    for (let s = 0; s < 6; s++) {
      playGuitar(ctx, sendMusic, t0 + s * (barLen / 6), midi[[0, 2, 1, 3, 2, 1][s] % midi.length], barLen / 3, 0.09, s % 2 === 0 ? -0.25 : 0.25);
    }
    playFlute(ctx, sendMusic, t0 + q, root + melody[(idx * 2) % melody.length], q * 2, 0.055, 0.15);
  } else {
    midi.forEach((m) => playRhodes(ctx, sendMusic, t0, m, barLen * 0.95, 0.05, m % 2 === 0 ? -0.2 : 0.2));
    playBass(ctx, dryBus, t0, midi[0] - 12, barLen * 0.85, 0.13, 320);
    playKick(ctx, dryBus, t0, 0.24, 98, 42, 0.22);
    playSnare(ctx, noiseBuf, dryBus, t0 + q, 0.048, 1200, 0.1);
    playKick(ctx, dryBus, t0 + q * 2.5, 0.2, 95, 42, 0.2);
    playSnare(ctx, noiseBuf, dryBus, t0 + q * 3, 0.048, 1200, 0.1);
  }
}
