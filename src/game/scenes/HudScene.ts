import * as Phaser from "phaser";
import type { RunSnapshot } from "../../core/run";
import { GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { LevelEvents, RegistryKeys } from "../events";
import { colors, textStyle } from "../style";
import type { InputKind } from "../systems/SleighControl";

const BUTTON = { x: 1170, y: 380, radius: 64 };

export class HudScene extends Phaser.Scene {
  private hearts!: Phaser.GameObjects.Graphics;
  private gifts!: Phaser.GameObjects.Text;
  private delivered!: Phaser.GameObjects.Text;
  private score!: Phaser.GameObjects.Text;
  private throwButton!: Phaser.GameObjects.Container;
  private bell!: Phaser.GameObjects.Container;
  private shownScore = 0;

  constructor() {
    super("hud");
  }

  create(): void {
    this.shownScore = 0;
    const panel = this.add.graphics();
    panel.fillStyle(colors.skyTop, 0.55).fillRoundedRect(16, 14, 300, 112, 18);
    panel.fillStyle(colors.skyTop, 0.55).fillRoundedRect(GAME_WIDTH - 236, 14, 220, 64, 18);

    this.hearts = this.add.graphics();
    drawGiftIcon(this.add.graphics(), 52, 98, 1);
    this.gifts = this.add.text(78, 98, "", textStyle(28)).setOrigin(0, 0.5);
    this.delivered = this.add.text(168, 98, "", textStyle(22, "#ffd166")).setOrigin(0, 0.5);
    this.score = this.add.text(GAME_WIDTH - 36, 46, "0", textStyle(34)).setOrigin(1, 0.5);
    this.bell = this.createBell(GAME_WIDTH - 210, 46);

    this.createThrowButton();
    this.showHint();

    const onRun = (_parent: unknown, snapshot: RunSnapshot) => {
      this.renderSnapshot(snapshot);
    };
    const onInputKind = (_parent: unknown, kind: InputKind) => {
      this.renderInputKind(kind);
    };
    this.registry.events.on(`changedata-${RegistryKeys.run}`, onRun);
    this.registry.events.on("changedata-inputKind", onInputKind);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.registry.events.off(`changedata-${RegistryKeys.run}`, onRun);
      this.registry.events.off("changedata-inputKind", onInputKind);
    });

    const snapshot = this.registry.get(RegistryKeys.run) as RunSnapshot | undefined;
    if (snapshot) this.renderSnapshot(snapshot);
    this.renderInputKind(this.inputKind());
  }

  private inputKind(): InputKind {
    return this.registry.get("inputKind") === "touch" ? "touch" : "keyboard";
  }

  private renderSnapshot(snapshot: RunSnapshot): void {
    this.hearts.clear();
    for (let i = 0; i < snapshot.maxHearts; i += 1) {
      drawHeart(this.hearts, 48 + i * 46, 46, 17, i < snapshot.hearts);
    }
    this.gifts.setText(texts.hud.gifts(snapshot.giftsLeft));
    this.delivered.setText(texts.hud.delivered(snapshot.delivered, snapshot.minDelivered));
    if (snapshot.bell && !this.bell.visible) {
      this.bell.setVisible(true);
      this.tweens.add({ targets: this.bell, scale: { from: 2.2, to: 1 }, duration: 500, ease: "Back.Out" });
    }
    if (snapshot.score !== this.shownScore) {
      this.shownScore = snapshot.score;
      this.score.setText(String(snapshot.score));
      this.tweens.add({ targets: this.score, scale: { from: 1.3, to: 1 }, duration: 250 });
    }
  }

  private renderInputKind(kind: InputKind): void {
    const visible = kind === "touch";
    this.throwButton.setVisible(visible);
    publish({ throwButton: visible ? "visible" : "hidden" });
  }

  private createBell(x: number, y: number): Phaser.GameObjects.Container {
    return this.add
      .container(x, y, [
        this.add.triangle(0, 0, -12, 12, 12, 12, 0, -15, colors.gold),
        this.add.circle(0, -4, 10, colors.gold),
        this.add.rectangle(0, 12, 28, 5, 0xf0b43c),
        this.add.circle(0, 16, 4, 0xf0b43c),
      ])
      .setVisible(false);
  }

  private createThrowButton(): void {
    const button = this.add.container(BUTTON.x, BUTTON.y);
    this.throwButton = button;
    const circle = this.add
      .circle(0, 0, BUTTON.radius, colors.red, 0.9)
      .setStrokeStyle(5, colors.gold)
      .setInteractive({ useHandCursor: true });
    const icon = this.add.graphics();
    drawGiftIcon(icon, 0, -10, 1.6);
    const label = this.add.text(0, 34, texts.hud.throw, textStyle(18)).setOrigin(0.5);
    button.add([circle, icon, label]);

    circle.on("pointerdown", () => {
      this.scene.get("level").events.emit(LevelEvents.throw);
      this.tweens.add({ targets: button, scale: { from: 0.88, to: 1 }, duration: 160 });
    });
  }

  private showHint(): void {
    const hint = this.add
      .text(
        GAME_WIDTH / 2,
        200,
        this.inputKind() === "touch" ? texts.hints.touch : texts.hints.keyboard,
        textStyle(26),
      )
      .setOrigin(0.5);
    this.tweens.add({
      targets: hint,
      alpha: 0,
      delay: 6000,
      duration: 800,
      onComplete: () => {
        hint.destroy();
      },
    });
  }
}

function drawHeart(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, full: boolean): void {
  g.fillStyle(full ? 0xff4d6d : 0x3a4a6b, 1);
  g.fillCircle(x - r * 0.5, y - r * 0.2, r * 0.58);
  g.fillCircle(x + r * 0.5, y - r * 0.2, r * 0.58);
  g.fillTriangle(x - r * 1.05, y, x + r * 1.05, y, x, y + r * 1.05);
}

function drawGiftIcon(g: Phaser.GameObjects.Graphics, x: number, y: number, scale: number): void {
  const s = 26 * scale;
  g.fillStyle(colors.green).fillRect(x - s / 2, y - s / 2, s, s);
  g.fillStyle(colors.gold).fillRect(x - s * 0.1, y - s / 2, s * 0.2, s);
  g.fillStyle(colors.gold).fillRect(x - s / 2, y - s * 0.1, s, s * 0.2);
  g.fillStyle(colors.gold).fillEllipse(x - s * 0.2, y - s * 0.62, s * 0.4, s * 0.28);
  g.fillStyle(colors.gold).fillEllipse(x + s * 0.2, y - s * 0.62, s * 0.4, s * 0.28);
}
