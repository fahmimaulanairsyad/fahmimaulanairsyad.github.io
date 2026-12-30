# Portofolio Pribadi Fahmi Maulana Irsyad (Yve 60-30-10 & Kucing Hitam 2D) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang repositori Next.js di `C:\Users\Pongo\portfolio` menjadi portofolio pribadi 1 halaman + modal detail proyek bertema Yve 60-30-10 gelap, maskot 2D Kucing Hitam pelacak kursor orisinal, screenshot asli dari 4 aplikasi lokal Fahmi, dan static export (`out/`) yang siap deploy di root domain `/` tanpa pelanggaran 20 tanda AI slop.

**Architecture:** Aplikasi Next.js 16 App Router (`output: 'export'`, `images: { unoptimized: true }`) dengan satu sumber kebenaran data TypeScript (`data/portfolio.ts`) yang sinkron ketat 1:1 dengan CV 1 halaman (17 Desember 2026). Seluruh aset lokal (CV PDF, foto DTE PENS berlatar `#13121A`, dan screenshot asli 4 aplikasi) disimpan di `public/`, sementara interaksi dibangun modular dengan `motion/react` (modal, tombol, reaksi klik kucing), GSAP + ScrollTrigger (progress hairline, kucing mengintip di kontak, hero entrance satu kali), dan Lenis (smooth scroll desktop non-blocking).

**Tech Stack:** Next.js 16.4, React 19.3, TypeScript, Tailwind CSS v4, Motion (`motion/react`), GSAP + ScrollTrigger, Lenis, Phosphor Icons (`@phosphor-icons/react`), `next/font/google` (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`), Node built-in test runner (`node --test`), Python PIL/NumPy/SciPy + Headless Chrome untuk ekstraksi aset & audit visual.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-yve-cat-design.md`

## Global Constraints

- Bahasa Indonesia saja di seluruh UI tampil; tanpa toggle EN.
- Sumber kebenaran teks dan stack ketat 1:1 dengan `C:\Kuliah\KP\CV_Fahmi_Revisi_DNet_1Halaman.md`: dilarang menyebut `PDO`, `CSRF`, `normalisasi 8 tabel`, `SQL RPC`, `FastAPI`, `Flask`, `Next.js`, `Techcomfest 2027`, atau angka buatan.
- Email wajib tepat `fahmimaulanairsyad230705@gmail.com` (bukan `irstyad`).
- Link demo eksternal proyek hanya ada pada **Lifevuww** (`https://lifevuww.42web.io/?i=1`); tiga proyek lain tidak memiliki link publik.
- Palet 60-30-10 terkunci: dominan `#0B0A0F` / `#13121A` / `#1B1926`, teks `#F4F3F7` / `#A9A5B8`, aksen tunggal Ungu Kristal `#B469FF` (hover `#C58AFF`, teks tombol `#0B0A0F`), selalu flat tanpa glow blur atau gradasi neon.
- Nol pelanggaran terhadap seluruh 20 tanda AI slop (tanpa panah di tombol, tanpa dot pemisah kata `·`/`•`/`●`, tanpa eyebrow label, tanpa latar krem, tanpa kata miring di headline, tanpa ikon sparkle, tanpa semua konten dibungkus kartu seragam, tanpa kata `quiet` atau `real`, tanpa nomor section `01`/`02`, tanpa dot hijau berkedip, tanpa glow blur hero, tanpa Instrument Serif, tanpa border kiri berwarna, tanpa 3 kartu ikon sejajar, tanpa pill di atas headline, tanpa angka buatan, tanpa kalimat 2 kata, tanpa section fade-in on scroll, tanpa dithering/noise).
- Nol tanda em dash (`U+2014`) pada seluruh teks UI, data, maupun file yang dibuat.
- Radius konsentris pada wadah bersarang (`inner = max(outer - border - padding, outer / 2)`): modal `16px` -> frame dalam `8px`; tombol seragam `10px`.
- Semua animasi hanya mengubah `transform` dan `opacity` serta wajib menghormati `prefers-reduced-motion: reduce`.
- Static export ke root `/` (tanpa `basePath` / `assetPrefix`), `metadataBase` default `https://fahmimaulanairsyad.github.io` dengan override `NEXT_PUBLIC_SITE_URL`.
- Seluruh tombol interaktif mobile memiliki tinggi/lebar tap minimal `44px`; nol horizontal overflow hingga lebar `320px`.

## Review Focus

- **Clipboard API ditolak / tidak tersedia pada `Salin Email`:** Jika `navigator.clipboard.writeText` melempar error atau tidak ada di browser non-HTTPS, state optimis wajib rollback dan menampilkan pesan instruksi salin manual tanpa unhandled promise rejection (dipin di Task 6).
- **Kegagalan decode WebP atau loncatan layout gambar:** Seluruh gambar lokal di `public/images/` wajib valid terbaca browser (`naturalWidth > 0`, bukan RIFF header 0-byte) dan tampil dengan skeleton `#1B1926` sesuai rasio bingkai hingga `onLoad` tanpa CLS (dipin di Task 2 & Task 5).
- **Koordinat pointer ekstrem, sentuhan mobile, atau SVG bounding rect 0 pada `BlackCatMascot`:** Pergerakan kursor ke sudut terjauh, input `NaN`, atau elemen sebelum layout stabil tidak boleh menghasilkan transform `NaN` maupun mengeluarkan pupil dari elips sklera (dipin di Task 4).
- **Penguncian scroll & fokus keyboard saat `ProjectModal` dibuka/ditutup bersama Lenis:** Membuka modal wajib menghentikan Lenis sementara dan mengunci scroll body; menutup lewat `Escape`, tombol tutup, atau klik backdrop wajib memulihkan Lenis dan mengembalikan fokus ke tombol pemicu (dipin di Task 5 & Task 7).
- **Overflow teks panjang di layar sempit (`320px` & `390px`):** Alamat email `fahmimaulanairsyad230705@gmail.com` dan label teknologi harus terbungkus aman (`min-w-0`, `break-words`/`break-all` saat perlu) sehingga `scrollWidth <= clientWidth` pada `320px` dan seluruh kontrol sentuh `>= 44px` (dipin di Task 6 & Task 7).

---

### Task 1: Project Configuration, Motion Dependencies, and Design Tokens

**Files:**
- Modify: `next.config.mjs`
- Modify: `package.json`
- Modify: `app/globals.css`
- Create: `app/icon.svg`
- Delete: `components/About.tsx`, `components/Achievements.tsx`, `components/Certs.tsx`, `components/Contact.tsx`, `components/CursorPlayground.tsx`, `components/Education.tsx`, `components/Hero.tsx`, `components/JellyButton.tsx`, `components/Marquee.tsx`, `components/Nav.tsx`, `components/Projects.tsx`, `components/Reveal.tsx`, `components/Skills.tsx`, `components/Starfield.tsx`, `data/content.ts`

**Interfaces:**
- Produces:
  - `next.config.mjs` exporting `{ output: 'export', images: { unoptimized: true } }`
  - CSS variables in `app/globals.css`: `--bg: #0B0A0F`, `--surface: #13121A`, `--surface-elevated: #1B1926`, `--fg: #F4F3F7`, `--muted: #A9A5B8`, `--accent: #B469FF`, `--accent-hover: #C58AFF`, `--accent-ink: #0B0A0F`, `--line: rgba(244, 243, 247, 0.12)`, `--line-strong: rgba(244, 243, 247, 0.24)`
  - `app/icon.svg`: bespoke 2D Black Cat favicon (prevents 404 console error on static export)

- [ ] **Step 1: Install `gsap` and `lenis` in `C:\Users\Pongo\portfolio`**

Run: `npm --prefix C:\Users\Pongo\portfolio install gsap lenis`
Expected: exit code 0; `package.json` lists `"gsap"` and `"lenis"` alongside `"motion"`, `"next"`, `"react"`, `"react-dom"`.

- [ ] **Step 2: Configure static export in `next.config.mjs`**

Set `output: "export"` and `images: { unoptimized: true }` with no `basePath` or `assetPrefix`.

- [ ] **Step 3: Remove deprecated 11 Oktober 2026 components and `data/content.ts`**

Remove the 14 old files in `components/` and `data/content.ts` (previous version remains preserved in Git history).

- [ ] **Step 4: Rewrite `app/globals.css` with Yve 60-30-10 tokens and create `app/icon.svg`**

Define `@theme` font tokens (`--font-display`, `--font-sans`, `--font-mono`) and color tokens matching Global Constraints. Include accessible skip-link visibility on `:focus`, crisp `2px solid var(--accent)` focus-visible rings with `2px` offset (never `border-radius: 999px` override that clashes with `10px` buttons), skeleton pulse/static fallback under `prefers-reduced-motion`, and remove all old `.hero-glow-*` and `.marquee-track` classes. Create a crisp minimal Black Cat SVG favicon at `app/icon.svg` (`#0B0A0F` bg, `#F4F3F7` silhouette, `#B469FF` ear/eye accent).

- [ ] **Step 5: Verify config and clean install state**

Run: `node -e "import('./next.config.mjs').then(m => { if (m.default.output !== 'export' || !m.default.images?.unoptimized) process.exit(1); console.log('CONFIG_OK'); })"` in `C:\Users\Pongo\portfolio`
Expected: `CONFIG_OK`

- [ ] **Step 6: Commit Task 1**

Run: `git -C C:\Users\Pongo\portfolio add -A && git -C C:\Users\Pongo\portfolio commit -m "chore: configure static export, motion stack deps, and Yve 60-30-10 tokens"` (using PowerShell `;` + `$LASTEXITCODE` check).

---

### Task 2: Real Local Assets Pipeline (CV PDF, Portrait DTE PENS, and 4 Project Screenshots)

**Files:**
- Create: `public/cv/CV-Fahmi-Maulana-Irsyad.pdf`
- Create: `public/images/fahmi-portrait.webp`
- Create: `public/images/projects/pas-web.webp` (and optional `public/images/projects/pas-web-2.webp`)
- Create: `public/images/projects/clipvuww.webp`
- Create: `public/images/projects/lifevuww.webp` (and optional `public/images/projects/lifevuww-2.webp`)
- Create: `public/images/projects/classreserve.webp` (and optional `public/images/projects/classreserve-2.webp`)

**Interfaces:**
- Produces: verified local static files under `public/` referenced directly from `data/portfolio.ts` as `/cv/CV-Fahmi-Maulana-Irsyad.pdf` and `/images/...`.

- [ ] **Step 1: Copy CV PDF verbatim**

Copy `C:\Kuliah\KP\CV_Fahmi_Revisi_DNet_1Halaman.pdf` to `C:\Users\Pongo\portfolio\public\cv\CV-Fahmi-Maulana-Irsyad.pdf`. Verify byte size matches source (`> 100 KB`).

- [ ] **Step 2: Process Fahmi's uploaded DTE PENS portrait (`media_1798650958655_22afd9e3.jpg`) into `public/images/fahmi-portrait.webp`**

Crop cleanly to portrait 4:5 focusing on Fahmi's face, hair, and dark navy DTE PENS shirt (excluding the distracting yellow/blue wall logo text), remove the wall background cleanly (via clean foreground segmentation / matte without modifying facial features), composite onto solid `#13121A` dark studio surface, and save as valid WebP (`>= 480x600` or native crisp 4:5 crop without muddy upscaling). Visually inspect the resulting `fahmi-portrait.webp` with `read_file` to verify clean hair/shoulder edges and natural skin tone.

- [ ] **Step 3: Capture real screenshot(s) of Aplikasi PAS (`pas-web.webp`, optional `pas-web-2.webp`)**

Start `C:\Kuliah\Techcomfest 2027\pas-web` locally on a temporary port (using existing `.next` build via `npm run start` or dev server), capture `http://127.0.0.1:<port>/demo` (Warung Bu Sari) at `1280x800` via headless Chrome (`chrome.exe --headless=new --window-size=1280,800 --screenshot`), stop the temporary server, convert to WebP (`1280x800`, quality 86), and inspect with `read_file`.

- [ ] **Step 4: Capture real screenshot of Clipvuww AI (`clipvuww.webp`)**

Inspect `C:\Clipvuww AI\clipper\web_app.py` and render/run ONLY its dark-theme Console UI at `1280x800` (strictly avoiding `reel/clipvuww-reel.html` synthetic stats and avoiding the Library tab containing third-party creator clips). Stop the temporary server, convert to WebP (`1280x800`), and inspect with `read_file`.

- [ ] **Step 5: Capture real screenshot(s) of Lifevuww (`lifevuww.webp`, optional `lifevuww-2.webp`)**

Capture the genuine Lifevuww dashboard RPG & Chart.js view (either from `https://lifevuww.42web.io/?i=1` or by running `C:\xampp\htdocs\Lifevuww` on PHP 8.3 built-in server with clean sample habit rows / preview render of `pages/dashboard.php` using its real CSS and Chart.js bundle so HRD sees the actual habit tracker dashboard rather than an empty login screen) at `1280x800`. Convert to WebP and inspect with `read_file`.

- [ ] **Step 6: Capture real screenshot(s) of ClassReserve (`classreserve.webp`, optional `classreserve-2.webp`)**

Run `C:\Kuliah\GAMESPACE\8\ClassReserve103\ClassReserve` via local PHP 8.3 built-in server (rendering the genuine room-schedule / dashboard / booking views with its real CSS and sample room rows derived from `classreserve.sql`, not just a bare login box) at `1280x800`. Stop the temporary server, convert to WebP, and inspect with `read_file`.

- [ ] **Step 7: Run automated asset integrity check (valid WebP RIFF + dimensions + PDF presence)**

Run Python validation script verifying every file under `public/images/` opens cleanly in `PIL.Image`, has `width >= 400`, `height >= 400`, file size `< 400 KB` per WebP, and `public/cv/CV-Fahmi-Maulana-Irsyad.pdf` starts with `%PDF`.
Expected: `ALL_ASSETS_VALID`.

- [ ] **Step 8: Commit Task 2**

Commit `public/cv/` and `public/images/` with message `"feat: add verified CV PDF, studio-cropped DTE portrait, and 4 real project screenshots"`.

---

### Task 3: Single Source of Truth CV Data (`data/portfolio.ts`) + Truthfulness Test Suite

**Files:**
- Create: `tests/portfolio-data.test.mjs`
- Create: `data/portfolio.ts`

**Interfaces:**
- Produces in `data/portfolio.ts`:
  - Types: `ProjectScreenshot`, `ProjectItem`, `EducationItem`, `SkillGroup`, `AchievementItem`, `ActivityItem`, `ContactChannel`
  - Exports: `SITE_META`, `PORTFOLIO_OWNER`, `NAV_LINKS`, `HERO_CONTENT`, `PROJECTS`, `EDUCATION`, `SKILL_GROUPS`, `ACHIEVEMENTS`, `ACTIVITIES`, `CONTACT_CHANNELS`

- [ ] **Step 1: Write failing truthfulness and integrity test in `tests/portfolio-data.test.mjs`**

Test using `node:test` and `node:assert/strict` (importing `data/portfolio.ts` via Node's native TypeScript stripping in Node 26):
- `PORTFOLIO_OWNER.email === "fahmimaulanairsyad230705@gmail.com"` (fails if typo `irstyad` reappears).
- `PROJECTS.length === 4` with exact ids `["pas", "clipvuww", "lifevuww", "classreserve"]`.
- Only `lifevuww` has a non-null `liveUrl` (`"https://lifevuww.42web.io/?i=1"`); the other 3 have `liveUrl: null`.
- Zero occurrences across serialized `data/portfolio.ts` of forbidden interview-trap terms (`/\b(PDO|CSRF|SQL RPC|FastAPI|Flask|Next\.js|Techcomfest|normalisasi 8 tabel)\b/i`), forbidden slop words (`/\b(quiet|real)\b/i`), dot separators (`/[·•●]/`), or em dash (`/\u2014/`).
- Every `cvPdfPath`, `portraitPath`, and `project.screenshots[].src` resolves to an existing non-empty file inside `public/`.
- Every project defines non-empty `modalDetails` (`purpose`, `roleSummary`, `scopeItems`).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test C:\Users\Pongo\portfolio\tests\portfolio-data.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `data/portfolio.ts`).

- [ ] **Step 3: Implement `data/portfolio.ts` synced 1:1 with `CV_Fahmi_Revisi_DNet_1Halaman.md`**

Author exact Bahasa Indonesia copy strictly derived from `CV_Fahmi_Revisi_DNet_1Halaman.md` (17 Desember 2026):
- Owner: Fahmi Maulana Irsyad, Surabaya, Jawa Timur, `fahmimaulanairsyad230705@gmail.com`, `0858-4292-5376` (`https://wa.me/6285842925376`), `https://github.com/fahmimaulanairsyad`, `/cv/CV-Fahmi-Maulana-Irsyad.pdf`, `/images/fahmi-portrait.webp`.
- Hero: H1 `"Mengembangkan web, database, dan otomasi sistem."`, factual line mentioning D4 Teknologi Rekayasa Internet PENS (IPK 3.54/4.00) & Finalis Top 10 Nasional HoloDev HOLOGY 9.0 UB, CV summary paragraph, primary CTA `"Lihat Proyek"`, secondary CTA `"Unduh CV"`.
- 4 Projects (`Aplikasi PAS`, `Clipvuww AI`, `Lifevuww`, `ClassReserve`) with CV-only stack arrays and screenshot paths created in Task 2.
- 2 Education items (`PENS` IPK `3.54/4.00`, `MAN 1 Kota Kediri` Nilai `8.8/10`).
- 4 Skill groups with exact `(Dasar)` labels from CV.
- 2 National achievements (`Top 10` HOLOGY 9.0 UB 2026, `Top 5` SIC Batch 4 2023).
- 4 Activities/Certs (HIMA TELKOM PENS 2025, UKM GameSpace PENS 2025, Google.org 15 Jam Jan 2026, IBM SkillsBuild Sep 2026 with `https://www.credly.com/go/B8fmoz89`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test C:\Users\Pongo\portfolio\tests\portfolio-data.test.mjs`
Expected: PASS (all assertions green).

- [ ] **Step 5: Commit Task 3**

Commit `data/portfolio.ts` and `tests/portfolio-data.test.mjs` with message `"feat: add CV-synced portfolio data module and truthfulness test suite"`.

---

### Task 4: Original 2D Black Cat Mascot (`lib/catEyeMath.ts`, `components/BlackCatMascot.tsx`) and `SmoothScrollProvider`

**Files:**
- Create: `lib/catEyeMath.ts`
- Create: `tests/cat-math.test.mjs`
- Create: `components/BlackCatMascot.tsx`
- Create: `components/SmoothScrollProvider.tsx`

**Interfaces:**
- Produces in `lib/catEyeMath.ts`:
  - `computePupilOffset(pointerX: number, pointerY: number, eyeCenterX: number, eyeCenterY: number, maxRx: number, maxRy: number, sensitivity?: number): { x: number; y: number }`
- Produces in `components/BlackCatMascot.tsx`:
  - `export default function BlackCatMascot(props: { variant: "full" | "peek" | "mark"; className?: string; interactive?: boolean }): JSX.Element`
- Produces in `components/SmoothScrollProvider.tsx`:
  - `export function setScrollLocked(locked: boolean): void` (or React context hook `useSmoothScroll()` exposing `{ pauseScroll, resumeScroll }` so `ProjectModal` pauses/resumes Lenis cleanly)
  - `export default function SmoothScrollProvider(props: { children: React.ReactNode }): JSX.Element`

- [ ] **Step 1: Write failing unit tests in `tests/cat-math.test.mjs`**

Test `computePupilOffset`:
- Pointer directly on eye center returns `{ x: 0, y: 0 }`.
- Extreme coordinates (`pointerX = 99999, pointerY = -99999`) clamp strictly inside elliptical bound `(x / maxRx)^2 + (y / maxRy)^2 <= 1.0001`.
- Non-finite inputs (`NaN`, `Infinity`, `maxRx <= 0`) safely return `{ x: 0, y: 0 }`.
- Cardinal directions (top, bottom, left, right) point accurately toward the cursor without inverted axes.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test C:\Users\Pongo\portfolio\tests\cat-math.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `lib/catEyeMath.ts`).

- [ ] **Step 3: Implement `lib/catEyeMath.ts`**

Implement pure elliptical clamping math with finite-number guards and gentle distance easing (`Math.min(1, hypot / sensitivity)`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test C:\Users\Pongo\portfolio\tests\cat-math.test.mjs`
Expected: PASS.

- [ ] **Step 5: Implement `components/BlackCatMascot.tsx`**

Build original copyright-safe 2D SVG Black Cat (`#171522` silhouette, crisp `#F4F3F7` strokes, `#B469FF` inner ears, nose, and pupil highlight; zero glow blur):
- `variant="full"`: seated/full expressive black cat for Hero stage with paws, curled tail, subtle geometric diamond charm on collar (Yve aesthetic nod, 100% original IP).
- `variant="peek"`: head + two small paws gripping top edge of `#kontak`.
- `variant="mark"`: crisp minimal 28x28 cat head mark for Navbar.
- Passive `pointermove` listener driving `requestAnimationFrame` direct DOM `transform: translate(x, y)` on pupil `<g>` refs via `computePupilOffset` (zero React re-renders, guarded against `rect.width === 0` and `prefers-reduced-motion: reduce`).
- Click/tap interaction (on `interactive !== false`) triggering a `motion/react` spring ear twitch + brief eyelid blink (`scaleY`) so mobile and desktop users both feel responsiveness.

- [ ] **Step 6: Implement `components/SmoothScrollProvider.tsx`**

Mount Lenis on desktop when `prefers-reduced-motion: reduce` is false, synced to `gsap.ticker` + `ScrollTrigger.update`, exposing `useSmoothScroll()` (`pauseScroll`, `resumeScroll`) via context so modals cleanly freeze/unfreeze smooth scrolling. Render the `2px` Ungu Kristal reading-progress bar fixed at top (`scaleX` driven by GSAP `ScrollTrigger` over document height, `transformOrigin: "0% 50%"`, hidden under reduced motion or static).

- [ ] **Step 7: Type-check Task 4 files**

Run: `npx --prefix C:\Users\Pongo\portfolio tsc --noEmit` (or after temporary stub check; note `app/layout.tsx` still points to deleted components until Task 5/6, so verify `lib/catEyeMath.ts` and component syntax cleanly or check once layout is updated). Better: update `app/layout.tsx` in Task 5 after Navbar/Footer exist, and run `node --test tests/cat-math.test.mjs` now.

- [ ] **Step 8: Commit Task 4**

Commit `lib/catEyeMath.ts`, `tests/cat-math.test.mjs`, `components/BlackCatMascot.tsx`, and `components/SmoothScrollProvider.tsx`.

---

### Task 5: Navigation, Asymmetric Hero, Editorial Projects Showcase, and Accessible Project Modal

**Files:**
- Create: `components/Navbar.tsx`
- Create: `components/HeroSection.tsx`
- Create: `components/ProjectImage.tsx`
- Create: `components/ProjectsSection.tsx`
- Create: `components/ProjectModal.tsx`

**Interfaces:**
- Consumes: `data/portfolio.ts`, `components/BlackCatMascot.tsx`, `components/SmoothScrollProvider.tsx` (`useSmoothScroll`)
- Produces:
  - `Navbar`: sticky 64px bar with `BlackCatMascot variant="mark"`, 4 anchor links (`#proyek`, `#profil`, `#prestasi`, `#kontak`), `Unduh CV` link, and accessible mobile menu (`>= 44px` tap targets, `aria-expanded`, `Escape` close).
  - `HeroSection`: `#beranda` full-first-screen asymmetric 12-col layout (7 cols H1 + factual line + CV summary + 2 arrow-free buttons; 5 cols DTE portrait frame + `BlackCatMascot variant="full"` clearly separated so portrait face is unobstructed), one-time GSAP load entrance (`transform`/`opacity`, never on scroll, disabled under reduced motion).
  - `ProjectImage`: shared image component with `#1B1926` skeleton placeholder until `onLoad` completes, concentric radius support, zero captions.
  - `ProjectsSection`: `#proyek` alternating editorial rows (no identical card grid, no arrows on buttons, no `·` separators) for all 4 projects, opening `ProjectModal` on click of `Lihat Detail` or screenshot frame, plus `Buka Aplikasi` link exclusively for `Lifevuww`.
  - `ProjectModal`: `motion/react` `AnimatePresence` modal (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`), `16px` outer radius / `8px` inner frame radius, conditional thumbnail gallery switcher (only when `project.screenshots.length > 1`), `pauseScroll()` on open + `resumeScroll()` & focus return to trigger element on close, `Escape` and backdrop dismiss.

- [ ] **Step 1: Implement `components/ProjectImage.tsx`**

Client component wrapping `<img>` in an `aspect-*` container with `#1B1926` skeleton overlay that unmounts smoothly when `loaded` becomes true (also checking `imgRef.current?.complete` on mount so cached/SSR-hydrated images never stay stuck on skeleton!).

- [ ] **Step 2: Implement `components/Navbar.tsx`**

Single-row `64px` sticky header (`#0B0A0F/92` with `backdrop-blur-md` and `1px` bottom hairline), `BlackCatMascot variant="mark"` + `Fahmi Irsyad` anchor to `#beranda`, 4 nav links, `Unduh CV` button (`10px` radius, `motion` active press `scale: 0.975`, zero arrow), mobile hamburger (`44x44px`, Phosphor `List`/`X` icons, `aria-expanded`, closes on link click or `Escape`).

- [ ] **Step 3: Implement `components/HeroSection.tsx`**

Asymmetric 12-column hero filling desktop first screen (`min-h-[calc(100svh-64px)]`) with zero pills above H1, zero italic words in H1, zero hero glow orbs, zero pulsing green dots, and zero button arrows. Left 7 columns: strong `Bricolage Grotesque` 800 H1, concrete PENS IPK 3.54/4.00 & Top 10 HOLOGY 9.0 UB credential sentence, concise CV intro, and 2 buttons (`Lihat Proyek` `#B469FF` with `#0B0A0F` ink + `Unduh CV` bordered `#F4F3F7`). Right 5 columns: balanced visual stage pairing `/images/fahmi-portrait.webp` (`aspect-[4/5]`, clean `#13121A` frame, `fetchPriority="high"`) with `BlackCatMascot variant="full"` seated beside/adjacent so face and DTE emblem remain 100% clear on desktop and cleanly stacked/aligned on mobile. One-time GSAP load entrance (`y: 16 -> 0, opacity: 0 -> 1`, skipped completely when `prefers-reduced-motion: reduce`).

- [ ] **Step 4: Implement `components/ProjectModal.tsx`**

Accessible modal using `motion/react` `AnimatePresence` + spring scale/opacity (`reducedMotion` safe), locking `document.body.style.overflow = "hidden"` and calling `pauseScroll()` while open, restoring both and refocusing the previously active trigger element on close. Renders concentric radii (`rounded-2xl` outer + `rounded-lg` image frame), thumbnail switcher strictly when `project.screenshots.length > 1`, 3 CV-grounded sections (`Tujuan Aplikasi`, `Peran Saya`, `Lingkup yang Dikerjakan`), monospace stack list, close button (`>= 44x44px`), and conditional `Buka Aplikasi` external link only when `project.liveUrl` is non-null.

- [ ] **Step 5: Implement `components/ProjectsSection.tsx`**

Editorial alternating showcase for the 4 projects (alternating 7:5 and 6:6 visual/text rhythms across rows, divided by `1px` hairlines, zero card wrappers around the entire row, zero section numbering, zero scroll fade-ins). Strong `Bricolage Grotesque` 700 H3 (`text-2xl sm:text-[30px] text-[#F4F3F7]`) clearly separated from `#A9A5B8` description (`text-base`). Clicking screenshot frame or `Lihat Detail` opens `ProjectModal` and tracks `triggerRef` for focus restoration.

- [ ] **Step 6: Commit Task 5**

Commit `Navbar.tsx`, `HeroSection.tsx`, `ProjectImage.tsx`, `ProjectsSection.tsx`, `ProjectModal.tsx` with message `"feat: implement navbar, asymmetric hero, editorial projects, and accessible project modal"`.

---

### Task 6: Profile, Achievements, Contact (Peeking Cat + Optimistic Copy), Footer, and Page Wiring

**Files:**
- Create: `components/ProfileSection.tsx`
- Create: `components/AchievementsSection.tsx`
- Create: `components/ContactSection.tsx`
- Create: `components/Footer.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `data/portfolio.ts`, `components/BlackCatMascot.tsx`, `components/SmoothScrollProvider.tsx`, `components/Navbar.tsx`, `components/HeroSection.tsx`, `components/ProjectsSection.tsx`
- Produces: complete working Next.js page rendering all 5 sections + footer, wiring root `layout.tsx` metadata (`metadataBase`, OG image `/images/og-share.jpg`, `lang="id"`, skip link).

- [ ] **Step 1: Implement `components/ProfileSection.tsx`**

`#profil` 2-column editorial layout (zero repetitive card boxes, zero 3-icon-cards-in-a-row):
- Left column: Education timeline rows separated by thin `1px` borders (PENS D4 TRI `2024 - Saat ini` `IPK 3.54/4.00`, MAN 1 Kota Kediri MIPA `2021 - 2024` `Nilai 8.8/10`).
- Right column: clean `2x2` grid of the 4 CV skill groups with bold white titles and exact `(Dasar)` labels.

- [ ] **Step 2: Implement `components/AchievementsSection.tsx`**

`#prestasi` two-part contrasting editorial section:
- Top block: 2 balanced national award highlights (`Top 10` HoloDev HOLOGY 9.0 UB 2026 & `Top 5` SIC Batch 4 2023) with bold `#B469FF` display numerals and crisp white headings (zero fake stats, zero colored left borders).
- Bottom block: border-divided horizontal rows for HIMA TELKOM PENS, UKM GameSpace PENS, Google.org 15 Jam, and IBM SkillsBuild with active `Verifikasi Credly` link (`https://www.credly.com/go/B8fmoz89`).

- [ ] **Step 3: Implement `components/ContactSection.tsx` and `components/Footer.tsx`**

- `ContactSection.tsx` (`#kontak`): places `BlackCatMascot variant="peek"` anchored above the top border of the contact band and registers a GSAP `ScrollTrigger` scrubbed `translateY` reveal (from tucked `28px` down to `0px` peeking over the border, transform-only, disabled under `prefers-reduced-motion`). No contact form! Direct large touch-friendly controls (`>= 44px` height, `min-w-0` + `break-all sm:break-normal` for email safety on `320px`):
  - Email link (`mailto:fahmimaulanairsyad230705@gmail.com`) + **`Salin Email`** button implementing Optimistic UI (`idle` -> immediate `copied` `"Email Tersalin"` for 2s -> rollback to `error` `"Gagal menyalin, silakan salin alamat email secara manual"` if `navigator.clipboard?.writeText` rejects or is unavailable).
  - WhatsApp link (`https://wa.me/6285842925376`, displaying `0858-4292-5376`).
  - GitHub link (`https://github.com/fahmimaulanairsyad`).
  - `Unduh CV PDF` link (`/cv/CV-Fahmi-Maulana-Irsyad.pdf`).
- `Footer.tsx`: single clean horizontal row with `Fahmi Maulana Irsyad` and `Surabaya, Jawa Timur` (zero decorative dots, zero fake copyright clutter).

- [ ] **Step 4: Update `app/layout.tsx` and `app/page.tsx`**

- `app/layout.tsx`: load `Bricolage_Grotesque` (`weight: ["700", "800"]`), `Plus_Jakarta_Sans` (`weight: ["400", "500", "600"]`), and `JetBrains_Mono` (`weight: ["500"]`) via `next/font/google`, configure `metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://fahmimaulanairsyad.github.io")`, title, description, Open Graph (`images: [{ url: "/images/og-share.jpg", width: 1200, height: 630 }]`), Twitter card, skip link `<a href="#konten-utama" className="skip-link">Lewati ke konten utama</a>`, `<SmoothScrollProvider>`, `<Navbar />`, `<main id="konten-utama">{children}</main>`, `<Footer />`.
- `app/page.tsx`: compose `<HeroSection />`, `<ProjectsSection />`, `<ProfileSection />`, `<AchievementsSection />`, `<ContactSection />`.

- [ ] **Step 5: Verify TypeScript compilation and static export build**

Run: `npx --prefix C:\Users\Pongo\portfolio tsc --noEmit` and `npm --prefix C:\Users\Pongo\portfolio run build`
Expected: 0 TypeScript errors; Next.js static export succeeds and outputs `C:\Users\Pongo\portfolio\out\index.html`.

- [ ] **Step 6: Commit Task 6**

Commit `ProfileSection.tsx`, `AchievementsSection.tsx`, `ContactSection.tsx`, `Footer.tsx`, `app/layout.tsx`, and `app/page.tsx`.

---

### Task 7: Automated 20-Slop Audit, OG Share Capture, Multi-Viewport Verification, and Live Browser Preview

**Files:**
- Create: `scripts/audit-build.mjs`
- Create: `public/images/og-share.jpg`

**Interfaces:**
- Consumes: built static export `out/` served locally on `127.0.0.1`
- Produces: verified `out/` build, `public/images/og-share.jpg`, and verification screenshots across `1440x900`, `1024x768`, `768x1024`, `390x844`, `320x568`.

- [ ] **Step 1: Write `scripts/audit-build.mjs`**

Node script that starts a temporary local static HTTP server serving `out/`, opens headless Chrome via DevTools Protocol (CDP), and checks automatically:
1. All 20 AI-slop bans on rendered DOM/text/CSS (0 arrows on buttons, 0 dot separators, 0 eyebrows/pills above H1, 0 italic words in H1/H2, 0 sparkle icons, 0 `quiet`/`real` words, 0 numbered sections, 0 pulsing green dots, 0 hero blur glows, 0 Instrument Serif, 0 colored left borders, 0 three-icon-card rows, 0 fade-on-scroll sections at `opacity < 1`, 0 dithering, 0 em dash `U+2014`).
2. Every `<img>` loaded cleanly (`complete === true && naturalWidth > 0`) and `/cv/CV-Fahmi-Maulana-Irsyad.pdf` returns HTTP 200.
3. Zero console errors and zero page errors.
4. Responsive checks at `1440x900`, `1024x768`, `768x1024`, `390x844`, `320x568`: `scrollWidth <= clientWidth` (zero horizontal overflow), interactive tap targets `>= 44px` on `390x844` & `320x568`, Hero fills first screen cleanly at `1440x900`.
5. Functional interaction checks:
   - Dispatch `pointermove` across hero and verify Black Cat `<g data-pupil>` receives non-zero finite `translate(...)` transform.
   - Click `Lihat Detail` on Aplikasi PAS and Lifevuww: verify `[role="dialog"]` renders, `Buka Aplikasi` appears ONLY on Lifevuww, and `Escape` closes dialog and restores focus.
   - Click `Salin Email` both with clipboard available (verifies optimistic `"Email Tersalin"`) and with clipboard stubbed to reject (verifies rollback error message and zero uncaught rejection).
   - Emulate `prefers-reduced-motion: reduce` and verify all content remains visible (`opacity: 1`) and cat pupils stay centered.
6. Captures verification screenshots (`1440`, `768`, `390`) plus crops `1200x630` hero view into `public/images/og-share.jpg`.

- [ ] **Step 2: Run audit script and rebuild with `public/images/og-share.jpg` included**

Run: `node C:\Users\Pongo\portfolio\scripts\audit-build.mjs`
Then re-run `npm --prefix C:\Users\Pongo\portfolio run build` so `out/images/og-share.jpg` is emitted in the final static export, and re-run `node C:\Users\Pongo\portfolio\scripts\audit-build.mjs` + `node --test C:\Users\Pongo\portfolio\tests\*.test.mjs`.
Expected: `AUDIT: PASS` (0 FAIL, 0 console errors, 0 overflow, all unit tests pass).

- [ ] **Step 3: Visually inspect rendered screenshots (`1440px`, `768px`, `390px`, modal open, `og-share.jpg`) using `read_file`**

Inspect every screenshot carefully with fresh eyes for typography weight/hierarchy, portrait cutout cleanliness, Black Cat mascot clarity, concentric radii, mobile spacing, and zero visual defects. Fix any visual flaw found and re-run Step 2 until spotless.

- [ ] **Step 4: Commit final verified build scripts and OG share image**

Commit `scripts/audit-build.mjs` and `public/images/og-share.jpg`, verify `git status` clean (excluding ignored `out/` and `.next/`).
