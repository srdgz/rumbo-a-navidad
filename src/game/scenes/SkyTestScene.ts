import * as Phaser from "phaser";
import { scrollSpeed } from "../../core/difficulty";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { isTouchDevice } from "../../platform/device";
import { texts } from "../../texts";

const ROOF_TOP = 560;
const SLEIGH_X = GAME_WIDTH * 0.25;
const SLEIGH_MIN_Y = 90;
const SLEIGH_MAX_Y = ROOF_TOP - 70;
const KEYBOARD_SPEED = 420;
const FOLLOW_RATE = 12;

export class SkyTestScene extends Phaser.Scene {
  private sleigh!: Phaser.GameObjects.Container;
  private roofs!: Phaser.GameObjects.TileSprite;
  private hills!: Phaser.GameObjects.TileSprite;
  private keys!: Record<"up" | "down" | "w" | "s", Phaser.Input.Keyboard.Key>;
  private targetY = GAME_HEIGHT / 2 - 60;
  private dragStart: { pointerY: number; targetY: number } | null = null;
  private hint!: Phaser.GameObjects.Text;

  constructor() {
    super("sky-test");
  }

  create(): void {
    this.drawSky();
    this.drawStars();
    this.drawMoon();
    this.hills = this.add
      .tileSprite(0, ROOF_TOP - 120, GAME_WIDTH, 160, this.makeHillsTexture())
      .setOrigin(0, 0);
    this.roofs = this.add
      .tileSprite(0, ROOF_TOP, GAME_WIDTH, GAME_HEIGHT - ROOF_TOP, this.makeRoofsTexture())
      .setOrigin(0, 0);
    this.sleigh = this.makeSleigh();
    this.drawTitle();
    this.setUpInput();
    document.body.dataset.scene = this.scene.key;
  }

  override update(_time: number, deltaMs: number): void {
    const dt = deltaMs / 1000;
    const speed = scrollSpeed("normal", 1);
    this.roofs.tilePositionX += speed * dt;
    this.hills.tilePositionX += speed * 0.4 * dt;

    if (this.keys.up.isDown || this.keys.w.isDown) this.targetY -= KEYBOARD_SPEED * dt;
    if (this.keys.down.isDown || this.keys.s.isDown) this.targetY += KEYBOARD_SPEED * dt;
    this.targetY = Phaser.Math.Clamp(this.targetY, SLEIGH_MIN_Y, SLEIGH_MAX_Y);

    const follow = 1 - Math.exp(-FOLLOW_RATE * dt);
    this.sleigh.y += (this.targetY - this.sleigh.y) * follow;
  }

  private drawSky(): void {
    this.add
      .graphics()
      .fillGradientStyle(0x0b1d3a, 0x0b1d3a, 0x1f3b73, 0x1f3b73, 1)
      .fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  private drawStars(): void {
    const random = new Phaser.Math.RandomDataGenerator(["rumbo-a-navidad"]);
    for (let i = 0; i < 70; i += 1) {
      const star = this.add.circle(
        random.between(0, GAME_WIDTH),
        random.between(0, ROOF_TOP - 150),
        random.realInRange(1, 2.4),
        0xf4f7fb,
      );
      this.tweens.add({
        targets: star,
        alpha: { from: 1, to: 0.25 },
        duration: random.between(900, 2400),
        delay: random.between(0, 2000),
        yoyo: true,
        repeat: -1,
        ease: "Sine.InOut",
      });
    }
  }

  private drawMoon(): void {
    this.add.circle(1090, 120, 64, 0xffd166, 0.12);
    this.add.circle(1090, 120, 48, 0xf4f7fb);
    this.add.circle(1072, 108, 9, 0xdfe5ee);
    this.add.circle(1104, 138, 6, 0xdfe5ee);
  }

  private makeHillsTexture(): string {
    const key = "hills";
    const g = this.make.graphics({}, false);
    g.fillStyle(0x16305e);
    g.fillEllipse(110, 160, 300, 220);
    g.fillEllipse(420, 160, 380, 170);
    g.fillEllipse(700, 160, 280, 240);
    g.generateTexture(key, 800, 160);
    g.destroy();
    return key;
  }

  private makeRoofsTexture(): string {
    const key = "roofs";
    const width = 640;
    const height = GAME_HEIGHT - ROOF_TOP;
    const g = this.make.graphics({}, false);
    g.fillStyle(0x243b5e).fillRect(0, 40, width, height);
    const houses = [
      { x: 20, w: 150, roof: 0x7a2e2e, chimney: 100 },
      { x: 220, w: 120, roof: 0x2f5a46, chimney: 250 },
      { x: 390, w: 190, roof: 0x7a2e2e, chimney: 520 },
    ];
    for (const house of houses) {
      g.fillStyle(0x9c5a3c).fillRect(house.chimney, 0, 26, 40);
      g.fillStyle(0xf4f7fb).fillRect(house.chimney - 4, 0, 34, 8);
      g.fillStyle(house.roof).fillTriangle(house.x, 50, house.x + house.w / 2, 10, house.x + house.w, 50);
      g.fillStyle(0xf4f7fb).fillTriangle(
        house.x + house.w / 2 - 22,
        22,
        house.x + house.w / 2,
        10,
        house.x + house.w / 2 + 22,
        22,
      );
      g.fillStyle(0x3b4f73).fillRect(house.x + 10, 50, house.w - 20, height - 50);
      g.fillStyle(0xffb347).fillRect(house.x + 24, 70, 22, 26);
      g.fillStyle(0xffb347).fillRect(house.x + house.w - 46, 70, 22, 26);
    }
    g.fillStyle(0xf4f7fb).fillRect(0, height - 18, width, 18);
    g.generateTexture(key, width, height);
    g.destroy();
    return key;
  }

  private makeSleigh(): Phaser.GameObjects.Container {
    const reins = this.add.rectangle(70, 0, 150, 3, 0xd9c08f);
    const reindeerBack = this.add.rectangle(150, -6, 46, 22, 0x8a5a3b);
    const reindeerFront = this.add.rectangle(100, -6, 46, 22, 0x8a5a3b);
    const nose = this.add.circle(176, -12, 5, 0xff3b3b);
    const sleigh = this.add.rectangle(0, 0, 90, 34, 0xd63a3a);
    const runner = this.add.rectangle(0, 22, 100, 5, 0xffd166);
    const santa = this.add.circle(-12, -28, 16, 0xd63a3a);
    const beard = this.add.circle(-6, -22, 9, 0xf4f7fb);
    return this.add.container(SLEIGH_X, this.targetY, [
      reins,
      reindeerBack,
      reindeerFront,
      nose,
      sleigh,
      runner,
      santa,
      beard,
    ]);
  }

  private drawTitle(): void {
    const style = { fontFamily: "system-ui, sans-serif", color: "#f4f7fb" };
    this.add
      .text(GAME_WIDTH / 2, 70, texts.title, { ...style, fontSize: "56px", fontStyle: "bold" })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 124, texts.testScene.subtitle, { ...style, fontSize: "24px", color: "#ffd166" })
      .setOrigin(0.5);
    this.hint = this.add
      .text(GAME_WIDTH / 2, 176, this.hintText(isTouchDevice()), { ...style, fontSize: "26px" })
      .setOrigin(0.5);
  }

  private hintText(touch: boolean): string {
    return touch ? texts.testScene.touchHint : texts.testScene.keyboardHint;
  }

  private setUpInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error("Keyboard input is not available");
    const { UP, DOWN, W, S } = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: keyboard.addKey(UP),
      down: keyboard.addKey(DOWN),
      w: keyboard.addKey(W),
      s: keyboard.addKey(S),
    };
    keyboard.on("keydown", () => this.hint.setText(this.hintText(false)));

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.x > GAME_WIDTH / 2) return;
      this.dragStart = { pointerY: pointer.y, targetY: this.targetY };
      if (pointer.wasTouch) this.hint.setText(this.hintText(true));
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.dragStart || !pointer.isDown) return;
      this.targetY = this.dragStart.targetY + (pointer.y - this.dragStart.pointerY);
    });
    this.input.on("pointerup", () => {
      this.dragStart = null;
    });
  }
}
