import test from "node:test";
import assert from "node:assert/strict";
import { createVoidSoundEngine } from "../lib/voidSoundEngine.ts";

test("voidSoundEngine degrades safely without AudioContext (SSR/headless) and respects mute toggles", () => {
  const engine = createVoidSoundEngine(true);
  assert.equal(engine.isEnabled(), true);

  // Calling every sound method in Node (no window/AudioContext) must never throw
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

  engine.setEnabled(false);
  assert.equal(engine.isEnabled(), false);
  assert.doesNotThrow(() => {
    engine.playCatChirp();
    engine.playPortalWhoosh("enter");
  });
});
