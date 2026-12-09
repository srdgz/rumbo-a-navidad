import * as Phaser from "phaser";
import type { RunResult } from "../../core/run";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import type { LevelSceneData } from "./LevelScene";
import { colors, textStyle } from "../style";

export interface ResultsSceneData {
  readonly levelId: number;
  readonly nextLevelId: number | null;
  readonly result: RunResult;
}

const KEY_DELAY_MS = 700;

export class ResultsScene extends Phaser.Scene {
  constructor() {
    super("results");
  }

  create({ levelId, nextLevelId, result }: ResultsSceneData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.6);
    const panel = this.add.graphics();
    panel.fillStyle(0x15284d, 0.96).fillRoundedRect(cx - 330, cy - 230, 660, 460, 28);
    panel.lineStyle(4, colors.gold, 0.9).strokeRoundedRect(cx - 330, cy - 230, 660, 460, 28);

    this.add.text(cx, cy - 175, title(result), textStyle(40, "#ffd166")).setOrigin(0.5);
    this.drawStars(cx, cy - 85, result.stars);

    const lines = [texts.results.delivered(result.delivered, result.targetChimneys)];
    if (!result.completed && !result.outOfHearts) {
      lines.unshift(texts.results.missing(result.minDelivered - result.delivered));
    }
    if (result.leftoverBonus > 0) lines.push(texts.results.leftover(result.leftoverBonus));
    lines.push(texts.results.score(result.score));
    if (result.bell) lines.push(texts.results.bell);
    this.add
      .text(cx, cy + 45, lines.join("\n"), { ...textStyle(24), align: "center", lineSpacing: 8 })
      .setOrigin(0.5);

    const play = (id: number) => () => {
      const data: LevelSceneData = { levelId: id };
      this.scene.start("level", data);
    };
    const again = play(levelId);
    const next = result.completed && nextLevelId !== null ? play(nextLevelId) : null;
    if (next) {
      this.makeButton(cx - 150, cy + 175, texts.results.again, again, false);
      this.makeButton(cx + 150, cy + 175, texts.results.next, next, true);
    } else {
      this.makeButton(cx, cy + 175, texts.results.again, again, true);
    }
    this.time.delayedCall(KEY_DELAY_MS, () => {
      const keyboard = this.input.keyboard;
      const main = next ?? again;
      keyboard?.once("keydown-ENTER", main);
      keyboard?.once("keydown-SPACE", main);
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

  private makeButton(x: number, y: number, label: string, onClick: () => void, primary: boolean): void {
    const background = this.add
      .rectangle(x, y, 260, 70, primary ? colors.red : 0x2c3e66)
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
