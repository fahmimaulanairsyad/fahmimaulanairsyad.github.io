import { content } from "../data/content";
import Reveal from "./Reveal";

export default function Education() {
  return (
    <section id="pendidikan" aria-label="Pendidikan" className="py-24 md:py-32">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Pendidikan</h2>
      </Reveal>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {content.education.map((e, i) => (
          <Reveal key={e.short} delay={i * 0.06}>
            <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-[var(--card)] p-6 transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none">
              <h3 className="text-lg font-semibold">{e.school}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {e.major}, {e.years}
              </p>
              <p className="mt-4 font-mono text-4xl font-bold md:text-5xl">
                {e.value}
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {e.label} {e.scale}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
