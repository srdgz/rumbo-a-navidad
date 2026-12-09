import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { TowerElement } from "../../core/levels/types";
import { towerBox } from "../../core/obstacles";
import { GROUND_Y } from "../../core/world";
import { colors, Depth } from "../style";
import type { ElementView } from "./ElementView";

const BUILDING = 0x2a3a5e;
const BUILDING_EDGE = 0x3a4d78;
const STEEL = 0x8a96ab;
const WARNING_LIGHT = 0xff4d4d;

export class TowerView implements ElementView {
  private readonly parts: Phaser.GameObjects.GameObject[] = [];
  private readonly box: Rect;

  constructor(
    scene: Phaser.Scene,
    private readonly tower: TowerElement,
  ) {
    this.box = towerBox(tower);
    const g = scene.add.graphics().setDepth(Depth.houses);
    this.parts.push(g);
    switch (tower.style) {
      case "building":
        this.drawBuilding(g);
        this.addBeacon(scene, tower.x + tower.width / 2, tower.top - 14);
        break;
      case "antenna":
        this.drawAntenna(g);
        this.addBeacon(scene, tower.x + tower.width / 2, tower.top);
        break;
      case "lighthouse":
        this.drawLighthouse(scene, g);
        break;
    }
  }

  get right(): number {
    return this.tower.x + this.tower.width + 260;
  }

  update(): void {
    return;
  }

  hazards(): readonly Rect[] {
    return [this.box];
  }

  hit(): void {
    return;
  }

  destroy(): void {
    for (const part of this.parts) part.destroy();
  }

  private drawBuilding(g: Phaser.GameObjects.Graphics): void {
    const { x, width, top } = this.tower;
    g.fillStyle(BUILDING).fillRect(x, top, width, GROUND_Y - top);
    g.fillStyle(BUILDING_EDGE).fillRect(x, top, width, 10);
    g.fillStyle(colors.snow).fillRoundedRect(x - 4, top - 6, width + 8, 10, 4);
    g.fillStyle(STEEL).fillRect(x + width / 2 - 2, top - 14, 4, 10);
    for (let y = top + 26; y < GROUND_Y - 30; y += 34) {
      for (let wx = x + 16; wx < x + width - 22; wx += 30) {
        const lit = (wx * 13 + y * 7) % 3 !== 0;
        g.fillStyle(lit ? colors.window : colors.windowDark, lit ? 0.9 : 1).fillRect(wx, y, 16, 20);
      }
    }
  }

  private drawAntenna(g: Phaser.GameObjects.Graphics): void {
    const { x, width, top } = this.tower;
    const center = x + width / 2;
    g.fillStyle(STEEL).fillRect(center - 3, top, 6, GROUND_Y - top);
    g.lineStyle(3, STEEL);
    for (let y = top + 30; y < GROUND_Y - 20; y += 46) {
      g.lineBetween(center - width / 2, y, center + width / 2, y + 22);
      g.lineBetween(center + width / 2, y, center - width / 2, y + 22);
    }
    g.fillStyle(STEEL).fillRect(x - 4, GROUND_Y - 14, width + 8, 14);
  }

  private drawLighthouse(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics): void {
    const { x, width, top } = this.tower;
    const center = x + width / 2;
    const base = width / 2 + 14;
    const stripe = (GROUND_Y - top - 50) / 6;
    for (let i = 0; i < 6; i += 1) {
      const y0 = top + 50 + i * stripe;
      const y1 = y0 + stripe;
      const w0 = width / 2 + (14 * (y0 - top)) / (GROUND_Y - top);
      const w1 = width / 2 + (14 * (y1 - top)) / (GROUND_Y - top);
      g.fillStyle(i % 2 === 0 ? colors.red : colors.snow);
      g.fillTriangle(center - w0, y0, center + w0, y0, center + w1, y1);
      g.fillTriangle(center - w0, y0, center + w1, y1, center - w1, y1);
    }
    g.fillStyle(0x2a3a5e).fillRect(center - width / 2 - 6, top + 40, width + 12, 12);
    g.fillStyle(colors.gold).fillRect(center - width / 2 + 6, top + 12, width - 12, 28);
    g.fillStyle(colors.red).fillTriangle(
      center - width / 2 - 4,
      top + 14,
      center,
      top - 14,
      center + width / 2 + 4,
      top + 14,
    );
    g.fillStyle(0x2a3a5e).fillRect(center - base, GROUND_Y - 10, base * 2, 10);

    const beam = scene.add
      .triangle(center, top + 26, 0, 0, 520, -70, 520, 70, colors.gold, 0.18)
      .setOrigin(0, 0.5)
      .setDepth(Depth.markers);
    const glow = scene.add.circle(center, top + 26, 30, colors.gold, 0.35).setDepth(Depth.markers);
    this.parts.push(beam, glow);
    scene.tweens.add({
      targets: beam,
      angle: { from: -40, to: 40 },
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    scene.tweens.add({ targets: glow, scale: 1.4, alpha: 0.15, duration: 900, yoyo: true, repeat: -1 });
  }

  private addBeacon(scene: Phaser.Scene, x: number, y: number): void {
    const light = scene.add.circle(x, y, 6, WARNING_LIGHT).setDepth(Depth.markers);
    this.parts.push(light);
    scene.tweens.add({ targets: light, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
  }
}
