import * as Phaser from "phaser";
import { createGameConfig } from "./game/config";
import { watchPortraitTouch } from "./platform/device";
import { audio } from "./game/audio/AudioEngine";
import { getSave, onSaveChange } from "./game/save";

const parent = document.getElementById("game");
const rotate = document.getElementById("rotate");
if (!parent || !rotate) throw new Error("Missing #game or #rotate in index.html");

const game = new Phaser.Game(createGameConfig(parent));

audio.setVolumes(getSave().audio);
onSaveChange((save) => {
  audio.setVolumes(save.audio);
});
const unlockAudio = () => {
  audio.unlock();
};
for (const type of ["pointerdown", "keydown", "touchend"]) {
  window.addEventListener(type, unlockAudio, { capture: true });
}
document.addEventListener("visibilitychange", () => {
  audio.setHidden(document.visibilityState === "hidden");
});

watchPortraitTouch((portrait) => {
  rotate.hidden = !portrait;
  if (portrait) game.pause();
  else game.resume();
});
