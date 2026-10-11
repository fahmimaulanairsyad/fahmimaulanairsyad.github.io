# Portfolio Interactive Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one page experimental portfolio for Fahmi that mirrors the CV 1 to 1 with scroll motion, cursor playground, and jelly buttons.

**Architecture:** Next.js App Router with static server sections plus isolated client islands for motion. Content lives in one typed data file, sections are focused components, motion uses Motion values outside React render.

**Tech Stack:** Next.js 15, React 19, Tailwind v4 via @tailwindcss/postcss, motion/react, @phosphor-icons/react, Geist plus Geist Mono via next/font, TypeScript.

**Spec:** C:\Users\Pongo\portfolio\docs\superpowers\specs\2026-10-11-portfolio-design.md

## Global Constraints

- Stack: Next.js App Router RSC, server renders static layout, client islands only for motion with 'use client' on top.
- Styling: Tailwind v4 only, no tailwindcss plugin in postcss config, use @tailwindcss/postcss.
- Motion: import from motion/react only, animate transform and opacity only, honor prefers-reduced-motion via useReducedMotion, no window scroll listener, no scrollY in state, no custom cursor.
- Fonts: Geist plus Geist Mono self hosted via next/font, no Google Fonts link, no Inter default, no Fraunces or Instrument Serif.
- Color: one accent #2E6BEE used identically everywhere, neutrals Zinc, no pure #000000 or #ffffff, WCAG AA on all text and buttons.
- Shape: buttons full pill, cards 16 px, inputs 8 px, no other radii.
- Copy: zero em dash anywhere, one label per intent (Hubungi for contact, Lihat Proyek for projects), hero subtext max 20 words, body max 25 words per block, quotes max 3 lines.
- Layout: hero min-h-100dvh never h-screen, hero pt max pt-24, nav one line max 80 px, eyebrow micro labels max 3 total, marquee max once, no 3 equal cards, bento cells exact count, mobile under 768 px collapses to single column.
- Images: foto CV for hero, picsum seeds elsewhere, no div fake screenshots, no hand drawn SVG, logo wall replaced by stat strip.
- Links locked: GitHub https://github.com/fahmimaulanairsyad, Lifevuww https://github.com/fahmimaulanairsyad/Lifevuww, IBM Credly https://www.credly.com/go/B8fmoz89, email fahmimaulanairstyad230705@gmail.com, phone 0858-4292-5376, rest TODO.

## Review Focus

- Cursor playground janks on touch or low end mobile, expected calm static fallback.
- Sticky project stack breaks or overlaps under 768 px, expected plain vertical stack.
- Accent #2E6BEE fails contrast on white or zinc-950 in dark, expected AA pass with adjusted text color.
- Marquee loops twice or keeps moving under reduced motion, expected single instance frozen when reduced.
- Picsum or GitHub or Credly link dead or slow, expected placeholder box plus TODO comment and fast build.

---

### Task 1: Foundation shell

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `postcss.config.mjs`
- Create: `app/layout.tsx`
- Create: `app/globals.css`
- Create: `app/page.tsx`
- Create: `data/content.ts`
- Create: `components/Nav.tsx`
- Create: `components/Footer.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: nothing, first task.
- Produces: `content` object with hero, education, skills, projects, achievements, orgs, certs, contact; `Nav` and `Footer` with Hubungi single intent; layout with Geist, theme auto, zinc tokens, accent var.

- [ ] **Step 1: Write the failing check**

```ts
// scripts/check-foundation.mjs runs: node -e "if(!require('./package.json').dependencies.next) throw new Error('no next')"
```

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-foundation.mjs`
Expected: FAIL with no next.

- [ ] **Step 3: Init foundation in `C:\Users\Pongo\portfolio`**

Manual init to avoid create-next-app non empty clash: `npm init -y`, install `next react react-dom`, dev `typescript @types/react @types/node tailwindcss @tailwindcss/postcss postcss motion @phosphor-icons/react`. Add `data/content.ts` with exact CV values from Global Constraints. Add layout with next/font Geist, globals.css with zinc tokens plus `--accent: #2E6BEE`, Nav one line 64 px with anchor IDs proyek skill prestasi kontak, Footer with Hubungi mailto plus copy email button slot.

- [ ] **Step 4: Run build to verify it passes**

Run: `npm run build`
Expected: PASS, no type errors.

- [ ] **Step 5: Commit**

```bash
git init
git add package.json tsconfig.json next.config.mjs postcss.config.mjs app/layout.tsx app/globals.css app/page.tsx data/content.ts components/Nav.tsx components/Footer.tsx
git commit -m "feat: portfolio foundation shell"
```

### Task 2: Hero plus cursor playground plus stat strip

**Files:**
- Create: `components/Hero.tsx`
- Create: `components/CursorPlayground.tsx`
- Create: `components/Reveal.tsx`
- Create: `components/JellyButton.tsx`
- Modify: `app/page.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: `content.hero` with name, role, subtext max 20 words, contacts; accent var; radius pill.
- Produces: `Hero` split 50 50 left text right foto plus playground; `CursorPlayground` client island exporting motion values; `Reveal` whileInView wrapper; `JellyButton` spring hover 1.06 active 0.96.

- [ ] **Step 1: Write the failing check**

```tsx
// Hero renders name FAHMI MAULANA IRSYAD, subtext max 20 words, CTA Lihat Proyek plus Hubungi, foto alt Fahmi.
expect(screen.getByText(/FAHMI MAULANA IRSYAD/)).toBeTruthy()
```

- [ ] **Step 2: Run check to verify it fails**

Run: `npx tsc --noEmit`
Expected: FAIL, Hero not found.

- [ ] **Step 3: Implement `Hero` server plus `CursorPlayground` client in exact files**

Hero: min-h-100dvh, pt max pt-24, headline max 2 lines text-4xl md:text-5xl lg:text-6xl, subtext from content, CTAs JellyButton. Right side foto CV plus CursorPlayground with one follower blob spring 100 20 and one avoider chip inverse 120 px via useMotionValue and useTransform, static fallback with useReducedMotion, touch fallback calm. Stat strip directly under hero: Top 5, Top 10, 4 proyek, 4 skill, numbers plus labels only.

- [ ] **Step 4: Run build plus grep guards**

Run: `npm run build`
Run: `rg -n "h-screen|—|–|Inter" app components data || echo clean`
Expected: build PASS, grep clean.

- [ ] **Step 5: Commit**

```bash
git add components/Hero.tsx components/CursorPlayground.tsx components/Reveal.tsx components/JellyButton.tsx app/page.tsx
git commit -m "feat: hero with cursor playground and stat strip"
```

### Task 3: Tentang plus Pendidikan

**Files:**
- Create: `components/About.tsx`
- Create: `components/Education.tsx`
- Modify: `app/page.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: `Reveal`, `content.about` max 25 words, `content.education` PENS IPS 3.60 plus MAN 8.8.
- Produces: `About` vertical stack with picsum seed fahmi-tentang; `Education` 2 col grid cards with big values.

- [ ] **Step 1: Write the failing check**

```tsx
expect(screen.getByText(/3\.60/)).toBeTruthy()
expect(screen.getByText(/8\.8/)).toBeTruthy()
```

- [ ] **Step 2: Run check to verify it fails**

Run: `npx tsc --noEmit`
Expected: FAIL, components missing.

- [ ] **Step 3: Implement `About` and `Education`**

About: headline plus max 25 word paragraph plus image with reserved aspect to avoid CLS. Education: grid md:grid-cols-2, cards 16 px, school name plus years plus major plus display number, no table, mobile single col explicit.

- [ ] **Step 4: Run build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/Education.tsx app/page.tsx
git commit -m "feat: about and education sections"
```

### Task 4: Skills bento

**Files:**
- Create: `components/Skills.tsx`
- Modify: `app/page.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: `content.skills` 4 groups, `Reveal`.
- Produces: `Skills` bento exactly 4 cells, 2 with visual variation (one picsum, one accent tint).

- [ ] **Step 1: Write the failing check**

```tsx
// 4 groups: Bahasa, IoT, Tools, Backend. Count cells equals 4.
expect(screen.getAllByTestId('skill-cell').length).toBe(4)
```

- [ ] **Step 2: Run check to verify it fails**

Run: `npx tsc --noEmit`
Expected: FAIL.

- [ ] **Step 3: Implement `Skills` bento**

Grid 2 fr 1 fr rhythm, big cell Backend Database, small cells Bahasa IoT Tools, radius 16 px, mono numbers, no divide-y list, no 3 equal cards, mobile 1 col.

- [ ] **Step 4: Run build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/Skills.tsx app/page.tsx
git commit -m "feat: skills bento grid"
```

### Task 5: Projects sticky stack

**Files:**
- Create: `components/Projects.tsx`
- Modify: `app/page.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: `content.projects` 4 items Clipper PAS Lifevuww ClassReserve, `Reveal`, `JellyButton`.
- Produces: `Projects` sticky stack desktop, plain stack mobile, varied families per card.

- [ ] **Step 1: Write the failing check**

```tsx
expect(screen.getByText(/Clipvuww/)).toBeTruthy()
expect(screen.getByText(/Lifevuww/)).toBeTruthy()
expect(screen.getByText(/ClassReserve/)).toBeTruthy()
```

- [ ] **Step 2: Run check to verify it fails**

Run: `npx tsc --noEmit`
Expected: FAIL.

- [ ] **Step 3: Implement `Projects`**

Desktop sticky top-0 min-h-100dvh stack with scale 0.92 opacity 0.55 scrub via ScrollTrigger or CSS sticky plus Motion, start top top pin true, cleanup on unmount, reduced motion static. Cards: Clipper full width feature, PAS split, Lifevuww mini bento, ClassReserve factual role no quote. Links: Lifevuww to repo URL, rest TODO comments. Mobile: no sticky, single col.

- [ ] **Step 4: Run build plus manual scroll check**

Run: `npm run build`
Expected: PASS, no overlap under 768 px.

- [ ] **Step 5: Commit**

```bash
git add components/Projects.tsx app/page.tsx
git commit -m "feat: projects sticky stack"
```

### Task 6: Prestasi plus Organisasi plus Sertifikasi plus marquee plus kontak

**Files:**
- Create: `components/Marquee.tsx`
- Create: `components/Achievements.tsx`
- Create: `components/Certs.tsx`
- Create: `components/Contact.tsx`
- Modify: `components/Footer.tsx`
- Modify: `app/page.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: `content.achievements` 2 items, `orgs` 2 items, `certs` 2 items, contact links.
- Produces: single `Marquee` text locked, grouped achievements, horizontal snap cert pills, `Contact` with Hubungi mailto plus copy toast.

- [ ] **Step 1: Write the failing check**

```tsx
expect(screen.getAllByTestId('marquee').length).toBe(1)
expect(screen.getByText(/credly\.com\/go\/B8fmoz89/)).toBeTruthy()
```

- [ ] **Step 2: Run check to verify it fails**

Run: `npx tsc --noEmit`
Expected: FAIL.

- [ ] **Step 3: Implement sections**

Marquee once: Top 5 SIC 2023, Top 10 HOLOGY 2026, Backend, IoT, AI Agent, CSS animation frozen on reduced motion. Achievements: 2 big display cards plus orgs grouped with one divider. Certs: snap pills with IBM link plus Plan TODO. Contact id kontak with Hubungi mailto, phone tel link, GitHub link, copy email triggers toast with transform only. No form, no duplicate intent.

- [ ] **Step 4: Run build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/Marquee.tsx components/Achievements.tsx components/Certs.tsx components/Contact.tsx components/Footer.tsx app/page.tsx
git commit -m "feat: achievements orgs certs marquee contact"
```

### Task 7: Polish preflight perf a11y

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: all components as needed
- Test: `npm run build`

**Interfaces:**
- Consumes: all prior components.
- Produces: preflight clean page.

- [ ] **Step 1: Write the failing guards**

Run: `rg -n "—|–|h-screen|window.addEventListener..scroll|lucide-react|Fraunces|Instrument_Serif" app components data || echo clean`
Run: `rg -n "uppercase tracking" app components | wc -l`

- [ ] **Step 2: Run to verify current state**

Expected: eyebrow count max 3, no banned strings, else fix.

- [ ] **Step 3: Fix polish**

Contrast AA on buttons and forms, focus rings visible, images with width height and priority hero, skeleton for images, toast aria-live, grain only fixed pointer-events-none if used, z index documented, mobile px-4 max-w-7xl, dark mode tested both, copy self audit plain sentences.

- [ ] **Step 4: Run final build**

Run: `npm run build`
Run: `npx tsc --noEmit`
Expected: PASS both.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: preflight polish a11y perf"
```
