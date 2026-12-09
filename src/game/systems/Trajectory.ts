import type * as Phaser from "phaser";
import type { GiftPrediction } from "../../core/gift";
import { colors, Depth } from "../style";

export class Trajectory {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(Depth.trajectory);
  }

  draw({ path, outcome }: GiftPrediction): void {
    const g = this.graphics;
    g.clear();
    g.fillStyle(colors.snow, 0.75);
    for (let i = 4; i < path.length - 1; i += 4) {
      const point = path[i];
      if (point) g.fillCircle(point.x, point.y, 3);
    }
    if (outcome.type === "delivered") {
      g.lineStyle(4, colors.gold, 1).strokeCircle(outcome.x, outcome.y - 4, 14);
    } else if (outcome.type === "missed") {
      g.lineStyle(4, colors.snow, 0.8);
      g.lineBetween(outcome.x - 9, outcome.y - 9, outcome.x + 9, outcome.y + 9);
      g.lineBetween(outcome.x - 9, outcome.y + 9, outcome.x + 9, outcome.y - 9);
    }
  }

  hide(): void {
    this.graphics.clear();
  }
}
