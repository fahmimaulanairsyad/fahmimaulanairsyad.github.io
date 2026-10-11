import { content } from "../data/content";
import Reveal from "./Reveal";

// Prestasi 2 kartu besar plus organisasi 2 baris dalam satu grup.
// Divider grup hanya satu di antara baris, bukan border tiap baris.
export default function Achievements() {
  const [first, second] = content.achievements;
  const [orgFirst, orgSecond] = content.orgs;

  return (
    <>
      <section id="prestasi" aria-label="Prestasi" className="py-16">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Prestasi</h2>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            2 finalis nasional dari CV, plus 2 pengalaman organisasi kampus.
          </p>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal delay={0.08}>
            <article className="h-full rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 md:p-8">
              <p className="font-mono text-4xl font-bold md:text-5xl">
                {first.value}
              </p>
              <p className="mt-3 text-[var(--muted)]">{first.label}</p>
            </article>
          </Reveal>
          <Reveal delay={0.12}>
            <article className="h-full rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 md:p-8">
              <p className="font-mono text-4xl font-bold md:text-5xl">
                {second.value}
              </p>
              <p className="mt-3 text-[var(--muted)]">{second.label}</p>
            </article>
          </Reveal>
        </div>
      </section>

      <section id="organisasi" aria-label="Organisasi" className="pb-16">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Organisasi</h2>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            2 kegiatan kampus yang dikerjakan dengan tim.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="mt-6 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--card)]">
            <li className="p-6">
              <h3 className="font-semibold">{orgFirst.name}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {orgFirst.detail}
              </p>
            </li>
            <li className="p-6">
              <h3 className="font-semibold">{orgSecond.name}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {orgSecond.detail}
              </p>
            </li>
          </ul>
        </Reveal>
      </section>
    </>
  );
}
