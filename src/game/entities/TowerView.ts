import type * as Phaser from "phaser";
import type { Rect } from "../../core/geometry";
import type { TowerElement } from "../../core/levels/types";
import { towerBox } from "../../core/obstacles";
import { GROUND_Y } from "../../core/world";
import { candy, Depth } from "../style";
import type { ElementView } from "./ElementView";

const BUILDING = 0x6f78ad;
const BUILDING_EDGE = 0x8e97c9;
const STEEL = 0xb8c4f0;
const WARNING_LIGHT = 0xff4d63;
const WINDOW_LIT = 0xffe27a;
const LAMP = 0xffe27a;
const OUTLINE = 5;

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
    const height = GROUND_Y - top + 6;
    g.fillStyle(BUILDING).fillRect(x, top, width, height);
    g.fillStyle(BUILDING_EDGE).fillRect(x, top, 12, height);
    g.lineStyle(OUTLINE, candy.ink).strokeRect(x, top, width, height);
    g.fillStyle(STEEL).fillRect(x + width / 2 - 3, top - 16, 6, 12);
    g.lineStyle(3, candy.ink).strokeRect(x + width / 2 - 3, top - 16, 6, 12);
    g.fillStyle(candy.cream).fillRoundedRect(x - 6, top - 7, width + 12, 13, 6.5);
    g.lineStyle(4, candy.ink).strokeRoundedRect(x - 6, top - 7, width + 12, 13, 6.5);
    for (let y = top + 26; y < GROUND_Y - 30; y += 34) {
      for (let wx = x + 18; wx < x + width - 22; wx += 30) {
        const lit = (wx * 13 + y * 7) % 3 !== 0;
        g.fillStyle(lit ? WINDOW_LIT : candy.empty).fillRoundedRect(wx, y, 16, 20, 3);
        g.lineStyle(3, candy.ink).strokeRoundedRect(wx, y, 16, 20, 3);
      }
    }
  }

  private drawAntenna(g: Phaser.GameObjects.Graphics): void {
    const { x, width, top } = this.tower;
    const center = x + width / 2;
    for (const [lineWidth, color] of [
      [7, candy.ink],
      [3, STEEL],
    ] as const) {
      g.lineStyle(lineWidth, color);
      for (let y = top + 30; y < GROUND_Y - 20; y += 46) {
        g.lineBetween(center - width / 2, y, center + width / 2, y + 22);
        g.lineBetween(center + width / 2, y, center - width / 2, y + 22);
      }
    }
    g.fillStyle(STEEL).fillRect(center - 4, top, 8, GROUND_Y - top);
    g.lineStyle(3, candy.ink).strokeRect(center - 4, top, 8, GROUND_Y - top);
    g.fillStyle(STEEL).fillRoundedRect(x - 4, GROUND_Y - 14, width + 8, 20, 4);
    g.lineStyle(4, candy.ink).strokeRoundedRect(x - 4, GROUND_Y - 14, width + 8, 20, 4);
  }

  private drawLighthouse(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics): void {
    const { x, width, top } = this.tower;
    const center = x + width / 2;
    const base = width / 2 + 14;
    const bodyTop = top + 50;
    const stripe = (GROUND_Y - bodyTop) / 6;
    const half = (y: number) => width / 2 + (14 * (y - top)) / (GROUND_Y - top);
    for (let i = 0; i < 6; i += 1) {
      const y0 = bodyTop + i * stripe;
      const y1 = y0 + stripe;
      const w0 = half(y0);
      const w1 = half(y1);
      g.fillStyle(i % 2 === 0 ? candy.pink : candy.cream);
      g.fillTriangle(center - w0, y0, center + w0, y0, center + w1, y1);
      g.fillTriangle(center - w0, y0, center + w1, y1, center - w1, y1);
    }
    g.lineStyle(OUTLINE, candy.ink)
      .beginPath()
      .moveTo(center - half(bodyTop), bodyTop)
      .lineTo(center + half(bodyTop), bodyTop)
      .lineTo(center + half(GROUND_Y), GROUND_Y)
      .lineTo(center - half(GROUND_Y), GROUND_Y)
      .closePath()
      .strokePath();
    g.fillStyle(LAMP).fillRect(center - width / 2 + 6, top + 12, width - 12, 28);
    g.lineStyle(4, candy.ink).strokeRect(center - width / 2 + 6, top + 12, width - 12, 28);
    g.fillStyle(candy.lilac).fillRoundedRect(center - width / 2 - 6, top + 40, width + 12, 12, 4);
    g.lineStyle(4, candy.ink).strokeRoundedRect(center - width / 2 - 6, top + 40, width + 12, 12, 4);
    g.fillStyle(candy.pink).fillTriangle(
      center - width / 2 - 4,
      top + 14,
      center,
      top - 14,
      center + width / 2 + 4,
      top + 14,
    );
    g.lineStyle(4, candy.ink).strokeTriangle(
      center - width / 2 - 4,
      top + 14,
      center,
      top - 14,
      center + width / 2 + 4,
      top + 14,
    );
    g.fillStyle(candy.lilac).fillRoundedRect(center - base, GROUND_Y - 10, base * 2, 16, 4);
    g.lineStyle(4, candy.ink).strokeRoundedRect(center - base, GROUND_Y - 10, base * 2, 16, 4);

    const beam = scene.add
      .triangle(center, top + 26, 0, 0, 520, -70, 520, 70, LAMP, 0.18)
      .setOrigin(0, 0.5)
      .setDepth(Depth.markers);
    const glow = scene.add.circle(center, top + 26, 30, LAMP, 0.35).setDepth(Depth.markers);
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
    const light = scene.add
      .circle(x, y, 6, WARNING_LIGHT)
      .setStrokeStyle(2.5, candy.ink)
      .setDepth(Depth.markers);
    this.parts.push(light);
    scene.tweens.add({ targets: light, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
  }
}
