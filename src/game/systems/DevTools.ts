import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { House } from "../../core/house";
import { MOUTH_HALF_WIDTH } from "../../core/house";
import { GAME_HEIGHT } from "../../core/world";
import { Depth, textColors, textStyle } from "../style";

export interface DevActions {
  readonly startLevel: (id: number) => void;
  readonly skipToEnd: () => void;
}

export interface DebugBoxes {
  readonly sleigh: Rect;
  readonly hazards: readonly Rect[];
  readonly solids: readonly Rect[];
  readonly collectibles: readonly Rect[];
  readonly houses: readonly House[];
}

const DIGITS = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"] as const;

export class DevTools {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private showHitboxes = false;

  constructor(scene: Phaser.Scene, actions: DevActions) {
    this.graphics = scene.add.graphics().setDepth(Depth.debug);
    scene.add
      .text(16, GAME_HEIGHT - 12, "DEV · 1–8 nivel · F final · H cajas", textStyle(16, textColors.mint))
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setDepth(Depth.debug);

    const keyboard = scene.input.keyboard;
    DIGITS.forEach((digit, index) => {
      keyboard?.on(`keydown-${digit}`, () => {
        actions.startLevel(index + 1);
      });
    });
    keyboard?.on("keydown-F", () => {
      actions.skipToEnd();
    });
    keyboard?.on("keydown-H", () => {
      this.showHitboxes = !this.showHitboxes;
      if (!this.showHitboxes) this.graphics.clear();
    });
  }

  draw(boxes: DebugBoxes): void {
    if (!this.showHitboxes) return;
    const g = this.graphics;
    g.clear();
    const outline = (rects: readonly Rect[], color: number) => {
      g.lineStyle(2, color, 1);
      for (const rect of rects) g.strokeRect(rect.x, rect.y, rect.width, rect.height);
    };
    outline([boxes.sleigh], 0x4dff88);
    outline(boxes.hazards, 0xff4d4d);
    outline(boxes.solids, 0xff9f43);
    outline(boxes.collectibles, 0xffd166);
    g.lineStyle(4, 0x4dd2ff, 1);
    for (const { chimney } of boxes.houses) {
      g.lineBetween(
        chimney.centerX - MOUTH_HALF_WIDTH,
        chimney.topY,
        chimney.centerX + MOUTH_HALF_WIDTH,
        chimney.topY,
      );
    }
  }
}
