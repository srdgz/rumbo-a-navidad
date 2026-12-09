import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { CollectibleElement, CollectibleKind } from "../../core/levels/types";
import { collectibleBox } from "../../core/obstacles";
import { colors, Depth } from "../style";

export class CollectibleView {
  readonly box: Rect;
  private readonly view: Phaser.GameObjects.Container;

  constructor(
    scene: Phaser.Scene,
    readonly element: CollectibleElement,
  ) {
    this.box = collectibleBox(element);
    this.view = scene.add
      .container(element.x, element.y, drawings[element.kind](scene))
      .setDepth(Depth.collectibles);
    scene.tweens.add({
      targets: this.view,
      y: element.y - 8,
      duration: 700 + (element.x % 5) * 60,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    if (element.kind === "bell") {
      scene.tweens.add({
        targets: this.view,
        angle: { from: -14, to: 14 },
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  get right(): number {
    return this.box.x + this.box.width;
  }

  get kind(): CollectibleKind {
    return this.element.kind;
  }

  collect(): void {
    const scene = this.view.scene;
    scene.tweens.killTweensOf(this.view);
    scene.tweens.add({
      targets: this.view,
      y: this.view.y - 40,
      scale: 1.8,
      alpha: 0,
      duration: 350,
      ease: "Cubic.Out",
      onComplete: () => {
        this.view.destroy();
      },
    });
  }

  destroy(): void {
    this.view.destroy();
  }
}

type Drawing = (scene: Phaser.Scene) => Phaser.GameObjects.GameObject[];

const drawings: Record<CollectibleKind, Drawing> = {
  star: (scene) => [
    scene.add.star(0, 0, 5, 8, 20, colors.gold, 0.25).setScale(1.5),
    scene.add.star(0, 0, 5, 8, 18, colors.gold).setStrokeStyle(2, 0xfff2a8),
  ],
  cookie: (scene) => [
    scene.add.rectangle(14, 4, 16, 24, colors.snow).setStrokeStyle(2, 0xc5cfdd),
    scene.add.circle(-6, 2, 17, 0xc98b4b).setStrokeStyle(2, 0x8a5a2b),
    ...[
      [-12, -4],
      [-2, -8],
      [-4, 8],
      [-14, 8],
      [2, 2],
    ].map(([x = 0, y = 0]) => scene.add.circle(x, y, 2.6, 0x4a2c17)),
  ],
  giftbox: (scene) => [
    scene.add.circle(0, 0, 26, colors.snow, 0.2),
    scene.add.rectangle(0, 2, 28, 26, 0x3f7fd6).setStrokeStyle(2, 0x0b1d3a, 0.4),
    scene.add.rectangle(0, 2, 6, 26, colors.gold),
    scene.add.rectangle(0, 2, 28, 6, colors.gold),
    scene.add.ellipse(-6, -14, 12, 8, colors.gold),
    scene.add.ellipse(6, -14, 12, 8, colors.gold),
  ],
  bell: (scene) => [
    scene.add.circle(0, 0, 30, colors.gold, 0.25),
    scene.add.triangle(0, 0, -16, 16, 16, 16, 0, -20, colors.gold),
    scene.add.circle(0, -6, 13, colors.gold),
    scene.add.rectangle(0, 16, 38, 7, 0xf0b43c),
    scene.add.circle(0, 22, 5, 0xf0b43c),
    scene.add.circle(0, -22, 4, colors.red),
    scene.add.ellipse(-5, -8, 6, 12, 0xfff2a8),
  ],
};
