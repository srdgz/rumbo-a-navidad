import * as Phaser from "phaser";
import { FINAL_LEVEL, type RecordOutcome } from "../../core/progress";
import type { RunResult } from "../../core/run";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { getSave } from "../save";
import { colors, textStyle } from "../style";
import { Button, drawPanel } from "../ui/Button";
import { starIcon } from "../ui/icons";
import type { LevelSceneData } from "./LevelScene";
import { audio } from "../audio/AudioEngine";
import { confetti } from "../systems/fx";

export interface ResultsSceneData {
  readonly levelId: number;
  readonly nextLevelId: number | null;
  readonly result: RunResult;
  readonly record: RecordOutcome;
}

const KEY_DELAY_MS = 700;

export class ResultsScene extends Phaser.Scene {
  constructor() {
    super("results");
  }

  create({ levelId, nextLevelId, result, record }: ResultsSceneData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.6);
    drawPanel(this, cx, cy, 860, 520);

    this.add.text(cx, cy - 205, title(result), textStyle(40, "#ffd166")).setOrigin(0.5);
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

    if (record.newBest) {
      const best = this.add
        .text(cx, cy + 112, texts.results.newBest, textStyle(30, "#ffd166"))
        .setOrigin(0.5);
      this.tweens.add({ targets: best, scale: 1.12, duration: 450, yoyo: true, repeat: -1 });
    } else if (record.bestScore > 0) {
      this.add
        .text(cx, cy + 112, texts.results.best(record.bestScore), textStyle(24, "#9fe3ff"))
        .setOrigin(0.5);
    }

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

    this.time.delayedCall(KEY_DELAY_MS, () => {
      const keyboard = this.input.keyboard;
      const main = next ?? again;
      keyboard?.once("keydown-ENTER", main);
      keyboard?.once("keydown-SPACE", main);
      keyboard?.once("keydown-ESC", toMap);
    });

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
