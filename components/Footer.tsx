'use client';

import { useState } from "react";
import { links } from "../data/content";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(links.email);
    } catch {
      const el = document.createElement("textarea");
      el.value = links.email;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <footer className="border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold">Fahmi Maulana Irsyad</p>
          <p className="text-sm text-[var(--muted)]">{links.location}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm md:items-end">
          <a
            href={`mailto:${links.email}`}
            className="inline-block w-fit rounded-full bg-[var(--accent)] px-5 py-2 font-semibold text-zinc-50"
          >
            Hubungi
          </a>
          <a
            id="email-saya"
            href={`mailto:${links.email}`}
            className="text-[var(--muted)] hover:underline"
          >
            {links.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="w-fit text-left text-[var(--muted)] hover:underline"
          >
            Salin email
          </button>
          <a
            href={links.phoneHref}
            className="text-[var(--muted)] hover:underline"
          >
            {links.phone}
          </a>
          <a
            href={links.github}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--muted)] hover:underline"
          >
            github.com/fahmimaulanairsyad
          </a>
          <span aria-live="polite" className="min-h-5 text-sm">
            {copied ? "Email tersalin, silakan paste" : ""}
          </span>
        </div>
      </div>
    </footer>
  );
}
