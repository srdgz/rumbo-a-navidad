import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { BirdElement } from "../../core/levels/types";
import { birdBoxes, birdPositions } from "../../core/obstacles";
import { Animations } from "../art";
import { ObstacleKeys } from "../art/obstacles";
import { Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

export class BirdView implements ElementView {
  private readonly birds: Phaser.GameObjects.Sprite[];
  private seconds = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly bird: BirdElement,
  ) {
    this.birds = birdPositions(bird, 0).map((position, index) =>
      scene.add
        .sprite(position.x, position.y, ObstacleKeys.bird, 0)
        .setOrigin(0.45, 0.55)
        .setDepth(Depth.clouds)
        .play({ key: Animations.flap, startFrame: index % 2 }),
    );
  }

  get right(): number {
    const positions = birdPositions(this.bird, this.seconds);
    return Math.max(...positions.map((position) => position.x)) + 40;
  }

  update({ seconds }: FrameInfo): void {
    this.seconds = seconds;
    birdPositions(this.bird, seconds).forEach((position, index) => {
      this.birds[index]?.setPosition(position.x, position.y);
    });
  }

  hazards(): readonly Rect[] {
    return birdBoxes(this.bird, this.seconds);
  }

  hit(): void {
    for (const bird of this.birds) {
      bird.scene.tweens.add({ targets: bird, angle: 360, duration: 400 });
    }
  }

  destroy(): void {
    for (const bird of this.birds) bird.destroy();
  }
}
