import type * as Phaser from "phaser";
import { ItemKeys } from "../art/items";
import { Depth } from "../style";

const CONFETTI = [0xff4d63, 0xffd54a, 0x5fe0c8, 0xff7eb3, 0xb69cff, 0xfff6e9];

function burst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  key: string,
  count: number,
  config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig,
  depth: number = Depth.popups,
): void {
  const emitter = scene.add.particles(x, y, key, { ...config, emitting: false }).setDepth(depth);
  emitter.explode(count);
  const lifespan = typeof config.lifespan === "number" ? config.lifespan : 1200;
  scene.time.delayedCall(lifespan + 100, () => {
    emitter.destroy();
  });
}

export function sparkles(scene: Phaser.Scene, x: number, y: number, tint = 0xffd54a): void {
  burst(scene, x, y, ItemKeys.sparkle, 10, {
    speed: { min: 60, max: 200 },
    scale: { start: 0.8, end: 0 },
    rotate: { min: 0, max: 180 },
    lifespan: 600,
    tint,
    blendMode: "ADD",
  });
}

export function snowPuff(scene: Phaser.Scene, x: number, y: number, count = 10): void {
  burst(
    scene,
    x,
    y,
    ItemKeys.puff,
    count,
    {
      speed: { min: 40, max: 160 },
      angle: { min: 180, max: 360 },
      scale: { start: 0.9, end: 0.2 },
      alpha: { start: 0.9, end: 0 },
      gravityY: 160,
      lifespan: 700,
    },
    Depth.gifts,
  );
}

export function confetti(scene: Phaser.Scene, x: number, y: number, count = 60): void {
  burst(scene, x, y, ItemKeys.confetti, count, {
    speed: { min: 200, max: 520 },
    angle: { min: 200, max: 340 },
    gravityY: 520,
    rotate: { start: 0, end: 720 },
    scale: { min: 0.8, max: 1.6 },
    lifespan: 2200,
    tint: CONFETTI,
  });
}

export function goldenTrail(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Container,
): Phaser.GameObjects.Particles.ParticleEmitter {
  return scene.add
    .particles(0, 0, ItemKeys.sparkle, {
      follow: target,
      followOffset: { x: -48, y: 12 },
      speedX: { min: -90, max: -30 },
      speedY: { min: -30, max: 30 },
      scale: { start: 0.55, end: 0 },
      rotate: { min: 0, max: 180 },
      lifespan: 700,
      frequency: 45,
      tint: [0xffd54a, 0xffe9a8, 0xff9cc6],
      blendMode: "ADD",
    })
    .setDepth(Depth.sleigh - 1);
}

export { CONFETTI };
