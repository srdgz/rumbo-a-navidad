import type * as Phaser from "phaser";
import { ink, TITLE_FONT } from "../style";

const RESOLUTION = 2;
const LETTER_TOP = "#ff8a9c";
const LETTER_BOTTOM = "#e8274a";
const EDGE = ink;
const SNOW = "#ffffff";
const SNOW_SHADE = "rgba(170, 200, 235, 0.55)";
const SNOW_DEPTH = 0.2;
const COLUMN_STEP = 6;
const DRIP_CHANCE = 0.07;

export function snowTitle(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
): Phaser.GameObjects.Image {
  const key = `snow-title-${text}-${String(size)}`;
  if (!scene.textures.exists(key)) drawSnowTitle(scene, key, text, size * RESOLUTION);
  return scene.add.image(x, y, key).setScale(1 / RESOLUTION);
}

function drawSnowTitle(scene: Phaser.Scene, key: string, text: string, px: number): void {
  const font = `${String(px)}px "${TITLE_FONT}"`;
  const layer = document.createElement("canvas");
  const paint = layer.getContext("2d", { willReadFrequently: true });
  if (!paint) return;
  paint.font = font;
  const width = Math.ceil(paint.measureText(text).width + px * 0.5);
  const height = Math.ceil(px * 1.55);
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  layer.width = width;
  layer.height = height;
  const x = width / 2;
  const baseline = px * 1.15;
  const cap = px * SNOW_DEPTH;

  paint.font = font;
  paint.textAlign = "center";
  paint.fillStyle = SNOW;
  paint.fillText(text, x, baseline);
  const alpha = paint.getImageData(0, 0, width, height).data;

  paint.globalCompositeOperation = "source-atop";
  const gradient = paint.createLinearGradient(0, baseline - px, 0, baseline);
  gradient.addColorStop(0, LETTER_TOP);
  gradient.addColorStop(1, LETTER_BOTTOM);
  paint.fillStyle = gradient;
  paint.fillText(text, x, baseline + cap);

  const unit = px / 84;
  const random = seeded(text.length * 7919 + Math.round(px));
  for (let column = 2; column < width - 2; column += COLUMN_STEP * unit) {
    const top = topOf(alpha, width, height, Math.round(column));
    if (top === null) continue;
    const radius = (4 + random() * 4) * unit;
    paint.fillStyle = SNOW;
    paint.beginPath();
    paint.arc(column, top + cap - 2 * unit, radius, 0, Math.PI * 2);
    paint.fill();
    if (random() < DRIP_CHANCE) {
      paint.beginPath();
      paint.ellipse(column, top + cap + 7 * unit, 4 * unit, 9 * unit, 0, 0, Math.PI * 2);
      paint.fill();
    }
    paint.fillStyle = SNOW_SHADE;
    paint.fillRect(column - 3 * unit, top + cap + radius - 3 * unit, 6 * unit, 2 * unit);
  }

  const ctx = texture.context;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = px * 0.14;
  ctx.lineWidth = px * 0.18;
  ctx.strokeText(text, x, baseline + px * 0.07);
  ctx.fillStyle = EDGE;
  ctx.fillText(text, x, baseline + px * 0.07);
  ctx.strokeText(text, x, baseline);
  ctx.drawImage(layer, 0, 0);
  texture.refresh();
}

function topOf(alpha: Uint8ClampedArray, width: number, height: number, column: number): number | null {
  for (let row = 0; row < height; row += 1) {
    if ((alpha[(row * width + column) * 4 + 3] ?? 0) > 128) return row;
  }
  return null;
}

function seeded(seed: number): () => number {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
