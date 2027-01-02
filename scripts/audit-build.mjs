import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, "out");
const shotsDir = path.join(rootDir, ".superpowers", "sdd", "2026-12-31-portfolio-yve-cat", "shots");

const chromePath = fs.existsSync("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe")
  ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  : "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".json": "application/json",
  ".txt": "text/plain",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      let filePath = path.join(outDir, cleanUrl === "/" ? "index.html" : cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  if (!fs.existsSync(path.join(outDir, "index.html"))) {
    throw new Error("out/index.html missing. Run npm run build first.");
  }
  fs.mkdirSync(shotsDir, { recursive: true });

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const cdpPort = 9420 + Math.floor(Math.random() * 350);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-audit-"));

  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  const failures = [];
  const consoleErrors = [];
  const failedRequests = [];

  try {
    // 1. Verify CV PDF served with valid %PDF header
    const pdfRes = await fetch(`${baseUrl}/cv/CV-Fahmi-Maulana-Irsyad.pdf`);
    if (pdfRes.status !== 200) failures.push(`CV PDF HTTP status ${pdfRes.status}`);
    const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
    if (!pdfBuf.subarray(0, 4).toString("ascii").startsWith("%PDF")) {
      failures.push("CV PDF missing %PDF magic header");
    }

    // 1b. Verify OG share image served with HTTP 200
    const ogRes = await fetch(`${baseUrl}/images/og-share.jpg`);
    if (ogRes.status !== 200) failures.push(`OG share image HTTP status ${ogRes.status}`);
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === "page");
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
      await sleep(200);
    }
    if (!wsUrl) throw new Error("CDP target timed out");

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener("open", res);
      ws.addEventListener("error", rej);
    });

    let nextId = 1;
    const pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        const d = msg.params.exceptionDetails || {};
        const desc = d.exception?.description || d.text || "Runtime exception";
        const loc = d.url ? ` @ ${d.url}:${d.lineNumber}:${d.columnNumber}` : "";
        consoleErrors.push(`${desc}${loc}`);
      } else if (msg.method === "Log.entryAdded" && msg.params.entry?.level === "error") {
        consoleErrors.push(msg.params.entry.text);
      } else if (msg.method === "Network.responseReceived") {
        const st = msg.params.response?.status;
        const u = msg.params.response?.url;
        if (st >= 400) {
          failedRequests.push(`${st} ${u}`);
        }
      }
    });

    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
      });

    const evalVal = async (expression) => {
      const out = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (out.exceptionDetails) {
        throw new Error(out.exceptionDetails.text || "Eval error");
      }
      return out.result?.value;
    };

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");

    // 2. Desktop 1440x900 full check + hero shot
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `${baseUrl}/` });
    await sleep(420);
    const orbMidCheck = await evalVal(`(() => {
      const gate = document.querySelector('[data-loading-orb-gate]');
      return { exists: !!gate, phase: gate?.getAttribute('data-phase') || null, hasCanvas: !!gate?.querySelector('canvas'), clipPath: gate ? getComputedStyle(gate).clipPath : '', overflow: document.documentElement.style.overflow || '' };
    })()`);
    const orbShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-loading-orb.png"), Buffer.from(orbShot.data, "base64"));
    await sleep(2200);
    const orbAfterCheck = await evalVal(`(() => ({ gateGone: !document.querySelector('[data-loading-orb-gate]'), overflow: document.documentElement.style.overflow || '' }))()`);
    console.log("LOADING_ORB_AUDIT:", JSON.stringify({ mid: orbMidCheck, after: orbAfterCheck }));
    if (!orbMidCheck.exists || !orbMidCheck.hasCanvas || !orbMidCheck.clipPath.includes("inset") || !orbAfterCheck.gateGone || orbAfterCheck.overflow === "hidden") {
      failures.push(`LoadingOrbGate check failed: ${JSON.stringify({ mid: orbMidCheck, after: orbAfterCheck })}`);
    }

    // Wait for all images including lazy images by scrolling smoothly through page and back
    await evalVal(`(async () => {
      const maxY = document.documentElement.scrollHeight;
      for (let y = 0; y <= maxY; y += 500) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      await new Promise(r => setTimeout(r, 350));
    })()`);

    const domAudit = await evalVal(`(() => {
      const issues = [];
      const bodyText = document.body.innerText || "";

      // Em dash check
      if (bodyText.includes("\\u2014")) issues.push("Found em dash U+2014 in rendered text");

      // Slop words & interview traps
      const forbidden = [
        [/\\bquiet\\b/i, "AI-slop word 'quiet'"],
        [/\\breal\\b/i, "AI-slop word 'real'"],
        [/[·•●]/, "Dot separator between words"],
        [/✨/, "Sparkle icon"],
        [/Fahmi Irsyad/, "Wrong shortened name 'Fahmi Irsyad' (must be Fahmi Maulana Irsyad)"],
        [/\\b(PDO|CSRF|FastAPI|Flask|Next\\.js|Techcomfest|irstyad)\\b/i, "Forbidden interview-trap or typo term"],
      ];
      for (const [rx, label] of forbidden) {
        if (rx.test(bodyText)) issues.push("Forbidden text: " + label);
      }

      // Arrows in buttons/links
      const arrowRe = /[→↗➔➜⇒⟶]/;
      document.querySelectorAll("button, a").forEach((el) => {
        if (arrowRe.test(el.innerText || "")) issues.push("Arrow character inside control: " + el.innerText.trim());
      });

      // Numbered section headings or italic words in H1/H2
      document.querySelectorAll("h1, h2").forEach((h) => {
        if (/^0[1-9]\\b/.test((h.innerText || "").trim())) issues.push("Numbered section heading: " + h.innerText);
        if (h.querySelector("em, i")) issues.push("Italic element inside heading: " + h.innerText);
        const fam = getComputedStyle(h).fontFamily || "";
        if (/Instrument Serif/i.test(fam)) issues.push("Instrument Serif used");
      });

      // Sections opacity check (no fade-on-scroll hidden sections)
      document.querySelectorAll("main > section").forEach((sec) => {
        const op = parseFloat(getComputedStyle(sec).opacity);
        if (op < 0.99) issues.push("Section opacity < 1: #" + sec.id + " (" + op + ")");
      });

      // Images loaded check
      const imgs = Array.from(document.querySelectorAll("img"));
      const brokenImgs = imgs.filter((im) => !im.complete || im.naturalWidth === 0).map((im) => im.getAttribute("src"));
      if (brokenImgs.length) issues.push("Broken images: " + brokenImgs.join(", "));

      // Zero eyebrow elements above H3 in project cards
      document.querySelectorAll("#proyek article").forEach((art, idx) => {
        const h3 = art.querySelector("h3");
        const prev = h3?.previousElementSibling;
        if (prev) issues.push("Eyebrow element found above H3 in project #" + (idx + 1));
      });

      // Verify single unified RoamingVoidCat with Hero & Contact anchors and 7 dedicated sections
      const sections = Array.from(document.querySelectorAll("main > section"));
      if (sections.length !== 7) issues.push("Expected 7 dedicated sections, found " + sections.length);
      const roamingCat = document.querySelector("[data-roaming-void-cat]");
      if (!roamingCat) issues.push("Missing unified RoamingVoidCat");
      if (!roamingCat?.querySelector('button[aria-label*="kucing" i]')) {
        issues.push("Unified RoamingVoidCat missing accessible <button>");
      }
      if (!document.querySelector("#kontak [data-cat-contact-anchor]")) {
        issues.push("Missing #kontak [data-cat-contact-anchor] landing ledge");
      }

      // Hero cat anchor must NOT sit inside a visible bordered card box
      const catStage = document.querySelector('[data-hero-cat-stage]');
      if (!catStage) {
        issues.push("Missing [data-hero-cat-stage]");
      } else {
        const st = getComputedStyle(catStage);
        if (st.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(st.borderTopWidth) > 0) {
          issues.push("Hero cat stage should merge seamlessly without a card box");
        }
      }

      // Hero above fold check
      const h1 = document.querySelector("h1");
      const h1Rect = h1?.getBoundingClientRect();
      const cta = document.querySelector("#beranda a[href='#proyek']");
      const ctaRect = cta?.getBoundingClientRect();
      if (!h1Rect || h1Rect.top < 0 || h1Rect.bottom > 900) issues.push("Hero H1 outside first viewport");
      if (!ctaRect || ctaRect.bottom > 900) issues.push("Hero primary CTA below fold at 1440x900");

      return {
        issues,
        imgCount: imgs.length,
        sectionCount: document.querySelectorAll("main > section").length,
        h1Font: h1 ? getComputedStyle(h1).fontFamily : "",
        h1Weight: h1 ? getComputedStyle(h1).fontWeight : "",
        bgColor: getComputedStyle(document.body).backgroundColor,
      };
    })()`);

    console.log("DOM_AUDIT:", JSON.stringify(domAudit));
    failures.push(...domAudit.issues);

    // 3. Test unified RoamingVoidCat vivid pointer eye tracking (far left vs far right delta!)
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 120, y: 120 });
    await sleep(160);
    const pupilLeftSnap = await evalVal(`(() => {
      const left = document.querySelector('[data-roaming-void-cat] [data-pupil="left"]');
      const right = document.querySelector('[data-roaming-void-cat] [data-pupil="right"]');
      return { left: left ? left.style.transform : null, right: right ? right.style.transform : null };
    })()`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1360, y: 780 });
    await sleep(160);
    const pupilTransforms = await evalVal(`(() => {
      const left = document.querySelector('[data-roaming-void-cat] [data-pupil="left"]');
      const right = document.querySelector('[data-roaming-void-cat] [data-pupil="right"]');
      const catEl = document.querySelector('[data-roaming-void-cat]');
      return {
        left: left ? left.style.transform : null,
        right: right ? right.style.transform : null,
        heroWidth: catEl ? Math.round(catEl.getBoundingClientRect().width) : 0,
        heroZ: catEl ? catEl.getAttribute('data-cat-z') : null,
        heroPhase: catEl ? catEl.getAttribute('data-cat-phase') : null,
      };
    })()`);
    console.log("PUPIL_TRACKING:", JSON.stringify({ leftSnap: pupilLeftSnap, rightSnap: pupilTransforms }));
    if (!pupilTransforms.left || pupilTransforms.left === "translate(0px, 0px)" || pupilTransforms.left.includes("NaN") || pupilLeftSnap.left === pupilTransforms.left || pupilTransforms.heroPhase !== "peek_hero") {
      failures.push(`Black Cat pupil or peek_hero start check failed: ${JSON.stringify({ pupilLeftSnap, pupilTransforms })}`);
    }

    // 3b. Verify cat blink completely hides open eyeballs (zero sclera/pupil leak when blinking!)
    const blinkAudit = await evalVal(`(async () => {
      const catBtn = document.querySelector('[data-roaming-void-cat] button');
      if (!catBtn) return { ok: false, reason: 'Missing unified RoamingVoidCat button' };
      catBtn.click();
      await new Promise(r => setTimeout(r, 40));
      const eyesClosed = !!catBtn.querySelector('[data-eyes-closed="true"]');
      const leakingPupils = catBtn.querySelectorAll('[data-pupil]').length;
      await new Promise(r => setTimeout(r, 260));
      const reopenedPupils = catBtn.querySelectorAll('[data-pupil]').length;
      return { ok: true, eyesClosed, leakingPupils, reopenedPupils };
    })()`);
    console.log("CAT_BLINK_AUDIT:", JSON.stringify(blinkAudit));
    if (!blinkAudit.ok || !blinkAudit.eyesClosed || blinkAudit.leakingPupils !== 0 || blinkAudit.reopenedPupils !== 2) {
      failures.push(`Cat blink check failed: ${JSON.stringify(blinkAudit)}`);
    }

    // 3c. Verify Navbar LetterRoll stays strictly centered inside the hover pill box (never lifts out!)
    const navHoverCheck = await evalVal(`(() => {
      const link = document.querySelector('header nav a[href="#pendidikan"]');
      if (!link) return { ok: false, reason: 'Missing Pendidikan nav link' };
      const r = link.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    })()`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: navHoverCheck.cx, y: navHoverCheck.cy });
    await sleep(360);
    const navRollMetrics = await evalVal(`(() => {
      const link = document.querySelector('header nav a[href="#pendidikan"]');
      const mask = link?.querySelector('.letter-roll-mask');
      if (!link || !mask) return { ok: false };
      const lr = link.getBoundingClientRect();
      const mr = mask.getBoundingClientRect();
      const linkMid = lr.top + lr.height / 2;
      const maskMid = mr.top + mr.height / 2;
      return { ok: true, linkMid: Number(linkMid.toFixed(1)), maskMid: Number(maskMid.toFixed(1)), offsetPx: Number(Math.abs(linkMid - maskMid).toFixed(2)) };
    })()`);
    console.log("NAV_LETTER_ROLL_AUDIT:", JSON.stringify(navRollMetrics));
    if (!navRollMetrics.ok || navRollMetrics.offsetPx > 4) {
      failures.push(`Navbar LetterRoll drifted out of pill box: ${JSON.stringify(navRollMetrics)}`);
    }

    // Capture 1440 hero + Hero duck transition shot (verify zero double-cat overlap!) + full desktop sections
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 380, y: 420 });
    await sleep(120);
    const heroShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-hero.png"), Buffer.from(heroShot.data, "base64"));

    // Capture mid-duck shot at scroll=75px to visually verify clean duck behind photo box (zero double cat!)
    await evalVal("window.scrollTo(0, 75)");
    await sleep(320);
    const duckShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-duck.png"), Buffer.from(duckShot.data, "base64"));
    await evalVal("window.scrollTo(0, 0)");
    await sleep(220);

    // Verify unified RoamingVoidCat climbs up from Hero peek -> walks ON real DOM borders behind text (z=2) -> crosses Cosmic Space-Tear Portals with clip-mask -> sits upright on Mari Terhubung (z=20)
    const scrollWalkSamples = [];
    let capturedPortalCross = false;
    let capturedRailWalk = false;
    const captureSample = () =>
      evalVal(`(() => {
        const el = document.querySelector('[data-roaming-void-cat]');
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const pawBottomY = r.top + r.height * (181.45 / 196);
        let minRailDrift = 9999;
        let nearestRail = null;
        document.querySelectorAll('[data-cat-rail]').forEach((railEl) => {
          const rr = railEl.getBoundingClientRect();
          const edge = railEl.getAttribute('data-cat-rail-edge') === 'top' ? 'top' : 'bottom';
          const lineY = edge === 'top' ? rr.top : rr.bottom;
          const d = Math.abs(pawBottomY - lineY);
          if (d < minRailDrift) {
            minRailDrift = d;
            nearestRail = { id: railEl.getAttribute('data-cat-rail'), lineY: Number(lineY.toFixed(1)), pawBottomY: Number(pawBottomY.toFixed(1)), drift: Number(d.toFixed(2)) };
          }
        });
        const maskEl = el.firstElementChild;
        const hidden = maskEl ? parseFloat(getComputedStyle(maskEl).opacity) < 0.05 : false;
        return {
          phase: el.getAttribute('data-cat-phase'),
          hidden,
          z: el.getAttribute('data-cat-z'),
          width: Math.round(r.width),
          clip: parseInt(el.getAttribute('data-cat-clip') || '0', 10),
          riftActive: el.getAttribute('data-rift-active') === 'true',
          frame: el.getAttribute('data-walk-frame'),
          state: el.getAttribute('data-walk-state'),
          facing: el.getAttribute('data-walk-facing'),
          transform: el.style.transform,
          nearestRail,
        };
      })()`);

    for (let i = 0; i < 36; i++) {
      await send("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        x: 720,
        y: 450,
        deltaX: 0,
        deltaY: 145,
      });
      await sleep(110);
      const sample = await captureSample();
      scrollWalkSamples.push(sample);
      if (!capturedPortalCross && sample && !sample.hidden && sample.phase === "portal_cross" && sample.clip >= 18 && sample.clip <= 72 && sample.riftActive) {
        capturedPortalCross = true;
        const pShot = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(shotsDir, "desktop-1440-portal-cross.png"), Buffer.from(pShot.data, "base64"));
      }
      if (!capturedRailWalk && sample && !sample.hidden && sample.phase === "rail_walk" && sample.nearestRail && sample.nearestRail.lineY >= 240 && sample.nearestRail.lineY <= 780) {
        capturedRailWalk = true;
        const rShot = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(shotsDir, "desktop-1440-rail-walk.png"), Buffer.from(rShot.data, "base64"));
      }
    }
    for (let i = 0; i < 8; i++) {
      await send("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        x: 720,
        y: 450,
        deltaX: 0,
        deltaY: -150,
      });
      await sleep(110);
      scrollWalkSamples.push(await captureSample());
    }
    const midSamples = scrollWalkSamples.filter((s) => s && !s.hidden && (s.phase === "rail_walk" || s.phase === "portal_cross") && s.z === "2");
    const sawMidBehindText = midSamples.length > 0 && midSamples.every((s) => s.z === "2");
    const sawRailWalk = midSamples.some((s) => s.phase === "rail_walk");
    const sawPortalCross = midSamples.some((s) => s.phase === "portal_cross");
    const sawClipMask = midSamples.some((s) => (s.clip || 0) > 10);
    const sawRift = midSamples.some((s) => s.riftActive);
    const walkOnly = midSamples.filter((s) => s.phase === "rail_walk");
    const consistentWidth = walkOnly.length > 0 && walkOnly.every((s) => Math.abs(s.width - pupilTransforms.heroWidth) <= 12);
    const maxRailDrift = midSamples.length ? Math.max(...midSamples.map((s) => s.nearestRail?.drift ?? 999)) : 999;
    const sawDown = midSamples.some((s) => s.state === "down");
    const sawUp = midSamples.some((s) => s.state === "up");
    const uniqueFacings = new Set(midSamples.map((s) => s.facing));
    const xValues = midSamples.map((s) => {
      const m = /translate3d\((-?[\d.]+)px/.exec(s.transform || "");
      return m ? parseFloat(m[1]) : 0;
    });
    const xRange = xValues.length ? Math.max(...xValues) - Math.min(...xValues) : 0;
    console.log(
      "SCROLL_WALK_CAT_AUDIT:",
      JSON.stringify({
        heroWidth: pupilTransforms.heroWidth,
        midSampleCount: midSamples.length,
        sawMidBehindText,
        sawRailWalk,
        sawPortalCross,
        sawClipMask,
        sawRift,
        consistentWidth,
        maxRailDrift: Number(maxRailDrift.toFixed(2)),
        sawDown,
        sawUp,
        uniqueFacings: [...uniqueFacings],
        xMin: xValues.length ? Math.min(...xValues) : null,
        xMax: xValues.length ? Math.max(...xValues) : null,
        xRange: Number(xRange.toFixed(1)),
      })
    );
    if (!sawMidBehindText || !sawRailWalk || !sawPortalCross || !sawClipMask || !sawRift || !consistentWidth || maxRailDrift > 2.5 || !sawDown || !sawUp || uniqueFacings.size < 2 || xRange < 500) {
      failures.push(`RoamingVoidCat failed border-rail/zero-drift verification (maxRailDrift=${maxRailDrift}px): ${JSON.stringify(midSamples.slice(0, 12))}`);
    }

    await evalVal("window.scrollTo(0, 920)");
    await sleep(450);
    const projShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-projects.png"), Buffer.from(projShot.data, "base64"));

    // Capture Education & Skills desktop screenshot to visually inspect PENS/MAN1 logos and skill brand icons
    await evalVal("document.getElementById('pendidikan').scrollIntoView({ behavior: 'instant' })");
    await sleep(350);
    const eduShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-education.png"), Buffer.from(eduShot.data, "base64"));

    await evalVal("document.getElementById('keterampilan').scrollIntoView({ behavior: 'instant' })");
    await sleep(350);
    const skillsShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-skills.png"), Buffer.from(skillsShot.data, "base64"));

    await evalVal("document.getElementById('prestasi').scrollIntoView({ behavior: 'instant' })");
    await sleep(350);
    const awardsShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-awards.png"), Buffer.from(awardsShot.data, "base64"));

    await evalVal("document.getElementById('pengalaman').scrollIntoView({ behavior: 'instant' })");
    await sleep(350);
    const activitiesShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-activities.png"), Buffer.from(activitiesShot.data, "base64"));

    await evalVal("window.scrollTo(0, document.documentElement.scrollHeight)");
    await sleep(600);
    const contactCatCheck = await evalVal(`(() => {
      const el = document.querySelector('[data-roaming-void-cat]');
      const lineEl = document.querySelector('[data-cat-contact-line]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const pawBottomY = r.top + r.height * (181.45 / 196);
      const lineTopY = lineEl ? lineEl.getBoundingClientRect().top : null;
      return {
        phase: el.getAttribute('data-cat-phase'),
        z: el.getAttribute('data-cat-z'),
        sit: el.getAttribute('data-cat-sit'),
        width: Math.round(r.width),
        pawBottomY: Number(pawBottomY.toFixed(2)),
        lineTopY: lineTopY !== null ? Number(lineTopY.toFixed(2)) : null,
        contactDriftPx: lineTopY !== null ? Number(Math.abs(pawBottomY - lineTopY).toFixed(2)) : 999,
      };
    })()`);
    console.log("CONTACT_CAT_LANDING:", JSON.stringify(contactCatCheck));
    if (!contactCatCheck || contactCatCheck.phase !== "sit_contact" || contactCatCheck.z !== "20" || contactCatCheck.sit !== "1" || contactCatCheck.contactDriftPx > 1.5) {
      failures.push(`RoamingVoidCat failed flat contact divider landing (drift=${contactCatCheck?.contactDriftPx}px): ${JSON.stringify(contactCatCheck)}`);
    }
    const contactShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-contact.png"), Buffer.from(contactShot.data, "base64"));

    // 4. Test Copy Email optimistic success AND clipboard failure rollback
    const copyAudit = await evalVal(`(async () => {
      const btn = document.querySelector('button[data-copy-status]');
      if (!btn) return { ok: false, reason: 'Missing copy email button' };

      // Case A: clipboard succeeds
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => undefined },
      });
      btn.click();
      await new Promise(r => setTimeout(r, 80));
      const successStatus = btn.getAttribute('data-copy-status');
      const successText = btn.innerText.trim();

      // Case B: clipboard fails -> must rollback to error state cleanly
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new Error('Permission denied'); } },
      });
      btn.click();
      await new Promise(r => setTimeout(r, 80));
      const errorStatus = btn.getAttribute('data-copy-status');
      const liveText = document.querySelector('#kontak [role="status"]')?.innerText.trim() || '';

      // Case C: navigator.clipboard === undefined -> must rollback cleanly
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: undefined,
      });
      btn.click();
      await new Promise(r => setTimeout(r, 80));
      const undefStatus = btn.getAttribute('data-copy-status');

      return { ok: true, successStatus, successText, errorStatus, undefStatus, liveText };
    })()`);
    console.log("COPY_EMAIL_AUDIT:", JSON.stringify(copyAudit));
    if (!copyAudit.ok || copyAudit.successStatus !== "copied" || copyAudit.errorStatus !== "error" || copyAudit.undefStatus !== "error" || !copyAudit.liveText.includes("manual")) {
      failures.push(`Copy Email optimistic/rollback check failed: ${JSON.stringify(copyAudit)}`);
    }

    // 5. Test ProjectModal on Aplikasi PAS (no external link) and Lifevuww (has gallery + external link) + Escape focus restore
    await evalVal("document.getElementById('proyek').scrollIntoView({ behavior: 'instant' })");
    await sleep(300);

    const pasModalCheck = await evalVal(`(async () => {
      const btns = Array.from(document.querySelectorAll('#proyek article button')).filter(b => b.innerText.trim() === 'Lihat Detail');
      if (btns.length !== 4) return { ok: false, reason: 'Expected 4 Lihat Detail buttons, found ' + btns.length };
      btns[0].focus();
      btns[0].click();
      await new Promise(r => setTimeout(r, 250));
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return { ok: false, reason: 'PAS modal did not open' };
      const hasExternal = !!dlg.querySelector('a[href^="http"]');
      const hasTabs = !!dlg.querySelector('[role="tablist"]');
      const htmlOverflowLocked = document.documentElement.style.overflow === 'hidden';
      const bodyOverflowLocked = document.body.style.overflow === 'hidden';
      const hasLenisPrevent = dlg.hasAttribute('data-lenis-prevent');
      const overscrollContain = getComputedStyle(dlg).overscrollBehaviorY === 'contain';
      const modalH3 = dlg.querySelector('h3');
      const modalEyebrowAboveH3 = !!modalH3?.previousElementSibling;

      // Focus trap check: focus last focusable control inside dialog and press Tab -> wraps to first focusable inside dialog
      const focusables = Array.from(dlg.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      const firstF = focusables[0];
      const lastF = focusables[focusables.length - 1];
      lastF?.focus();
      const tabEv = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      window.dispatchEvent(tabEv);
      const focusTrapped = document.activeElement === firstF;

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 420));
      const closed = !document.querySelector('[role="dialog"]');
      const focusRestored = document.activeElement === btns[0];
      const htmlOverflowRestored = document.documentElement.style.overflow !== 'hidden';
      return {
        ok: true,
        hasExternal,
        hasTabs,
        htmlOverflowLocked,
        bodyOverflowLocked,
        hasLenisPrevent,
        overscrollContain,
        modalEyebrowAboveH3,
        focusTrapped,
        closed,
        focusRestored,
        htmlOverflowRestored,
      };
    })()`);
    console.log("PAS_MODAL_AUDIT:", JSON.stringify(pasModalCheck));
    if (
      !pasModalCheck.ok ||
      pasModalCheck.hasExternal ||
      !pasModalCheck.hasTabs ||
      !pasModalCheck.htmlOverflowLocked ||
      !pasModalCheck.bodyOverflowLocked ||
      !pasModalCheck.hasLenisPrevent ||
      !pasModalCheck.overscrollContain ||
      pasModalCheck.modalEyebrowAboveH3 ||
      !pasModalCheck.focusTrapped ||
      !pasModalCheck.closed ||
      !pasModalCheck.focusRestored ||
      !pasModalCheck.htmlOverflowRestored
    ) {
      failures.push(`PAS modal check failed: ${JSON.stringify(pasModalCheck)}`);
    }

    // Open Lifevuww modal and take screenshot
    const lvModalCheck = await evalVal(`(async () => {
      const btns = Array.from(document.querySelectorAll('#proyek article button')).filter(b => b.innerText.trim() === 'Lihat Detail');
      btns[2].click();
      await new Promise(r => setTimeout(r, 320));
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return { ok: false };
      const extHref = dlg.querySelector('a[href^="http"]')?.getAttribute('href') || null;
      const tabs = Array.from(dlg.querySelectorAll('[role="tab"]'));
      const tabCount = tabs.length;
      const hasTabpanel = !!dlg.querySelector('[role="tabpanel"]');
      // Test ArrowRight keyboard tab switch
      tabs[0]?.focus();
      tabs[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      await new Promise(r => setTimeout(r, 80));
      const secondSelected = tabs[1]?.getAttribute('aria-selected') === 'true';
      // Switch back to tab 0 for clean modal shot
      tabs[0]?.click();
      await new Promise(r => setTimeout(r, 120));
      return { ok: true, extHref, tabCount, hasTabpanel, secondSelected };
    })()`);
    console.log("LIFEVUWW_MODAL_AUDIT:", JSON.stringify(lvModalCheck));
    if (!lvModalCheck.ok || lvModalCheck.extHref !== "https://lifevuww.42web.io/?i=1" || lvModalCheck.tabCount < 2 || !lvModalCheck.hasTabpanel || !lvModalCheck.secondSelected) {
      failures.push(`Lifevuww modal check failed: ${JSON.stringify(lvModalCheck)}`);
    }

    // Test touchpad horizontal wheel swipe slides carousel by 1 card and blurs inactive side cards
    const stageRect = await evalVal(`(() => {
      const s = document.querySelector('[role="dialog"] [role="tabpanel"]')?.parentElement?.parentElement;
      if (!s) return null;
      const r = s.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    })()`);
    let wheelSwiped = false;
    if (stageRect) {
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: stageRect.cx, y: stageRect.cy, deltaX: 60, deltaY: 0 });
      await sleep(450);
      wheelSwiped = await evalVal(`document.querySelector('[role="dialog"] [role="tab"][aria-selected="true"]')?.innerText.trim() === 'Dashboard'`);
      // Swipe back to Beranda for clean modal shot
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: stageRect.cx, y: stageRect.cy, deltaX: -60, deltaY: 0 });
      await sleep(450);
    }
    const sideBlurred = await evalVal(`(() => {
      const sideMedia = document.querySelector('[role="dialog"] [data-carousel-side-media]');
      const sideOutline = document.querySelector('[role="dialog"] [data-carousel-side-outline]');
      const sideBtn = document.querySelector('[role="dialog"] [data-carousel-side="true"]');
      const activePanel = document.querySelector('[role="dialog"] [role="tabpanel"]');
      const activeMedia = document.querySelector('[role="dialog"] [data-carousel-active-media]');
      return {
        sideFilter: sideMedia ? getComputedStyle(sideMedia).filter : '',
        outlineFilter: sideOutline ? getComputedStyle(sideOutline).filter : '',
        outlineBorder: sideOutline ? getComputedStyle(sideOutline).borderColor : '',
        sideClip: sideMedia ? getComputedStyle(sideMedia).clipPath : '',
        activeClip: activePanel ? getComputedStyle(activePanel).clipPath : '',
        activeFilter: activeMedia ? getComputedStyle(activeMedia).filter : '',
      };
    })()`);
    console.log("CAROUSEL_SWIPE_BLUR_AUDIT:", JSON.stringify({ wheelSwiped, sideBlurred }));
    if (
      !wheelSwiped ||
      !/blur\(1\.5px\)/.test(sideBlurred.sideFilter) ||
      sideBlurred.outlineFilter !== "none" ||
      !sideBlurred.outlineBorder.includes("180, 105, 255") ||
      sideBlurred.sideClip !== "none" ||
      sideBlurred.activeClip !== "none" ||
      !/(none|blur\(0px\))/.test(sideBlurred.activeFilter)
    ) {
      failures.push(`Carousel swipe/blur check failed: ${JSON.stringify({ wheelSwiped, sideBlurred })}`);
    }
    const modalShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "desktop-1440-modal.png"), Buffer.from(modalShot.data, "base64"));

    await evalVal("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
    await sleep(250);

    // 6. Capture OG Share image frame at 1200x630
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1200,
      height: 630,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await evalVal("window.scrollTo(0, 0)");
    await sleep(300);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 520, y: 315 });
    await sleep(120);
    const ogShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(shotsDir, "og-raw-1200x630.png"), Buffer.from(ogShot.data, "base64"));

    // 7. Multi-viewport overflow & mobile tap target checks
    const viewports = [
      { w: 1440, h: 900, mobile: false },
      { w: 1024, h: 768, mobile: false },
      { w: 768, h: 1024, mobile: false, shot: "tablet-768.png" },
      { w: 390, h: 844, mobile: true, shot: "mobile-390.png" },
      { w: 320, h: 568, mobile: true },
    ];

    for (const vp of viewports) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await evalVal("window.scrollTo(0, 0)");
      await sleep(250);
      const vpCheck = await evalVal(`(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const smallTargets = [];
        if (window.innerWidth <= 420) {
          document.querySelectorAll('header a, header button, main a, main button').forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            if (el.closest('p')) return;
            if (r.height < 43.5) {
              smallTargets.push({ text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), h: Math.round(r.height) });
            }
          });
        }
        return { overflow, smallTargets };
      })()`);
      console.log(`VP_${vp.w}x${vp.h}:`, JSON.stringify(vpCheck));
      if (vpCheck.overflow > 1) {
        failures.push(`Horizontal overflow at ${vp.w}px: +${vpCheck.overflow}px`);
      }
      if (vpCheck.smallTargets.length > 0) {
        failures.push(`Tap targets < 44px at ${vp.w}px: ${JSON.stringify(vpCheck.smallTargets)}`);
      }
      if (vp.shot) {
        const s = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(shotsDir, vp.shot), Buffer.from(s.data, "base64"));
      }
      if (vp.w === 390) {
        const mobileCatAudit = await evalVal(`(() => {
          const roaming = document.querySelector('[data-roaming-void-cat]');
          const portals = document.querySelectorAll('[data-void-rift]').length;
          const staticCat = document.querySelector('[data-mobile-static-cat]');
          const contactAnchor = document.querySelector('[data-cat-contact-anchor]');
          const staticVisible = !!staticCat && getComputedStyle(staticCat).display !== 'none';
          const contactSpacerHidden = !!contactAnchor && getComputedStyle(contactAnchor).display === 'none';
          return { roamingMounted: !!roaming, portals, staticVisible, contactSpacerHidden };
        })()`);
        console.log("MOBILE_NO_ROAM_CAT_AUDIT:", JSON.stringify(mobileCatAudit));
        if (mobileCatAudit.roamingMounted || mobileCatAudit.portals !== 0 || !mobileCatAudit.staticVisible || !mobileCatAudit.contactSpacerHidden) {
          failures.push(`Mobile static cat optimization check failed: ${JSON.stringify(mobileCatAudit)}`);
        }
      }
      if (vp.w === 320) {
        const mobile320Check = await evalVal(`(async () => {
          const toggle = document.querySelector('header button[aria-controls="mobile-nav-panel"]');
          if (!toggle) return { ok: false, reason: 'Missing mobile toggle' };
          toggle.click();
          await new Promise(r => setTimeout(r, 180));
          const panelOpen = !!document.getElementById('mobile-nav-panel');
          const menuOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          await new Promise(r => setTimeout(r, 200));
          const focusBackToToggle = document.activeElement === toggle;

          // Open modal at 320px and verify zero horizontal overflow
          const detailBtn = Array.from(document.querySelectorAll('#proyek article button')).find(b => b.innerText.trim() === 'Lihat Detail');
          detailBtn?.click();
          await new Promise(r => setTimeout(r, 240));
          const modalOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          await new Promise(r => setTimeout(r, 220));

          return { ok: true, panelOpen, menuOverflow, focusBackToToggle, modalOverflow };
        })()`);
        console.log("MOBILE_320_INTERACTIVE:", JSON.stringify(mobile320Check));
        if (!mobile320Check.ok || !mobile320Check.panelOpen || mobile320Check.menuOverflow > 1 || !mobile320Check.focusBackToToggle || mobile320Check.modalOverflow > 1) {
          failures.push(`Mobile 320px interactive check failed: ${JSON.stringify(mobile320Check)}`);
        }
      }
    }

    // 8. Reduced-motion emulation check
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.reload");
    await sleep(900);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1300, y: 780 });
    await sleep(150);
    const reducedCheck = await evalVal(`(() => {
      const hiddenSections = Array.from(document.querySelectorAll('main > section')).filter(s => parseFloat(getComputedStyle(s).opacity) < 0.99).length;
      const leftT = document.querySelector('[data-roaming-void-cat] [data-pupil="left"]')?.style.transform || "";
      return { hiddenSections, leftT };
    })()`);
    console.log("REDUCED_MOTION_AUDIT:", JSON.stringify(reducedCheck));
    if (reducedCheck.hiddenSections > 0) {
      failures.push(`Reduced motion hid ${reducedCheck.hiddenSections} sections`);
    }
    if (reducedCheck.leftT && reducedCheck.leftT !== "translate(0px, 0px)") {
      failures.push(`Pupil moved under prefers-reduced-motion: ${reducedCheck.leftT}`);
    }

    if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(" | ")}`);
    if (failedRequests.length) failures.push(`Failed network requests: ${failedRequests.join(" | ")}`);

    ws.close();
  } finally {
    chrome.kill("SIGKILL");
    server.close();
    await sleep(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }

  if (failures.length > 0) {
    console.error("AUDIT: FAIL");
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }
  console.log("AUDIT: PASS");
}

run().catch((err) => {
  console.error("AUDIT_ERROR:", err);
  process.exit(1);
});
