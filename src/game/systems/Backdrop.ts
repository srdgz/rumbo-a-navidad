import * as Phaser from "phaser";
import type { Theme } from "../../core/levels/types";
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from "../../core/world";
import { BackdropKeys, FAR, GROUND_ART, NEAR } from "../art/backdrops";
import { ItemKeys } from "../art/items";
import { candy, Depth, themes, type ThemeStyle } from "../style";

const FAR_PARALLAX = 0.2;
const NEAR_PARALLAX = 0.5;
const NEAR_TOP = GROUND_Y - NEAR.height;
const STAR_DOTS = 56;
const STAR_SPARKLES = 14;

export class Backdrop {
  private readonly far: Phaser.GameObjects.TileSprite;
  private readonly near: Phaser.GameObjects.TileSprite;
  private readonly ground: Phaser.GameObjects.TileSprite;

  constructor(scene: Phaser.Scene, theme: Theme) {
    const style = themes[theme];

    scene.add
      .graphics()
      .fillGradientStyle(style.skyTop, style.skyTop, style.skyBottom, style.skyBottom, 1)
      .fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(Depth.sky);

    if (style.stars) drawStars(scene);
    if (style.moon) {
      scene.add.image(1090, 120, BackdropKeys.moon).setScrollFactor(0).setDepth(Depth.moon);
    }

    this.far = scene.add
      .tileSprite(
        0,
        GROUND_Y - FAR.height - 40,
        GAME_WIDTH,
        FAR.height,
        BackdropKeys.far(style.farShape, style.far),
      )
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.hills);
    this.near = scene.add
      .tileSprite(0, NEAR_TOP, GAME_WIDTH, NEAR.height, BackdropKeys.near(style.nearShape, style.near))
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.town);
    this.ground = scene.add
      .tileSprite(0, GROUND_Y - 8, GAME_WIDTH, GROUND_ART.height, BackdropKeys.ground)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(Depth.ground);

    if (style.snowfall) addSnowfall(scene, style);
  }

  update(distance: number): void {
    this.far.tilePositionX = distance * FAR_PARALLAX;
    this.near.tilePositionX = distance * NEAR_PARALLAX;
    this.ground.tilePositionX = distance;
  }
}

function drawStars(scene: Phaser.Scene): void {
  const random = new Phaser.Math.RandomDataGenerator(["rumbo-a-navidad"]);
  const sparkles = Array.from({ length: STAR_SPARKLES }, () =>
    scene.add
      .image(random.between(0, GAME_WIDTH), random.between(0, 380), ItemKeys.sparkle)
      .setScale(random.realInRange(0.3, 0.55))
      .setTint(candy.cream),
  );
  const dots = Array.from({ length: STAR_DOTS }, () =>
    scene.add.circle(
      random.between(0, GAME_WIDTH),
      random.between(0, 420),
      random.realInRange(1, 2.4),
      candy.cream,
    ),
  );
  for (const star of [...dots, ...sparkles]) {
    star.setScrollFactor(0).setDepth(Depth.stars);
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

function addSnowfall(scene: Phaser.Scene, style: ThemeStyle): void {
  const heavy = !style.stars;
  scene.add
    .particles(0, -10, ItemKeys.flake, {
      x: { min: 0, max: GAME_WIDTH + 400 },
      lifespan: 7000,
      speedY: { min: 40, max: heavy ? 120 : 80 },
      speedX: { min: heavy ? -160 : -60, max: heavy ? -60 : -10 },
      scale: { min: 0.4, max: 0.9 },
      alpha: { min: 0.5, max: 0.9 },
      frequency: heavy ? 45 : 120,
      advance: 7000,
    })
    .setScrollFactor(0)
    .setDepth(Depth.wind);
  scene.add
    .particles(0, -20, ItemKeys.flake, {
      x: { min: 0, max: GAME_WIDTH + 600 },
      lifespan: 4500,
      speedY: { min: 110, max: 170 },
      speedX: { min: heavy ? -300 : -200, max: heavy ? -180 : -120 },
      scale: { min: 1.3, max: 2 },
      alpha: { min: 0.35, max: 0.6 },
      frequency: heavy ? 260 : 520,
      advance: 4500,
    })
    .setScrollFactor(0)
    .setDepth(Depth.popups - 1);
}
