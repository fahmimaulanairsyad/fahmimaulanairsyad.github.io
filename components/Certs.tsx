import { content, links } from "../data/content";
import Reveal from "./Reveal";

// Sertifikasi 2 pill geser horizontal pakai snap.
// IBM ada link Credly, Plan masih TODO karena belum ada URL publik.
export default function Certs() {
  const [plan, ibm] = content.certs;

  return (
    <section id="sertifikasi" aria-label="Sertifikasi" className="py-24 md:py-32">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Sertifikasi</h2>
      </Reveal>
      <Reveal delay={0.06}>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          2 sertifikasi dari CV, satu bisa dicek online.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          <article className="w-72 shrink-0 snap-start rounded-2xl border border-white/10 bg-[var(--card)] p-6 transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none">
            <h3 className="font-semibold">{plan.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {plan.issuer} • {plan.date}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">{plan.detail}</p>
            {/* TODO: isi URL sertifikasi Plan kalau sudah ada link publik */}
            <p className="mt-4 text-sm text-[var(--muted)]">
              Link segera hadir
            </p>
          </article>
          <article className="w-72 shrink-0 snap-start rounded-2xl border border-white/10 bg-[var(--card)] p-6 transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-white/20 motion-reduce:transform-none motion-reduce:transition-none">
            <h3 className="font-semibold">{ibm.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {ibm.issuer} • {ibm.date}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">{ibm.detail}</p>
            <a
              href={links.credly}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:underline"
            >
              Verifikasi: credly.com/go/B8fmoz89
            </a>
          </article>
        </div>
      </Reveal>
    </section>
  );
}
