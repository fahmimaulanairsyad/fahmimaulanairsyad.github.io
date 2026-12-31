"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Cpu, Database, PlugsConnected } from "@phosphor-icons/react";
import SpotlightCard from "@/components/SpotlightCard";
import { useVoidSound } from "@/components/SoundProvider";
import { PROJECTS, SKILL_GROUPS, type SkillEntry } from "@/data/portfolio";

function matchProjectsForSkill(skillLabel: string): string[] {
  const clean = skillLabel.replace(/\(.*?\)/g, "").trim().toLowerCase();
  const tokens = clean.split(/[\s/,]+/).filter((t) => t.length >= 2);
  return PROJECTS.filter((project) => {
    const haystack = `${project.stack.join(" ")} ${project.summary} ${project.modalDetails.scopeItems.join(" ")}`.toLowerCase();
    return tokens.some((token) => haystack.includes(token));
  }).map((p) => p.title);
}

function SkillIcon({ entry, active }: { entry: SkillEntry; active: boolean }) {
  if (entry.iconSrc) {
    return (
      <img
        src={entry.iconSrc}
        alt=""
        aria-hidden="true"
        width={18}
        height={18}
        loading="lazy"
        decoding="async"
        className={`w-[18px] h-[18px] object-contain shrink-0 block ${
          active && entry.iconSrc.includes("github") ? "invert" : ""
        }`}
      />
    );
  }
  const colorClass = active ? "text-[#0B0A0F]" : "text-[#B469FF]";
  if (entry.fallbackIcon === "sql") return <Database size={18} weight="duotone" className={colorClass} />;
  if (entry.fallbackIcon === "api") return <PlugsConnected size={18} weight="duotone" className={colorClass} />;
  return <Cpu size={18} weight="duotone" className={colorClass} />;
}

export default function SkillsSection() {
  const prefersReducedMotion = useReducedMotion();
  const { playUiClick, playUiHover } = useVoidSound();
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const matchedProjects = selectedSkill ? matchProjectsForSkill(selectedSkill) : [];

  return (
    <section
      id="keterampilan"
      data-cat-rail="7"
      data-cat-rail-edge="bottom"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-[58ch] space-y-3">
            <h2
              data-mask-reveal="up"
              className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em] pb-1"
            >
              Keterampilan Teknis
            </h2>
            <p className="text-base text-[#A9A5B8] leading-relaxed">
              Bahasa pemrograman, database, perangkat IoT, dan tools yang saya pakai pada proyek kuliah, kompetisi, dan otomasi harian.
            </p>
          </div>
          <span className="font-mono text-xs sm:text-sm text-[#A9A5B8]">
            Klik teknologi untuk melihat proyek terkait
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {SKILL_GROUPS.map((group) => (
            <SpotlightCard
              key={group.title}
              data-reveal-item
              className="p-5 sm:p-6"
            >
              <div className="space-y-4">
                <h3 className="font-display font-bold text-xl text-[#F4F3F7]">
                  {group.title}
                </h3>

                <div className="flex flex-wrap gap-2.5">
                  {group.items.map((entry) => {
                    const active = selectedSkill === entry.name;
                    return (
                      <motion.button
                        key={entry.name}
                        type="button"
                        aria-pressed={active}
                        onPointerEnter={() => playUiHover()}
                        onClick={() => {
                          playUiClick();
                          setSelectedSkill(active ? null : entry.name);
                        }}
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        className={`inline-flex items-center gap-2 font-mono text-xs sm:text-sm min-h-[44px] px-3.5 py-2 rounded-[10px] border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#B469FF] border-[#B469FF] text-[#0B0A0F] font-semibold"
                            : "bg-[#0B0A0F]/65 border-[rgba(244,243,247,0.14)] text-[#F4F3F7] hover:border-[#B469FF]"
                        }`}
                      >
                        <SkillIcon entry={entry} active={active} />
                        <span>{entry.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>

        <div aria-live="polite" className="min-h-[28px] text-sm sm:text-base text-[#A9A5B8]">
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
    </section>
  );
}
