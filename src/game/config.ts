import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../core/world";
import { HudScene } from "./scenes/HudScene";
import { LevelScene } from "./scenes/LevelScene";
import { ResultsScene } from "./scenes/ResultsScene";

export function createGameConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#0b1d3a",
    banner: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    input: {
      activePointers: 3,
    },
    scene: [LevelScene, HudScene, ResultsScene],
  };
}
