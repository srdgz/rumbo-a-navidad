import * as Phaser from "phaser";
import { colors, Depth } from "../style";

const wraps = [colors.red, colors.green, 0x3f7fd6, 0x9b59b6] as const;
let nextWrap = 0;

export class GiftView {
  private readonly view: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    const wrap = wraps[nextWrap % wraps.length] ?? colors.red;
    nextWrap += 1;
    this.view = scene.add
      .container(x, y, [
        scene.add.rectangle(0, 0, 24, 24, wrap).setStrokeStyle(2, 0x0b1d3a, 0.4),
        scene.add.rectangle(0, 0, 5, 24, colors.gold),
        scene.add.rectangle(0, 0, 24, 5, colors.gold),
        scene.add.ellipse(-5, -14, 10, 7, colors.gold),
        scene.add.ellipse(5, -14, 10, 7, colors.gold),
      ])
      .setDepth(Depth.gifts);
  }

  update(x: number, y: number, dt: number): void {
    this.view.setPosition(x, y);
    this.view.rotation += dt * 2.5;
  }

  sinkInto(x: number, y: number): void {
    const scene = this.view.scene;
    this.view.setRotation(0);
    scene.tweens.add({
      targets: this.view,
      x,
      y: y + 18,
      scale: 0.2,
      duration: 220,
      ease: "Quad.In",
      onComplete: () => {
        this.view.destroy();
      },
    });
  }

  splat(): void {
    const scene = this.view.scene;
    scene.tweens.add({
      targets: this.view,
      y: this.view.y - 18,
      angle: this.view.angle + 90,
      alpha: 0,
      duration: 420,
      ease: "Quad.Out",
      onComplete: () => {
        this.view.destroy();
      },
    });
  }

  destroy(): void {
    this.view.destroy();
  }
}
