import * as Phaser from "phaser";
import { DIFFICULTIES, sackSize, scrollSpeed, showsTrajectory, type Difficulty } from "../../core/difficulty";
import { intersects } from "../../core/geometry";
import {
  launchGift,
  predictGift,
  resolveGift,
  stepGift,
  type GiftOutcome,
  type GiftState,
} from "../../core/gift";
import { buildHouse, type House } from "../../core/house";
import { clouds, houses, normalChimneys, type LevelDefinition } from "../../core/levels/types";
import { Run, type RunResult } from "../../core/run";
import { FIXED_STEP, GAME_WIDTH, SLEIGH_SCREEN_X } from "../../core/world";
import { levelById } from "../../levels";
import { isTouchDevice } from "../../platform/device";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { CloudView } from "../entities/CloudView";
import { GiftView } from "../entities/GiftView";
import { HouseView } from "../entities/HouseView";
import { GIFT_DROP_OFFSET_Y, Sleigh } from "../entities/Sleigh";
import { LevelEvents, RegistryKeys } from "../events";
import { colors, Depth, textStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { popText } from "../systems/popups";
import { SleighControl, type InputKind } from "../systems/SleighControl";
import { Trajectory } from "../systems/Trajectory";

export interface LevelSceneData {
  readonly levelId?: number;
}

type Phase = "takeoff" | "flying" | "finishing" | "crashed" | "done";

type Spawnable =
  | { readonly kind: "house"; readonly house: House }
  | { readonly kind: "cloud"; readonly x: number; readonly y: number };

interface LiveGift {
  state: GiftState;
  readonly view: GiftView;
}

const TAKEOFF_SECONDS = 1.6;
const TAKEOFF_Y = 462;
const CRUISE_Y = 320;
const THROW_COOLDOWN_MS = 400;
const FINISH_DELAY_SECONDS = 0.9;
const CRASH_DELAY_SECONDS = 1.4;
const FOLLOW_RATE = 12;
const SPAWN_AHEAD = GAME_WIDTH + 300;
const DESPAWN_BEHIND = 200;

export class LevelScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private difficulty: Difficulty = "normal";
  private run!: Run;
  private houses: House[] = [];
  private spawnables: Spawnable[] = [];
  private nextSpawn = 0;
  private houseViews = new Map<number, HouseView>();
  private cloudViews: CloudView[] = [];
  private gifts: LiveGift[] = [];
  private backdrop!: Backdrop;
  private sleigh!: Sleigh;
  private control!: SleighControl;
  private trajectory!: Trajectory;
  private showTrajectory = true;
  private phase: Phase = "takeoff";
  private phaseTime = 0;
  private simMs = 0;
  private accumulator = 0;
  private lastThrowMs = Number.NEGATIVE_INFINITY;
  private fullSpeed = 0;
  private speed = 0;
  private distance = 0;
  private sleighY = TAKEOFF_Y;
  private result: RunResult | null = null;
  private lastPublished = "";

  constructor() {
    super("level");
  }

  init(data: LevelSceneData): void {
    this.level = levelById(data.levelId ?? 1);
    this.houses = houses(this.level).map((element, index) => buildHouse(index, element));
    this.spawnables = [
      ...this.houses.map((house) => ({ kind: "house", house }) as const),
      ...clouds(this.level).map((cloud) => ({ kind: "cloud", x: cloud.x, y: cloud.y }) as const),
    ].sort((a, b) => spawnX(a) - spawnX(b));
    this.nextSpawn = 0;
    this.houseViews = new Map();
    this.cloudViews = [];
    this.gifts = [];
    this.phase = "takeoff";
    this.phaseTime = 0;
    this.simMs = 0;
    this.accumulator = 0;
    this.lastThrowMs = Number.NEGATIVE_INFINITY;
    this.speed = 0;
    this.distance = 0;
    this.sleighY = TAKEOFF_Y;
    this.result = null;
    this.lastPublished = "";
  }

  create(): void {
    const settings = DIFFICULTIES[this.difficulty];
    this.run = new Run({
      hearts: settings.hearts,
      sack: sackSize(this.difficulty, normalChimneys(this.level)),
      minDelivered: this.level.minDelivered,
      normalChimneys: normalChimneys(this.level),
    });
    this.fullSpeed = scrollSpeed(this.difficulty, this.level.speed);
    this.showTrajectory = showsTrajectory(this.difficulty, this.level.trajectoryHint);

    this.cameras.main.setScroll(0, 0);
    this.backdrop = new Backdrop(this);
    this.drawLaunchRoof();
    this.drawFinish();
    this.sleigh = new Sleigh(this, SLEIGH_SCREEN_X, TAKEOFF_Y);
    this.trajectory = new Trajectory(this);
    this.control = new SleighControl(
      this,
      TAKEOFF_Y,
      () => {
        this.tryThrow();
      },
      (kind: InputKind) => {
        this.registry.set("inputKind", kind);
      },
    );
    this.registry.set("inputKind", isTouchDevice() ? "touch" : "keyboard");

    const onThrow = () => {
      this.tryThrow();
    };
    this.events.on(LevelEvents.throw, onThrow);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(LevelEvents.throw, onThrow);
    });

    this.spawnAhead();
    this.publishState();
    this.scene.launch("hud");
    publish({ scene: "level", level: this.level.id });
  }

  override update(_time: number, deltaMs: number): void {
    this.accumulator += Math.min(deltaMs, 100) / 1000;
    while (this.accumulator >= FIXED_STEP) {
      this.step(FIXED_STEP);
      this.accumulator -= FIXED_STEP;
    }
    this.render(deltaMs / 1000);
  }

  private step(dt: number): void {
    if (this.phase === "done") return;
    this.simMs += dt * 1000;
    this.phaseTime += dt;

    switch (this.phase) {
      case "takeoff": {
        const t = Math.min(1, this.phaseTime / TAKEOFF_SECONDS);
        const eased = Phaser.Math.Easing.Sine.InOut(t);
        this.speed = this.fullSpeed * eased;
        this.sleighY = Phaser.Math.Linear(TAKEOFF_Y, CRUISE_Y, eased);
        if (t >= 1) {
          this.phase = "flying";
          this.phaseTime = 0;
          this.control.targetY = this.sleighY;
          this.control.enabled = true;
        }
        break;
      }
      case "flying":
        this.speed = this.fullSpeed;
        this.control.update(dt);
        this.sleighY += (this.control.targetY - this.sleighY) * (1 - Math.exp(-FOLLOW_RATE * dt));
        break;
      case "finishing":
        if (this.phaseTime >= FINISH_DELAY_SECONDS) this.showResults();
        break;
      case "crashed":
        this.speed *= Math.exp(-3 * dt);
        this.sleighY += 140 * dt;
        if (this.phaseTime >= CRASH_DELAY_SECONDS) this.showResults();
        break;
    }

    this.distance += this.speed * dt;
    this.stepGifts(dt);

    if (this.phase === "flying") {
      this.checkCollisions();
      if (this.sleighX() >= this.level.length) this.finish();
    }

    this.spawnAhead();
    this.despawnBehind();
  }

  private render(dt: number): void {
    this.cameras.main.setScroll(this.distance, 0);
    this.backdrop.update(this.distance);
    const bob = this.phase === "flying" ? Math.sin(this.simMs / 260) * 3 : 0;
    this.sleigh.setPosition(this.sleighX(), this.sleighY + bob);
    this.sleigh.setBlinking(this.run.isInvulnerable(this.simMs), this.simMs);
    for (const gift of this.gifts) gift.view.update(gift.state.x, gift.state.y, dt);

    if (this.showTrajectory && this.phase === "flying" && this.run.snapshot().giftsLeft > 0) {
      this.trajectory.draw(predictGift(this.launchState(), this.nearbyHouses()));
    } else {
      this.trajectory.hide();
    }
  }

  private sleighX(): number {
    return this.distance + SLEIGH_SCREEN_X;
  }

  private launchState(): GiftState {
    return launchGift(this.sleighX(), this.sleighY + GIFT_DROP_OFFSET_Y, this.speed);
  }

  private nearbyHouses(): House[] {
    const from = this.distance - DESPAWN_BEHIND;
    const to = this.distance + SPAWN_AHEAD;
    return this.houses.filter((house) => house.right >= from && house.left <= to);
  }

  private tryThrow(): void {
    if (this.phase !== "flying") return;
    if (this.simMs - this.lastThrowMs < THROW_COOLDOWN_MS) return;
    this.lastThrowMs = this.simMs;
    if (!this.run.throwGift()) {
      popText(this, this.sleighX(), this.sleighY - 60, texts.popups.empty, "#f4f7fb", 24);
      return;
    }
    const state = this.launchState();
    this.gifts.push({ state, view: new GiftView(this, state.x, state.y) });
    this.publishState();
  }

  private stepGifts(dt: number): void {
    const nearby = this.nearbyHouses();
    this.gifts = this.gifts.filter((gift) => {
      const next = stepGift(gift.state, dt);
      const outcome = resolveGift(gift.state, next, nearby);
      if (outcome.type === "flying") {
        gift.state = next;
        return true;
      }
      this.land(gift, outcome);
      return false;
    });
  }

  private land(gift: LiveGift, outcome: Exclude<GiftOutcome, { type: "flying" }>): void {
    if (outcome.type === "missed") {
      this.run.miss();
      gift.view.update(outcome.x, outcome.y, 0);
      gift.view.splat();
      popText(this, outcome.x, outcome.y - 30, texts.popups.miss, "#f4f7fb", 22);
      this.publishState();
      return;
    }

    const { house, perfect } = outcome;
    gift.view.sinkInto(house.chimney.centerX, house.chimney.topY);
    const delivery = this.run.deliver(house.id, house.chimney.kind, perfect);
    const x = house.chimney.centerX;
    const y = house.chimney.topY - 50;
    switch (delivery.type) {
      case "delivered": {
        this.houseViews.get(house.id)?.light();
        const multiplier = delivery.multiplier > 1 ? `  ×${delivery.multiplier}` : "";
        const label = delivery.perfect
          ? `${texts.popups.perfect} +${delivery.points}${multiplier}`
          : `+${delivery.points}${multiplier}`;
        popText(this, x, y, label, "#ffd166", delivery.perfect ? 34 : 30);
        break;
      }
      case "repeat":
        popText(this, x, y, texts.popups.repeat, "#f4f7fb", 24);
        break;
      case "burned":
        popText(this, x, y, `${texts.popups.burned} ${delivery.points}`, "#ff8c42", 28);
        break;
    }
    this.publishState();
  }

  private checkCollisions(): void {
    if (this.run.isInvulnerable(this.simMs)) return;
    const box = Sleigh.hitbox(this.sleighX(), this.sleighY);
    const cloud = this.cloudViews.find((candidate) => intersects(box, candidate.hitbox()));
    if (!cloud || !this.run.hit(this.simMs)) return;

    cloud.bump();
    this.cameras.main.shake(180, 0.006);
    this.publishState();
    if (!this.run.alive) this.crash();
  }

  private finish(): void {
    this.phase = "finishing";
    this.phaseTime = 0;
    this.control.enabled = false;
    this.result = this.run.finish();
    this.publishState();
  }

  private crash(): void {
    this.phase = "crashed";
    this.phaseTime = 0;
    this.control.enabled = false;
    this.result = this.run.finish();
    this.tweens.add({ targets: this.sleigh.view, angle: 25, duration: 500, ease: "Back.Out" });
  }

  private showResults(): void {
    if (!this.result) return;
    this.phase = "done";
    this.scene.pause();
    this.scene.launch("results", { levelId: this.level.id, result: this.result });
  }

  private spawnAhead(): void {
    for (
      let next = this.spawnables[this.nextSpawn];
      next && spawnX(next) <= this.distance + SPAWN_AHEAD;
      next = this.spawnables[this.nextSpawn]
    ) {
      if (next.kind === "house") this.houseViews.set(next.house.id, new HouseView(this, next.house));
      else this.cloudViews.push(new CloudView(this, next.x, next.y));
      this.nextSpawn += 1;
    }
  }

  private despawnBehind(): void {
    const limit = this.distance - DESPAWN_BEHIND;
    for (const [id, view] of this.houseViews) {
      if (view.right < limit) {
        view.destroy();
        this.houseViews.delete(id);
      }
    }
    this.cloudViews = this.cloudViews.filter((cloud) => {
      if (cloud.right >= limit) return true;
      cloud.destroy();
      return false;
    });
  }

  private publishState(): void {
    const snapshot = this.run.snapshot();
    const key = JSON.stringify(snapshot);
    if (key === this.lastPublished) return;
    this.lastPublished = key;
    this.registry.set(RegistryKeys.run, snapshot);
    publish({
      hearts: snapshot.hearts,
      gifts: snapshot.giftsLeft,
      delivered: snapshot.delivered,
      score: snapshot.score,
    });
  }

  private drawLaunchRoof(): void {
    const g = this.add.graphics().setDepth(Depth.houses);
    const left = 150;
    const width = 340;
    const top = TAKEOFF_Y + 30;
    g.fillStyle(colors.wall).fillRect(left, top, width, 700 - top);
    g.fillStyle(colors.snow).fillRoundedRect(left - 10, top - 10, width + 20, 18, 8);
    g.fillStyle(colors.windowDark);
    for (let x = left + 30; x < left + width - 40; x += 70) g.fillRect(x, top + 40, 30, 36);
  }

  private drawFinish(): void {
    const x = this.level.length;
    const g = this.add.graphics().setDepth(Depth.houses);
    g.fillStyle(0xd9c08f).fillRect(x, 250, 8, 450);
    g.fillStyle(colors.red).fillTriangle(x + 8, 250, x + 8, 320, x + 110, 285);
    this.add.text(x + 14, 272, "Meta", textStyle(22)).setDepth(Depth.houses);
  }
}

function spawnX(spawnable: Spawnable): number {
  return spawnable.kind === "house" ? spawnable.house.left : spawnable.x - 90;
}
