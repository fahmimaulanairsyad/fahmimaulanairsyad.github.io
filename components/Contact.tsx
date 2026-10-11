'use client';

import { useState } from "react";
import { content, links } from "../data/content";
import JellyButton from "./JellyButton";
import Reveal from "./Reveal";

// Kontak link only tanpa form.
// Hubungi buka mailto, Salin email picu toast, toast pakai opacity dan transform saja.
export default function Contact() {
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
    <section id="kontak" aria-label="Kontak" className="py-16">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
          {content.contact.heading}
        </h2>
      </Reveal>
      <Reveal delay={0.06}>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          {content.contact.text}
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <JellyButton href={`mailto:${links.email}`} variant="primary">
            Hubungi
          </JellyButton>
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center justify-center rounded-full border border-[var(--line)] px-6 py-3 text-sm font-semibold transition-opacity hover:bg-[var(--card)]"
          >
            Salin email
          </button>
        </div>
      </Reveal>
      <Reveal delay={0.14}>
        <div className="mt-6 flex flex-col gap-2 text-sm">
          <a
            href={`mailto:${links.email}`}
            className="w-fit text-[var(--muted)] hover:underline"
          >
            {links.email}
          </a>
          <a
            href={links.phoneHref}
            className="w-fit text-[var(--muted)] hover:underline"
          >
            {links.phone}
          </a>
          <a
            href={links.github}
            target="_blank"
            rel="noreferrer"
            className="w-fit text-[var(--muted)] hover:underline"
          >
            github.com/fahmimaulanairsyad
          </a>
        </div>
      </Reveal>
      <div aria-live="polite" className="mt-4 min-h-6">
        {copied ? (
          <p
            role="status"
            className="w-fit rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-sm transition-opacity duration-200"
          >
            Email tersalin, silakan paste
          </p>
        ) : null}
      </div>
    </section>
  );
}
