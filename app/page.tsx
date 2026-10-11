import About from "../components/About";
import Education from "../components/Education";
import Hero from "../components/Hero";

// Shell awal, task berikutnya nambah section di bawah tanpa hapus anchor.
// Anchor id dijaga supaya link Nav tidak nyasar.

const shells = [
  { id: "proyek", title: "Proyek", text: "Segera hadir, lagi disiapin." },
  { id: "skill", title: "Skill", text: "Segera hadir, lagi disiapin." },
  { id: "prestasi", title: "Prestasi", text: "Segera hadir, lagi disiapin." },
  { id: "kontak", title: "Kontak", text: "Segera hadir, lagi disiapin." },
];

export default function Home() {
  return (
    <>
      <Hero />
      <main className="mx-auto max-w-7xl px-4">
        <About />
        <Education />
        {shells.map((s) => (
          <section key={s.id} id={s.id} className="py-16">
            <h2 className="text-2xl font-bold">{s.title}</h2>
            <p className="mt-2 text-[var(--muted)]">{s.text}</p>
          </section>
        ))}
        <section id="organisasi" aria-hidden="true" className="hidden" />
        <section id="sertifikasi" aria-hidden="true" className="hidden" />
      </main>
    </>
  );
}
