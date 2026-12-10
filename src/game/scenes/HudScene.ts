import * as Phaser from "phaser";
import type { RunSnapshot } from "../../core/run";
import { GAME_WIDTH } from "../../core/world";
import { texts } from "../../texts";
import { LevelEvents, RegistryKeys, type Hint, type LevelInfo } from "../events";
import { candy, pillStyle, textStyle } from "../style";
import type { InputKind } from "../systems/SleighControl";
import { drawPill, roundButton } from "../ui/Button";
import { bellIcon, giftIcon, heartIcon, heartTexture } from "../ui/icons";

const PAUSE = { x: GAME_WIDTH - 52, y: 46, radius: 32 };
const SCORE_RIGHT = GAME_WIDTH - 118;
const HEART_GAP = 50;
const HEART_SIZE = 40;
const LEFT = 18;
const HINT_Y = 200;

export class HudScene extends Phaser.Scene {
  private heartPill!: Phaser.GameObjects.Graphics;
  private hearts: Phaser.GameObjects.Image[] = [];
  private gifts!: Phaser.GameObjects.Text;
  private delivered!: Phaser.GameObjects.Text;
  private score!: Phaser.GameObjects.Text;
  private bell!: Phaser.GameObjects.Image;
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
    this.hearts = [];
    this.heartPill = this.add.graphics();
    drawPill(this.add.graphics(), LEFT, 82, 330, 50);
    drawPill(this.add.graphics(), SCORE_RIGHT - 186, 18, 212, 56);
    giftIcon(this, LEFT + 34, 106, 40);
    this.gifts = this.add.text(LEFT + 60, 106, "", pillStyle(24)).setOrigin(0, 0.5);
    this.delivered = this.add.text(LEFT + 132, 106, "", pillStyle(22, false)).setOrigin(0, 0.5);
    this.score = this.add.text(SCORE_RIGHT, 45, "0", pillStyle(32)).setOrigin(1, 0.5);
    this.bell = bellIcon(this, SCORE_RIGHT - 150, 45, 13, true).setVisible(false);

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
    if (this.hearts.length !== snapshot.maxHearts) this.layoutHearts(snapshot.maxHearts);
    this.hearts.forEach((heart, i) => heart.setTexture(heartTexture(i < snapshot.hearts)));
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

  private layoutHearts(count: number): void {
    for (const heart of this.hearts) heart.destroy();
    this.heartPill.clear();
    drawPill(this.heartPill, LEFT, 16, 30 + count * HEART_GAP, 56);
    this.hearts = Array.from({ length: count }, (_, i) =>
      heartIcon(this, LEFT + 40 + i * HEART_GAP, 44, HEART_SIZE, true),
    );
  }

  private createPauseButton(): void {
    const circle = roundButton(this, PAUSE.x, PAUSE.y, PAUSE.radius, candy.pink);
    for (const dx of [-8, 8]) {
      this.add.rectangle(PAUSE.x + dx, PAUSE.y, 9, 26, candy.cream).setStrokeStyle(3, candy.ink);
    }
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
      .text(GAME_WIDTH / 2, HINT_Y, text, { ...textStyle(30), align: "center", wordWrap: { width: 1080 } })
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
