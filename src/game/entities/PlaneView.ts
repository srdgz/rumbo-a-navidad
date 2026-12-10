import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { PlaneElement } from "../../core/levels/types";
import { planeBox, planePosition, PLANE_WARNING_SECONDS } from "../../core/obstacles";
import { GAME_WIDTH } from "../../core/world";
import { texts } from "../../texts";
import { ObstacleKeys } from "../art/obstacles";
import { candy, Depth, titleStyle } from "../style";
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
        scene.add.circle(0, 5, 30, candy.ink),
        scene.add.circle(0, 0, 30, candy.pink).setStrokeStyle(5, candy.ink),
        scene.add.text(0, -2, texts.popups.warning, titleStyle(38)).setOrigin(0.5),
      ])
      .setScrollFactor(0)
      .setDepth(Depth.warnings);
    scene.tweens.add({ targets: this.warning, scale: 1.2, duration: 250, yoyo: true, repeat: -1 });

    const blink = scene.add.circle(86, -34, 5, 0xff4d63).setStrokeStyle(2, candy.ink);
    this.plane = scene.add
      .container(0, element.y, [scene.add.image(0, 0, ObstacleKeys.plane).setOrigin(0.5, 0.56), blink])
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
