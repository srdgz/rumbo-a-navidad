import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { CloudElement } from "../../core/levels/types";
import { cloudBox, CLOUD_SIZE, STORM_SIZE } from "../../core/obstacles";
import { ObstacleKeys } from "../art/obstacles";
import { Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const ART_SCALE = 0.95;
const LIGHTNING_PERIOD = 3.2;
const LIGHTNING_SECONDS = 0.35;

export class CloudView implements ElementView {
  private readonly view: Phaser.GameObjects.Container;
  private readonly bolt: Phaser.GameObjects.Image | null = null;
  private readonly box: Rect;
  private readonly phase: number;

  constructor(
    scene: Phaser.Scene,
    private readonly cloud: CloudElement,
  ) {
    const storm = cloud.kind === "storm";
    const scale = (storm ? STORM_SIZE.width / CLOUD_SIZE.width : 1) * ART_SCALE;
    const parts: Phaser.GameObjects.GameObject[] = [];

    if (storm) {
      const bolt = scene.add.image(0, 38, ObstacleKeys.bolt).setOrigin(0.5, 0).setAlpha(0);
      this.bolt = bolt;
      parts.push(bolt);
    }

    parts.push(scene.add.image(0, 0, storm ? ObstacleKeys.storm : ObstacleKeys.cloud).setOrigin(0.5, 0.55));

    this.view = scene.add.container(cloud.x, cloud.y, parts).setDepth(Depth.clouds).setScale(scale);
    this.box = cloudBox(cloud);
    this.phase = (cloud.x % 7) / 7;
    scene.tweens.add({
      targets: this.view,
      scaleX: scale * 1.03,
      scaleY: scale * 0.97,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
  }

  get right(): number {
    return this.box.x + this.box.width + 40;
  }

  update({ seconds }: FrameInfo): void {
    if (!this.bolt) return;
    const t = (seconds / LIGHTNING_PERIOD + this.phase) % 1;
    const flash = t * LIGHTNING_PERIOD < LIGHTNING_SECONDS;
    this.bolt.setAlpha(flash ? 1 : 0);
    this.view.setAlpha(flash ? 1 : 0.92);
  }

  hazards(): readonly Rect[] {
    return [this.box];
  }

  hit(): void {
    this.view.scene.tweens.add({
      targets: this.view,
      x: this.cloud.x + 12,
      duration: 80,
      yoyo: true,
      repeat: 2,
    });
  }

  destroy(): void {
    this.view.destroy();
  }
}
