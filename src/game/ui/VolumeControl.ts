import type * as Phaser from "phaser";
import { AUDIO_STEPS } from "../../core/progress";
import { candy, textStyle } from "../style";
import { Button } from "./Button";

const BAR_WIDTH = 14;
const BAR_GAP = 6;

export class VolumeControl {
  private readonly bars: Phaser.GameObjects.Graphics;
  private value: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    initial: number,
    private readonly onChange: (value: number) => void,
  ) {
    this.value = initial;
    scene.add.text(x, y, label, textStyle(26)).setOrigin(0, 0.5);
    const barsWidth = AUDIO_STEPS * (BAR_WIDTH + BAR_GAP) - BAR_GAP;
    const minusX = x + 200;
    const barsX = minusX + 50;
    const plusX = barsX + barsWidth + 50;
    new Button(
      scene,
      minusX,
      y,
      "−",
      () => {
        this.set(this.value - 1);
      },
      {
        width: 60,
        height: 56,
        kind: "secondary",
        fontSize: 34,
      },
    );
    new Button(
      scene,
      plusX,
      y,
      "+",
      () => {
        this.set(this.value + 1);
      },
      {
        width: 60,
        height: 56,
        kind: "secondary",
        fontSize: 34,
      },
    );
    this.bars = scene.add.graphics({ x: barsX, y });
    this.draw();
  }

  private set(value: number): void {
    const next = Math.min(AUDIO_STEPS, Math.max(0, value));
    if (next === this.value) return;
    this.value = next;
    this.draw();
    this.onChange(next);
  }

  private draw(): void {
    const g = this.bars;
    g.clear();
    for (let i = 0; i < AUDIO_STEPS; i += 1) {
      const height = 14 + i * 2.6;
      const left = i * (BAR_WIDTH + BAR_GAP);
      g.fillStyle(i < this.value ? candy.yellow : candy.empty);
      g.fillRoundedRect(left, 20 - height, BAR_WIDTH, height, 5);
      g.lineStyle(3, candy.ink).strokeRoundedRect(left, 20 - height, BAR_WIDTH, height, 5);
    }
  }
}
