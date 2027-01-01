"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import ProjectImage from "@/components/ProjectImage";
import MagneticButton from "@/components/MagneticButton";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useVoidSound } from "@/components/SoundProvider";
import type { ProjectItem } from "@/data/portfolio";

export interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}

export default function ProjectModal({
  project,
  onClose,
  returnFocusTo,
}: ProjectModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const { playUiClick } = useVoidSound();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const wheelAccumRef = useRef(0);
  const wheelLockUntilRef = useRef(0);
  const wheelDecayTimerRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const onCloseRef = useRef(onClose);
  const rubberTimerRef = useRef<number | null>(null);
  const rawRubberY = useMotionValue(0);
  const rubberY = useSpring(rawRubberY, { stiffness: 280, damping: 18, mass: 0.5 });
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [isNarrow, setIsNarrow] = useState(false);

  const selectShot = (nextIdx: number, dirHint?: 1 | -1) => {
    if (!project) return;
    const total = project.screenshots.length;
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === activeShotIndex) return;
    if (dirHint) {
      setSlideDir(dirHint);
    } else {
      const forwardDist = (normalized - activeShotIndex + total) % total;
      setSlideDir(forwardDist <= total / 2 ? 1 : -1);
    }
    setActiveShotIndex(normalized);
  };

  onCloseRef.current = onClose;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setActiveShotIndex(0);
    rawRubberY.set(0);
    wheelAccumRef.current = 0;
  }, [project?.id, rawRubberY]);

  // Native non-passive horizontal wheel listener for smooth touchpad two-finger carousel swipe
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || !project || project.screenshots.length <= 1) return;
    const total = project.screenshots.length;

    const onWheel = (event: WheelEvent) => {
      const absX = Math.abs(event.deltaX);
      const absY = Math.abs(event.deltaY);
      if (absX <= absY * 1.15 || absX < 3) return;

      event.preventDefault();
      event.stopPropagation();

      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;

      wheelAccumRef.current += event.deltaX;
      if (wheelDecayTimerRef.current) window.clearTimeout(wheelDecayTimerRef.current);
      wheelDecayTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 160);

      if (Math.abs(wheelAccumRef.current) >= 34) {
        const dir = (wheelAccumRef.current > 0 ? 1 : -1) as 1 | -1;
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 380;
        playUiClick();
        setSlideDir(dir);
        setActiveShotIndex((i) => (i + dir + total) % total);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelDecayTimerRef.current) window.clearTimeout(wheelDecayTimerRef.current);
    };
  }, [project, playUiClick]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!project || project.screenshots.length <= 1) return;
    pointerStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!project || project.screenshots.length <= 1 || pointerStartXRef.current === null) return;
    const dx = event.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) < 44) return;
    const dir = (dx < 0 ? 1 : -1) as 1 | -1;
    playUiClick();
    setSlideDir(dir);
    setActiveShotIndex((i) => (i + dir + project.screenshots.length) % project.screenshots.length);
  };

  const handleModalWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !dialogRef.current) return;
    const el = dialogRef.current;
    const atTop = el.scrollTop <= 1 && event.deltaY < 0;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && event.deltaY > 0;
    if (!atTop && !atBottom) return;

    const pull = Math.sign(-event.deltaY) * Math.min(10, Math.abs(event.deltaY) * 0.12);
    rawRubberY.set(Math.max(-22, Math.min(22, rawRubberY.get() + pull)));
    if (rubberTimerRef.current) window.clearTimeout(rubberTimerRef.current);
    rubberTimerRef.current = window.setTimeout(() => rawRubberY.set(0), 110);
  };

  useEffect(() => {
    return () => {
      if (rubberTimerRef.current) window.clearTimeout(rubberTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!project) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    pauseScroll();

    const raf = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      resumeScroll();
      if (returnFocusTo && document.contains(returnFocusTo)) {
        returnFocusTo.focus();
      }
    };
  }, [project, pauseScroll, resumeScroll, returnFocusTo]);

  const currentShot = project
    ? project.screenshots[activeShotIndex] ?? project.screenshots[0]
    : null;

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    total: number
  ) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % total;
    else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + total) % total;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = total - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      selectShot(nextIdx, event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : undefined);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <AnimatePresence>
      {project && currentShot && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0 : 0.14 } }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-[80] bg-[#0B0A0F]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            ref={dialogRef}
            key={project.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            data-lenis-prevent
            style={prefersReducedMotion ? undefined : { y: rubberY }}
            onWheel={handleModalWheel}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, scale: 0.97, y: 6, transition: { duration: 0.12, ease: "easeIn" } }
            }
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[880px] max-h-[90svh] overflow-y-auto overscroll-contain rounded-2xl bg-[#13121A] border border-[rgba(244,243,247,0.16)] p-5 sm:p-6 space-y-6 my-auto"
          >
            {/* Header row: H3 first, metadata directly below (zero eyebrow) */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <motion.h3
                  id="project-modal-title"
                  layoutId={prefersReducedMotion ? undefined : `proj-title-${project.id}`}
                  transition={{ type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display font-extrabold text-2xl sm:text-3xl text-[#F4F3F7] leading-tight tracking-[-0.02em]"
                >
                  {project.title}
                </motion.h3>
                <p className="font-mono text-xs sm:text-sm text-[#B469FF] font-medium">
                  {project.contextLabel}
                </p>
                <p className="text-sm sm:text-base text-[#A9A5B8]">{project.roleLine}</p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => onCloseRef.current()}
                aria-label="Tutup detail proyek"
                className="btn-press shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[rgba(244,243,247,0.2)] text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF] cursor-pointer"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            {/* Concentric inner frame (modal 16px -> inner frame 8px) with 3D Carousel Depth & full ARIA tabpanel */}
            <div className="space-y-3">
              {project.screenshots.length > 1 ? (
                <div
                  ref={carouselRef}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={() => {
                    pointerStartXRef.current = null;
                  }}
                  className="relative overflow-hidden py-2 touch-pan-y select-none"
                  style={{ perspective: "1100px" }}
                >
                  <div className="relative aspect-[16/10] w-full flex items-center justify-center">
                    {project.screenshots.map((shot, idx) => {
                      const total = project.screenshots.length;
                      const isMobileDeck = project.id === "pas";
                      const prevIdx = (activeShotIndex - 1 + total) % total;
                      const nextIdx = (activeShotIndex + 1) % total;

                      let role: "active" | "prev" | "next" | "hidden" = "hidden";
                      if (idx === activeShotIndex) role = "active";
                      else if (total === 2) role = activeShotIndex === 0 ? "next" : "prev";
                      else if (idx === prevIdx) role = "prev";
                      else if (idx === nextIdx) role = "next";

                      if (role === "hidden") return null;

                      const isActive = role === "active";
                      const dir = role === "prev" ? -1 : 1;

                      // Exact 75% exposed / 25% overlapped geometry:
                      // offset = (0.5 * W_active / W_side) + (0.25 * sideScale) relative to W_side
                      const activeWidthClass = isMobileDeck
                        ? "w-[48%] sm:w-[232px]"
                        : "w-[60%] sm:w-[58%]";
                      const peekWidthClass = isMobileDeck
                        ? "w-[42%] sm:w-[200px]"
                        : "w-[42%] sm:w-[40%]";
                      const peekScale = isMobileDeck
                        ? isNarrow
                          ? 0.82
                          : 0.85
                        : isNarrow
                          ? 0.72
                          : 0.7;
                      const desktopOffsetPct = isMobileDeck
                        ? ((0.5 * 232) / 200 + 0.25 * 0.85) * 100
                        : ((0.5 * 58) / 40 + 0.25 * 0.7) * 100;
                      const mobileOffsetPct = isMobileDeck
                        ? ((0.5 * 48) / 42 + 0.25 * 0.82) * 100
                        : ((0.5 * 60) / 42 + 0.25 * 0.72) * 100;
                      const peekOffsetPct = isNarrow ? mobileOffsetPct : desktopOffsetPct;
                      const peekX = `${(dir * peekOffsetPct).toFixed(2)}%`;

                      const sharedInner = (
                        <ProjectImage
                          src={shot.src}
                          alt={shot.alt}
                          aspectClass={isMobileDeck ? "aspect-[1/2]" : "aspect-[16/10]"}
                          radiusClass={isMobileDeck ? "rounded-[20px]" : "rounded-lg"}
                          imgClassName={isMobileDeck ? "object-cover object-center pointer-events-none" : "object-cover object-top pointer-events-none"}
                          priority={isActive}
                        />
                      );

                      if (isActive) {
                        const clipRound = isMobileDeck ? "20px" : "8px";
                        const clipFrom =
                          slideDir > 0
                            ? `inset(0% 0% 0% 18% round ${clipRound})`
                            : `inset(0% 18% 0% 0% round ${clipRound})`;
                        const clipOpen = `inset(0% 0% 0% 0% round ${clipRound})`;

                        return (
                          <motion.div
                            key={shot.src}
                            id={`modal-panel-${project.id}-${idx}`}
                            role="tabpanel"
                            aria-labelledby={`modal-tab-${project.id}-${idx}`}
                            data-clip-active="true"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 1, clipPath: clipOpen }
                                : { opacity: 0.92, clipPath: clipFrom, scale: 0.97 }
                            }
                            animate={{
                              opacity: 1,
                              clipPath: clipOpen,
                              x: "0%",
                              scale: 1,
                              rotateY: 0,
                              z: 0,
                            }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "tween", duration: 0.36, ease: [0.22, 1, 0.36, 1] }
                            }
                            className={`relative z-20 mx-auto overflow-hidden shadow-[0_24px_56px_rgba(0,0,0,0.74)] ring-1 ring-[#B469FF]/55 ${
                              isMobileDeck ? "rounded-[20px]" : "rounded-lg"
                            } ${activeWidthClass}`}
                          >
                            <div
                              data-carousel-active-media
                              style={{ filter: "blur(0px)" }}
                              className="w-full h-full"
                            >
                              {sharedInner}
                            </div>
                          </motion.div>
                        );
                      }

                      const sideClipRound = isMobileDeck ? "20px" : "8px";
                      const sideClip = `inset(0% 0% 0% 0% round ${sideClipRound})`;
                      const sideInnerClip = `inset(2.5% 0% 2.5% 0% round ${sideClipRound})`;

                      return (
                        <motion.button
                          key={shot.src}
                          type="button"
                          tabIndex={-1}
                          aria-label={`Tampilkan gambar ${shot.label}`}
                          data-carousel-side="true"
                          onClick={() => {
                            playUiClick();
                            selectShot(idx, dir as 1 | -1);
                          }}
                          initial={false}
                          animate={
                            prefersReducedMotion
                              ? { opacity: 0.78, x: peekX, scale: peekScale, clipPath: sideClip }
                              : {
                                  opacity: 0.86,
                                  x: peekX,
                                  scale: peekScale,
                                  rotateY: dir * -16,
                                  clipPath: sideClip,
                                }
                          }
                          whileHover={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0.96, scale: peekScale + 0.03 }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "tween", duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                          }
                          className={`group/side absolute inset-y-0 left-1/2 -translate-x-1/2 z-10 flex items-center bg-transparent border-0 p-0 cursor-pointer ${peekWidthClass}`}
                        >
                          {/* Crisp unblurred outer purple outline frame (all 4 sides visible!) */}
                          <div
                            data-carousel-side-outline
                            style={{
                              borderColor: "rgba(180, 105, 255, 0.82)",
                              borderWidth: "1.5px",
                              borderStyle: "solid",
                            }}
                            className={`w-full shadow-[0_16px_38px_rgba(0,0,0,0.64)] overflow-hidden ${
                              isMobileDeck ? "rounded-[20px]" : "rounded-lg"
                            }`}
                          >
                            {/* Subtle blur + clip-path inside frame so all 4 purple edges stay crisp */}
                            <div
                              data-carousel-side-media
                              style={{ clipPath: sideInnerClip }}
                              className="w-full h-full transition-[filter,clip-path] duration-300 ease-out [filter:blur(1.5px)] group-hover/side:[filter:blur(0.5px)]"
                            >
                              {sharedInner}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}

                    <button
                      type="button"
                      aria-label="Gambar sebelumnya"
                      onClick={() => {
                        playUiClick();
                        selectShot(activeShotIndex - 1, -1);
                      }}
                      className="btn-press absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0B0A0F]/82 border border-[rgba(244,243,247,0.22)] text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF] cursor-pointer backdrop-blur-sm"
                    >
                      <CaretLeft size={20} weight="bold" />
                    </button>
                    <button
                      type="button"
                      aria-label="Gambar berikutnya"
                      onClick={() => {
                        playUiClick();
                        selectShot(activeShotIndex + 1, 1);
                      }}
                      className="btn-press absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0B0A0F]/82 border border-[rgba(244,243,247,0.22)] text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF] cursor-pointer backdrop-blur-sm"
                    >
                      <CaretRight size={20} weight="bold" />
                    </button>
                  </div>
                </div>
              ) : (
                <motion.div
                  layoutId={prefersReducedMotion ? undefined : `proj-media-${project.id}`}
                  transition={{ type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProjectImage
                    src={currentShot.src}
                    alt={currentShot.alt}
                    aspectClass="aspect-[16/10]"
                    radiusClass="rounded-lg"
                    priority
                  />
                </motion.div>
              )}

              {project.screenshots.length > 1 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-xs text-[#A9A5B8] tabular-nums">
                      Layar {activeShotIndex + 1} / {project.screenshots.length}
                    </p>
                    <p className="text-xs text-[#A9A5B8] truncate">
                      {currentShot.label}
                    </p>
                  </div>
                  <div
                    className="flex flex-wrap gap-2"
                    role="tablist"
                    aria-label="Pilih tampilan layar proyek"
                  >
                    {project.screenshots.map((shot, idx) => {
                      const isActive = idx === activeShotIndex;
                      return (
                        <button
                          key={shot.src}
                          ref={(el) => {
                            tabRefs.current[idx] = el;
                          }}
                          id={`modal-tab-${project.id}-${idx}`}
                          type="button"
                          role="tab"
                          tabIndex={isActive ? 0 : -1}
                          aria-selected={isActive}
                          aria-controls={isActive ? `modal-panel-${project.id}-${idx}` : undefined}
                          onClick={() => {
                            playUiClick();
                            selectShot(idx);
                          }}
                          onKeyDown={(e) => handleTabKeyDown(e, idx, project.screenshots.length)}
                          className={`relative btn-press inline-flex items-center min-h-[44px] px-3 rounded-[10px] border text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                            isActive
                              ? "border-[#B469FF] bg-[#1B1926] text-[#F4F3F7]"
                              : "border-[rgba(244,243,247,0.14)] bg-transparent text-[#A9A5B8] hover:border-[rgba(244,243,247,0.3)] hover:text-[#F4F3F7]"
                          }`}
                        >
                          {shot.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3 strictly CV-grounded blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[rgba(244,243,247,0.12)]">
              <div className="space-y-2">
                <h4 className="font-display font-bold text-base text-[#F4F3F7]">
                  Tujuan Aplikasi
                </h4>
                <p className="text-sm sm:text-base text-[#A9A5B8] leading-relaxed">
                  {project.modalDetails.purpose}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-bold text-base text-[#F4F3F7]">
                  Peran Saya
                </h4>
                <p className="text-sm sm:text-base text-[#A9A5B8] leading-relaxed">
                  {project.modalDetails.roleSummary}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[rgba(244,243,247,0.12)]">
              <h4 className="font-display font-bold text-base text-[#F4F3F7]">
                Lingkup yang Dikerjakan
              </h4>
              <ul className="space-y-2 text-sm sm:text-base text-[#A9A5B8] leading-relaxed list-disc pl-5">
                {project.modalDetails.scopeItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Footer actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[rgba(244,243,247,0.12)]">
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-[#1B1926] border border-[rgba(244,243,247,0.12)] text-[#F4F3F7]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <MagneticButton
                    as="a"
                    strength={5}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-sm sm:text-base hover:bg-[#C58AFF] transition-colors"
                  >
                    Buka Aplikasi
                  </MagneticButton>
                )}
                <MagneticButton
                  as="button"
                  type="button"
                  strength={4}
                  onClick={() => onCloseRef.current()}
                  className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-[#F4F3F7] font-semibold text-sm sm:text-base cursor-pointer"
                >
                  Tutup
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
