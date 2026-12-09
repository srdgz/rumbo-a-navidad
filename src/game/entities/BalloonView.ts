import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { BalloonElement } from "../../core/levels/types";
import { balloonBox, balloonPosition } from "../../core/obstacles";
import { colors, Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const ENVELOPES = [
  [colors.red, colors.gold],
  [0x3f7fd6, colors.snow],
  [colors.green, colors.gold],
] as const;

export class BalloonView implements ElementView {
  private readonly view: Phaser.GameObjects.Container;
  private seconds = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly balloon: BalloonElement,
  ) {
    const [main, stripe] = ENVELOPES[Math.abs(balloon.x) % ENVELOPES.length] ?? ENVELOPES[0];
    const ropes = scene.add.graphics();
    ropes.lineStyle(2, 0xd9c08f).lineBetween(-18, 26, -10, 50).lineBetween(18, 26, 10, 50);
    this.view = scene.add
      .container(balloon.x, balloon.y, [
        ropes,
        scene.add.ellipse(0, -14, 70, 80, main),
        scene.add.ellipse(0, -14, 26, 80, stripe),
        scene.add.ellipse(-14, -34, 14, 22, colors.snow, 0.35),
        scene.add.rectangle(0, 55, 24, 16, 0x8a5a3b).setStrokeStyle(2, 0x5b3a2a),
      ])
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
