import type * as Phaser from "phaser";
import { ItemKeys } from "../art/items";
import { UiKeys } from "../art/ui";

const BELL_SIZE = 26;

function icon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  key: string,
  size: number,
): Phaser.GameObjects.Image {
  return scene.add.image(x, y, key).setDisplaySize(size, size);
}

export function heartIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  full: boolean,
): Phaser.GameObjects.Image {
  return icon(scene, x, y, full ? UiKeys.heart : UiKeys.heartEmpty, size);
}

export function giftIcon(scene: Phaser.Scene, x: number, y: number, size: number): Phaser.GameObjects.Image {
  return icon(scene, x, y, UiKeys.gift, size);
}

export function starIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  filled: boolean,
): Phaser.GameObjects.Image {
  return icon(scene, x, y, filled ? UiKeys.star : UiKeys.starEmpty, size * 2.3);
}

export function bellIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  found: boolean,
): Phaser.GameObjects.Image {
  return scene.add.image(x, y, found ? ItemKeys.bell : ItemKeys.bellMissing).setScale(size / BELL_SIZE);
}

export function lockIcon(scene: Phaser.Scene, x: number, y: number, size: number): Phaser.GameObjects.Image {
  return icon(scene, x, y, UiKeys.lock, size * 1.9);
}

export function heartTexture(full: boolean): string {
  return full ? UiKeys.heart : UiKeys.heartEmpty;
}
