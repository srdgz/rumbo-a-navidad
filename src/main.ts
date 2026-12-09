import * as Phaser from "phaser";
import { createGameConfig } from "./game/config";
import { watchPortraitTouch } from "./platform/device";

const parent = document.getElementById("game");
const rotate = document.getElementById("rotate");
if (!parent || !rotate) throw new Error("Missing #game or #rotate in index.html");

const game = new Phaser.Game(createGameConfig(parent));

watchPortraitTouch((portrait) => {
  rotate.hidden = !portrait;
  if (portrait) game.pause();
  else game.resume();
});
