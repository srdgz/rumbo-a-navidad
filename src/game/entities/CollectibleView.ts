import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { CollectibleElement, CollectibleKind } from "../../core/levels/types";
import { collectibleBox } from "../../core/obstacles";
import { ItemKeys } from "../art/items";
import { Depth } from "../style";

export class CollectibleView {
  readonly box: Rect;
  private readonly view: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    readonly element: CollectibleElement,
  ) {
    this.box = collectibleBox(element);
    const { key, scale } = art[element.kind];
    this.view = scene.add.image(element.x, element.y, key).setScale(scale).setDepth(Depth.collectibles);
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
      scale: this.view.scale * 1.8,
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

const art: Record<CollectibleKind, { key: string; scale: number }> = {
  star: { key: ItemKeys.star, scale: 0.72 },
  cookie: { key: ItemKeys.cookie, scale: 0.85 },
  giftbox: { key: ItemKeys.giftbox, scale: 0.85 },
  bell: { key: ItemKeys.bell, scale: 0.9 },
};
