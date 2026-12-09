import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { PlaneElement } from "../../core/levels/types";
import { planeBox, planePosition, PLANE_WARNING_SECONDS } from "../../core/obstacles";
import { GAME_WIDTH } from "../../core/world";
import { texts } from "../../texts";
import { colors, Depth, textStyle } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const ENTRY_MARGIN = 120;

export class PlaneView implements ElementView {
  private readonly warning: Phaser.GameObjects.Container;
  private readonly plane: Phaser.GameObjects.Container;
  private startX: number | null = null;
  private x = Number.POSITIVE_INFINITY;

  constructor(
    scene: Phaser.Scene,
    private readonly element: PlaneElement,
  ) {
    this.warning = scene.add
      .container(GAME_WIDTH - 50, element.y, [
        scene.add.circle(0, 0, 30, colors.red).setStrokeStyle(4, colors.gold),
        scene.add.text(0, 0, texts.popups.warning, textStyle(38)).setOrigin(0.5),
      ])
      .setScrollFactor(0)
      .setDepth(Depth.warnings);
    scene.tweens.add({ targets: this.warning, scale: 1.2, duration: 250, yoyo: true, repeat: -1 });

    const blink = scene.add.circle(-80, -4, 5, 0xff4d4d);
    this.plane = scene.add
      .container(0, element.y, [
        scene.add.triangle(60, -14, 0, 0, 34, 0, 34, -36, 0xc5cfdd),
        scene.add.ellipse(0, 0, 170, 40, colors.snow),
        scene.add.rectangle(10, 2, 150, 6, colors.red),
        scene.add.triangle(-2, 14, 0, 0, 50, 0, 36, 34, 0xc5cfdd),
        scene.add.ellipse(-64, -6, 26, 16, 0x6fa8dc),
        ...[-36, -14, 8, 30].map((wx) => scene.add.circle(wx, -6, 4, 0x6fa8dc)),
        blink,
      ])
      .setDepth(Depth.clouds)
      .setVisible(false);
    scene.tweens.add({ targets: blink, alpha: 0.1, duration: 300, yoyo: true, repeat: -1 });
  }

  get right(): number {
    return this.x + 100;
  }

  update({ seconds, distance }: FrameInfo): void {
    if (seconds < PLANE_WARNING_SECONDS) return;
    if (this.startX === null) {
      this.startX = distance + GAME_WIDTH + ENTRY_MARGIN;
      this.warning.setVisible(false);
      this.plane.setVisible(true);
    }
    this.x = planePosition(this.startX, this.element.y, seconds - PLANE_WARNING_SECONDS).x;
    this.plane.setX(this.x);
  }

  hazards(): readonly Rect[] {
    if (this.startX === null) return [];
    return [planeBox({ x: this.x, y: this.element.y })];
  }

  hit(): void {
    return;
  }

  destroy(): void {
    this.warning.destroy();
    this.plane.destroy();
  }
}
