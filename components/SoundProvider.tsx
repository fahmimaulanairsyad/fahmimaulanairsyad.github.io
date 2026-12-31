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
  toggleSound: () => void;
  playUiHover: () => void;
  playUiClick: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playCatChirp: () => void;
  playPortalWhoosh: (dir?: PortalWhooshDirection) => void;
  playCopySuccess: () => void;
}

const STORAGE_KEY = "portfolio-void-sfx";

const NOOP_CTX: SoundContextValue = {
  soundEnabled: true,
  toggleSound: () => {},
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
    engineRef.current = createVoidSoundEngine(true);
  }
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "off") {
        setSoundEnabled(false);
        engineRef.current?.setEnabled(false);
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
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      engineRef.current?.setEnabled(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {}
      if (next) {
        engineRef.current?.playUiClick();
      }
      return next;
    });
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({
      soundEnabled,
      toggleSound,
      playUiHover: () => engineRef.current?.playUiHover(),
      playUiClick: () => engineRef.current?.playUiClick(),
      playModalOpen: () => engineRef.current?.playModalOpen(),
      playModalClose: () => engineRef.current?.playModalClose(),
      playCatChirp: () => engineRef.current?.playCatChirp(),
      playPortalWhoosh: (dir) => engineRef.current?.playPortalWhoosh(dir),
      playCopySuccess: () => engineRef.current?.playCopySuccess(),
    }),
    [soundEnabled, toggleSound]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
