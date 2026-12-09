import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from "../../core/world";
import { colors, Depth } from "../style";

const HILLS_KEY = "backdrop-hills";
const TOWN_KEY = "backdrop-town";
const GROUND_KEY = "backdrop-ground";

export class Backdrop {
  private readonly hills: Phaser.GameObjects.TileSprite;
  private readonly town: Phaser.GameObjects.TileSprite;
  private readonly ground: Phaser.GameObjects.TileSprite;

  constructor(scene: Phaser.Scene) {
    makeTextures(scene);

    scene.add
      .graphics()
      .fillGradientStyle(colors.skyTop, colors.skyTop, colors.skyBottom, colors.skyBottom, 1)
      .fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(Depth.sky);

    drawStars(scene);
    drawMoon(scene);

    this.hills = scene.add
      .tileSprite(0, 440, GAME_WIDTH, 200, HILLS_KEY)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.hills);
    this.town = scene.add
      .tileSprite(0, 500, GAME_WIDTH, GROUND_Y - 500, TOWN_KEY)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.town);
    this.ground = scene.add
      .tileSprite(0, GROUND_Y - 8, GAME_WIDTH, GAME_HEIGHT - GROUND_Y + 8, GROUND_KEY)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.ground);
  }

  update(distance: number): void {
    this.hills.tilePositionX = distance * 0.15;
    this.town.tilePositionX = distance * 0.4;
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

function makeTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(HILLS_KEY)) return;

  const hills = scene.make.graphics({}, false);
  hills.fillStyle(colors.hills);
  hills.fillEllipse(120, 200, 320, 240);
  hills.fillEllipse(430, 200, 400, 190);
  hills.fillEllipse(720, 200, 300, 260);
  hills.generateTexture(HILLS_KEY, 860, 200);
  hills.destroy();

  const townHeight = GROUND_Y - 500;
  const town = scene.make.graphics({}, false);
  const buildings = [
    { x: 10, w: 90, h: 120 },
    { x: 120, w: 70, h: 90 },
    { x: 210, w: 110, h: 140 },
    { x: 350, w: 80, h: 100 },
    { x: 450, w: 120, h: 130 },
    { x: 600, w: 70, h: 85 },
    { x: 690, w: 100, h: 115 },
  ];
  for (const b of buildings) {
    const top = townHeight - b.h;
    town.fillStyle(colors.town);
    town.fillRect(b.x, top + 30, b.w, b.h - 30);
    town.fillTriangle(b.x - 8, top + 32, b.x + b.w / 2, top, b.x + b.w + 8, top + 32);
    town.fillStyle(colors.window, 0.35);
    town.fillRect(b.x + 16, top + 48, 12, 14);
    town.fillRect(b.x + b.w - 28, top + 48, 12, 14);
  }
  town.generateTexture(TOWN_KEY, 820, townHeight);
  town.destroy();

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
}
