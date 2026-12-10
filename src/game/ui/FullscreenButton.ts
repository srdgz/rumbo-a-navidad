import type * as Phaser from "phaser";
import { isStandalone } from "../../platform/install";
import { candy, Depth } from "../style";

const RADIUS = 30;
const ARM = 9;

export function addFullscreenButton(scene: Phaser.Scene, x: number, y: number): void {
  if (!scene.scale.fullscreen.available || isStandalone()) return;
  scene.add.circle(x, y + 5, RADIUS, candy.ink).setDepth(Depth.popups);
  const circle = scene.add
    .circle(x, y, RADIUS, candy.cream)
    .setStrokeStyle(5, candy.ink)
    .setInteractive({ useHandCursor: true })
    .setDepth(Depth.popups);
  const icon = scene.add.graphics().setDepth(Depth.popups);
  const draw = () => {
    const inward = scene.scale.isFullscreen ? -1 : 1;
    icon.clear().lineStyle(5, candy.ink);
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      const cornerX = x + sx * 13;
      const cornerY = y + sy * 13;
      icon.lineBetween(cornerX, cornerY, cornerX - sx * ARM * inward, cornerY);
      icon.lineBetween(cornerX, cornerY, cornerX, cornerY - sy * ARM * inward);
    }
  };
  draw();
  circle.on("pointerup", () => {
    scene.scale.toggleFullscreen();
  });
  scene.scale.on("enterfullscreen", draw);
  scene.scale.on("leavefullscreen", draw);
  scene.events.once("shutdown", () => {
    scene.scale.off("enterfullscreen", draw);
    scene.scale.off("leavefullscreen", draw);
  });
}
