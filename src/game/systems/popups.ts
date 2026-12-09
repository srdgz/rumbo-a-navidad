import type * as Phaser from "phaser";
import { Depth, textStyle } from "../style";

export function popText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color = "#ffd166",
  size = 30,
): void {
  const label = scene.add.text(x, y, text, textStyle(size, color)).setOrigin(0.5).setDepth(Depth.popups);
  scene.tweens.add({
    targets: label,
    y: y - 70,
    alpha: { from: 1, to: 0 },
    duration: 1200,
    ease: "Cubic.Out",
    onComplete: () => {
      label.destroy();
    },
  });
}
