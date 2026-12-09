import * as Phaser from "phaser";
import { shrink, type Rect } from "../../core/geometry";
import { colors, Depth } from "../style";

const BOUNDS = { left: -50, top: -44, width: 231, height: 69 };
const HITBOX_FACTOR = 0.7;

export const GIFT_DROP_OFFSET_Y = 14;

export class Sleigh {
  readonly view: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    const reins = scene.add.rectangle(70, -2, 150, 3, 0xd9c08f);
    const backDeer = reindeer(scene, 100);
    const frontDeer = reindeer(scene, 150);
    const nose = scene.add.circle(178, -14, 5, 0xff3b3b);
    const glow = scene.add.circle(178, -14, 11, 0xff3b3b, 0.25);
    const sack = scene.add.ellipse(-30, -22, 34, 30, 0x6b4a2e);
    const body = scene.add.rectangle(0, 0, 90, 34, colors.red).setStrokeStyle(3, colors.gold);
    const front = scene.add.ellipse(44, -6, 22, 46, colors.red);
    const runner = scene.add.rectangle(0, 22, 104, 5, colors.gold);
    const santa = scene.add.circle(-6, -26, 16, colors.red);
    const face = scene.add.circle(2, -30, 8, 0xf6c9a8);
    const beard = scene.add.circle(2, -20, 9, colors.snow);
    const hat = scene.add.triangle(-6, -44, 0, 14, 22, 14, 6, 0, colors.red);
    const pompom = scene.add.circle(-2, -47, 4, colors.snow);

    this.view = scene.add
      .container(x, y, [
        reins,
        ...backDeer,
        ...frontDeer,
        glow,
        nose,
        sack,
        santa,
        face,
        beard,
        hat,
        pompom,
        body,
        front,
        runner,
      ])
      .setDepth(Depth.sleigh);

    scene.tweens.add({ targets: glow, alpha: 0.6, scale: 1.3, duration: 700, yoyo: true, repeat: -1 });
  }

  setPosition(x: number, y: number): void {
    this.view.setPosition(x, y);
  }

  setBlinking(blinking: boolean, timeMs: number): void {
    this.view.setAlpha(blinking && Math.floor(timeMs / 100) % 2 === 0 ? 0.3 : 1);
  }

  static hitbox(x: number, y: number): Rect {
    return shrink(
      { x: x + BOUNDS.left, y: y + BOUNDS.top, width: BOUNDS.width, height: BOUNDS.height },
      HITBOX_FACTOR,
    );
  }
}

function reindeer(scene: Phaser.Scene, x: number): Phaser.GameObjects.GameObject[] {
  return [
    scene.add.rectangle(x - 14, 10, 5, 16, colors.reindeer),
    scene.add.rectangle(x + 14, 10, 5, 16, colors.reindeer),
    scene.add.ellipse(x, -4, 48, 24, colors.reindeer),
    scene.add.ellipse(x + 24, -16, 18, 16, colors.reindeer),
    scene.add.rectangle(x + 20, -28, 3, 12, 0xd9c08f),
    scene.add.rectangle(x + 27, -29, 3, 10, 0xd9c08f),
  ];
}
