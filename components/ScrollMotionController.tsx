"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Centralized GSAP ScrollTrigger driver for child-level scroll reveals & clip-path mask wipes.
 * Keeps every parent <main > section> strictly at opacity: 1 and honors prefers-reduced-motion.
 */
export default function ScrollMotionController() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const root = document.getElementById("konten-utama");
    if (!root) return;

    let onReady: (() => void) | null = null;

    const ctx = gsap.context(() => {
      // 1. Directional clip-path mask reveals on section H2 headings & media frames
      gsap.utils.toArray<HTMLElement>("[data-mask-reveal]").forEach((el) => {
        const mode = el.getAttribute("data-mask-reveal") || "up";
        const fromClip =
          mode === "right" ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)";
        const isImmediate = el.hasAttribute("data-mask-immediate");

        if (isImmediate) {
          // Hold clipped until LoadingOrbGate lifts so user actually sees the main-page clip-path reveal
          gsap.set(el, { clipPath: fromClip });
          const playImmediate = () => {
            gsap.to(el, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.82,
              delay: 0.16,
              ease: "power3.out",
              clearProps: "clipPath",
            });
          };
          if (document.querySelector('[data-loading-orb-gate][data-phase="loading"]')) {
            onReady = playImmediate;
            window.addEventListener("portfolio:ready", playImmediate, { once: true });
          } else {
            playImmediate();
          }
        } else {
          gsap.fromTo(
            el,
            { clipPath: fromClip },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.74,
              ease: "power3.out",
              clearProps: "clipPath",
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                once: true,
              },
            }
          );
        }
      });

      // 2. Staggered child-level scroll reveal grouped inside each section (parent section stays opacity: 1)
      gsap.utils.toArray<HTMLElement>("section").forEach((section) => {
        const items = Array.from(
          section.querySelectorAll<HTMLElement>("[data-reveal-item]")
        );
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    }, root);

    return () => {
      if (onReady) window.removeEventListener("portfolio:ready", onReady);
      ctx.revert();
    };
  }, []);

  return null;
}
