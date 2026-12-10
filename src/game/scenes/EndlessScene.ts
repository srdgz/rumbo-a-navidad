import * as Phaser from "phaser";
import {
  bellsFound,
  FINAL_LEVEL,
  goldenSleighUnlocked,
  usesGoldenSleigh,
  withGoldenSleigh,
} from "../../core/progress";
import { GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { CharacterKeys } from "../art/characters";
import { audio } from "../audio/AudioEngine";
import { getSave, updateSave } from "../save";
import { Depth, candy, textColors, textStyle, titleStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button, drawPanel } from "../ui/Button";
import type { LevelSceneData } from "./LevelScene";

const CARD = { width: 320, height: 200, gap: 190, y: 420 } as const;

interface SleighCard {
  readonly frame: Phaser.GameObjects.Graphics;
  readonly x: number;
}

export class EndlessScene extends Phaser.Scene {
  private backdrop: Backdrop | null = null;
  private cards: SleighCard[] = [];
  private golden = false;
  private seconds = 0;

  constructor() {
    super("endless");
  }

  create(): void {
    audio.music("menu");
    const save = getSave();
    const unlocked = goldenSleighUnlocked(save);
    this.golden = usesGoldenSleigh(save);
    this.seconds = 0;
    this.cards = [];
    const cx = GAME_WIDTH / 2;

    this.backdrop = new Backdrop(this, "pueblo");
    drawPanel(this, cx, 360, 900, 620).setDepth(Depth.popups);
    const text = (y: number, value: string, size: number, color?: string) =>
      this.add
        .text(cx, y, value, { ...textStyle(size, color), align: "center" })
        .setOrigin(0.5)
        .setDepth(Depth.popups);
    this.add
      .text(cx, 110, texts.endless.title, titleStyle(52, textColors.yellow))
      .setOrigin(0.5)
      .setDepth(Depth.popups);
    text(185, texts.endless.rules, 24);
    text(
      258,
      save.endlessBest > 0 ? texts.endless.best(save.endlessBest) : texts.endless.noBest,
      28,
      textColors.mint,
    );

    this.addCard(cx - CARD.gap, CharacterKeys.sleigh, texts.endless.red, true, () => {
      this.choose(false);
    });
    this.addCard(
      cx + CARD.gap,
      CharacterKeys.sleighGold,
      unlocked ? texts.endless.golden : texts.endless.locked(bellsFound(save), FINAL_LEVEL),
      unlocked,
      () => {
        this.choose(true);
      },
    );
    this.drawSelection();

    const play = () => {
      const data: LevelSceneData = { endless: true };
      this.scene.start("level", data);
    };
    const back = () => {
      this.scene.start("title");
    };
    new Button(this, cx - 150, 615, texts.common.back, back, { width: 240, kind: "secondary" }).view.setDepth(
      Depth.popups,
    );
    new Button(this, cx + 150, 615, texts.endless.play, play, { width: 260 }).view.setDepth(Depth.popups);

    const keyboard = this.input.keyboard;
    keyboard?.on("keydown-LEFT", () => {
      this.choose(false);
    });
    keyboard?.on("keydown-RIGHT", () => {
      this.choose(true);
    });
    keyboard?.once("keydown-ENTER", play);
    keyboard?.once("keydown-SPACE", play);
    keyboard?.once("keydown-ESC", back);
    this.publishChoice();
  }

  override update(_time: number, deltaMs: number): void {
    this.seconds += deltaMs / 1000;
    this.backdrop?.update(this.seconds * 40);
  }

  private addCard(x: number, key: string, label: string, enabled: boolean, onSelect: () => void): void {
    const frame = this.add.graphics().setDepth(Depth.popups);
    this.cards.push({ frame, x });
    const image = this.add
      .image(x, CARD.y - 22, key)
      .setScale(1.4)
      .setDepth(Depth.popups);
    if (!enabled) image.setTint(0x55607a).setAlpha(0.7);
    this.add
      .text(x, CARD.y + 62, label, {
        ...textStyle(enabled ? 26 : 19, enabled ? undefined : "#c9d3e6"),
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(Depth.popups);
    this.add
      .rectangle(x, CARD.y, CARD.width, CARD.height, 0x000000, 0)
      .setInteractive({ useHandCursor: enabled })
      .setDepth(Depth.popups)
      .on("pointerdown", onSelect);
  }

  private choose(golden: boolean): void {
    if (golden && !goldenSleighUnlocked(getSave())) {
      const card = this.cards[1];
      if (card)
        this.tweens.add({ targets: card.frame, x: { from: -8, to: 0 }, duration: 240, ease: "Bounce" });
      return;
    }
    if (golden === this.golden) return;
    this.golden = golden;
    audio.play("click");
    updateSave((save) => withGoldenSleigh(save, golden));
    this.drawSelection();
    this.publishChoice();
  }

  private drawSelection(): void {
    this.cards.forEach(({ frame, x }, index) => {
      const selected = (index === 1) === this.golden;
      frame.clear();
      const left = x - CARD.width / 2;
      const top = CARD.y - CARD.height / 2;
      frame.fillStyle(candy.panelDark).fillRoundedRect(left, top, CARD.width, CARD.height, 24);
      if (selected)
        frame.lineStyle(10, candy.yellow).strokeRoundedRect(left, top, CARD.width, CARD.height, 24);
      frame.lineStyle(5, candy.ink).strokeRoundedRect(left, top, CARD.width, CARD.height, 24);
    });
  }

  private publishChoice(): void {
    publish({ scene: "endless", sleigh: this.golden ? "golden" : "red" });
  }
}
