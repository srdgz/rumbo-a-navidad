import * as Phaser from "phaser";
import type { RunSnapshot } from "../../core/run";
import { GAME_WIDTH } from "../../core/world";
import { texts } from "../../texts";
import { LevelEvents, RegistryKeys, type Hint, type LevelInfo } from "../events";
import { colors, textStyle } from "../style";
import type { InputKind } from "../systems/SleighControl";
import { bellIcon, drawGiftIcon, drawHeart } from "../ui/icons";

const PAUSE = { x: GAME_WIDTH - 52, y: 46, radius: 32 };
const SCORE_RIGHT = GAME_WIDTH - 112;
const HINT_Y = 200;

export class HudScene extends Phaser.Scene {
  private hearts!: Phaser.GameObjects.Graphics;
  private gifts!: Phaser.GameObjects.Text;
  private delivered!: Phaser.GameObjects.Text;
  private score!: Phaser.GameObjects.Text;
  private bell!: Phaser.GameObjects.Container;
  private hint: Phaser.GameObjects.Text | null = null;
  private shownScore = 0;
  private endless = false;

  constructor() {
    super("hud");
  }

  create(): void {
    this.shownScore = 0;
    this.hint = null;
    this.endless = (this.registry.get(RegistryKeys.level) as LevelInfo | undefined)?.endless ?? false;
    const panel = this.add.graphics();
    panel.fillStyle(colors.skyTop, 0.55).fillRoundedRect(16, 14, 300, 112, 18);
    panel.fillStyle(colors.skyTop, 0.55).fillRoundedRect(SCORE_RIGHT - 210, 14, 230, 64, 18);

    this.hearts = this.add.graphics();
    drawGiftIcon(this.add.graphics(), 52, 98, 1);
    this.gifts = this.add.text(78, 98, "", textStyle(28)).setOrigin(0, 0.5);
    this.delivered = this.add.text(168, 98, "", textStyle(22, "#ffd166")).setOrigin(0, 0.5);
    this.score = this.add.text(SCORE_RIGHT, 46, "0", textStyle(34)).setOrigin(1, 0.5);
    this.bell = bellIcon(this, SCORE_RIGHT - 180, 46, 15, true).setVisible(false);

    this.createPauseButton();
    this.showIntro();

    const onRun = (_parent: unknown, snapshot: RunSnapshot) => {
      this.renderSnapshot(snapshot);
    };
    const onHint = (hint: Hint) => {
      this.showHint(hint.text, hint.ms);
    };
    const events = this.registry.events;
    const levelEvents = this.scene.get("level").events;
    events.on(`changedata-${RegistryKeys.run}`, onRun);
    levelEvents.on(LevelEvents.hint, onHint);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      events.off(`changedata-${RegistryKeys.run}`, onRun);
      levelEvents.off(LevelEvents.hint, onHint);
    });

    const snapshot = this.registry.get(RegistryKeys.run) as RunSnapshot | undefined;
    if (snapshot) this.renderSnapshot(snapshot);
  }

  private inputKind(): InputKind {
    return this.registry.get(RegistryKeys.inputKind) === "touch" ? "touch" : "keyboard";
  }

  private renderSnapshot(snapshot: RunSnapshot): void {
    this.hearts.clear();
    for (let i = 0; i < snapshot.maxHearts; i += 1) {
      drawHeart(this.hearts, 48 + i * 46, 46, 17, i < snapshot.hearts);
    }
    this.gifts.setText(texts.hud.gifts(snapshot.giftsLeft));
    this.delivered.setText(
      this.endless
        ? texts.hud.deliveredEndless(snapshot.delivered)
        : texts.hud.delivered(snapshot.delivered, snapshot.minDelivered),
    );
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

  private createPauseButton(): void {
    const circle = this.add
      .circle(PAUSE.x, PAUSE.y, PAUSE.radius, colors.skyTop, 0.7)
      .setStrokeStyle(3, colors.gold)
      .setInteractive({ useHandCursor: true });
    this.add.rectangle(PAUSE.x - 8, PAUSE.y, 8, 26, colors.snow);
    this.add.rectangle(PAUSE.x + 8, PAUSE.y, 8, 26, colors.snow);
    circle.on("pointerdown", () => {
      this.scene.get("level").events.emit(LevelEvents.pause);
    });
  }

  private showIntro(): void {
    const level = this.registry.get(RegistryKeys.level) as LevelInfo | undefined;
    if (level?.endless) {
      this.showHint(texts.hud.endless(level.best), 3000);
    } else if (!level || level.tutorial) {
      this.showHint(this.inputKind() === "touch" ? texts.hints.touch : texts.hints.keyboard, 6000);
    } else {
      this.showHint(texts.hud.level(level.id, level.name), 3000);
    }
  }

  private showHint(text: string, ms: number): void {
    if (this.hint) {
      this.tweens.killTweensOf(this.hint);
      this.hint.destroy();
    }
    const hint = this.add
      .text(GAME_WIDTH / 2, HINT_Y, text, { ...textStyle(30), align: "center", wordWrap: { width: 900 } })
      .setOrigin(0.5);
    this.hint = hint;
    this.tweens.add({ targets: hint, scale: { from: 0.8, to: 1 }, duration: 250, ease: "Back.Out" });
    this.tweens.add({
      targets: hint,
      alpha: 0,
      delay: ms,
      duration: 600,
      onComplete: () => {
        hint.destroy();
        if (this.hint === hint) this.hint = null;
      },
    });
  }
}
