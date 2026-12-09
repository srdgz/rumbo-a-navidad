import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { BirdElement } from "../../core/levels/types";
import { birdBoxes, birdPositions } from "../../core/obstacles";
import { Depth } from "../style";
import type { ElementView, FrameInfo } from "./ElementView";

const FEATHERS = 0xe8edf5;
const WING = 0xc5cfdd;
const BEAK = 0xff9f43;

export class BirdView implements ElementView {
  private readonly birds: Phaser.GameObjects.Container[];
  private seconds = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly bird: BirdElement,
  ) {
    this.birds = birdPositions(bird, 0).map((position, index) => {
      const wing = scene.add.triangle(4, -4, 0, 0, 26, 0, 10, -22, WING);
      const container = scene.add
        .container(position.x, position.y, [
          scene.add.ellipse(0, 0, 44, 22, FEATHERS),
          scene.add.circle(-20, -6, 10, FEATHERS),
          scene.add.triangle(-33, -6, 0, 0, 10, -4, 10, 4, BEAK),
          scene.add.circle(-23, -9, 2.5, 0x1b2333),
          scene.add.triangle(22, 0, 0, 0, 14, -8, 14, 8, WING),
          wing,
        ])
        .setDepth(Depth.clouds);
      scene.tweens.add({
        targets: wing,
        scaleY: -0.6,
        duration: 220,
        yoyo: true,
        repeat: -1,
        delay: index * 90,
        ease: "Sine.InOut",
      });
      return container;
    });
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
