import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { SnowmanElement } from "../../core/levels/types";
import { snowballBoxes, snowballPositions } from "../../core/obstacles";
import { GROUND_Y } from "../../core/world";
import { ObstacleKeys, SNOWMAN_ART } from "../art/obstacles";
import { Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const SNOWBALL_RADIUS = 14;

export class SnowmanView implements ElementView {
  private readonly body: Phaser.GameObjects.Container;
  private readonly arm: Phaser.GameObjects.Rectangle;
  private readonly balls: Phaser.GameObjects.Image[] = [];
  private seconds = 0;
  private thrown = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly snowman: SnowmanElement,
    private readonly firstThrow: number,
  ) {
    const base = GROUND_Y;
    this.arm = scene.add.rectangle(-14, base - 62, 30, 4, 0x6b4a2e).setOrigin(1, 0.5);
    this.body = scene.add
      .container(snowman.x, 0, [
        this.arm,
        scene.add
          .image(0, base, ObstacleKeys.snowman)
          .setOrigin(0.5, SNOWMAN_ART.ground / SNOWMAN_ART.height),
      ])
      .setDepth(Depth.houses);
  }

  get right(): number {
    const balls = snowballPositions(this.snowman, this.seconds, this.firstThrow);
    return Math.max(this.snowman.x + 40, ...balls.map((ball) => ball.x + SNOWBALL_RADIUS));
  }

  update({ seconds }: FrameInfo): void {
    this.seconds = seconds;
    const positions = snowballPositions(this.snowman, seconds, this.firstThrow);
    const throws =
      seconds < this.firstThrow ? 0 : Math.floor((seconds - this.firstThrow) / this.snowman.interval) + 1;
    if (throws > this.thrown) {
      this.thrown = throws;
      this.scene.tweens.add({ targets: this.arm, angle: { from: -10, to: 60 }, duration: 160, yoyo: true });
    }
    while (this.balls.length < positions.length) {
      this.balls.push(this.scene.add.image(0, 0, ObstacleKeys.snowball).setDepth(Depth.clouds));
    }
    this.balls.forEach((ball, index) => {
      const position = positions[index];
      ball.setVisible(position !== undefined);
      if (position) ball.setPosition(position.x, position.y);
    });
  }

  hazards(): readonly Rect[] {
    return snowballBoxes(this.snowman, this.seconds, this.firstThrow);
  }

  hit(): void {
    return;
  }

  destroy(): void {
    this.body.destroy();
    for (const ball of this.balls) ball.destroy();
  }
}
