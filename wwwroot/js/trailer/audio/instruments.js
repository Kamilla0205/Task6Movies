import { midiToFreq, createSoftClipCurve } from "./fx.js";

export function playGuitar(ctx, dest, time, midi, dur = 0.9, vel = 0.11, pan = 0, electric = false, grit = 4.5) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.008);
  env.gain.exponentialRampToValueAtTime(vel * 0.5, time + 0.14);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const o1 = ctx.createOscillator();
  o1.type = electric ? "sawtooth" : "triangle";
  o1.frequency.value = freq;

  const o2 = ctx.createOscillator();
  o2.type = "sawtooth";
  o2.frequency.value = freq;
  o2.detune.value = electric ? 6 : 0;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  if (electric) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = createSoftClipCurve(grit);
    filter.frequency.value = 1850;
    o1.connect(shaper);
    o2.connect(shaper);
    shaper.connect(filter).connect(env).connect(panner).connect(dest);
  } else {
    const g2 = ctx.createGain();
    g2.gain.value = 0.14;
    filter.frequency.setValueAtTime(Math.min(3200, freq * 6), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.5), time + dur * 0.8);
    o1.connect(filter);
    o2.connect(g2).connect(filter);
    filter.connect(env).connect(panner).connect(dest);
  }

  o1.start(time); o1.stop(time + dur + 0.05);
  o2.start(time); o2.stop(time + dur + 0.05);
}

export function playElectroLead(ctx, dest, time, midi, dur = 0.2, vel = 0.09, pan = 0, bright = 2800) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.006);
  env.gain.exponentialRampToValueAtTime(vel * 0.45, time + dur * 0.4);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 2.8;
  lp.frequency.setValueAtTime(bright, time);
  lp.frequency.exponentialRampToValueAtTime(420, time + dur);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const o1 = ctx.createOscillator();
  o1.type = "sawtooth";
  o1.frequency.value = freq;
  const o2 = ctx.createOscillator();
  o2.type = "square";
  o2.frequency.value = freq;
  o2.detune.value = 8;
  const g2 = ctx.createGain();
  g2.gain.value = 0.35;

  o1.connect(lp);
  o2.connect(g2).connect(lp);
  lp.connect(env).connect(panner).connect(dest);

  o1.start(time); o1.stop(time + dur + 0.04);
  o2.start(time); o2.stop(time + dur + 0.04);
}

export function playCowbellLead(ctx, dest, time, midi, dur = 0.16, vel = 0.08, pan = 0) {
  const f = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = Math.min(2600, f * 2.2);
  bp.Q.value = 1.8;

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const o1 = ctx.createOscillator();
  o1.type = "square";
  o1.frequency.value = f;
  const o2 = ctx.createOscillator();
  o2.type = "square";
  o2.frequency.value = f * 1.48;

  o1.connect(bp);
  o2.connect(bp);
  bp.connect(env).connect(panner).connect(dest);

  o1.start(time); o1.stop(time + dur + 0.04);
  o2.start(time); o2.stop(time + dur + 0.04);
}

export function playRhodes(ctx, dest, time, midi, dur = 0.9, vel = 0.09, pan = 0) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.015);
  env.gain.exponentialRampToValueAtTime(vel * 0.5, time + 0.24);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const o1 = ctx.createOscillator();
  o1.type = "sine";
  o1.frequency.value = freq;
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = freq * 2;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.18, time);
  g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

  o1.connect(env);
  o2.connect(g2).connect(env);
  env.connect(panner).connect(dest);

  o1.start(time); o1.stop(time + dur + 0.05);
  o2.start(time); o2.stop(time + 0.34);
}

export function playBass(ctx, dest, time, midi, dur = 0.4, vel = 0.17, bright = 480, drive = 0) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.008);
  env.gain.exponentialRampToValueAtTime(vel * 0.58, time + 0.11);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(bright, time);
  lp.frequency.exponentialRampToValueAtTime(140, time + dur);

  const o1 = ctx.createOscillator();
  o1.type = drive > 0 ? "sawtooth" : "triangle";
  o1.frequency.value = freq;
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = freq * 0.5;
  const g2 = ctx.createGain();
  g2.gain.value = 0.4;

  if (drive > 0) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = createSoftClipCurve(drive);
    o1.connect(shaper);
    o2.connect(g2).connect(shaper);
    shaper.connect(lp).connect(env).connect(dest);
  } else {
    o1.connect(lp);
    o2.connect(g2).connect(lp);
    lp.connect(env).connect(dest);
  }

  o1.start(time); o1.stop(time + dur + 0.05);
  o2.start(time); o2.stop(time + dur + 0.05);
}

export function playFlute(ctx, dest, time, midi, dur = 0.6, vel = 0.08, pan = 0) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.08);
  env.gain.setValueAtTime(vel * 0.85, time + Math.max(0.1, dur - 0.12));
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.12);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.value = freq;
  const lfo = ctx.createOscillator();
  const lfoG = ctx.createGain();
  lfo.frequency.value = 5.2;
  lfoG.gain.value = freq * 0.0065;
  lfo.connect(lfoG).connect(osc.frequency);

  osc.connect(env).connect(panner).connect(dest);
  osc.start(time); lfo.start(time);
  osc.stop(time + dur + 0.16); lfo.stop(time + dur + 0.16);
}

export function playSynthPluck(ctx, dest, time, midi, dur = 0.28, vel = 0.08, pan = 0, bright = 1800) {
  const freq = midiToFreq(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(bright, time);
  lp.frequency.exponentialRampToValueAtTime(300, time + dur);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = freq;
  osc.connect(lp).connect(env).connect(panner).connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.04);
}

export function playPad(ctx, dest, time, midiNotes, dur, vel = 0.055, maxCutoff = 760, useBrass = false) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(vel, time + Math.min(0.45, dur * 0.26));
  env.gain.setValueAtTime(vel * 0.88, time + Math.max(0.2, dur - 0.4));
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.38);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(maxCutoff * 0.45, time);
  lp.frequency.linearRampToValueAtTime(maxCutoff, time + dur * 0.5);
  lp.frequency.linearRampToValueAtTime(maxCutoff * 0.5, time + dur);
  lp.connect(env).connect(dest);

  midiNotes.forEach((m, i) => {
    const f = midiToFreq(useBrass ? m - 12 : m);
    [-4, 4].forEach((det) => {
      const osc = ctx.createOscillator();
      osc.type = useBrass ? "sawtooth" : i === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      osc.detune.value = det;
      const g = ctx.createGain();
      g.gain.value = useBrass ? 0.22 : 0.35;
      osc.connect(g).connect(lp);
      osc.start(time);
      osc.stop(time + dur + 0.42);
    });
  });
}

export function playKick(ctx, dest, time, gainVal = 0.32, startFreq = 132, endFreq = 42, decay = 0.22) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + decay * 0.6);
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(gainVal, time + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  osc.connect(g).connect(dest);
  osc.start(time);
  osc.stop(time + decay + 0.05);
}

export function playSnare(ctx, noiseBuf, dest, time, gainVal = 0.095, freq = 1900, dur = 0.13) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainVal, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(bp).connect(g).connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

export function playHat(ctx, noiseBuf, dest, time, gainVal = 0.022, freq = 6400, dur = 0.048) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainVal, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(hp).connect(g).connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

export function playRiser(ctx, noiseBuf, dest, endTime, len = 0.9, peakGain = 0.085) {
  const t0 = Math.max(ctx.currentTime, endTime - len);
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 2.0;
  bp.frequency.setValueAtTime(260, t0);
  bp.frequency.exponentialRampToValueAtTime(2800, endTime);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peakGain, endTime - 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.04);
  src.connect(bp).connect(g).connect(dest);
  src.start(t0);
  src.stop(endTime + 0.06);
}
