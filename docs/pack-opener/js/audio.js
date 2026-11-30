/* Pure Web Audio API procedural foley synthesizer — zero external audio assets. */
(function (global) {
  "use strict";

  const HoloPack = (global.HoloPack = global.HoloPack || {});
  let ctx = null;
  let noiseBuf = null;
  let muted = false;
  let lastTearTs = 0;
  let lastHoverTs = 0;
  let lastRustleTs = 0;

  try {
    if (!global.__XHS_MINITOOL__ && global.localStorage) {
      muted = global.localStorage.getItem("holo_pack_muted") === "1";
    }
  } catch (e) {}

  function ensureCtx() {
    if (muted) return null;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuf && ctx) {
      const len = ctx.sampleRate * 1.5;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        // Slightly crisp pink-white foil noise blend
        const w = Math.random() * 2 - 1;
        prev = prev * 0.25 + w * 0.75;
        data[i] = prev;
      }
    }
    return ctx;
  }

  function setMuted(val) {
    muted = Boolean(val);
    try {
      if (!global.__XHS_MINITOOL__ && global.localStorage) {
        global.localStorage.setItem("holo_pack_muted", muted ? "1" : "0");
      }
    } catch (e) {}
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playRustle(intensity) {
    const nowMs = performance.now();
    if (muted || nowMs - lastRustleTs < 75) return;
    const ac = ensureCtx();
    if (!ac || !noiseBuf) return;
    lastRustleTs = nowMs;

    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = 1.05 + Math.random() * 0.4;

    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200 + Math.random() * 1400, t);
    bp.Q.value = 2.0;

    const gain = ac.createGain();
    const peak = Math.min(0.055, 0.015 + (intensity || 0.3) * 0.03);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

    src.connect(bp).connect(gain).connect(ac.destination);
    src.start(t, Math.random() * 0.8, 0.08);
  }

  function playTearStep(progress, velocity) {
    const nowMs = performance.now();
    const minGap = (global.__XHS_MINITOOL__ || HoloPack.isLite) ? 65 : 24;
    if (muted || nowMs - lastTearTs < minGap) return;
    const ac = ensureCtx();
    if (!ac || !noiseBuf) return;
    lastTearTs = nowMs;

    const t = ac.currentTime;
    const vel = Math.min(1.5, Math.max(0.25, velocity || 0.6));
    const prog = Math.min(1, Math.max(0, progress || 0));

    // Foil fiber crackle burst
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = 1.15 + prog * 0.65 + Math.random() * 0.25;

    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1400 + prog * 900, t);

    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3000 + prog * 2600 + Math.random() * 700, t);
    bp.Q.value = 1.4;

    const g = ac.createGain();
    const amp = Math.min(0.16, 0.055 + vel * 0.075);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042 + Math.random() * 0.018);

    src.connect(hp).connect(bp).connect(g).connect(ac.destination);
    src.start(t, Math.random() * 0.9, 0.07);
  }

  function playPop(hasBigHit) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac || !noiseBuf) return;
    const t = ac.currentTime;

    // 1. Crisp pneumatic seal pop
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.095);
    const og = ac.createGain();
    og.gain.setValueAtTime(0.22, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(og).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.12);

    // 2. Final foil rip whoosh
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2600, t);
    bp.frequency.exponentialRampToValueAtTime(5400, t + 0.14);
    bp.Q.value = 0.9;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.13, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp).connect(ng).connect(ac.destination);
    src.start(t, 0.1, 0.18);

    // 3. Radiant shimmer chord if pack has Gold / SAR
    if (hasBigHit) {
      const notes = [587.33, 880, 1174.66, 1396.91];
      notes.forEach((freq, i) => {
        const o = ac.createOscillator();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, t + 0.04 + i * 0.035);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t + 0.04 + i * 0.035);
        g.gain.exponentialRampToValueAtTime(0.045, t + 0.07 + i * 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55 + i * 0.05);
        o.connect(g).connect(ac.destination);
        o.start(t + 0.04 + i * 0.035);
        o.stop(t + 0.65 + i * 0.05);
      });
    }
  }

  function playTone(freq, delay, dur, peak, type) {
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playCardDeal(index, rarity) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac || !noiseBuf) return;
    const t = ac.currentTime;

    // Crisp card flick
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600 + index * 220, t);
    bp.Q.value = 1.6;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.05, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
    src.connect(bp).connect(ng).connect(ac.destination);
    src.start(t, Math.random() * 0.5, 0.08);

    // Rarity musical cue
    if (rarity === "common") {
      playTone(392 + index * 32, 0.01, 0.14, 0.025, "sine");
    } else if (rarity === "rare") {
      playTone(659.25, 0.02, 0.36, 0.042, "triangle");
      playTone(987.77, 0.07, 0.42, 0.032, "sine");
    } else if (rarity === "gold") {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
        playTone(f, 0.02 + idx * 0.045, 0.52, 0.038, "triangle");
      });
    } else if (rarity === "sar") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        playTone(f, 0.02 + idx * 0.04, 0.68, 0.04, idx % 2 ? "sine" : "triangle");
      });
    }
  }

  function playSarFanfare() {
    if (muted) return;
    if (!ensureCtx()) return;
    var notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    playTone(261.63, 0.0, 0.95, 0.036, "triangle");
    playTone(392.0, 0.04, 0.90, 0.028, "sine");
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.03 + i * 0.048, 0.72, 0.038, i % 2 === 0 ? "triangle" : "sine");
    }
  }

  function playHover(rarity) {
    const nowMs = performance.now();
    if (muted || nowMs - lastHoverTs < 65) return;
    if (!ensureCtx()) return;
    lastHoverTs = nowMs;

    if (rarity === "sar") {
      playTone(1046.5, 0, 0.14, 0.022, "sine");
      playTone(1567.98, 0.025, 0.16, 0.016, "triangle");
    } else if (rarity === "gold") {
      playTone(987.77, 0, 0.13, 0.02, "triangle");
    } else if (rarity === "rare") {
      playTone(783.99, 0, 0.11, 0.016, "sine");
    } else {
      playTone(523.25, 0, 0.07, 0.012, "sine");
    }
  }

  HoloPack.audio = {
    ensureCtx,
    setMuted,
    isMuted,
    playRustle,
    playTearStep,
    playPop,
    playCardDeal,
    playSarFanfare,
    playHover,
  };
})(window);
