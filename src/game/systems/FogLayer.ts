import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, SLEIGH_SCREEN_X } from "../../core/world";
import { Depth } from "../style";

const FOG_COLOR = 0xd7dde6;
const MAX_ALPHA = 0.88;
const FOG_LEFT = SLEIGH_SCREEN_X + 220;

export class FogLayer {
  private readonly layer: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    const width = GAME_WIDTH - FOG_LEFT;
    const wall = scene.add.graphics();
    wall.fillGradientStyle(FOG_COLOR, FOG_COLOR, FOG_COLOR, FOG_COLOR, 0, MAX_ALPHA, 0, MAX_ALPHA);
    wall.fillRect(0, 0, width * 0.35, GAME_HEIGHT);
    wall.fillStyle(FOG_COLOR, MAX_ALPHA).fillRect(width * 0.35, 0, width * 0.65 + 40, GAME_HEIGHT);

    const random = new Phaser.Math.RandomDataGenerator(["niebla"]);
    const puffs = Array.from({ length: 9 }, () =>
      scene.add.ellipse(
        random.between(0, width * 0.5),
        random.between(40, GAME_HEIGHT - 60),
        random.between(160, 260),
        random.between(70, 120),
        FOG_COLOR,
        0.5,
      ),
    );
    for (const puff of puffs) {
      scene.tweens.add({
        targets: puff,
        x: puff.x - random.between(30, 80),
        duration: random.between(1800, 3000),
        yoyo: true,
        repeat: -1,
        ease: "Sine.InOut",
      });
    }

    this.layer = scene.add
      .container(FOG_LEFT, 0, [wall, ...puffs])
      .setScrollFactor(0)
      .setDepth(Depth.fog)
      .setAlpha(0)
      .setVisible(false);
  }

  update(strength: number): void {
    this.layer.setVisible(strength > 0);
    this.layer.setAlpha(strength);
  }
}
