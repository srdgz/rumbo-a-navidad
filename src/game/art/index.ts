import type * as Phaser from "phaser";
import { themes } from "../style";
import { farTexture, groundTexture, moonTexture, nearTexture } from "./backdrops";
import { characterTextures, CharacterKeys } from "./characters";
import { itemTextures } from "./items";
import { ObstacleKeys, obstacleTextures } from "./obstacles";
import type { ArtTexture } from "./svg";
import { uiTextures } from "./ui";

export const Animations = {
  gallop: "anim-gallop",
  flap: "anim-flap",
} as const;

export function staticArt(): ArtTexture[] {
  const backdrops = Object.values(themes).flatMap((theme) => [
    farTexture(theme.farShape, theme.far),
    nearTexture(theme.nearShape, theme.near),
  ]);
  const unique = new Map<string, ArtTexture>();
  for (const texture of [
    ...characterTextures(),
    ...itemTextures(),
    ...uiTextures(),
    ...obstacleTextures(),
    groundTexture(),
    moonTexture(),
    ...backdrops,
  ]) {
    unique.set(texture.key, texture);
  }
  return [...unique.values()];
}

export function createAnimations(scene: Phaser.Scene): void {
  if (!scene.anims.exists(Animations.gallop)) {
    scene.anims.create({
      key: Animations.gallop,
      frames: scene.anims.generateFrameNumbers(CharacterKeys.reindeer, { start: 0, end: 3 }),
      frameRate: 11,
      repeat: -1,
    });
  }
  if (!scene.anims.exists(Animations.flap)) {
    scene.anims.create({
      key: Animations.flap,
      frames: scene.anims.generateFrameNumbers(ObstacleKeys.bird, { start: 0, end: 1 }),
      frameRate: 7,
      repeat: -1,
    });
  }
}
