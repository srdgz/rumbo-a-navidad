import type * as Phaser from "phaser";
import { colors } from "../style";

const EMPTY = 0x2c3e66;
const EMPTY_EDGE = 0x4a5f8f;

export function drawHeart(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  full: boolean,
): void {
  g.fillStyle(full ? 0xff4d6d : 0x3a4a6b, 1);
  g.fillCircle(x - r * 0.5, y - r * 0.2, r * 0.58);
  g.fillCircle(x + r * 0.5, y - r * 0.2, r * 0.58);
  g.fillTriangle(x - r * 1.05, y, x + r * 1.05, y, x, y + r * 1.05);
}

export function drawGiftIcon(g: Phaser.GameObjects.Graphics, x: number, y: number, scale: number): void {
  const s = 26 * scale;
  g.fillStyle(colors.green).fillRect(x - s / 2, y - s / 2, s, s);
  g.fillStyle(colors.gold).fillRect(x - s * 0.1, y - s / 2, s * 0.2, s);
  g.fillStyle(colors.gold).fillRect(x - s / 2, y - s * 0.1, s, s * 0.2);
  g.fillStyle(colors.gold).fillEllipse(x - s * 0.2, y - s * 0.62, s * 0.4, s * 0.28);
  g.fillStyle(colors.gold).fillEllipse(x + s * 0.2, y - s * 0.62, s * 0.4, s * 0.28);
}

export function starIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  filled: boolean,
): Phaser.GameObjects.Star {
  return scene.add
    .star(x, y, 5, size * 0.45, size, filled ? colors.gold : EMPTY)
    .setStrokeStyle(Math.max(2, size / 10), filled ? 0xfff2a8 : EMPTY_EDGE);
}

export function bellIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  found: boolean,
): Phaser.GameObjects.Container {
  const color = found ? colors.gold : EMPTY;
  const rim = found ? 0xf0b43c : EMPTY_EDGE;
  const s = size / 15;
  return scene.add.container(x, y, [
    scene.add.triangle(0, 0, -12 * s, 12 * s, 12 * s, 12 * s, 0, -15 * s, color),
    scene.add.circle(0, -4 * s, 10 * s, color),
    scene.add.rectangle(0, 12 * s, 28 * s, 5 * s, rim),
    scene.add.circle(0, 16 * s, 4 * s, rim),
  ]);
}

export function lockIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
): Phaser.GameObjects.Container {
  const s = size / 20;
  const shackle = scene.add.graphics();
  shackle
    .lineStyle(5 * s, 0xc5cfdd)
    .beginPath()
    .arc(0, -6 * s, 9 * s, Math.PI, 0, false)
    .strokePath();
  return scene.add.container(x, y, [
    shackle,
    scene.add.rectangle(0, 6 * s, 26 * s, 20 * s, 0xc5cfdd),
    scene.add.circle(0, 5 * s, 3 * s, 0x2c3e66),
  ]);
}
