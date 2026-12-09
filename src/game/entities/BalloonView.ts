import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { BalloonElement } from "../../core/levels/types";
import { balloonBox, balloonPosition } from "../../core/obstacles";
import { BALLOON_COLORS, ObstacleKeys } from "../art/obstacles";
import { Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

export class BalloonView implements ElementView {
  private readonly view: Phaser.GameObjects.Image;
  private seconds = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly balloon: BalloonElement,
  ) {
    this.view = scene.add
      .image(balloon.x, balloon.y, ObstacleKeys.balloon, Math.abs(Math.round(balloon.x)) % BALLOON_COLORS)
      .setOrigin(0.5, 0.48)
      .setDepth(Depth.clouds);
  }

  get right(): number {
    return balloonPosition(this.balloon, this.seconds).x + 50;
  }

  update({ seconds }: FrameInfo): void {
    this.seconds = seconds;
    const position = balloonPosition(this.balloon, seconds);
    this.view.setPosition(position.x, position.y);
  }

  hazards(): readonly Rect[] {
    return [balloonBox(this.balloon, this.seconds)];
  }

  hit(): void {
    this.view.scene.tweens.add({ targets: this.view, angle: 12, duration: 120, yoyo: true, repeat: 1 });
  }

  destroy(): void {
    this.view.destroy();
  }
}
