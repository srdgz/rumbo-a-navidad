import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../core/world";
import { BootScene } from "./scenes/BootScene";
import { EndingScene } from "./scenes/EndingScene";
import { EndlessScene } from "./scenes/EndlessScene";
import { HudScene } from "./scenes/HudScene";
import { LevelScene } from "./scenes/LevelScene";
import { MapScene } from "./scenes/MapScene";
import { NameScene } from "./scenes/NameScene";
import { PauseScene } from "./scenes/PauseScene";
import { ResultsScene } from "./scenes/ResultsScene";
import { SettingsScene } from "./scenes/SettingsScene";
import { TitleScene } from "./scenes/TitleScene";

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
    dom: {
      createContainer: true,
    },
    input: {
      activePointers: 3,
    },
    scene: [
      BootScene,
      TitleScene,
      NameScene,
      MapScene,
      LevelScene,
      HudScene,
      PauseScene,
      ResultsScene,
      SettingsScene,
      EndingScene,
      EndlessScene,
    ],
  };
}
