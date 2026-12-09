import * as Phaser from "phaser";
import type { Theme } from "../../core/levels/types";
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from "../../core/world";
import { colors, Depth, themes, type FarShape, type NearShape, type ThemeStyle } from "../style";

const FAR_HEIGHT = 220;
const NEAR_TOP = 480;
const NEAR_HEIGHT = GROUND_Y - NEAR_TOP;
const GROUND_KEY = "backdrop-ground";
const FLAKE_KEY = "backdrop-flake";

export class Backdrop {
  private readonly far: Phaser.GameObjects.TileSprite;
  private readonly near: Phaser.GameObjects.TileSprite;
  private readonly ground: Phaser.GameObjects.TileSprite;

  constructor(scene: Phaser.Scene, theme: Theme) {
    const style = themes[theme];
    const farKey = `backdrop-far-${theme}`;
    const nearKey = `backdrop-near-${theme}`;
    makeSharedTextures(scene);
    if (!scene.textures.exists(farKey)) makeFar(scene, farKey, style.farShape, style.far);
    if (!scene.textures.exists(nearKey)) makeNear(scene, nearKey, style.nearShape, style.near);

    scene.add
      .graphics()
      .fillGradientStyle(style.skyTop, style.skyTop, style.skyBottom, style.skyBottom, 1)
      .fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(Depth.sky);

    if (style.stars) drawStars(scene);
    if (style.moon) drawMoon(scene);

    this.far = scene.add
      .tileSprite(0, GROUND_Y - FAR_HEIGHT - 40, GAME_WIDTH, FAR_HEIGHT, farKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.hills);
    this.near = scene.add
      .tileSprite(0, NEAR_TOP, GAME_WIDTH, NEAR_HEIGHT, nearKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.town);
    this.ground = scene.add
      .tileSprite(0, GROUND_Y - 8, GAME_WIDTH, GAME_HEIGHT - GROUND_Y + 8, GROUND_KEY)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.ground);

    if (style.snowfall) addSnowfall(scene, style);
  }

  update(distance: number): void {
    this.far.tilePositionX = distance * 0.15;
    this.near.tilePositionX = distance * 0.4;
    this.ground.tilePositionX = distance;
  }
}

function drawStars(scene: Phaser.Scene): void {
  const random = new Phaser.Math.RandomDataGenerator(["rumbo-a-navidad"]);
  for (let i = 0; i < 70; i += 1) {
    const star = scene.add
      .circle(random.between(0, GAME_WIDTH), random.between(0, 420), random.realInRange(1, 2.4), colors.snow)
      .setScrollFactor(0)
      .setDepth(Depth.stars);
    scene.tweens.add({
      targets: star,
      alpha: { from: 1, to: 0.25 },
      duration: random.between(900, 2400),
      delay: random.between(0, 2000),
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
  }
}

function drawMoon(scene: Phaser.Scene): void {
  const parts = [
    scene.add.circle(1090, 120, 64, colors.gold, 0.12),
    scene.add.circle(1090, 120, 48, colors.snow),
    scene.add.circle(1072, 108, 9, 0xdfe5ee),
    scene.add.circle(1104, 138, 6, 0xdfe5ee),
  ];
  for (const part of parts) part.setScrollFactor(0).setDepth(Depth.moon);
}

function addSnowfall(scene: Phaser.Scene, style: ThemeStyle): void {
  const heavy = !style.stars;
  scene.add
    .particles(0, -10, FLAKE_KEY, {
      x: { min: 0, max: GAME_WIDTH + 400 },
      lifespan: 7000,
      speedY: { min: 40, max: heavy ? 120 : 80 },
      speedX: { min: heavy ? -160 : -60, max: heavy ? -60 : -10 },
      scale: { min: 0.4, max: 1 },
      alpha: { min: 0.5, max: 0.9 },
      frequency: heavy ? 40 : 110,
      advance: 7000,
    })
    .setScrollFactor(0)
    .setDepth(Depth.wind);
}

function makeSharedTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(GROUND_KEY)) return;

  const groundHeight = GAME_HEIGHT - GROUND_Y + 8;
  const ground = scene.make.graphics({}, false);
  ground.fillStyle(colors.snow);
  ground.fillRect(0, 6, 256, groundHeight);
  ground.fillEllipse(40, 8, 90, 16);
  ground.fillEllipse(170, 7, 110, 14);
  ground.fillStyle(0xdfe5ee);
  ground.fillRect(0, groundHeight - 6, 256, 6);
  ground.generateTexture(GROUND_KEY, 256, groundHeight);
  ground.destroy();

  const flake = scene.make.graphics({}, false);
  flake.fillStyle(colors.snow).fillCircle(4, 4, 4);
  flake.generateTexture(FLAKE_KEY, 8, 8);
  flake.destroy();
}

function makeFar(scene: Phaser.Scene, key: string, shape: FarShape, color: number): void {
  const width = 860;
  const g = scene.make.graphics({}, false);
  g.fillStyle(color);
  switch (shape) {
    case "hills":
      g.fillEllipse(120, FAR_HEIGHT, 320, 240);
      g.fillEllipse(430, FAR_HEIGHT, 400, 190);
      g.fillEllipse(720, FAR_HEIGHT, 300, 260);
      break;
    case "mountains":
      for (const [x, w, h] of [
        [0, 340, 200],
        [250, 300, 150],
        [480, 380, 215],
        [740, 260, 140],
      ] as const) {
        g.fillStyle(color).fillTriangle(x, FAR_HEIGHT, x + w / 2, FAR_HEIGHT - h, x + w, FAR_HEIGHT);
        g.fillStyle(colors.snow, 0.85).fillTriangle(
          x + w / 2 - w * 0.12,
          FAR_HEIGHT - h * 0.76,
          x + w / 2,
          FAR_HEIGHT - h,
          x + w / 2 + w * 0.12,
          FAR_HEIGHT - h * 0.76,
        );
      }
      break;
    case "sea":
      g.fillRect(0, FAR_HEIGHT - 90, width, 90);
      g.fillStyle(colors.snow, 0.18);
      for (let x = 20; x < width; x += 90) g.fillRect(x, FAR_HEIGHT - 70 + (x % 3) * 18, 40, 3);
      break;
    case "firs":
      for (let x = 0; x < width; x += 55) {
        const h = 90 + ((x * 37) % 70);
        g.fillTriangle(x, FAR_HEIGHT, x + 30, FAR_HEIGHT - h, x + 60, FAR_HEIGHT);
      }
      break;
  }
  g.generateTexture(key, width, FAR_HEIGHT);
  g.destroy();
}

function makeNear(scene: Phaser.Scene, key: string, shape: NearShape, color: number): void {
  const width = 820;
  const h = NEAR_HEIGHT;
  const g = scene.make.graphics({}, false);
  const window = (x: number, y: number, w = 12, hh = 14) => {
    g.fillStyle(colors.window, 0.35).fillRect(x, y, w, hh);
  };

  switch (shape) {
    case "town":
      for (const b of [
        { x: 10, w: 90, h: 120 },
        { x: 120, w: 70, h: 90 },
        { x: 210, w: 110, h: 140 },
        { x: 350, w: 80, h: 100 },
        { x: 450, w: 120, h: 130 },
        { x: 600, w: 70, h: 85 },
        { x: 690, w: 100, h: 115 },
      ]) {
        const top = h - b.h;
        g.fillStyle(color);
        g.fillRect(b.x, top + 30, b.w, b.h - 30);
        g.fillTriangle(b.x - 8, top + 32, b.x + b.w / 2, top, b.x + b.w + 8, top + 32);
        window(b.x + 16, top + 48);
        window(b.x + b.w - 28, top + 48);
      }
      break;
    case "firs":
      for (let x = 0; x < width; x += 70) {
        const tall = 110 + ((x * 53) % 80);
        g.fillStyle(color);
        g.fillTriangle(x, h, x + 35, h - tall, x + 70, h);
        g.fillStyle(colors.snow, 0.5).fillTriangle(
          x + 25,
          h - tall + 28,
          x + 35,
          h - tall,
          x + 45,
          h - tall + 28,
        );
      }
      break;
    case "towers":
      for (const b of [
        { x: 0, w: 80, h: 200 },
        { x: 95, w: 60, h: 150 },
        { x: 170, w: 100, h: 215 },
        { x: 290, w: 70, h: 170 },
        { x: 380, w: 110, h: 190 },
        { x: 510, w: 60, h: 140 },
        { x: 590, w: 90, h: 210 },
        { x: 700, w: 110, h: 165 },
      ]) {
        const top = h - b.h;
        g.fillStyle(color).fillRect(b.x, top, b.w, b.h);
        for (let y = top + 16; y < h - 20; y += 28) {
          for (let x = b.x + 12; x < b.x + b.w - 14; x += 24) {
            if ((x * 7 + y * 3) % 5 !== 0) window(x, y, 10, 12);
          }
        }
      }
      break;
    case "boats":
      g.fillStyle(color).fillRect(0, h - 40, width, 40);
      for (const x of [60, 330, 600]) {
        g.fillStyle(color).fillTriangle(x, h - 60, x + 140, h - 60, x + 115, h - 30);
        g.fillRect(x, h - 60, 115, 30);
        g.fillRect(x + 60, h - 170, 5, 110);
        g.fillTriangle(x + 66, h - 165, x + 66, h - 75, x + 125, h - 75);
        window(x + 20, h - 52, 10, 10);
      }
      break;
    case "farms":
      for (const x of [40, 440]) {
        g.fillStyle(color);
        g.fillRect(x, h - 110, 150, 110);
        g.fillTriangle(x - 12, h - 108, x + 75, h - 170, x + 162, h - 108);
        g.fillRect(x + 190, h - 160, 40, 160);
        g.fillCircle(x + 210, h - 160, 20);
        window(x + 60, h - 80, 30, 26);
      }
      g.fillStyle(color);
      for (let x = 0; x < width; x += 26) g.fillRect(x, h - 24, 6, 24);
      g.fillRect(0, h - 18, width, 4);
      break;
  }
  g.generateTexture(key, width, h);
  g.destroy();
}
