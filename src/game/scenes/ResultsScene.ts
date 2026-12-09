import * as Phaser from "phaser";
import type { RunResult } from "../../core/run";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import type { LevelSceneData } from "./LevelScene";
import { colors, textStyle } from "../style";

export interface ResultsSceneData {
  readonly levelId: number;
  readonly result: RunResult;
}

const KEY_DELAY_MS = 700;

export class ResultsScene extends Phaser.Scene {
  constructor() {
    super("results");
  }

  create({ levelId, result }: ResultsSceneData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.6);
    const panel = this.add.graphics();
    panel.fillStyle(0x15284d, 0.96).fillRoundedRect(cx - 330, cy - 230, 660, 460, 28);
    panel.lineStyle(4, colors.gold, 0.9).strokeRoundedRect(cx - 330, cy - 230, 660, 460, 28);

    this.add.text(cx, cy - 175, title(result), textStyle(40, "#ffd166")).setOrigin(0.5);
    this.drawStars(cx, cy - 85, result.stars);

    const lines = [texts.results.delivered(result.delivered, result.normalChimneys)];
    if (!result.completed && !result.outOfHearts) {
      lines.unshift(texts.results.missing(result.minDelivered - result.delivered));
    }
    if (result.leftoverBonus > 0) lines.push(texts.results.leftover(result.leftoverBonus));
    lines.push(texts.results.score(result.score));
    this.add
      .text(cx, cy + 40, lines.join("\n"), { ...textStyle(26), align: "center", lineSpacing: 10 })
      .setOrigin(0.5);

    const again = () => {
      const data: LevelSceneData = { levelId };
      this.scene.start("level", data);
    };
    this.makeButton(cx, cy + 165, texts.results.again, again);
    this.time.delayedCall(KEY_DELAY_MS, () => {
      const keyboard = this.input.keyboard;
      keyboard?.once("keydown-ENTER", again);
      keyboard?.once("keydown-SPACE", again);
    });

    publish({ scene: "results", completed: result.completed, stars: result.stars });
  }

  private drawStars(cx: number, y: number, stars: number): void {
    for (let i = 0; i < 3; i += 1) {
      const x = cx + (i - 1) * 110;
      this.add.star(x, y, 5, 22, 48, 0x2c3e66).setStrokeStyle(3, 0x4a5f8f);
      if (i >= stars) continue;
      const star = this.add.star(x, y, 5, 22, 48, colors.gold).setScale(0);
      this.tweens.add({ targets: star, scale: 1, delay: 300 + i * 350, duration: 400, ease: "Back.Out" });
    }
  }

  private makeButton(x: number, y: number, label: string, onClick: () => void): void {
    const background = this.add
      .rectangle(x, y, 260, 70, colors.red)
      .setStrokeStyle(4, colors.gold)
      .setInteractive({ useHandCursor: true });
    this.add.text(x, y, label, textStyle(30)).setOrigin(0.5);
    background.on("pointerdown", onClick);
  }
}

function title(result: RunResult): string {
  if (result.completed) return texts.results.completed;
  if (result.outOfHearts) return texts.results.tired;
  return texts.results.almost;
}
