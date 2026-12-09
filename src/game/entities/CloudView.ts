import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { CloudElement } from "../../core/levels/types";
import { cloudBox, CLOUD_SIZE, STORM_SIZE } from "../../core/obstacles";
import { colors, Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const STORM_BODY = 0x343b58;
const STORM_LIGHT = 0x4a5274;
const LIGHTNING_PERIOD = 3.2;
const LIGHTNING_SECONDS = 0.35;

export class CloudView implements ElementView {
  private readonly view: Phaser.GameObjects.Container;
  private readonly bolt: Phaser.GameObjects.Graphics | null = null;
  private readonly box: Rect;
  private readonly phase: number;

  constructor(
    scene: Phaser.Scene,
    private readonly cloud: CloudElement,
  ) {
    const storm = cloud.kind === "storm";
    const scale = storm ? STORM_SIZE.width / CLOUD_SIZE.width : 1;
    const body = storm ? STORM_BODY : colors.cloud;
    const light = storm ? STORM_LIGHT : colors.cloudLight;
    const parts: Phaser.GameObjects.GameObject[] = [];

    if (storm) {
      const bolt = scene.add.graphics();
      bolt.lineStyle(7, 0xfff2a8, 0.9);
      bolt.lineBetween(6, 38, -8, 80);
      bolt.lineBetween(-8, 80, 12, 82);
      bolt.lineBetween(12, 82, -10, 128);
      bolt.setAlpha(0);
      this.bolt = bolt;
      parts.push(bolt);
    }

    parts.push(
      scene.add.ellipse(-48, 12, 92, 58, body),
      scene.add.ellipse(46, 12, 96, 60, body),
      scene.add.ellipse(0, -6, 110, 82, body),
      scene.add.ellipse(-8, -20, 60, 34, light),
      scene.add.ellipse(40, -2, 44, 24, light),
      scene.add.rectangle(0, 30, 160, 14, body),
    );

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
