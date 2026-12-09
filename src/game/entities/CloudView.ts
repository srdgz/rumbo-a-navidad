import * as Phaser from "phaser";
import { shrink, type Rect } from "../../core/geometry";
import { colors, Depth } from "../style";

const WIDTH = 180;
const HEIGHT = 90;

export class CloudView {
  private readonly view: Phaser.GameObjects.Container;

  constructor(
    scene: Phaser.Scene,
    readonly x: number,
    readonly y: number,
  ) {
    this.view = scene.add
      .container(x, y, [
        scene.add.ellipse(-48, 12, 92, 58, colors.cloud),
        scene.add.ellipse(46, 12, 96, 60, colors.cloud),
        scene.add.ellipse(0, -6, 110, 82, colors.cloud),
        scene.add.ellipse(-8, -20, 60, 34, colors.cloudLight),
        scene.add.ellipse(40, -2, 44, 24, colors.cloudLight),
        scene.add.rectangle(0, 30, 160, 14, colors.cloud),
      ])
      .setDepth(Depth.clouds);
    scene.tweens.add({
      targets: this.view,
      scaleX: 1.03,
      scaleY: 0.97,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
  }

  get right(): number {
    return this.x + WIDTH / 2;
  }

  hitbox(): Rect {
    return shrink({ x: this.x - WIDTH / 2, y: this.y - HEIGHT / 2, width: WIDTH, height: HEIGHT }, 0.7);
  }

  bump(): void {
    this.view.scene.tweens.add({ targets: this.view, x: this.x + 12, duration: 80, yoyo: true, repeat: 2 });
  }

  destroy(): void {
    this.view.destroy();
  }
}
