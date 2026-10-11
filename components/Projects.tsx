import { content } from "../data/content";
import JellyButton from "./JellyButton";
import Reveal from "./Reveal";

// Sticky pakai CSS md:sticky saja, tanpa JS scroll.
// Jadi tidak ada listener, tidak perlu cleanup, aman di mobile.
// Mobile di bawah 768 px jadi tumpukan biasa karena sticky hanya md ke atas.
// Animasi hanya transform dan opacity lewat Reveal dan JellyButton.
// Z index: Nav z-40 di atas kartu sticky (kartu pakai stacking default).

const tops = [
  "md:top-20",
  "md:top-24",
  "md:top-28",
  "md:top-32",
] as const;

export default function Projects() {
  const [clipper, pas, lifevuww, classReserve] = content.projects;

  return (
    <section id="proyek" aria-label="Proyek" className="py-24 md:py-32">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Proyek</h2>
      </Reveal>
      <Reveal delay={0.06}>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          4 proyek dari CV, tiap kartu beda susunan biar gampang dibaca.
        </p>
      </Reveal>

      <div className="mt-6 flex flex-col gap-6 md:gap-8">
        {/* 1. Clipper, full width feature */}
        <div className={`md:sticky ${tops[0]}`}>
          <Reveal>
            <article className="overflow-hidden rounded-2xl border border-white/10 bg-[var(--card)] transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none">
              {/* TODO: ganti dengan gambar asli pipeline Clipper bila sudah ada */}
              <img
                src="https://picsum.photos/seed/clipper-pipeline/1200/520"
                alt="Pipeline video AI Clipper"
                width={1200}
                height={520}
                loading="lazy"
                className="aspect-[21/9] w-full border-b border-white/10 object-cover"
              />
              <div className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:p-8">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-[var(--accent-ink)]">
                    {clipper.tag}
                  </p>
                  <h3 className="mt-1 text-xl font-bold">{clipper.name}</h3>
                  <p className="mt-2 text-[var(--muted)]">
                    {clipper.description}
                  </p>
                </div>
                <div className="shrink-0">
                  {/* TODO: isi URL repo Clipvuww kalau sudah publik */}
                  <span className="inline-flex items-center rounded-full border border-white/10 px-6 py-3 text-sm font-semibold text-[var(--muted)]">
                    Repo segera hadir
                  </span>
                </div>
              </div>
            </article>
          </Reveal>
        </div>

        {/* 2. PAS, split teks dan gambar */}
        <div className={`md:sticky ${tops[1]}`}>
          <Reveal delay={0.04}>
            <article className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/10 bg-[var(--card)] transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none md:grid-cols-2">
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="text-sm font-medium text-[var(--accent-ink)]">
                  {pas.tag}
                </p>
                <h3 className="mt-1 text-xl font-bold">{pas.name}</h3>
                <p className="mt-2 text-[var(--muted)]">{pas.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                    7 tabel
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                    RPC agregasi
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                    Cache BMKG
                  </span>
                </div>
                {/* TODO: isi URL repo PAS kalau sudah publik */}
                <p className="mt-4 text-sm text-[var(--muted)]">
                  Repo segera hadir
                </p>
              </div>
              {/* TODO: ganti dengan foto asli PAS HOLOGY bila sudah ada */}
              <img
                src="https://picsum.photos/seed/pas-ub/800/600"
                alt="Tampilan backend PAS buat UMKM"
                width={800}
                height={600}
                loading="lazy"
                className="aspect-[4/3] h-full w-full border-t border-white/10 object-cover md:border-l md:border-t-0"
              />
            </article>
          </Reveal>
        </div>

        {/* 3. Lifevuww, mini bento */}
        <div className={`md:sticky ${tops[2]}`}>
          <Reveal delay={0.08}>
            <article className="rounded-2xl border border-white/10 bg-[var(--card)] p-6 transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none md:p-8">
              <p className="text-sm font-medium text-[var(--accent-ink)]">
                {lifevuww.tag}
              </p>
              <h3 className="mt-1 text-xl font-bold">{lifevuww.name}</h3>
              <p className="mt-2 max-w-2xl text-[var(--muted)]">
                {lifevuww.description}
              </p>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  {/* TODO: ganti dengan gambar asli Lifevuww bila sudah ada */}
                  <img
                    src="https://picsum.photos/seed/lifevuww-rpg/800/450"
                    alt="Habit tracker Lifevuww gaya RPG"
                    width={800}
                    height={450}
                    loading="lazy"
                    className="aspect-video w-full border-b border-white/10 object-cover"
                  />
                  <p className="p-4 text-sm text-[var(--muted)]">
                    Leveling EXP HP Penalty Reward
                  </p>
                </div>
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 p-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                      MySQL 8 tabel
                    </span>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                      PDO CSRF
                    </span>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                      Chart.js
                    </span>
                  </div>
                  <div className="mt-6">
                    {lifevuww.href ? (
                      <JellyButton href={lifevuww.href} variant="primary">
                        Lihat Proyek
                      </JellyButton>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        </div>

        {/* 4. ClassReserve, fakta peran PO tanpa kutipan */}
        <div className={`md:sticky ${tops[3]}`}>
          <Reveal delay={0.12}>
            <article className="rounded-2xl border border-white/10 bg-[var(--card)] p-6 text-center transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none md:p-8">
              <p className="inline-flex rounded-full border border-white/10 px-3 py-1 text-sm font-medium text-[var(--accent-ink)]">
                {classReserve.tag}
              </p>
              <h3 className="mt-3 text-xl font-bold">{classReserve.name}</h3>
              <p className="mx-auto mt-2 max-w-xl text-[var(--muted)]">
                {classReserve.description}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                  Tim 3Tech
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                  Scrum Agile
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                  Alur pinjam ruang
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-sm">
                  MySQL cegah bentrok
                </span>
              </div>
              {/* TODO: isi URL repo ClassReserve kalau sudah publik */}
              <p className="mt-6 text-sm text-[var(--muted)]">
                Repo segera hadir
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
