"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EDUCATION, HERO_CONTENT, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

function matchProjectsForSkill(skillLabel: string): string[] {
  const clean = skillLabel.replace(/\(.*?\)/g, "").trim().toLowerCase();
  const tokens = clean.split(/[\s/,]+/).filter((t) => t.length >= 2);
  return PROJECTS.filter((project) => {
    const haystack = `${project.stack.join(" ")} ${project.summary} ${project.modalDetails.scopeItems.join(" ")}`.toLowerCase();
    return tokens.some((token) => haystack.includes(token));
  }).map((p) => p.title);
}

export default function ProfileSection() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const matchedProjects = selectedSkill ? matchProjectsForSkill(selectedSkill) : [];

  return (
    <section
      id="profil"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[66ch] space-y-3">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Latar Belakang dan Keterampilan
          </h2>
          <p className="text-base text-[#A9A5B8] leading-[1.7]">
            {HERO_CONTENT.profileBio}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left 5 columns: Education list separated by crisp hairlines */}
          <div className="lg:col-span-5 min-w-0 space-y-4">
            <h3 className="font-display font-bold text-xl text-[#F4F3F7] tracking-[-0.015em]">
              Pendidikan
            </h3>

            <div className="divide-y divide-[rgba(244,243,247,0.12)] border-t border-b border-[rgba(244,243,247,0.12)]">
              {EDUCATION.map((item) => (
                <div key={item.institution} className="py-6 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm text-[#B469FF] font-medium">
                      {item.period}
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-[#F4F3F7] font-medium">
                      {item.scoreLabel} {item.scoreValue}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-lg sm:text-xl text-[#F4F3F7] leading-snug">
                    {item.institution}
                  </h4>
                  <p className="text-base text-[#A9A5B8]">{item.program}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 7 columns: Clean 2x2 Interactive Technical Skills Grid */}
          <div className="lg:col-span-7 min-w-0 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display font-bold text-xl text-[#F4F3F7] tracking-[-0.015em]">
                Keterampilan Teknis
              </h3>
              <span className="text-xs sm:text-sm text-[#A9A5B8]">
                Klik keterampilan untuk melihat proyek terkait
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[rgba(244,243,247,0.12)]">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="pt-4 space-y-3 border-b border-[rgba(244,243,247,0.12)] pb-6"
                >
                  <h4 className="font-display font-bold text-lg text-[#F4F3F7]">
                    {group.title}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => {
                      const active = selectedSkill === skill;
                      return (
                        <motion.button
                          key={skill}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedSkill(active ? null : skill)}
                          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                          transition={{ type: "spring", stiffness: 420, damping: 24 }}
                          className={`font-mono text-xs sm:text-sm min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#B469FF] border-[#B469FF] text-[#0B0A0F] font-semibold"
                              : "bg-[#13121A] border-[rgba(244,243,247,0.14)] text-[#F4F3F7] hover:border-[#B469FF]"
                          }`}
                        >
                          {skill}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div
              aria-live="polite"
              className="min-h-[28px] text-sm text-[#A9A5B8] pt-1"
            >
              {selectedSkill ? (
                matchedProjects.length > 0 ? (
                  <span>
                    Dipakai pada:{" "}
                    <strong className="text-[#F4F3F7] font-semibold">
                      {matchedProjects.join(", ")}
                    </strong>
                  </span>
                ) : (
                  <span>
                    Digunakan pada praktikum kampus, eksperimen sistem, atau lingkungan kerja harian.
                  </span>
                )
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
