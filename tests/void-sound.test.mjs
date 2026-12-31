import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AUDIO_ASSETS, createVoidSoundEngine } from "../lib/voidSoundEngine.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "..", "public");

test("voidSoundEngine degrades safely without AudioContext (SSR/headless) and respects SFX + BGM toggles", () => {
  const engine = createVoidSoundEngine(true, true);
  assert.equal(engine.isSfxEnabled(), true);
  assert.equal(engine.isBgmEnabled(), true);

  assert.doesNotThrow(() => {
    engine.unlock();
    engine.playUiHover();
    engine.playUiClick();
    engine.playModalOpen();
    engine.playModalClose();
    engine.playCatChirp();
    engine.playPortalWhoosh("enter");
    engine.playPortalWhoosh("exit");
    engine.playCopySuccess();
  });

  engine.setSfxEnabled(false);
  engine.setBgmEnabled(false);
  assert.equal(engine.isSfxEnabled(), false);
  assert.equal(engine.isBgmEnabled(), false);

  assert.doesNotThrow(() => {
    engine.playCatChirp();
    engine.playPortalWhoosh("enter");
    engine.dispose();
  });
});

test("all Mixkit royalty-free BGM and SFX MP3 assets exist on disk and are non-empty", () => {
  for (const [key, relUrl] of Object.entries(AUDIO_ASSETS)) {
    assert.ok(relUrl.startsWith("/audio/"), `${key} must live under /audio/: ${relUrl}`);
    const fullPath = path.join(publicDir, relUrl.slice(1));
    assert.ok(fs.existsSync(fullPath), `Missing audio asset on disk: ${fullPath}`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 1500, `Audio file unexpectedly small (${stat.size}B): ${fullPath}`);
  }
});
