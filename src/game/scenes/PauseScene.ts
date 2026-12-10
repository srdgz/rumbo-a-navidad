import * as Phaser from "phaser";
import { withAudio } from "../../core/progress";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { getSave, updateSave } from "../save";
import { colors, textColors, titleStyle } from "../style";
import { Button, drawPanel } from "../ui/Button";
import { VolumeControl } from "../ui/VolumeControl";
import type { LevelSceneData } from "./LevelScene";
import { audio } from "../audio/AudioEngine";

export interface PauseSceneData {
  readonly levelId: number;
  readonly endless: boolean;
}

export class PauseScene extends Phaser.Scene {
  constructor() {
    super("pause");
  }

  create({ levelId, endless }: PauseSceneData): void {
    audio.duck(true);
    audio.sleighBells(false);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      audio.duck(false);
    });
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.65).setInteractive();
    drawPanel(this, cx, cy, 700, 560);
    this.add.text(cx, cy - 225, texts.pause.title, titleStyle(48, textColors.yellow)).setOrigin(0.5);

    const resume = () => {
      audio.sleighBells(true);
      this.scene.stop();
      this.scene.resume("hud");
      this.scene.resume("level");
      publish({ scene: "level" });
    };
    const restart = () => {
      const data: LevelSceneData = { levelId, endless };
      this.scene.stop("hud");
      this.scene.start("level", data);
    };
    const toMap = () => {
      this.scene.stop("hud");
      this.scene.stop("level");
      this.scene.start(endless ? "title" : "map");
    };

    new Button(this, cx, cy - 135, texts.pause.resume, resume, { width: 320, height: 74, fontSize: 32 });
    new Button(this, cx - 150, cy - 40, texts.pause.restart, restart, {
      width: 270,
      height: 64,
      kind: "secondary",
      fontSize: 26,
    });
    new Button(this, cx + 150, cy - 40, endless ? texts.pause.exit : texts.pause.map, toMap, {
      width: 270,
      height: 64,
      kind: "secondary",
      fontSize: 26,
    });

    const volumes = getSave().audio;
    new VolumeControl(this, cx - 300, cy + 75, texts.pause.music, volumes.music, (music) => {
      updateSave((save) => withAudio(save, { music }));
    });
    new VolumeControl(this, cx - 300, cy + 165, texts.pause.sfx, volumes.sfx, (sfx) => {
      updateSave((save) => withAudio(save, { sfx }));
    });

    const keyboard = this.input.keyboard;
    keyboard?.once("keydown-ESC", resume);
    keyboard?.once("keydown-P", resume);
    keyboard?.once("keydown-ENTER", resume);
    publish({ scene: "pause" });
  }
}
