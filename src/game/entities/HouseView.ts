import type * as Phaser from "phaser";
import { CHIMNEY_WIDTH, type House } from "../../core/house";
import type { HouseArt } from "../art/houses";
import { ItemKeys } from "../art/items";
import { sparkles } from "../systems/fx";
import { candy, Depth } from "../style";

const SMOKE = 0xc9c3e6;

export class HouseView {
  private readonly scene: Phaser.Scene;
  private readonly parts: Phaser.GameObjects.GameObject[] = [];
  private readonly windows: Phaser.GameObjects.Image[] = [];
  private marker: Phaser.GameObjects.Image | null = null;

  constructor(
    scene: Phaser.Scene,
    readonly house: House,
    art: HouseArt,
  ) {
    this.scene = scene;
    this.parts.push(scene.add.image(art.x, art.y, art.texture.key).setOrigin(0, 0).setDepth(Depth.houses));
    for (const window of art.windows) {
      const lit = scene.add.image(window.x, window.y, ItemKeys.windowLit).setDepth(Depth.houses).setAlpha(0);
      this.windows.push(lit);
      this.parts.push(lit);
    }
    if (house.chimney.kind === "lit") this.addSmoke();
    else this.addMarker(house.chimney.kind === "special");
  }

  get right(): number {
    return this.house.right;
  }

  light(): void {
    for (const window of this.windows) {
      this.scene.tweens.add({ targets: window, alpha: 1, duration: 300 });
    }
    const { chimney } = this.house;
    sparkles(this.scene, chimney.centerX, chimney.topY - 10);
    const marker = this.marker;
    if (!marker) return;
    this.marker = null;
    this.scene.tweens.killTweensOf(marker);
    this.scene.tweens.add({
      targets: marker,
      y: marker.y - 60,
      scale: marker.scale * 2,
      alpha: 0,
      duration: 700,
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
    const y = chimney.topY - (special ? 64 : 38);
    if (special) {
      const halo = this.scene.add.circle(chimney.centerX, y, 54, candy.yellow, 0.22).setDepth(Depth.markers);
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
        .fillStyle(candy.yellow)
        .fillRoundedRect(chimney.left - 7, chimney.topY - 9, CHIMNEY_WIDTH + 14, 10, 5)
        .lineStyle(3, candy.ink)
        .strokeRoundedRect(chimney.left - 7, chimney.topY - 9, CHIMNEY_WIDTH + 14, 10, 5);
      this.parts.push(trim);
    }
    const scale = special ? 1.2 : 0.5;
    const marker = this.scene.add
      .image(chimney.centerX, y, ItemKeys.star)
      .setScale(scale)
      .setDepth(Depth.markers);
    this.scene.tweens.add({
      targets: marker,
      scale: { from: scale * 0.85, to: scale * 1.15 },
      angle: { from: -8, to: 8 },
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    this.marker = marker;
  }

  private addSmoke(): void {
    const { chimney } = this.house;
    const flames = this.scene.add
      .triangle(chimney.centerX, chimney.topY - 8, 0, 16, 13, -10, 26, 16, 0xff8c42)
      .setStrokeStyle(3, candy.ink)
      .setDepth(Depth.markers);
    const core = this.scene.add
      .triangle(chimney.centerX, chimney.topY - 4, 0, 10, 7, -4, 14, 10, candy.yellow)
      .setDepth(Depth.markers);
    this.parts.push(flames, core);
    this.scene.tweens.add({ targets: [flames, core], scaleY: 1.35, duration: 240, yoyo: true, repeat: -1 });
    const smoke = this.scene.add
      .particles(chimney.centerX, chimney.topY - 14, ItemKeys.puff, {
        speedY: { min: -60, max: -40 },
        speedX: { min: -30, max: -10 },
        scale: { start: 0.6, end: 1.8 },
        alpha: { start: 0.6, end: 0 },
        tint: SMOKE,
        lifespan: 1800,
        frequency: 260,
      })
      .setDepth(Depth.markers);
    this.parts.push(smoke);
  }
}
