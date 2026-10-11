'use client';

import { useRef, useState } from "react";
import { List } from "@phosphor-icons/react/dist/ssr";

const anchors = [
  { href: "#proyek", label: "Proyek" },
  { href: "#skill", label: "Skill" },
  { href: "#prestasi", label: "Prestasi" },
  { href: "#kontak", label: "Kontak" },
];

export default function Nav() {
  // Sticky nav satu baris 64 px, z-40 frosted glass di atas kartu sticky proyek.
  // details/summary tanpa JS router, menu ditutup manual saat link diklik.
  // Animasi dropdown hanya opacity dan transform, dimatikan saat reduced motion
  // lewat prefix motion-safe.
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  const syncOpen = () => {
    setOpen(detailsRef.current?.open ?? false);
  };

  const closeMenu = () => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/40 backdrop-blur-xl">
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
        <details
          ref={detailsRef}
          onToggle={syncOpen}
          className="relative md:hidden"
        >
          <summary
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            className="flex h-10 w-10 list-none items-center justify-center rounded-full border border-[var(--line)] [&::-webkit-details-marker]:hidden"
          >
            <List size={20} />
          </summary>
          <ul className="absolute right-0 mt-2 w-44 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2 motion-safe:origin-top motion-safe:transition motion-safe:duration-150 motion-safe:ease-out">
            {anchors.map((a) => (
              <li key={a.href}>
                <a
                  href={a.href}
                  onClick={closeMenu}
                  className="block rounded-full px-4 py-2 text-sm hover:bg-[var(--card)]"
                >
                  {a.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#kontak"
                onClick={closeMenu}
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
