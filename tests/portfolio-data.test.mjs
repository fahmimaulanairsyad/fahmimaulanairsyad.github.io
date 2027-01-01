import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");

import {
  SITE_META,
  PORTFOLIO_OWNER,
  NAV_LINKS,
  HERO_CONTENT,
  PROJECTS,
  EDUCATION,
  SKILL_GROUPS,
  ACHIEVEMENTS,
  ACTIVITIES,
  CONTACT_CHANNELS,
} from "../data/portfolio.ts";

test("owner contact details match CV 1:1 with exact email spelling", () => {
  assert.equal(PORTFOLIO_OWNER.name, "Fahmi Maulana Irsyad");
  assert.equal(PORTFOLIO_OWNER.shortName, "Fahmi Maulana Irsyad");
  assert.equal(PORTFOLIO_OWNER.email, "fahmimaulanairsyad230705@gmail.com");
  assert.doesNotMatch(PORTFOLIO_OWNER.email, /irstyad/i);
  assert.equal(PORTFOLIO_OWNER.phoneDisplay, "0858-4292-5376");
  assert.equal(PORTFOLIO_OWNER.whatsappUrl, "https://wa.me/6285842925376");
  assert.equal(PORTFOLIO_OWNER.githubUrl, "https://github.com/fahmimaulanairsyad");
  assert.equal(PORTFOLIO_OWNER.location, "Surabaya, Jawa Timur");
});

test("projects list contains exactly the 4 approved CV projects and Lifevuww-only liveUrl", () => {
  assert.deepEqual(
    PROJECTS.map((p) => p.id),
    ["pas", "clipvuww", "lifevuww", "classreserve"]
  );

  for (const project of PROJECTS) {
    assert.ok(project.screenshots.length >= 1, `${project.id} must have at least 1 screenshot`);
    assert.ok(project.modalDetails.purpose.length > 10, `${project.id} missing purpose`);
    assert.ok(project.modalDetails.roleSummary.length > 10, `${project.id} missing roleSummary`);
    assert.ok(project.modalDetails.scopeItems.length >= 2, `${project.id} missing scopeItems`);

    if (project.id === "lifevuww") {
      assert.equal(project.liveUrl, "https://lifevuww.42web.io/?i=1");
    } else {
      assert.equal(project.liveUrl, null, `${project.id} must not expose an unverified liveUrl`);
    }
  }
});

test("all serialized copy contains zero interview-trap terms, AI slop tokens, or em dashes", () => {
  const payload = JSON.stringify({
    SITE_META,
    PORTFOLIO_OWNER,
    NAV_LINKS,
    HERO_CONTENT,
    PROJECTS,
    EDUCATION,
    SKILL_GROUPS,
    ACHIEVEMENTS,
    ACTIVITIES,
    CONTACT_CHANNELS,
  });

  const forbiddenInterviewTerms = [
    /\bPDO\b/i,
    /\bCSRF\b/i,
    /\bSQL RPC\b/i,
    /\bFastAPI\b/i,
    /\bFlask\b/i,
    /\bNext\.js\b/i,
    /\bTechcomfest\b/i,
    /normalisasi 8 tabel/i,
  ];
  for (const pattern of forbiddenInterviewTerms) {
    assert.doesNotMatch(payload, pattern, `Forbidden interview-trap term matched: ${pattern}`);
  }

  assert.doesNotMatch(payload, /\bquiet\b/i, "Forbidden AI-slop word 'quiet' found");
  assert.doesNotMatch(payload, /\breal\b/i, "Forbidden AI-slop word 'real' found");
  assert.doesNotMatch(payload, /Fahmi Irsyad/, "Shortened wrong name 'Fahmi Irsyad' found; must use full name Fahmi Maulana Irsyad");
  assert.doesNotMatch(payload, /[·•●]/, "Forbidden dot separator found");
  assert.doesNotMatch(payload, /\u2014/, "Forbidden em dash (U+2014) found");
});

test("all local CV PDF, portrait, school/award/activity/contact logos, skill icons, and project screenshots exist and are non-empty", () => {
  const assetPaths = [
    PORTFOLIO_OWNER.cvPdfPath,
    PORTFOLIO_OWNER.portraitPath,
    ...EDUCATION.map((e) => e.logoPath),
    ...ACHIEVEMENTS.map((a) => a.logoPath),
    ...ACTIVITIES.flatMap((a) => [a.logoPath, a.secondaryLogoPath].filter(Boolean)),
    ...CONTACT_CHANNELS.map((c) => c.iconSrc),
    ...SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.iconSrc).filter(Boolean)),
    ...PROJECTS.flatMap((p) => p.screenshots.map((s) => s.src)),
  ];

  for (const relUrl of assetPaths) {
    assert.ok(relUrl.startsWith("/"), `Asset URL must start at root /: ${relUrl}`);
    const fullPath = path.join(publicDir, relUrl.slice(1));
    assert.ok(fs.existsSync(fullPath), `Missing public asset on disk: ${fullPath}`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 300, `Asset file suspiciously small (${stat.size}B): ${fullPath}`);
  }
});

test("education, skills, achievements, and activities match CV facts", () => {
  assert.equal(EDUCATION.length, 2);
  assert.equal(SKILL_GROUPS.length, 4);
  assert.equal(ACHIEVEMENTS.length, 2);
  assert.equal(ACTIVITIES.length, 6);
  const directing = ACTIVITIES.find((item) => item.title.includes("Directing Agents"));
  assert.equal(directing?.verifyUrl, "https://grokcredentials.com/98b94e8a-3dd9-41b0-9f2a-df1a9f7d3edb");
  const grok = ACTIVITIES.find((item) => item.title.includes("Grok Build"));
  assert.equal(grok?.verifyUrl, "https://grokcredentials.com/8611ac91-b668-4f66-b84f-4578f182c71d");
  const ibm = ACTIVITIES.find((item) => item.title.includes("IBM SkillsBuild"));
  assert.equal(ibm?.verifyUrl, "https://www.credly.com/go/B8fmoz89");
});

test("lifevuww-2.webp alt accurately matches visible dashboard elements", () => {
  const lifevuww = PROJECTS.find((p) => p.id === "lifevuww");
  const dashShot = lifevuww?.screenshots.find((s) => s.src.endsWith("lifevuww-2.webp"));
  assert.ok(dashShot, "lifevuww-2.webp screenshot must exist");
  assert.doesNotMatch(dashShot.alt, /grafik/i, "alt must not claim a Chart.js graph is visible in this viewport");
  assert.match(dashShot.alt, /prioritas|kebiasaan/i);
  assert.match(dashShot.alt, /EXP|level/i);
  assert.match(dashShot.alt, /streak/i);
});

test("ProjectModal uses stable onClose ref and ProjectsSection memoizes close handler", () => {
  const modalSrc = fs.readFileSync(path.join(rootDir, "components", "ProjectModal.tsx"), "utf-8");
  const sectionSrc = fs.readFileSync(path.join(rootDir, "components", "ProjectsSection.tsx"), "utf-8");
  assert.match(sectionSrc, /useCallback/, "ProjectsSection should memoize handleClose with useCallback");
  assert.match(modalSrc, /onCloseRef/, "ProjectModal should store onClose in a ref so scroll-lock effect never tears down on re-render");
});

test("ProjectImage handles pre-hydration decode failure and renders Indonesian error fallback", () => {
  const imgSrc = fs.readFileSync(path.join(rootDir, "components", "ProjectImage.tsx"), "utf-8");
  assert.match(imgSrc, /"error"/, "ProjectImage must track an explicit error status");
  assert.match(imgSrc, /Gambar gagal dimuat/, "ProjectImage must render an Indonesian fallback message on error");
});
