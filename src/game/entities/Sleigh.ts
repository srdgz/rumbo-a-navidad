import type * as Phaser from "phaser";
import { Animations } from "../art";
import { CharacterKeys, REINDEER_NOSE, SantaFrame } from "../art/characters";
import { candy, Depth } from "../style";
import { goldenTrail } from "../systems/fx";

const BACK_PAIR = { x: 66, y: -40 } as const;
const FRONT_PAIR = { x: 112, y: -40 } as const;
const FAR_OFFSET = { x: 7, y: -5 } as const;
const FAR_TINT = 0xb4a6b8;
const HAND = { x: 42, y: -6 } as const;
const HARNESS = { x: 48, y: 39 } as const;

export class Sleigh {
  readonly view: Phaser.GameObjects.Container;
  private readonly santa: Phaser.GameObjects.Sprite;
  private readonly reindeer: Phaser.GameObjects.Sprite[] = [];
  private readonly scene: Phaser.Scene;
  private poseTimer: Phaser.Time.TimerEvent | null = null;
  private scared = false;

  constructor(scene: Phaser.Scene, x: number, y: number, golden = false) {
    this.scene = scene;
    const deer = (pair: { x: number; y: number }, farther: boolean, startFrame: number) => {
      const sprite = scene.add
        .sprite(
          pair.x + (farther ? FAR_OFFSET.x : 0),
          pair.y + (farther ? FAR_OFFSET.y : 0),
          CharacterKeys.reindeer,
          0,
        )
        .setOrigin(0, 0);
      if (farther) sprite.setTint(FAR_TINT);
      sprite.play({ key: Animations.gallop, startFrame });
      this.reindeer.push(sprite);
      return sprite;
    };

    const reins = scene.add.graphics();
    reins.lineStyle(3, candy.yellowDark);
    reins.lineBetween(HAND.x, HAND.y, BACK_PAIR.x + HARNESS.x, BACK_PAIR.y + HARNESS.y);
    reins.lineBetween(
      BACK_PAIR.x + HARNESS.x,
      BACK_PAIR.y + HARNESS.y,
      FRONT_PAIR.x + HARNESS.x,
      FRONT_PAIR.y + HARNESS.y,
    );

    const noseX = FRONT_PAIR.x + REINDEER_NOSE.x;
    const noseY = FRONT_PAIR.y + REINDEER_NOSE.y;
    const glow = scene.add.circle(noseX, noseY, 11, 0xff3b3b, 0.3);
    const nose = scene.add.circle(noseX, noseY, 4.5, 0xff3b4e).setStrokeStyle(2, candy.ink);

    this.santa = scene.add.sprite(-20, -64, CharacterKeys.santa, SantaFrame.normal).setOrigin(0, 0);

    this.view = scene.add
      .container(x, y, [
        deer(FRONT_PAIR, true, 2),
        deer(BACK_PAIR, true, 1),
        reins,
        deer(BACK_PAIR, false, 3),
        deer(FRONT_PAIR, false, 0),
        glow,
        nose,
        scene.add.image(-62, -50, CharacterKeys.sack).setOrigin(0, 0),
        this.santa,
        scene.add.image(-56, -54, golden ? CharacterKeys.sleighGold : CharacterKeys.sleigh).setOrigin(0, 0),
      ])
      .setDepth(Depth.sleigh);
    if (golden) goldenTrail(scene, this.view);

    scene.tweens.add({ targets: glow, alpha: 0.7, scale: 1.4, duration: 700, yoyo: true, repeat: -1 });
  }

  setPosition(x: number, y: number): void {
    this.view.setPosition(x, y);
  }

  setBlinking(blinking: boolean, timeMs: number): void {
    this.view.setAlpha(blinking && Math.floor(timeMs / 100) % 2 === 0 ? 0.3 : 1);
  }

  wave(): void {
    if (this.scared) return;
    this.setPose(SantaFrame.wave, 700);
  }

  scare(forever = false): void {
    if (forever) {
      this.scared = true;
      this.poseTimer?.remove();
      this.santa.setFrame(SantaFrame.scared);
      for (const sprite of this.reindeer) sprite.anims.pause();
      return;
    }
    this.setPose(SantaFrame.scared, 800);
  }

  private setPose(frame: number, ms: number): void {
    this.poseTimer?.remove();
    this.santa.setFrame(frame);
    this.poseTimer = this.scene.time.delayedCall(ms, () => {
      if (!this.scared) this.santa.setFrame(SantaFrame.normal);
    });
  }
}
