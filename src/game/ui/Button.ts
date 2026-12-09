import type * as Phaser from "phaser";
import { colors, textStyle } from "../style";
import { audio } from "../audio/AudioEngine";

export type ButtonKind = "primary" | "secondary" | "selected";

export interface ButtonOptions {
  readonly width?: number;
  readonly height?: number;
  readonly kind?: ButtonKind;
  readonly fontSize?: number;
}

const fills: Record<ButtonKind, number> = {
  primary: colors.red,
  secondary: 0x2c3e66,
  selected: colors.green,
};

export class Button {
  readonly view: Phaser.GameObjects.Container;
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;
  private readonly width: number;
  private readonly height: number;
  private kind: ButtonKind;
  private enabled = true;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    { width = 260, height = 70, kind = "primary", fontSize = 30 }: ButtonOptions = {},
  ) {
    this.width = width;
    this.height = height;
    this.kind = kind;
    this.background = scene.add.graphics();
    this.label = scene.add.text(0, 0, text, textStyle(fontSize)).setOrigin(0.5);
    const hit = scene.add.rectangle(0, 0, width, height, 0x000000, 0).setInteractive({ useHandCursor: true });
    this.view = scene.add.container(x, y, [this.background, this.label, hit]);
    this.draw();

    hit.on("pointerdown", () => {
      if (!this.enabled) return;
      audio.play("click");
      scene.tweens.add({ targets: this.view, scale: { from: 0.92, to: 1 }, duration: 140 });
      onClick();
    });
  }

  setKind(kind: ButtonKind): this {
    this.kind = kind;
    this.draw();
    return this;
  }

  setText(text: string): this {
    this.label.setText(text);
    return this;
  }

  setEnabled(enabled: boolean): this {
    this.enabled = enabled;
    this.view.setAlpha(enabled ? 1 : 0.45);
    return this;
  }

  private draw(): void {
    const { width, height } = this;
    const g = this.background;
    g.clear();
    g.fillStyle(fills[this.kind]).fillRoundedRect(-width / 2, -height / 2, width, height, 18);
    g.lineStyle(4, colors.gold, this.kind === "secondary" ? 0.6 : 1);
    g.strokeRoundedRect(-width / 2, -height / 2, width, height, 18);
  }
}

export function drawPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
): Phaser.GameObjects.Graphics {
  const panel = scene.add.graphics();
  panel.fillStyle(0x15284d, 0.96).fillRoundedRect(x - width / 2, y - height / 2, width, height, 28);
  panel.lineStyle(4, colors.gold, 0.9).strokeRoundedRect(x - width / 2, y - height / 2, width, height, 28);
  return panel;
}
