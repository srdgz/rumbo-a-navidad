import * as Phaser from "phaser";
import { bellsFound, totalStars } from "../../core/progress";
import { GAME_WIDTH } from "../../core/world";
import { levels } from "../../levels";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { snowTitle } from "../ui/snowTitle";
import { Sleigh } from "../entities/Sleigh";
import { getSave } from "../save";
import { Depth, textColors, textStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button } from "../ui/Button";
import { audio } from "../audio/AudioEngine";
import { ItemKeys } from "../art/items";
import { CONFETTI } from "../systems/fx";

export class EndingScene extends Phaser.Scene {
  private backdrop!: Backdrop;
  private sleigh!: Sleigh;
  private seconds = 0;

  constructor() {
    super("ending");
  }

  create(): void {
    audio.music("menu");
    this.seconds = 0;
    const cx = GAME_WIDTH / 2;
    const save = getSave();
    this.backdrop = new Backdrop(this, "casa");
    this.sleigh = new Sleigh(this, 200, 520);

    const front = (object: Phaser.GameObjects.Components.Depth) => object.setDepth(Depth.popups);
    front(snowTitle(this, cx, 110, texts.ending.title, 84));
    front(
      this.add
        .text(cx, 215, texts.ending.message(save.playerName || null), {
          ...textStyle(28),
          align: "center",
          lineSpacing: 8,
        })
        .setOrigin(0.5),
    );
    const bells = bellsFound(save);
    const stats = [
      texts.ending.stars(totalStars(save), levels.length * 3),
      texts.ending.bells(bells, levels.length),
    ];
    if (bells === levels.length) stats.push(texts.ending.allBells);
    front(
      this.add
        .text(cx, 330, stats.join("\n"), {
          ...textStyle(24, textColors.mint),
          align: "center",
          lineSpacing: 6,
        })
        .setOrigin(0.5),
    );

    const toMap = () => this.scene.start("map");
    front(new Button(this, cx, 640, texts.ending.map, toMap, { width: 320 }).view);
    this.time.delayedCall(800, () => {
      this.input.keyboard?.once("keydown-ENTER", toMap);
    });

    this.add
      .particles(0, -20, ItemKeys.confetti, {
        x: { min: 0, max: GAME_WIDTH },
        lifespan: 5000,
        speedY: { min: 60, max: 140 },
        speedX: { min: -30, max: 30 },
        scale: { min: 0.6, max: 1.4 },
        rotate: { start: 0, end: 540 },
        tint: CONFETTI,
        frequency: 60,
      })
      .setDepth(Depth.popups - 1);
    publish({ scene: "ending" });
  }

  override update(_time: number, deltaMs: number): void {
    this.seconds += deltaMs / 1000;
    this.backdrop.update(this.seconds * 40);
    const t = (this.seconds % 8) / 8;
    this.sleigh.setPosition(-250 + (GAME_WIDTH + 500) * t, 560 - 420 * t + Math.sin(this.seconds * 2) * 10);
    this.sleigh.view.setScale(1 - 0.5 * t);
  }
}
