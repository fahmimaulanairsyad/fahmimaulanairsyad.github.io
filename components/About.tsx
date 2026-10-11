import { content } from "../data/content";
import Reveal from "./Reveal";

export default function About() {
  return (
    <section id="tentang" aria-label="Tentang" className="py-24 md:py-32">
      <div className="flex flex-col gap-6">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Tentang saya</h2>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="max-w-2xl text-[var(--muted)]">{content.about}</p>
        </Reveal>
        <Reveal delay={0.12}>
          {/* TODO: ganti dengan foto asli aktivitas bila sudah tersedia */}
          <img
            src="https://picsum.photos/seed/fahmi-tentang/800/600"
            alt="Aktivitas Fahmi di kampus"
            width={800}
            height={600}
            loading="lazy"
            className="aspect-4/3 w-full rounded-2xl border border-white/10 object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}
