import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { createAnimations, staticArt } from "../art";
import { queueArt } from "../art/load";
import { colors, textStyle } from "../style";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload(): void {
    publish({ scene: "boot" });
    const label = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, texts.common.loading, textStyle(34))
      .setOrigin(0.5);
    const bar = this.add
      .rectangle(GAME_WIDTH / 2 - 200, GAME_HEIGHT / 2 + 20, 0, 14, colors.gold)
      .setOrigin(0, 0.5);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, 404, 18).setStrokeStyle(2, colors.gold, 0.6);
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
      bar.width = 400 * value;
    });
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      label.destroy();
    });
    queueArt(this, staticArt());
  }

  create(): void {
    createAnimations(this);
    this.scene.start("title");
  }
}
