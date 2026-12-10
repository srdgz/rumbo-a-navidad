import type * as Phaser from "phaser";
import { candy, titleStyle } from "../style";
import { audio } from "../audio/AudioEngine";

export type ButtonKind = "primary" | "secondary" | "selected";

export interface ButtonOptions {
  readonly width?: number;
  readonly height?: number;
  readonly kind?: ButtonKind;
  readonly fontSize?: number;
}

interface Paint {
  readonly fill: number;
  readonly dark: number;
}

const paints: Record<ButtonKind, Paint> = {
  primary: { fill: candy.pink, dark: candy.pinkDark },
  secondary: { fill: candy.lilac, dark: candy.lilacDark },
  selected: { fill: candy.mint, dark: candy.mintDark },
};

const OUTLINE = 5;
const DEPTH = 8;
const SHINE_ALPHA = 0.4;
const PANEL_RADIUS = 30;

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
    this.label = scene.add.text(0, -DEPTH / 2, text, titleStyle(fontSize)).setOrigin(0.5);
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
    const paint = paints[this.kind];
    const face = height - DEPTH;
    const left = -width / 2;
    const top = -height / 2;
    const radius = Math.min(face / 2, width / 2);
    const g = this.background;
    g.clear();
    g.fillStyle(paint.dark).fillRoundedRect(left, top + DEPTH, width, face, radius);
    g.lineStyle(OUTLINE, candy.ink).strokeRoundedRect(left, top + DEPTH, width, face, radius);
    g.fillStyle(paint.fill).fillRoundedRect(left, top, width, face, radius);
    const shineWidth = width - radius * 1.2;
    const shineHeight = face * 0.3;
    g.fillStyle(0xffffff, SHINE_ALPHA).fillRoundedRect(
      -shineWidth / 2,
      top + face * 0.1,
      shineWidth,
      shineHeight,
      Math.min(shineHeight / 2, shineWidth / 2),
    );
    g.lineStyle(OUTLINE, candy.ink).strokeRoundedRect(left, top, width, face, radius);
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
  const left = x - width / 2;
  const top = y - height / 2;
  panel.fillStyle(candy.panelDark).fillRoundedRect(left, top + DEPTH, width, height, PANEL_RADIUS);
  panel.lineStyle(6, candy.ink).strokeRoundedRect(left, top + DEPTH, width, height, PANEL_RADIUS);
  panel.fillStyle(candy.panel, 0.98).fillRoundedRect(left, top, width, height, PANEL_RADIUS);
  panel
    .lineStyle(4, candy.panelLight)
    .strokeRoundedRect(left + 9, top + 9, width - 18, height - 18, PANEL_RADIUS - 8);
  panel.lineStyle(6, candy.ink).strokeRoundedRect(left, top, width, height, PANEL_RADIUS);
  return panel;
}

export function drawPill(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  width: number,
  height: number,
  fill: number = candy.cream,
): Phaser.GameObjects.Graphics {
  const radius = height / 2;
  g.fillStyle(candy.ink).fillRoundedRect(left, top + 5, width, height, radius);
  g.fillStyle(fill).fillRoundedRect(left, top, width, height, radius);
  g.lineStyle(OUTLINE - 0.5, candy.ink).strokeRoundedRect(left, top, width, height, radius);
  return g;
}

export function roundButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  radius: number,
  fill: number,
): Phaser.GameObjects.Arc {
  scene.add.circle(x, y + 5, radius, candy.ink);
  return scene.add
    .circle(x, y, radius, fill)
    .setStrokeStyle(OUTLINE, candy.ink)
    .setInteractive({ useHandCursor: true });
}
