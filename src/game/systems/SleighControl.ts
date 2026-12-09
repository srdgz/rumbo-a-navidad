import * as Phaser from "phaser";
import { GAME_WIDTH, SLEIGH_MAX_Y, SLEIGH_MIN_Y } from "../../core/world";

const KEYBOARD_SPEED = 420;

export type InputKind = "keyboard" | "touch";

export class SleighControl {
  targetY: number;
  enabled = false;
  private dragPointerId: number | null = null;
  private dragStartPointerY = 0;
  private dragStartTargetY = 0;
  private readonly keys: Phaser.Input.Keyboard.Key[][];

  constructor(
    scene: Phaser.Scene,
    initialY: number,
    onThrow: () => void,
    onInputKind: (kind: InputKind) => void,
  ) {
    this.targetY = initialY;
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error("Keyboard input is not available");
    const { UP, DOWN, W, S, SPACE, ENTER } = Phaser.Input.Keyboard.KeyCodes;
    this.keys = [
      [keyboard.addKey(UP), keyboard.addKey(W)],
      [keyboard.addKey(DOWN), keyboard.addKey(S)],
    ];
    keyboard.addKey(SPACE).on("down", onThrow);
    keyboard.addKey(ENTER).on("down", onThrow);
    keyboard.on("keydown", () => {
      onInputKind("keyboard");
    });

    scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) onInputKind("touch");
      if (pointer.x > GAME_WIDTH / 2 || this.dragPointerId !== null) return;
      this.dragPointerId = pointer.id;
      this.dragStartPointerY = pointer.y;
      this.dragStartTargetY = this.targetY;
    });
    scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.enabled || pointer.id !== this.dragPointerId) return;
      const delta = pointer.y - this.dragStartPointerY;
      const wanted = this.dragStartTargetY + delta;
      const clamped = this.clamp(wanted);
      if (clamped !== wanted) this.dragStartTargetY = clamped - delta;
      this.targetY = clamped;
    });
    const release = (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.dragPointerId) this.dragPointerId = null;
    };
    scene.input.on("pointerup", release);
    scene.input.on("pointerupoutside", release);
  }

  update(dt: number, drift = 0): void {
    if (!this.enabled) return;
    this.targetY += drift * dt;
    if (this.dragPointerId !== null) this.dragStartTargetY += drift * dt;
    const [up = [], down = []] = this.keys;
    if (up.some((key) => key.isDown)) this.targetY -= KEYBOARD_SPEED * dt;
    if (down.some((key) => key.isDown)) this.targetY += KEYBOARD_SPEED * dt;
    this.targetY = this.clamp(this.targetY);
  }

  private clamp(y: number): number {
    return Phaser.Math.Clamp(y, SLEIGH_MIN_Y, SLEIGH_MAX_Y);
  }
}
