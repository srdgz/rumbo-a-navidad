import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { createAnimations, staticArt } from "../art";
import bodyFontUrl from "../art/fonts/Fredoka-Variable.ttf?url";
import titleFontUrl from "../art/fonts/TitanOne-Regular.ttf?url";
import { queueArt } from "../art/load";
import { BODY_FONT, candy, TITLE_FONT, titleStyle } from "../style";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload(): void {
    publish({ scene: "boot" });
    const label = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, texts.common.loading, titleStyle(34))
      .setOrigin(0.5);
    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, 412, 30, candy.panelDark)
      .setStrokeStyle(5, candy.ink);
    const bar = this.add
      .rectangle(GAME_WIDTH / 2 - 200, GAME_HEIGHT / 2 + 20, 0, 18, candy.pink)
      .setOrigin(0, 0.5);
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
      bar.width = 400 * value;
    });
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      label.destroy();
    });
    this.load.font(TITLE_FONT, titleFontUrl, "truetype");
    this.load.font(BODY_FONT, bodyFontUrl, "truetype", { weight: "300 700" });
    queueArt(this, staticArt());
  }

  create(): void {
    createAnimations(this);
    this.scene.start("title");
  }
}
