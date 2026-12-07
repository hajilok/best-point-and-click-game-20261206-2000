// Procedural Web Audio API foley and room-ambience synthesizer for SALT & BRASS.
// 100% offline, deterministic seeded noise synthesis, zero external audio assets.

export function createHarborAudioSynth() {
  const internal = {
    ctx: null,
    master: null,
    sfxBus: null,
    bedBus: null,
    buffers: null,
    muted: false,
    roomId: null,
    activeBed: null,
    rng: 0x5a17b8a5,
  };

  const api = {
    unlock() {
      if (!initAudioContext(internal)) return false;
      if (internal.ctx.state === 'suspended') {
        try {
          internal.ctx.resume()?.catch?.(() => {});
        } catch {
          // Headless contexts may block autoplay prior to user gesture
        }
      }
      if (internal.roomId && !internal.activeBed) {
        switchAmbienceBed(internal, internal.roomId);
      }
      return true;
    },
    toggleMute(forceState) {
      internal.muted = typeof forceState === 'boolean' ? forceState : !internal.muted;
      if (internal.ctx && internal.master) {
        const now = internal.ctx.currentTime;
        internal.master.gain.cancelScheduledValues(now);
        internal.master.gain.setValueAtTime(internal.master.gain.value, now);
        internal.master.gain.linearRampToValueAtTime(internal.muted ? 0 : 0.84, now + 0.05);
      }
      return internal.muted;
    },
    isMuted() {
      return internal.muted;
    },
    setRoomAmbience(roomId) {
      const target = roomId || null;
      if (target === internal.roomId && (!internal.ctx || internal.activeBed || !target)) return;
      internal.roomId = target;
      if (internal.ctx) switchAmbienceBed(internal, target);
    },
    playFootstep(surface = 'stone') {
      playSurfaceFootstep(api, surface);
    },
    playBronzeBell(frequency = 293.66, cracked = false) {
      playBronzeBellResonance(api, frequency, cracked);
    },
    playInteractionSfx(kind) {
      playInteractionFoley(api, kind);
    },
    playQuillTick() {
      const s = liveAudio(api);
      if (!s) return;
      const t = s.ctx.currentTime;
      const jitter = 0.92 + nextNoiseRand(s) * 0.16;
      triggerNoiseBurst(s, 'white', { t, dur: 0.02, gain: 0.048, filter: 'bandpass', freq: 3500 * jitter, q: 2.3 });
      triggerOscTone(s, { t, dur: 0.016, type: 'triangle', freq: 880 * jitter, endFreq: 510 * jitter, gain: 0.02 });
    },
    playChoiceChime() {
      const s = liveAudio(api);
      if (!s) return;
      const t = s.ctx.currentTime;
      triggerOscTone(s, { t, dur: 0.32, type: 'sine', freq: 587.33, gain: 0.085, attack: 0.008 });
      triggerOscTone(s, { t: t + 0.055, dur: 0.42, type: 'triangle', freq: 880, gain: 0.068, attack: 0.008 });
    },
  };

  AUDIO_REGISTRY.set(api, internal);
  return api;
}

export function playSurfaceFootstep(audio, surface = 'stone') {
  const s = liveAudio(audio);
  if (!s) return;
  const t = s.ctx.currentTime;
  const v = 0.93 + nextNoiseRand(s) * 0.14;
  if (surface === 'iron') {
    triggerNoiseBurst(s, 'white', { t, dur: 0.052, gain: 0.1, filter: 'bandpass', freq: 2100 * v, q: 2.2 });
    triggerOscTone(s, { t, dur: 0.072, type: 'triangle', freq: 142 * v, endFreq: 58 * v, gain: 0.13 });
    triggerOscTone(s, { t, dur: 0.1, type: 'sine', freq: 520 * v, gain: 0.04 });
  } else if (surface === 'wood') {
    triggerNoiseBurst(s, 'pink', { t, dur: 0.058, gain: 0.095, filter: 'bandpass', freq: 450 * v, q: 1.5 });
    triggerOscTone(s, { t, dur: 0.082, type: 'triangle', freq: 202 * v, endFreq: 90 * v, gain: 0.14 });
  } else if (surface === 'water') {
    triggerOscTone(s, { t, dur: 0.068, type: 'sine', freq: 132 * v, endFreq: 58 * v, gain: 0.1 });
    triggerNoiseBurst(s, 'pink', { t: t + 0.008, dur: 0.11, gain: 0.11, filter: 'bandpass', freq: 1420 * v, q: 1.3 });
    triggerNoiseBurst(s, 'white', { t: t + 0.032, dur: 0.11, gain: 0.07, filter: 'bandpass', freq: 2700 * v, q: 1.8 });
  } else {
    triggerNoiseBurst(s, 'pink', { t, dur: 0.046, gain: 0.11, filter: 'bandpass', freq: 1360 * v, q: 1.6 });
    triggerOscTone(s, { t, dur: 0.055, type: 'triangle', freq: 172 * v, endFreq: 66 * v, gain: 0.13 });
  }
}

export function playBronzeBellResonance(audio, frequency = 293.66, cracked = false) {
  const s = liveAudio(audio);
  if (!s) return;
  const t = s.ctx.currentTime;
  const root = Number.isFinite(frequency) && frequency > 40 ? frequency : 293.66;
  if (cracked) {
    for (const [ratio, gain, dur] of CRACKED_PARTIALS) {
      triggerOscTone(s, { t, dur, type: 'triangle', freq: root * ratio, endFreq: root * ratio * 0.96, gain });
    }
    triggerNoiseBurst(s, 'white', { t, dur: 0.09, gain: 0.13, filter: 'bandpass', freq: 1720, q: 2.4 });
    return;
  }
  triggerNoiseBurst(s, 'pink', { t, dur: 0.045, gain: 0.1, filter: 'bandpass', freq: 1520, q: 1.4 });
  for (const [ratio, gain, dur, wave] of TRUE_BELL_PARTIALS) {
    triggerOscTone(s, { t, dur, type: wave, freq: root * ratio, gain, attack: 0.005 });
  }
}

export function playInteractionFoley(audio, kind) {
  if (kind === 'bell-cracked') {
    playBronzeBellResonance(audio, 293.66, true);
    return;
  }
  if (kind === 'bell-true') {
    playBronzeBellResonance(audio, 293.66, false);
    return;
  }
  const s = liveAudio(audio);
  if (!s) return;
  const t = s.ctx.currentTime;

  if (PIPE_FREQUENCIES[kind]) {
    const f = PIPE_FREQUENCIES[kind];
    triggerNoiseBurst(s, 'pink', { t, dur: 0.11, gain: 0.075, filter: 'bandpass', freq: f * 2.4, q: 3.1 });
    triggerOscTone(s, { t, dur: 0.95, type: 'triangle', freq: f, gain: 0.16, attack: 0.025 });
    triggerOscTone(s, { t, dur: 0.8, type: 'sine', freq: f * 2, gain: 0.07, attack: 0.03 });
    triggerOscTone(s, { t, dur: 0.62, type: 'sine', freq: f * 3, gain: 0.03, attack: 0.035 });
    return;
  }

  switch (kind) {
    case 'lock-open':
      triggerNoiseBurst(s, 'white', { t, dur: 0.045, gain: 0.1, filter: 'bandpass', freq: 2420, q: 2.1 });
      triggerOscTone(s, { t: t + 0.03, dur: 0.09, type: 'triangle', freq: 615, endFreq: 950, gain: 0.11 });
      triggerOscTone(s, { t: t + 0.11, dur: 0.24, type: 'sine', freq: 1174.66, gain: 0.08 });
      break;
    case 'sluice-wheel':
      for (let i = 0; i < 3; i += 1) {
        const stepT = t + i * 0.135;
        triggerOscTone(s, { t: stepT, dur: 0.12, type: 'sawtooth', freq: 112 - i * 8, endFreq: 76, gain: 0.08, lpFreq: 380 });
        triggerNoiseBurst(s, 'brown', { t: stepT + 0.02, dur: 0.11, gain: 0.11, filter: 'bandpass', freq: 640, q: 1.7 });
      }
      break;
    case 'wax-seal':
      triggerOscTone(s, { t, dur: 0.09, type: 'sine', freq: 165, endFreq: 68, gain: 0.15 });
      triggerNoiseBurst(s, 'pink', { t: t + 0.015, dur: 0.09, gain: 0.08, filter: 'lowpass', freq: 1100, q: 1.0 });
      break;
    case 'prism-lock':
      [880, 1318.5, 1760, 2349.3].forEach((freq, i) => {
        triggerOscTone(s, { t: t + i * 0.055, dur: 0.62 - i * 0.07, type: 'sine', freq, gain: 0.078 - i * 0.012, attack: 0.01 });
      });
      break;
    case 'paper':
      triggerNoiseBurst(s, 'pink', { t, dur: 0.17, gain: 0.1, filter: 'bandpass', freq: 1850, endFreq: 2680, q: 1.5 });
      triggerNoiseBurst(s, 'white', { t: t + 0.05, dur: 0.11, gain: 0.048, filter: 'bandpass', freq: 3050, q: 2.0 });
      break;
    case 'pickup':
      triggerOscTone(s, { t, dur: 0.16, type: 'triangle', freq: 440, gain: 0.1, attack: 0.006 });
      triggerOscTone(s, { t: t + 0.07, dur: 0.28, type: 'sine', freq: 659.25, gain: 0.1, attack: 0.006 });
      break;
    case 'denied':
      triggerOscTone(s, { t, dur: 0.11, type: 'triangle', freq: 185, endFreq: 160, gain: 0.12 });
      triggerOscTone(s, { t: t + 0.11, dur: 0.15, type: 'triangle', freq: 154, endFreq: 128, gain: 0.12 });
      break;
    case 'door':
      triggerOscTone(s, { t, dur: 0.24, type: 'sawtooth', freq: 155, endFreq: 215, gain: 0.055, lpFreq: 500 });
      triggerNoiseBurst(s, 'brown', { t, dur: 0.18, gain: 0.1, filter: 'lowpass', freq: 410, q: 1.2 });
      triggerOscTone(s, { t: t + 0.17, dur: 0.1, type: 'sine', freq: 108, endFreq: 52, gain: 0.14 });
      break;
    case 'reveal':
      triggerOscTone(s, { t, dur: 1.5, type: 'sine', freq: 146.83, gain: 0.12, attack: 0.06 });
      [293.66, 349.23, 440, 659.25].forEach((freq, i) => {
        triggerOscTone(s, { t: t + i * 0.085, dur: 1.2 - i * 0.12, type: i === 3 ? 'triangle' : 'sine', freq, gain: 0.09 - i * 0.012, attack: 0.03 });
      });
      break;
    default:
      triggerOscTone(s, { t, dur: 0.12, type: 'sine', freq: 520, gain: 0.065 });
  }
}

const AUDIO_REGISTRY = new WeakMap();
const PIPE_FREQUENCIES = { 'pipe-a': 220.0, 'pipe-c': 261.63, 'pipe-d': 293.66 };
const CRACKED_PARTIALS = [
  [0.68, 0.14, 0.24],
  [1.0, 0.16, 0.3],
  [1.43, 0.11, 0.22],
  [2.17, 0.07, 0.18],
];
const TRUE_BELL_PARTIALS = [
  [0.5, 0.16, 3.4, 'sine'],
  [1.0, 0.19, 2.85, 'sine'],
  [1.1892, 0.12, 2.5, 'sine'],
  [1.4983, 0.11, 2.2, 'sine'],
  [2.0, 0.09, 1.9, 'sine'],
  [2.405, 0.045, 1.4, 'triangle'],
  [3.004, 0.032, 1.1, 'sine'],
];

const AMBIENCE_PROFILES = {
  'causeway-pier': [
    { kind: 'noise', buf: 'brown', filter: 'lowpass', freq: 320, q: 0.9, gain: 0.13, lfoRate: 0.11, lfoDepth: 130 },
    { kind: 'noise', buf: 'pink', filter: 'bandpass', freq: 760, q: 1.6, gain: 0.04, lfoRate: 0.07, lfoDepth: 185 },
  ],
  'bell-foundry': [
    { kind: 'noise', buf: 'brown', filter: 'lowpass', freq: 175, q: 1.1, gain: 0.15, lfoRate: 0.22, lfoDepth: 45 },
    { kind: 'drone', type: 'triangle', freq: 65.41, lpFreq: 210, gain: 0.05, lfoRate: 0.16, lfoDepth: 12 },
  ],
  'lantern-loft': [
    { kind: 'noise', buf: 'pink', filter: 'bandpass', freq: 610, q: 3.0, gain: 0.06, lfoRate: 0.09, lfoDepth: 155 },
    { kind: 'noise', buf: 'white', filter: 'bandpass', freq: 3300, q: 1.1, gain: 0.02, lfoRate: 0.3, lfoDepth: 400 },
  ],
  'sunken-vestibule': [
    { kind: 'drone', type: 'sine', freq: 73.42, lpFreq: 190, gain: 0.07, lfoRate: 0.06, lfoDepth: 20 },
    { kind: 'noise', buf: 'brown', filter: 'bandpass', freq: 230, q: 2.1, gain: 0.08, lfoRate: 0.08, lfoDepth: 52 },
  ],
};

function initAudioContext(state) {
  if (state.ctx) return true;
  const Ctor = typeof globalThis !== 'undefined' && (globalThis.AudioContext || globalThis.webkitAudioContext);
  if (!Ctor) return false;
  try {
    const ctx = new Ctor();
    const master = ctx.createGain();
    const sfxBus = ctx.createGain();
    const bedBus = ctx.createGain();
    master.gain.value = state.muted ? 0 : 0.84;
    sfxBus.gain.value = 0.92;
    bedBus.gain.value = 0.76;
    sfxBus.connect(master);
    bedBus.connect(master);
    master.connect(ctx.destination);
    state.ctx = ctx;
    state.master = master;
    state.sfxBus = sfxBus;
    state.bedBus = bedBus;
    state.buffers = createSeededNoiseBuffers(ctx, state);
    return true;
  } catch {
    return false;
  }
}

function liveAudio(api) {
  const s = AUDIO_REGISTRY.get(api);
  return s && !s.muted && s.ctx ? s : null;
}

function nextNoiseRand(state) {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(state.rng ^ (state.rng >>> 15), 1 | state.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function createSeededNoiseBuffers(ctx, state) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * 2));
  const white = ctx.createBuffer(1, len, ctx.sampleRate);
  const pink = ctx.createBuffer(1, len, ctx.sampleRate);
  const brown = ctx.createBuffer(1, len, ctx.sampleRate);
  const wArr = white.getChannelData(0);
  const pArr = pink.getChannelData(0);
  const bArr = brown.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let acc = 0;
  for (let i = 0; i < len; i += 1) {
    const w = nextNoiseRand(state) * 2 - 1;
    wArr[i] = w;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    pArr[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.1848) * 0.22));
    acc = (acc + 0.02 * w) / 1.02;
    bArr[i] = Math.max(-1, Math.min(1, acc * 3.4));
  }
  return { white, pink, brown };
}

function triggerOscTone(s, opts) {
  try {
    const dur = Math.max(0.015, opts.dur || 0.12);
    const atk = Math.min(dur * 0.4, opts.attack || 0.004);
    const osc = s.ctx.createOscillator();
    const env = s.ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, opts.freq), opts.t);
    if (opts.endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), opts.t + dur);
    env.gain.setValueAtTime(0.0001, opts.t);
    env.gain.linearRampToValueAtTime(opts.gain || 0.1, opts.t + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, opts.t + dur);
    if (opts.lpFreq) {
      const lp = s.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(opts.lpFreq, opts.t);
      osc.connect(lp);
      lp.connect(env);
    } else {
      osc.connect(env);
    }
    env.connect(s.sfxBus);
    osc.start(opts.t);
    osc.stop(opts.t + dur + 0.02);
  } catch {
    // Ignore audio scheduling errors in restricted contexts
  }
}

function triggerNoiseBurst(s, key, opts) {
  try {
    if (!s.buffers || !s.buffers[key]) return;
    const dur = Math.max(0.015, opts.dur || 0.08);
    const src = s.ctx.createBufferSource();
    const flt = s.ctx.createBiquadFilter();
    const env = s.ctx.createGain();
    src.buffer = s.buffers[key];
    src.loop = true;
    flt.type = opts.filter || 'bandpass';
    flt.frequency.setValueAtTime(Math.max(40, opts.freq || 1000), opts.t);
    if (opts.endFreq) flt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), opts.t + dur);
    flt.Q.setValueAtTime(opts.q || 1.2, opts.t);
    env.gain.setValueAtTime(0.0001, opts.t);
    env.gain.linearRampToValueAtTime(opts.gain || 0.1, opts.t + Math.min(0.012, dur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, opts.t + dur);
    src.connect(flt);
    flt.connect(env);
    env.connect(s.sfxBus);
    src.start(opts.t, nextNoiseRand(s) * 1.4);
    src.stop(opts.t + dur + 0.02);
  } catch {
    // Ignore audio scheduling errors in restricted contexts
  }
}

function switchAmbienceBed(state, roomId) {
  if (!state.ctx || !state.bedBus) return;
  const now = state.ctx.currentTime;
  if (state.activeBed) {
    const prev = state.activeBed;
    state.activeBed = null;
    try {
      prev.gain.gain.cancelScheduledValues(now);
      prev.gain.gain.setValueAtTime(prev.gain.gain.value, now);
      prev.gain.gain.linearRampToValueAtTime(0, now + 0.8);
      setTimeout(() => {
        for (const node of prev.nodes) {
          try { node.stop(); } catch { /* noop */ }
        }
        try { prev.gain.disconnect(); } catch { /* noop */ }
      }, 900);
    } catch { /* noop */ }
  }
  const layers = roomId && AMBIENCE_PROFILES[roomId];
  if (!layers) return;
  try {
    const gainNode = state.ctx.createGain();
    const nodes = [];
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(1, now + 1.0);
    gainNode.connect(state.bedBus);
    for (const layer of layers) {
      const lg = state.ctx.createGain();
      const flt = state.ctx.createBiquadFilter();
      lg.gain.value = layer.gain;
      flt.type = layer.kind === 'drone' ? 'lowpass' : layer.filter;
      flt.frequency.value = layer.kind === 'drone' ? layer.lpFreq : layer.freq;
      if (layer.q) flt.Q.value = layer.q;
      const src = layer.kind === 'drone' ? state.ctx.createOscillator() : state.ctx.createBufferSource();
      if (layer.kind === 'drone') {
        src.type = layer.type;
        src.frequency.value = layer.freq;
      } else {
        src.buffer = state.buffers[layer.buf];
        src.loop = true;
      }
      if (layer.lfoRate && layer.lfoDepth) {
        const lfo = state.ctx.createOscillator();
        const lfoGain = state.ctx.createGain();
        lfo.frequency.value = layer.lfoRate;
        lfoGain.gain.value = layer.lfoDepth;
        lfo.connect(lfoGain);
        lfoGain.connect(flt.frequency);
        lfo.start(now);
        nodes.push(lfo);
      }
      src.connect(flt);
      flt.connect(lg);
      lg.connect(gainNode);
      src.start(now);
      nodes.push(src);
    }
    state.activeBed = { roomId, gain: gainNode, nodes };
  } catch { /* noop */ }
}
