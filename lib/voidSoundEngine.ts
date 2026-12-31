/**
 * 100% original, zero-copyright procedural Web Audio API sound engine tailored to the
 * Dark Cosmic Void / Yve crystal aesthetic. Zero external audio assets, zero network requests.
 */

export type PortalWhooshDirection = "enter" | "exit";

export interface VoidSoundController {
  unlock: () => void;
  setEnabled: (enabled: boolean) => void;
  isEnabled: () => boolean;
  playUiHover: () => void;
  playUiClick: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playCatChirp: () => void;
  playPortalWhoosh: (dir?: PortalWhooshDirection) => void;
  playCopySuccess: () => void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return w.AudioContext || w.webkitAudioContext || null;
}

export function createVoidSoundEngine(initialEnabled = true): VoidSoundController {
  let ctx: AudioContext | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let enabled = initialEnabled;
  let lastHoverAt = 0;
  let lastPortalAt = 0;

  const ensureContext = (): AudioContext | null => {
    if (!enabled) return null;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    if (!ctx) {
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const getNoiseBuffer = (ac: AudioContext): AudioBuffer => {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const length = Math.floor(ac.sampleRate * 0.45);
    const buf = ac.createBuffer(1, length, ac.sampleRate);
    const data = buf.getChannelData(0);
    // Warm pink-tinted noise for smooth cosmic space-tear texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.4));
    }
    noiseBuf = buf;
    return buf;
  };

  const unlock = () => {
    if (!enabled) return;
    ensureContext();
  };

  const setEnabled = (next: boolean) => {
    enabled = next;
    if (enabled) {
      ensureContext();
    }
  };

  const isEnabled = () => enabled;

  /** Ultra-soft crystal glass micro-tick for hover feedback (rate-limited >= 65ms) */
  const playUiHover = () => {
    if (!enabled) return;
    const nowMs = Date.now();
    if (nowMs - lastHoverAt < 65) return;
    lastHoverAt = nowMs;

    const ac = ensureContext();
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1260, t);
    osc.frequency.exponentialRampToValueAtTime(1680, t + 0.024);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.018, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.036);
  };

  /** Tactile obsidian tap + faint crystal shimmer for buttons, tabs & skill chips */
  const playUiClick = () => {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    // Soft low obsidian body click
    const bodyOsc = ac.createOscillator();
    const bodyGain = ac.createGain();
    bodyOsc.type = "triangle";
    bodyOsc.frequency.setValueAtTime(340, t);
    bodyOsc.frequency.exponentialRampToValueAtTime(135, t + 0.045);
    bodyGain.gain.setValueAtTime(0.0001, t);
    bodyGain.gain.linearRampToValueAtTime(0.05, t + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(ac.destination);
    bodyOsc.start(t);
    bodyOsc.stop(t + 0.058);

    // Subtle crystal harmonic ping
    const ping = ac.createOscillator();
    const pingGain = ac.createGain();
    ping.type = "sine";
    ping.frequency.setValueAtTime(1180, t);
    ping.frequency.exponentialRampToValueAtTime(1520, t + 0.045);
    pingGain.gain.setValueAtTime(0.0001, t);
    pingGain.gain.linearRampToValueAtTime(0.022, t + 0.006);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
    ping.connect(pingGain);
    pingGain.connect(ac.destination);
    ping.start(t);
    ping.stop(t + 0.072);
  };

  /** Ethereal Yve cosmic fifth-chord glass swell on Project Modal open */
  const playModalOpen = () => {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(2600, t + 0.14);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.28);
    filter.connect(ac.destination);

    [587.33, 880.0].forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * 0.96, t + idx * 0.024);
      osc.frequency.exponentialRampToValueAtTime(freq, t + idx * 0.024 + 0.09);
      g.gain.setValueAtTime(0.0001, t + idx * 0.024);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.04 : 0.028, t + idx * 0.024 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(g);
      g.connect(filter);
      osc.start(t + idx * 0.024);
      osc.stop(t + 0.3);
    });
  };

  /** Soft descending void glass close on Project Modal close */
  const playModalClose = () => {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(310, t + 0.15);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.036, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  };

  /** Playful void-cat trill chirp + 3 sparkling violet crystal shard chimes on mascot click */
  const playCatChirp = () => {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    // Gentle feline trill chirp (mrrp!)
    const chirp = ac.createOscillator();
    const chirpGain = ac.createGain();
    chirp.type = "triangle";
    chirp.frequency.setValueAtTime(520, t);
    chirp.frequency.exponentialRampToValueAtTime(860, t + 0.075);
    chirp.frequency.exponentialRampToValueAtTime(710, t + 0.15);
    chirpGain.gain.setValueAtTime(0.0001, t);
    chirpGain.gain.linearRampToValueAtTime(0.055, t + 0.018);
    chirpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    chirp.connect(chirpGain);
    chirpGain.connect(ac.destination);
    chirp.start(t);
    chirp.stop(t + 0.18);

    // Three staggered crystal shard sparkles
    [1318.5, 1760.0, 2093.0].forEach((freq, i) => {
      const start = t + 0.025 + i * 0.036;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.024, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      o.connect(g);
      g.connect(ac.destination);
      o.start(start);
      o.stop(start + 0.15);
    });
  };

  /** Cosmic Space-Tear gravity swell + electric-violet rift crackle (cooldown >= 650ms) */
  const playPortalWhoosh = (dir: PortalWhooshDirection = "enter") => {
    if (!enabled) return;
    const nowMs = Date.now();
    if (nowMs - lastPortalAt < 650) return;
    lastPortalAt = nowMs;

    const ac = ensureContext();
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime;

    // 1. Sub-bass cosmic gravity sweep
    const sub = ac.createOscillator();
    const subGain = ac.createGain();
    sub.type = "sine";
    if (dir === "enter") {
      sub.frequency.setValueAtTime(118, t);
      sub.frequency.exponentialRampToValueAtTime(48, t + 0.24);
    } else {
      sub.frequency.setValueAtTime(52, t);
      sub.frequency.exponentialRampToValueAtTime(126, t + 0.22);
    }
    subGain.gain.setValueAtTime(0.0001, t);
    subGain.gain.linearRampToValueAtTime(0.055, t + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
    sub.connect(subGain);
    subGain.connect(ac.destination);
    sub.start(t);
    sub.stop(t + 0.29);

    // 2. Bandpass-swept pink-noise spatial tear whoosh
    const noise = ac.createBufferSource();
    noise.buffer = getNoiseBuffer(ac);
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(2.6, t);
    if (dir === "enter") {
      bp.frequency.setValueAtTime(1850, t);
      bp.frequency.exponentialRampToValueAtTime(420, t + 0.24);
    } else {
      bp.frequency.setValueAtTime(460, t);
      bp.frequency.exponentialRampToValueAtTime(2150, t + 0.22);
    }
    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(0.0001, t);
    nGain.gain.linearRampToValueAtTime(0.048, t + 0.045);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ac.destination);
    noise.start(t);
    noise.stop(t + 0.28);

    // 3. Faint crystalline space shimmer accent
    const shimmer = ac.createOscillator();
    const sGain = ac.createGain();
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(dir === "enter" ? 1568 : 1318, t + 0.02);
    shimmer.frequency.exponentialRampToValueAtTime(dir === "enter" ? 1046 : 1975, t + 0.22);
    sGain.gain.setValueAtTime(0.0001, t + 0.02);
    sGain.gain.linearRampToValueAtTime(0.016, t + 0.055);
    sGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    shimmer.connect(sGain);
    sGain.connect(ac.destination);
    shimmer.start(t + 0.02);
    shimmer.stop(t + 0.26);
  };

  /** Clean crystalline two-note chime on Salin Email success */
  const playCopySuccess = () => {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    [880.0, 1318.5].forEach((freq, i) => {
      const start = t + i * 0.055;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.042, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      o.connect(g);
      g.connect(ac.destination);
      o.start(start);
      o.stop(start + 0.18);
    });
  };

  return {
    unlock,
    setEnabled,
    isEnabled,
    playUiHover,
    playUiClick,
    playModalOpen,
    playModalClose,
    playCatChirp,
    playPortalWhoosh,
    playCopySuccess,
  };
}
