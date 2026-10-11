import { content, links } from "../data/content";
import CursorPlayground from "./CursorPlayground";
import JellyButton from "./JellyButton";
import Reveal from "./Reveal";

const stats = [
  { value: "Top 5", label: "Finalis Nasional SIC 2023" },
  { value: "Top 10", label: "Finalis Nasional HOLOGY 2026" },
  { value: String(content.projects.length), label: "Proyek selesai" },
  { value: String(content.skills.length), label: "Kelompok skill" },
];

export default function Hero() {
  return (
    <>
      <section
        id="atas"
        aria-label="Perkenalan"
        className="flex min-h-[100dvh] items-center pb-16 pt-24"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 md:grid-cols-2">
          <div>
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Portfolio Fahmi
              </p>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="mt-4 max-w-xl text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
                {content.hero.name}
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-3 text-base font-medium md:text-lg">
                {content.hero.role}
              </p>
              <p className="mt-2 max-w-md text-[var(--muted)]">
                {content.hero.subtext}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <JellyButton href="#proyek" variant="primary">
                  Lihat Proyek
                </JellyButton>
                <JellyButton href="#kontak" variant="secondary">
                  Hubungi
                </JellyButton>
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <ul className="mt-6 flex flex-col gap-1 text-sm text-[var(--muted)]">
                <li>
                  <a
                    href={`mailto:${links.email}`}
                    className="hover:underline"
                  >
                    {links.email}
                  </a>
                </li>
                <li>
                  <a href={links.phoneHref} className="hover:underline">
                    {links.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    github.com/fahmimaulanairsyad
                  </a>
                </li>
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.12}>
            <CursorPlayground>
              {/* TODO: ganti src picsum ini dengan file foto formal CV bila sudah tersedia lokal */}
              <img
                src="https://picsum.photos/seed/fahmi-hero/640/800"
                alt={content.hero.photoAlt}
                width={640}
                height={800}
                loading="eager"
                fetchPriority="high"
                className="aspect-4/5 w-full max-w-sm rounded-2xl object-cover"
              />
            </CursorPlayground>
          </Reveal>
        </div>
      </section>
      <section
        aria-label="Ringkasan"
        className="border-y border-[var(--line)]"
      >
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="order-2 mt-1 text-sm text-[var(--muted)]">
                {s.label}
              </dt>
              <dd className="order-1 font-mono text-3xl font-bold md:text-4xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
