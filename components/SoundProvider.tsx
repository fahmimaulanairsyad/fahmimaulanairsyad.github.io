"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createVoidSoundEngine,
  type PortalWhooshDirection,
  type VoidSoundController,
} from "@/lib/voidSoundEngine";

interface SoundContextValue {
  soundEnabled: boolean;
  bgmEnabled: boolean;
  toggleSound: () => void;
  toggleBgm: () => void;
  toggleAllAudio: () => void;
  playUiHover: () => void;
  playUiClick: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playCatChirp: () => void;
  playPortalWhoosh: (dir?: PortalWhooshDirection) => void;
  playCopySuccess: () => void;
}

const SFX_KEY = "portfolio-void-sfx";
const BGM_KEY = "portfolio-void-bgm";

const NOOP_CTX: SoundContextValue = {
  soundEnabled: true,
  bgmEnabled: true,
  toggleSound: () => {},
  toggleBgm: () => {},
  toggleAllAudio: () => {},
  playUiHover: () => {},
  playUiClick: () => {},
  playModalOpen: () => {},
  playModalClose: () => {},
  playCatChirp: () => {},
  playPortalWhoosh: () => {},
  playCopySuccess: () => {},
};

const SoundContext = createContext<SoundContextValue>(NOOP_CTX);

export function useVoidSound() {
  return useContext(SoundContext);
}

export default function SoundProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef<VoidSoundController | null>(null);
  if (!engineRef.current) {
    engineRef.current = createVoidSoundEngine(true, true);
  }
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(true);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SFX_KEY) === "off") {
        setSoundEnabled(false);
        engineRef.current?.setSfxEnabled(false);
      }
      if (window.localStorage.getItem(BGM_KEY) === "off") {
        setBgmEnabled(false);
        engineRef.current?.setBgmEnabled(false);
      }
    } catch {}

    const unlockOnGesture = () => {
      engineRef.current?.unlock();
    };
    window.addEventListener("pointerdown", unlockOnGesture, { passive: true, once: true });
    window.addEventListener("keydown", unlockOnGesture, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
      engineRef.current?.dispose();
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      engineRef.current?.setSfxEnabled(next);
      try {
        window.localStorage.setItem(SFX_KEY, next ? "on" : "off");
      } catch {}
      if (next) {
        engineRef.current?.playUiClick();
      }
      return next;
    });
  }, []);

  const toggleBgm = useCallback(() => {
    setBgmEnabled((prev) => {
      const next = !prev;
      engineRef.current?.setBgmEnabled(next);
      try {
        window.localStorage.setItem(BGM_KEY, next ? "on" : "off");
      } catch {}
      if (soundEnabled) {
        engineRef.current?.playUiClick();
      }
      return next;
    });
  }, [soundEnabled]);

  const toggleAllAudio = useCallback(() => {
    const anyOn = soundEnabled || bgmEnabled;
    const next = !anyOn;
    setSoundEnabled(next);
    setBgmEnabled(next);
    engineRef.current?.setSfxEnabled(next);
    engineRef.current?.setBgmEnabled(next);
    try {
      window.localStorage.setItem(SFX_KEY, next ? "on" : "off");
      window.localStorage.setItem(BGM_KEY, next ? "on" : "off");
    } catch {}
    if (next) {
      engineRef.current?.playUiClick();
    }
  }, [bgmEnabled, soundEnabled]);

  const value = useMemo<SoundContextValue>(
    () => ({
      soundEnabled,
      bgmEnabled,
      toggleSound,
      toggleBgm,
      toggleAllAudio,
      playUiHover: () => engineRef.current?.playUiHover(),
      playUiClick: () => engineRef.current?.playUiClick(),
      playModalOpen: () => engineRef.current?.playModalOpen(),
      playModalClose: () => engineRef.current?.playModalClose(),
      playCatChirp: () => engineRef.current?.playCatChirp(),
      playPortalWhoosh: (dir) => engineRef.current?.playPortalWhoosh(dir),
      playCopySuccess: () => engineRef.current?.playCopySuccess(),
    }),
    [soundEnabled, bgmEnabled, toggleSound, toggleBgm, toggleAllAudio]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
