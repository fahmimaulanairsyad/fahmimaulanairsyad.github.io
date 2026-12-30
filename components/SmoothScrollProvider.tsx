"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

interface SmoothScrollContextValue {
  pauseScroll: () => void;
  resumeScroll: () => void;
  scrollToSection: (href: string) => void;
  activeSection: string;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  pauseScroll: () => {},
  resumeScroll: () => {},
  scrollToSection: () => {},
  activeSection: "#beranda",
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

const SECTION_IDS = ["beranda", "proyek", "profil", "prestasi", "kontak"];

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState("#beranda");

  const pauseScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollToSection = useCallback((href: string) => {
    if (!href.startsWith("#")) return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current && !reduced) {
      lenisRef.current.scrollTo(target, { offset: -68, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let ctx: gsap.Context | null = null;
    let tickFn: ((time: number) => void) | null = null;

    const teardown = () => {
      if (ctx) {
        ctx.revert();
        ctx = null;
      }
      if (tickFn) {
        gsap.ticker.remove(tickFn);
        tickFn = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const setup = (reducedMotion: boolean) => {
      teardown();

      // Section spy & progress hairline
      ctx = gsap.context(() => {
        if (progressBarRef.current) {
          if (reducedMotion) {
            gsap.set(progressBarRef.current, { scaleX: 0 });
          } else {
            gsap.fromTo(
              progressBarRef.current,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: document.documentElement,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.12,
                },
              }
            );
          }
        }

        SECTION_IDS.forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: "top 48%",
            end: "bottom 48%",
            onEnter: () => setActiveSection(`#${id}`),
            onEnterBack: () => setActiveSection(`#${id}`),
          });
        });
      });

      if (reducedMotion) return;

      const lenis = new Lenis({
        lerp: 0.085,
        duration: 1.2,
        wheelMultiplier: 1.05,
        smoothWheel: true,
        touchMultiplier: 1,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", ScrollTrigger.update);

      tickFn = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickFn);
      gsap.ticker.lagSmoothing(0);
    };

    setup(mediaQuery.matches);

    const onMotionChange = (event: MediaQueryListEvent) => {
      setup(event.matches);
    };
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      mediaQuery.removeEventListener("change", onMotionChange);
      teardown();
    };
  }, []);

  return (
    <SmoothScrollContext.Provider
      value={{ pauseScroll, resumeScroll, scrollToSection, activeSection }}
    >
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[70] h-[2.5px] origin-left bg-[#B469FF] pointer-events-none"
        style={{ transform: "scaleX(0)" }}
      />
      {children}
    </SmoothScrollContext.Provider>
  );
}
