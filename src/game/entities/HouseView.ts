import * as Phaser from "phaser";
import { CHIMNEY_WIDTH, type House } from "../../core/house";
import { GROUND_Y } from "../../core/world";
import { colors, Depth, roofColors } from "../style";

export class HouseView {
  private readonly scene: Phaser.Scene;
  private readonly parts: Phaser.GameObjects.GameObject[] = [];
  private readonly windows: Phaser.GameObjects.Rectangle[] = [];
  private marker: Phaser.GameObjects.Star | null = null;

  constructor(
    scene: Phaser.Scene,
    readonly house: House,
  ) {
    this.scene = scene;
    const { chimney } = house;
    const roof = roofColors[house.id % roofColors.length] ?? colors.red;
    const wall = house.id % 2 === 0 ? colors.wall : colors.wallAlt;
    const width = house.right - house.left;

    const g = scene.add.graphics().setDepth(Depth.houses);
    g.fillStyle(colors.brick).fillRect(chimney.left, chimney.topY, CHIMNEY_WIDTH, house.eaveY - chimney.topY);
    g.fillStyle(colors.brickDark);
    for (let y = chimney.topY + 16; y < house.eaveY; y += 16) g.fillRect(chimney.left, y, CHIMNEY_WIDTH, 3);
    g.fillStyle(wall).fillRect(house.left + 12, house.eaveY, width - 24, GROUND_Y - house.eaveY);
    g.fillStyle(roof).fillTriangle(
      house.left,
      house.eaveY,
      house.peakX,
      house.peakY,
      house.right,
      house.eaveY,
    );
    const capWidth = width * 0.16;
    const capDrop = ((house.eaveY - house.peakY) * capWidth) / (width / 2);
    g.fillStyle(colors.snow).fillTriangle(
      house.peakX - capWidth,
      house.peakY + capDrop,
      house.peakX,
      house.peakY,
      house.peakX + capWidth,
      house.peakY + capDrop,
    );
    g.fillStyle(colors.snow).fillRoundedRect(chimney.left - 5, chimney.topY - 6, CHIMNEY_WIDTH + 10, 12, 5);
    g.fillStyle(0x5b3a2a).fillRoundedRect(house.peakX - 16, GROUND_Y - 52, 32, 52, {
      tl: 14,
      tr: 14,
      bl: 0,
      br: 0,
    });
    this.parts.push(g);

    const windowY = house.eaveY + 28;
    for (const x of [house.left + 32, house.right - 58]) {
      const pane = scene.add.rectangle(x, windowY, 26, 30, colors.windowDark).setOrigin(0, 0);
      pane.setStrokeStyle(3, 0x1a2540).setDepth(Depth.houses);
      this.windows.push(pane);
      this.parts.push(pane);
    }

    if (chimney.kind === "lit") this.addSmoke();
    else this.addMarker(chimney.kind === "special");
  }

  get right(): number {
    return this.house.right;
  }

  light(): void {
    for (const pane of this.windows) pane.setFillStyle(colors.window);
    const marker = this.marker;
    if (!marker) return;
    this.marker = null;
    this.scene.tweens.killTweensOf(marker);
    this.scene.tweens.add({
      targets: marker,
      y: marker.y - 50,
      scale: 2.2,
      alpha: 0,
      duration: 600,
      ease: "Cubic.Out",
      onComplete: () => {
        marker.destroy();
      },
    });
  }

  destroy(): void {
    for (const part of this.parts) part.destroy();
    this.marker?.destroy();
    this.marker = null;
  }

  private addMarker(special: boolean): void {
    const { chimney } = this.house;
    if (special) {
      const halo = this.scene.add
        .circle(chimney.centerX, chimney.topY - 60, 52, colors.gold, 0.22)
        .setDepth(Depth.markers);
      this.parts.push(halo);
      this.scene.tweens.add({
        targets: halo,
        scale: 1.35,
        alpha: 0.08,
        duration: 800,
        yoyo: true,
        repeat: -1,
      });
      const trim = this.scene.add.graphics().setDepth(Depth.houses);
      trim
        .fillStyle(colors.gold)
        .fillRoundedRect(chimney.left - 6, chimney.topY - 7, CHIMNEY_WIDTH + 12, 8, 4);
      this.parts.push(trim);
    }
    const marker = this.scene.add
      .star(
        chimney.centerX,
        chimney.topY - (special ? 60 : 36),
        5,
        special ? 16 : 7,
        special ? 38 : 16,
        colors.gold,
      )
      .setStrokeStyle(special ? 3 : 0, 0xfff2a8)
      .setDepth(Depth.markers);
    this.scene.tweens.add({
      targets: marker,
      scale: { from: 0.85, to: 1.2 },
      alpha: { from: 1, to: 0.7 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    this.marker = marker;
  }

  private addSmoke(): void {
    const { chimney } = this.house;
    const flames = this.scene.add
      .triangle(chimney.centerX, chimney.topY - 8, 0, 14, 12, -8, 24, 14, 0xff8c42)
      .setDepth(Depth.markers);
    this.parts.push(flames);
    this.scene.tweens.add({ targets: flames, scaleY: 1.3, duration: 260, yoyo: true, repeat: -1 });
    for (let i = 0; i < 3; i += 1) {
      const puff = this.scene.add
        .circle(chimney.centerX, chimney.topY - 10, 10, colors.smoke, 0.7)
        .setDepth(Depth.markers);
      this.parts.push(puff);
      this.scene.tweens.add({
        targets: puff,
        y: chimney.topY - 90,
        x: chimney.centerX - 20,
        scale: 2.2,
        alpha: 0,
        duration: 1800,
        delay: i * 600,
        repeat: -1,
      });
    }
  }
}
