/**
 * Royalty-free studio audio engine powered by Mixkit Free License MP3 samples:
 * - Decodes lightweight SFX clips into Web Audio API AudioBuffers for instant zero-latency playback
 * - Streams seamless looping dark cosmic ambient BGM ("Vastness") via HTMLAudioElement with gentle fade
 * - Degrades safely on SSR/headless environments and respects independent SFX & BGM toggles
 */

export type PortalWhooshDirection = "enter" | "exit";

export const AUDIO_ASSETS = {
  bgm: "/audio/bgm-vastness.mp3",
  portalEnter: "/audio/sfx-portal-enter.mp3",
  portalExit: "/audio/sfx-portal-exit.mp3",
  catMeow: "/audio/sfx-cat-meow.mp3",
  uiClick: "/audio/sfx-ui-click.mp3",
  uiHover: "/audio/sfx-ui-hover.mp3",
  crystalChime: "/audio/sfx-crystal-chime.mp3",
} as const;

type SfxKey = Exclude<keyof typeof AUDIO_ASSETS, "bgm">;

export interface VoidSoundController {
  unlock: () => void;
  setSfxEnabled: (enabled: boolean) => void;
  isSfxEnabled: () => boolean;
  setBgmEnabled: (enabled: boolean) => void;
  isBgmEnabled: () => boolean;
  playUiHover: () => void;
  playUiClick: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playCatChirp: () => void;
  playPortalWhoosh: (dir?: PortalWhooshDirection) => void;
  playCopySuccess: () => void;
  dispose: () => void;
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

export function createVoidSoundEngine(initialSfx = true, initialBgm = true): VoidSoundController {
  let ctx: AudioContext | null = null;
  let bgmAudio: HTMLAudioElement | null = null;
  let bgmFadeRaf = 0;
  let sfxEnabled = initialSfx;
  let bgmEnabled = initialBgm;
  let unlocked = false;
  let lastHoverAt = 0;
  let lastPortalAt = 0;

  const buffers = new Map<SfxKey, AudioBuffer>();
  const inflight = new Map<SfxKey, Promise<AudioBuffer | null>>();

  const BGM_TARGET_VOL = 0.16;

  const ensureContext = (): AudioContext | null => {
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

  const loadBuffer = (key: SfxKey): Promise<AudioBuffer | null> => {
    const existing = buffers.get(key);
    if (existing) return Promise.resolve(existing);
    const pending = inflight.get(key);
    if (pending) return pending;
    if (typeof window === "undefined" || typeof fetch === "undefined") {
      return Promise.resolve(null);
    }

    const ac = ensureContext();
    if (!ac) return Promise.resolve(null);

    const p = fetch(AUDIO_ASSETS[key])
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? ac.decodeAudioData(arr) : null))
      .then((decoded) => {
        if (decoded) buffers.set(key, decoded);
        inflight.delete(key);
        return decoded;
      })
      .catch(() => {
        inflight.delete(key);
        return null;
      });
    inflight.set(key, p);
    return p;
  };

  const preloadAllSfx = () => {
    (["portalEnter", "portalExit", "catMeow", "uiClick", "uiHover", "crystalChime"] as SfxKey[]).forEach(
      (k) => {
        loadBuffer(k).catch(() => {});
      }
    );
  };

  const fadeBgmTo = (targetVol: number, pauseWhenZero: boolean) => {
    if (typeof window === "undefined" || !bgmAudio) return;
    if (bgmFadeRaf) window.cancelAnimationFrame(bgmFadeRaf);

    const el = bgmAudio;
    const startVol = el.volume;
    const startTime = performance.now();
    const duration = targetVol > startVol ? 950 : 380;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) {
        bgmFadeRaf = window.requestAnimationFrame(step);
      } else {
        bgmFadeRaf = 0;
        if (pauseWhenZero && targetVol <= 0.001) {
          el.pause();
        }
      }
    };
    bgmFadeRaf = window.requestAnimationFrame(step);
  };

  const syncBgmPlayback = () => {
    if (typeof window === "undefined" || typeof Audio === "undefined") return;
    if (!bgmEnabled) {
      if (bgmAudio && !bgmAudio.paused) {
        fadeBgmTo(0, true);
      }
      return;
    }
    if (!unlocked) return;

    if (!bgmAudio) {
      try {
        bgmAudio = new Audio(AUDIO_ASSETS.bgm);
        bgmAudio.loop = true;
        bgmAudio.preload = "auto";
        bgmAudio.volume = 0;
      } catch {
        return;
      }
    }

    if (bgmAudio.paused) {
      bgmAudio.volume = 0;
      bgmAudio
        .play()
        .then(() => {
          if (bgmEnabled) fadeBgmTo(BGM_TARGET_VOL, false);
        })
        .catch(() => {});
    } else if (bgmAudio.volume < BGM_TARGET_VOL - 0.02) {
      fadeBgmTo(BGM_TARGET_VOL, false);
    }
  };

  const playBuffer = (key: SfxKey, gainLevel: number, playbackRate = 1) => {
    if (!sfxEnabled) return;
    const ac = ensureContext();
    if (!ac) return;

    const trigger = (buf: AudioBuffer | null) => {
      if (!buf || !sfxEnabled || ac.state === "closed") return;
      try {
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = playbackRate;
        const g = ac.createGain();
        g.gain.value = gainLevel;
        src.connect(g);
        g.connect(ac.destination);
        src.start(0);
      } catch {}
    };

    const cached = buffers.get(key);
    if (cached) {
      trigger(cached);
    } else {
      loadBuffer(key).then(trigger);
    }
  };

  const unlock = () => {
    unlocked = true;
    ensureContext();
    preloadAllSfx();
    syncBgmPlayback();
  };

  const setSfxEnabled = (next: boolean) => {
    sfxEnabled = next;
    if (sfxEnabled && unlocked) {
      ensureContext();
      preloadAllSfx();
    }
  };

  const isSfxEnabled = () => sfxEnabled;

  const setBgmEnabled = (next: boolean) => {
    bgmEnabled = next;
    if (bgmEnabled) {
      unlocked = true;
    }
    syncBgmPlayback();
  };

  const isBgmEnabled = () => bgmEnabled;

  const playUiHover = () => {
    if (!sfxEnabled || !unlocked) return;
    const now = Date.now();
    if (now - lastHoverAt < 75) return;
    lastHoverAt = now;
    playBuffer("uiHover", 0.22, 1.0);
  };

  const playUiClick = () => {
    unlocked = true;
    syncBgmPlayback();
    playBuffer("uiClick", 0.34, 1.0);
  };

  const playModalOpen = () => {
    unlocked = true;
    syncBgmPlayback();
    playBuffer("portalExit", 0.22, 1.24);
  };

  const playModalClose = () => {
    playBuffer("portalEnter", 0.18, 1.32);
  };

  const playCatChirp = () => {
    unlocked = true;
    syncBgmPlayback();
    playBuffer("catMeow", 0.44, 1.0);
  };

  const playPortalWhoosh = (dir: PortalWhooshDirection = "enter") => {
    if (!sfxEnabled || !unlocked) return;
    const now = Date.now();
    if (now - lastPortalAt < 560) return;
    lastPortalAt = now;
    if (dir === "enter") {
      playBuffer("portalEnter", 0.38, 1.0);
    } else {
      playBuffer("portalExit", 0.36, 1.0);
    }
  };

  const playCopySuccess = () => {
    unlocked = true;
    syncBgmPlayback();
    playBuffer("crystalChime", 0.34, 1.04);
  };

  const dispose = () => {
    if (typeof window !== "undefined" && bgmFadeRaf) {
      window.cancelAnimationFrame(bgmFadeRaf);
    }
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.src = "";
      bgmAudio = null;
    }
    if (ctx && ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
    ctx = null;
  };

  return {
    unlock,
    setSfxEnabled,
    isSfxEnabled,
    setBgmEnabled,
    isBgmEnabled,
    playUiHover,
    playUiClick,
    playModalOpen,
    playModalClose,
    playCatChirp,
    playPortalWhoosh,
    playCopySuccess,
    dispose,
  };
}
