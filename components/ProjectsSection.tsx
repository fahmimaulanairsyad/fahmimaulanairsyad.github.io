"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "motion/react";
import ProjectImage from "@/components/ProjectImage";
import ProjectModal from "@/components/ProjectModal";
import MagneticButton from "@/components/MagneticButton";
import PenUnderline from "@/components/PenUnderline";
import SpotlightCard from "@/components/SpotlightCard";
import { useVoidSound } from "@/components/SoundProvider";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { playModalOpen, playModalClose } = useVoidSound();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);

  const openProject = useCallback(
    (project: ProjectItem, trigger: HTMLElement | null) => {
      playModalOpen();
      setTriggerElement(trigger);
      setSelectedProject(project);
    },
    [playModalOpen]
  );

  const handleClose = useCallback(() => {
    playModalClose();
    setSelectedProject(null);
  }, [playModalClose]);

  // GSAP ScrollTrigger tactile depth scrub on project visual frames (transform-only, zero opacity fades!)
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-project-media]").forEach((frame) => {
        const img = frame.querySelector("img");
        if (!img) return;
        gsap.fromTo(
          img,
          { scale: 1.07, yPercent: -3.5 },
          {
            scale: 1.01,
            yPercent: 3.5,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="proyek"
      ref={sectionRef}
      data-cat-rail="5"
      data-cat-rail-edge="bottom"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="max-w-[60ch] space-y-3 pb-12 border-b border-[rgba(244,243,247,0.12)]">
          <h2
            data-mask-reveal="up"
            className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em] pb-1"
          >
            <PenUnderline strokeWidth={2.4} durationMs={650}>
              Proyek Pilihan
            </PenUnderline>
          </h2>
          <p className="text-base text-[#A9A5B8] leading-relaxed">
            Empat aplikasi yang saya kerjakan dari kebutuhan kompetisi, kuliah, dan penggunaan mandiri. Klik proyek mana pun untuk membaca rincian peran serta tampilannya.
          </p>
        </div>

        <div className="divide-y divide-[rgba(244,243,247,0.12)]">
          {PROJECTS.map((project, index) => {
            const mediaFirst = index % 2 === 0;
            const widerMedia = index === 0 || index === 2;
            const mediaColClass = widerMedia ? "lg:col-span-7" : "lg:col-span-6";
            const textColClass = widerMedia ? "lg:col-span-5" : "lg:col-span-6";
            const coverShot = project.screenshots[0];

            const railAttr = index >= 1 ? String(index + 1) : undefined;

            return (
              <article
                key={project.id}
                data-cat-rail={railAttr}
                data-cat-rail-edge={railAttr ? "top" : undefined}
                className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
              >
                <div
                  data-project-media
                  data-mask-reveal="right"
                  className={`${mediaColClass} ${
                    mediaFirst ? "lg:order-1" : "lg:order-2"
                  } min-w-0`}
                >
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    onClick={(event) => openProject(project, event.currentTarget)}
                    aria-label={`Buka detail proyek ${project.title}`}
                    className="group block w-full text-left bg-transparent border-0 p-0 cursor-pointer rounded-xl focus-visible:outline-offset-4"
                  >
                    <motion.div
                      layoutId={prefersReducedMotion ? undefined : `proj-media-${project.id}`}
                      transition={{ type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="rounded-xl transition-colors duration-200 ring-1 ring-transparent group-hover:ring-[#B469FF]/55"
                    >
                      <ProjectImage
                        src={coverShot.src}
                        alt={coverShot.alt}
                        aspectClass="aspect-[16/10]"
                        radiusClass="rounded-xl"
                        hoverZoom
                      />
                    </motion.div>
                  </motion.button>
                </div>

                <div
                  data-reveal-item
                  className={`${textColClass} ${
                    mediaFirst ? "lg:order-2" : "lg:order-1"
                  } min-w-0`}
                >
                  <SpotlightCard className="p-5 sm:p-6 space-y-4">
                    <motion.h3
                      layoutId={prefersReducedMotion ? undefined : `proj-title-${project.id}`}
                      transition={{ type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display font-bold text-2xl sm:text-[30px] text-[#F4F3F7] leading-[1.16] tracking-[-0.02em]"
                    >
                      {project.title}
                    </motion.h3>

                    <p className="font-mono text-xs sm:text-sm font-medium text-[#B469FF]">
                      {project.contextLabel}
                    </p>

                    <p className="text-base text-[#A9A5B8] leading-[1.7]">
                      {project.summary}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {project.stack.map((tech) => (
                        <motion.span
                          key={tech}
                          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                          transition={{ type: "spring", stiffness: 420, damping: 24 }}
                          className="font-mono text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-[#0B0A0F]/60 border border-[rgba(244,243,247,0.14)] text-[#F4F3F7] hover:border-[#B469FF]/60 transition-colors"
                        >
                          {tech}
                        </motion.span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <MagneticButton
                        as="button"
                        type="button"
                        strength={5}
                        onClick={(event) => openProject(project, event.currentTarget)}
                        className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-[#13121A] border border-[rgba(244,243,247,0.24)] text-[#F4F3F7] font-semibold text-sm sm:text-base cursor-pointer"
                      >
                        Lihat Detail
                      </MagneticButton>

                      {project.liveUrl && (
                        <MagneticButton
                          as="a"
                          strength={6}
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-sm sm:text-base hover:bg-[#C58AFF] transition-colors"
                        >
                          Buka Aplikasi
                        </MagneticButton>
                      )}
                    </div>
                  </SpotlightCard>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={handleClose}
        returnFocusTo={triggerElement}
      />
    </section>
  );
}
