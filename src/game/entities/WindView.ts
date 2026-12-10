import * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { WindElement } from "../../core/levels/types";
import { SLEIGH_MAX_Y, SLEIGH_MIN_Y } from "../../core/world";
import { candy, Depth } from "../style";
import type { ElementView } from "./ElementView";

const SPACING = 170;
const SWIRL_STROKES = [
  [9, candy.ink, 0.35],
  [5, candy.mintLight, 0.85],
] as const;

export class WindView implements ElementView {
  private readonly swirls: Phaser.GameObjects.Graphics[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly wind: WindElement,
  ) {
    const random = new Phaser.Math.RandomDataGenerator([String(wind.x)]);
    const direction = Math.sign(wind.gust) || 1;
    const fall = Math.sign(wind.push);
    for (let x = wind.x + 60; x < wind.x + wind.length - 60; x += SPACING) {
      const y = random.between(SLEIGH_MIN_Y - 40, SLEIGH_MAX_Y + 40);
      const swirl = scene.add.graphics({ x, y }).setDepth(Depth.wind);
      for (const [width, color, alpha] of SWIRL_STROKES) {
        swirl.lineStyle(width, color, alpha);
        swirl.beginPath();
        swirl.arc(0, 0, 16, Math.PI * 0.2, Math.PI * 1.7, false);
        swirl.strokePath();
        swirl.lineBetween(-60 * direction, 16, 10 * direction, 16);
        swirl.lineBetween(-80 * direction, 30, -10 * direction, 30);
      }
      this.swirls.push(swirl);
      scene.tweens.add({
        targets: swirl,
        x: x + 50 * direction,
        y: y + 30 * fall,
        alpha: { from: 0.9, to: 0.3 },
        duration: random.between(900, 1400),
        yoyo: true,
        repeat: -1,
        ease: "Sine.InOut",
      });
      scene.tweens.add({ targets: swirl, angle: 360 * direction, duration: 1600, repeat: -1 });
    }
  }

  get right(): number {
    return this.wind.x + this.wind.length + 100;
  }

  update(): void {
    return;
  }

  hazards(): readonly Rect[] {
    return [];
  }

  hit(): void {
    return;
  }

  destroy(): void {
    for (const swirl of this.swirls) swirl.destroy();
  }
}
