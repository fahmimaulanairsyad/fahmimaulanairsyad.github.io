import { List } from "@phosphor-icons/react/dist/ssr";

const anchors = [
  { href: "#proyek", label: "Proyek" },
  { href: "#skill", label: "Skill" },
  { href: "#prestasi", label: "Prestasi" },
  { href: "#kontak", label: "Kontak" },
];

export default function Nav() {
  // Sticky nav satu baris 64 px, z-50 di atas kartu sticky proyek.
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4"
      >
        <a
          href="#atas"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-sm font-bold text-zinc-50"
        >
          FM
        </a>
        <ul className="hidden items-center gap-8 md:flex">
          {anchors.map((a) => (
            <li key={a.href}>
              <a href={a.href} className="text-sm hover:underline">
                {a.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#kontak"
          className="hidden rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-zinc-50 md:inline-block"
        >
          Hubungi
        </a>
        <details className="relative md:hidden">
          <summary
            aria-label="Buka menu"
            className="flex h-10 w-10 list-none items-center justify-center rounded-full border border-[var(--line)] [&::-webkit-details-marker]:hidden"
          >
            <List size={20} />
          </summary>
          <ul className="absolute right-0 mt-2 w-44 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2">
            {anchors.map((a) => (
              <li key={a.href}>
                <a
                  href={a.href}
                  className="block rounded-full px-4 py-2 text-sm hover:bg-[var(--card)]"
                >
                  {a.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#kontak"
                className="mt-1 block rounded-full bg-[var(--accent)] px-4 py-2 text-center text-sm font-semibold text-zinc-50"
              >
                Hubungi
              </a>
            </li>
          </ul>
        </details>
      </nav>
    </header>
  );
}
