import type * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { GIFT_WRAPS, ItemKeys } from "../art/items";
import { colors, Depth, textColors, textStyle, titleStyle } from "../style";
import { Button, drawPanel } from "./Button";

const STEP_GAP = 92;
const ICON_X = -290;

function shareIcon(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.lineStyle(4, colors.snow);
  g.beginPath();
  g.moveTo(x - 9, y - 6);
  g.lineTo(x - 16, y - 6);
  g.lineTo(x - 16, y + 20);
  g.lineTo(x + 16, y + 20);
  g.lineTo(x + 16, y - 6);
  g.lineTo(x + 9, y - 6);
  g.strokePath();
  g.lineBetween(x, y - 24, x, y + 6);
  g.lineBetween(x - 9, y - 15, x, y - 24);
  g.lineBetween(x + 9, y - 15, x, y - 24);
}

function addIcon(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.lineStyle(4, colors.snow);
  g.strokeRoundedRect(x - 18, y - 18, 36, 36, 8);
  g.lineBetween(x, y - 9, x, y + 9);
  g.lineBetween(x - 9, y, x + 9, y);
}

export function showAppleInstallHelp(scene: Phaser.Scene, onClose: () => void): Phaser.GameObjects.Container {
  const cx = GAME_WIDTH / 2;
  const cy = GAME_HEIGHT / 2;
  const shade = scene.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.75).setInteractive();
  const panel = drawPanel(scene, cx, cy, 820, 500);
  const title = scene.add
    .text(cx, cy - 195, texts.install.appleTitle, titleStyle(36, textColors.yellow))
    .setOrigin(0.5);
  const icons = scene.add.graphics();
  const top = cy - 105;
  shareIcon(icons, cx + ICON_X, top);
  addIcon(icons, cx + ICON_X, top + STEP_GAP);
  const gift = scene.add.image(cx + ICON_X, top + STEP_GAP * 2, ItemKeys.gift, GIFT_WRAPS - 1).setScale(1.1);
  const steps = texts.install.appleSteps.map((step, index) =>
    scene.add
      .text(cx + ICON_X + 50, top + index * STEP_GAP, step, {
        ...textStyle(24),
        wordWrap: { width: 560 },
      })
      .setOrigin(0, 0.5),
  );
  let container: Phaser.GameObjects.Container | null = null;
  const close = () => {
    container?.destroy();
    container = null;
    publish({ installHelp: "closed" });
    onClose();
  };
  const done = new Button(scene, cx, cy + 190, texts.install.done, close, { width: 260 });
  container = scene.add
    .container(0, 0, [shade, panel, title, icons, gift, ...steps, done.view])
    .setDepth(Depth.popups + 10);
  publish({ installHelp: "open" });
  return container;
}
