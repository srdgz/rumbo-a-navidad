import type * as Phaser from "phaser";
import { GIFT_WRAPS, ItemKeys } from "../art/items";
import { Depth } from "../style";

let nextWrap = 0;

export class GiftView {
  private readonly view: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.view = scene.add.image(x, y, ItemKeys.gift, nextWrap % GIFT_WRAPS).setDepth(Depth.gifts);
    nextWrap += 1;
    this.view.setRotation(-0.2);
  }

  update(x: number, y: number, dt: number): void {
    this.view.setPosition(x, y);
    this.view.rotation += dt * 1.6;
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
