"use client";

import { useCallback, useState } from "react";
import ProjectImage from "@/components/ProjectImage";
import ProjectModal from "@/components/ProjectModal";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);

  const openProject = useCallback((project: ProjectItem, trigger: HTMLElement | null) => {
    setTriggerElement(trigger);
    setSelectedProject(project);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <section
      id="proyek"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="max-w-[60ch] space-y-3 pb-12 border-b border-[rgba(244,243,247,0.12)]">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Proyek Pilihan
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

            return (
              <article
                key={project.id}
                className="py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
              >
                <div
                  className={`${mediaColClass} ${
                    mediaFirst ? "lg:order-1" : "lg:order-2"
                  } min-w-0`}
                >
                  <button
                    type="button"
                    onClick={(event) => openProject(project, event.currentTarget)}
                    aria-label={`Buka detail proyek ${project.title}`}
                    className="group block w-full text-left bg-transparent border-0 p-0 cursor-pointer rounded-xl focus-visible:outline-offset-4"
                  >
                    <ProjectImage
                      src={coverShot.src}
                      alt={coverShot.alt}
                      aspectClass="aspect-[16/10]"
                      radiusClass="rounded-xl"
                      hoverZoom
                    />
                  </button>
                </div>

                <div
                  className={`${textColClass} ${
                    mediaFirst ? "lg:order-2" : "lg:order-1"
                  } min-w-0 space-y-4`}
                >
                  <h3 className="font-display font-bold text-2xl sm:text-[30px] text-[#F4F3F7] leading-[1.16] tracking-[-0.02em]">
                    {project.title}
                  </h3>

                  <p className="font-mono text-xs sm:text-sm font-medium text-[#B469FF]">
                    {project.contextLabel}
                  </p>

                  <p className="text-base text-[#A9A5B8] leading-[1.7]">
                    {project.summary}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-[#13121A] border border-[rgba(244,243,247,0.14)] text-[#F4F3F7]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={(event) => openProject(project, event.currentTarget)}
                      className="btn-press inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-[#13121A] border border-[rgba(244,243,247,0.24)] text-[#F4F3F7] font-semibold text-sm sm:text-base hover:border-[#B469FF] hover:text-[#B469FF] cursor-pointer"
                    >
                      Lihat Detail
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-press inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-sm sm:text-base hover:bg-[#C58AFF]"
                      >
                        Buka Aplikasi
                      </a>
                    )}
                  </div>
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
