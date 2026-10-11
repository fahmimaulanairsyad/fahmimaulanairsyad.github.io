import { content } from "../data/content";
import Reveal from "./Reveal";

const order = [
  "Backend dan Database",
  "Bahasa",
  "IoT dan Embedded",
  "Tools",
] as const;

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export default function Skills() {
  const groups = order.map(
    (title) => content.skills.find((g) => g.title === title)!,
  );
  const [backend, bahasa, iot, tools] = groups;

  return (
    <section id="skill" aria-label="Skill" className="py-16">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Skill</h2>
      </Reveal>
      <Reveal delay={0.06}>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          4 kelompok skill dari CV, yang paling sering dipakai buat web dan
          database.
        </p>
      </Reveal>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <Reveal delay={0.08} className="md:col-span-2">
          <article
            data-testid="skill-cell"
            className="flex h-full flex-col rounded-2xl border border-[var(--accent)] bg-[var(--card)] p-6"
            style={{
              background:
                "color-mix(in srgb, var(--accent) 12%, var(--card))",
            }}
          >
            <p className="font-mono text-sm text-[var(--muted)]">
              {pad(backend.items.length)} item
            </p>
            <h3 className="mt-1 text-lg font-semibold">{backend.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {backend.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.12}>
          <article
            data-testid="skill-cell"
            className="flex h-full flex-col rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6"
          >
            <p className="font-mono text-sm text-[var(--muted)]">
              {pad(bahasa.items.length)} item
            </p>
            <h3 className="mt-1 text-lg font-semibold">{bahasa.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {bahasa.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.16}>
          <article
            data-testid="skill-cell"
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)]"
          >
            {/* TODO: ganti dengan foto asli rakitan IoT bila sudah tersedia */}
            <img
              src="https://picsum.photos/seed/fahmi-skill-iot/600/338"
              alt="Rakit IoT Fahmi"
              width={600}
              height={338}
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-6 pt-4">
              <p className="font-mono text-sm text-[var(--muted)]">
                {pad(iot.items.length)} item
              </p>
              <h3 className="mt-1 text-lg font-semibold">{iot.title}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {iot.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.2} className="md:col-span-2">
          <article
            data-testid="skill-cell"
            className="flex h-full flex-col rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6"
          >
            <p className="font-mono text-sm text-[var(--muted)]">
              {pad(tools.items.length)} item
            </p>
            <h3 className="mt-1 text-lg font-semibold">{tools.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {tools.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
