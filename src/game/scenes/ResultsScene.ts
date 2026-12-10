import * as Phaser from "phaser";
import { FINAL_LEVEL, type EndlessRecord, type RecordOutcome } from "../../core/progress";
import type { RunResult } from "../../core/run";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { getSave } from "../save";
import { colors, textColors, textStyle, titleStyle } from "../style";
import { Button, drawPanel } from "../ui/Button";
import { starIcon } from "../ui/icons";
import type { LevelSceneData } from "./LevelScene";
import { audio } from "../audio/AudioEngine";
import { confetti } from "../systems/fx";

export type ResultsSceneData =
  | {
      readonly kind: "level";
      readonly levelId: number;
      readonly nextLevelId: number | null;
      readonly result: RunResult;
      readonly record: RecordOutcome;
    }
  | {
      readonly kind: "endless";
      readonly result: RunResult;
      readonly record: EndlessRecord;
      readonly seconds: number;
    };

type LevelResults = Extract<ResultsSceneData, { kind: "level" }>;
type EndlessResults = Extract<ResultsSceneData, { kind: "endless" }>;

const KEY_DELAY_MS = 700;

export class ResultsScene extends Phaser.Scene {
  constructor() {
    super("results");
  }

  create(data: ResultsSceneData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.6);
    drawPanel(this, cx, cy, 860, 520);
    if (data.kind === "endless") this.showEndless(data);
    else this.showLevel(data);
  }

  private showEndless({ result, record, seconds }: EndlessResults): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const name = getSave().playerName;
    this.add
      .text(
        cx,
        cy - 195,
        name ? texts.results.endlessFor(name) : texts.results.endless,
        titleStyle(42, textColors.yellow),
      )
      .setOrigin(0.5);
    const lines = [
      texts.results.flight(seconds),
      texts.results.deliveredCount(result.delivered),
      texts.results.score(result.score),
    ];
    this.add
      .text(cx, cy - 40, lines.join("\n"), { ...textStyle(28), align: "center", lineSpacing: 12 })
      .setOrigin(0.5);
    this.showRecord(cx, cy + 90, record.newBest, record.bestScore);

    const leave = () => {
      this.scene.stop("hud");
      this.scene.stop("level");
      this.scene.start("title");
    };
    const again = () => {
      const data: LevelSceneData = { endless: true };
      this.scene.stop("hud");
      this.scene.start("level", data);
    };
    const y = cy + 190;
    new Button(this, cx - 140, y, texts.results.exit, leave, { width: 240, kind: "secondary" });
    new Button(this, cx + 140, y, texts.results.again, again, { width: 240 });
    this.bindKeys(again, leave);

    audio.play(record.newBest ? "complete" : "fail");
    if (record.newBest) {
      this.time.delayedCall(400, () => {
        confetti(this, cx, cy + 40, 90);
      });
    }
    publish({ scene: "results", completed: false, stars: 0, newBest: record.newBest });
  }

  private showRecord(cx: number, y: number, newBest: boolean, bestScore: number): void {
    if (newBest) {
      const best = this.add
        .text(cx, y, texts.results.newBest, textStyle(30, textColors.yellow))
        .setOrigin(0.5);
      this.tweens.add({ targets: best, scale: 1.12, duration: 450, yoyo: true, repeat: -1 });
    } else if (bestScore > 0) {
      this.add.text(cx, y, texts.results.best(bestScore), textStyle(24, textColors.mint)).setOrigin(0.5);
    }
  }

  private bindKeys(main: () => void, back: () => void): void {
    this.time.delayedCall(KEY_DELAY_MS, () => {
      const keyboard = this.input.keyboard;
      keyboard?.once("keydown-ENTER", main);
      keyboard?.once("keydown-SPACE", main);
      keyboard?.once("keydown-ESC", back);
    });
  }

  private showLevel({ levelId, nextLevelId, result, record }: LevelResults): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.text(cx, cy - 205, title(result), titleStyle(42, textColors.yellow)).setOrigin(0.5);
    this.drawStars(cx, cy - 115, result.stars);

    const lines = [texts.results.delivered(result.delivered, result.targetChimneys)];
    if (!result.completed && !result.outOfHearts) {
      lines.unshift(texts.results.missing(result.minDelivered - result.delivered));
    }
    if (result.leftoverBonus > 0) lines.push(texts.results.leftover(result.leftoverBonus));
    lines.push(texts.results.score(result.score));
    if (result.bell) lines.push(texts.results.bell);
    this.add
      .text(cx, cy + 15, lines.join("\n"), { ...textStyle(24), align: "center", lineSpacing: 8 })
      .setOrigin(0.5);

    this.showRecord(cx, cy + 112, record.newBest, record.bestScore);

    const leave = (key: string, data?: object) => {
      this.scene.stop("hud");
      this.scene.stop("level");
      this.scene.start(key, data);
    };
    const again = () => {
      const data: LevelSceneData = { levelId };
      this.scene.stop("hud");
      this.scene.start("level", data);
    };
    const toMap = () => {
      leave("map");
    };
    const finale = result.completed && levelId === FINAL_LEVEL;
    const next = !result.completed
      ? null
      : finale
        ? () => {
            leave("ending");
          }
        : nextLevelId !== null
          ? () => {
              const data: LevelSceneData = { levelId: nextLevelId };
              this.scene.stop("hud");
              this.scene.start("level", data);
            }
          : null;

    const y = cy + 190;
    if (next) {
      new Button(this, cx - 270, y, texts.results.map, toMap, { width: 220, kind: "secondary" });
      new Button(this, cx, y, texts.results.again, again, { width: 240, kind: "secondary" });
      new Button(this, cx + 270, y, texts.results.next, next, { width: 240 });
    } else {
      new Button(this, cx - 140, y, texts.results.map, toMap, { width: 240, kind: "secondary" });
      new Button(this, cx + 140, y, texts.results.again, again, { width: 240 });
    }

    this.bindKeys(next ?? again, toMap);

    audio.play(result.completed ? "complete" : "fail");
    if (result.completed) {
      this.time.delayedCall(300 + result.stars * 350, () => {
        confetti(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, 50 + result.stars * 25);
      });
    }
    publish({ scene: "results", completed: result.completed, stars: result.stars });
  }

  private drawStars(cx: number, y: number, stars: number): void {
    for (let i = 0; i < 3; i += 1) {
      const x = cx + (i - 1) * 110;
      starIcon(this, x, y, 48, false);
      if (i >= stars) continue;
      const star = starIcon(this, x, y, 48, true).setScale(0);
      this.tweens.add({
        targets: star,
        scale: 1,
        delay: 300 + i * 350,
        duration: 400,
        ease: "Back.Out",
        onStart: () => {
          audio.play("star", i);
        },
      });
    }
  }
}

function title(result: RunResult): string {
  if (result.completed) {
    const name = getSave().playerName;
    return name ? texts.results.completedFor(name) : texts.results.completed;
  }
  if (result.outOfHearts) return texts.results.tired;
  return texts.results.almost;
}
