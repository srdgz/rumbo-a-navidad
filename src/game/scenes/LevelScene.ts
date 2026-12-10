import * as Phaser from "phaser";
import { DIFFICULTIES, sackSize, scrollSpeed, showsTrajectory, type Difficulty } from "../../core/difficulty";
import { intersects, type Rect } from "../../core/geometry";
import {
  launchGift,
  predictGift,
  resolveGift,
  stepGift,
  type GiftOutcome,
  type GiftState,
  type GiftWorld,
} from "../../core/gift";
import { EndlessCourse, endlessSpeed, speedLevel } from "../../core/endless";
import { buildHouse, type House } from "../../core/house";
import {
  isCollectible,
  targetChimneys,
  type CollectibleElement,
  type FogElement,
  type LevelDefinition,
  type LevelElement,
  type Theme,
  type WindElement,
} from "../../core/levels/types";
import { CLOUD_SIZE, firstThrowFor, fogAt, solidBoxes, STORM_SIZE, windAt } from "../../core/obstacles";
import { isCompleted, recordEndless, recordResult, usesGoldenSleigh } from "../../core/progress";
import { Run, type CollectResult, type RunResult } from "../../core/run";
import { GIFT_DROP_OFFSET_Y, sleighBounds, sleighHitbox } from "../../core/sleigh";
import { FIXED_STEP, GAME_WIDTH, SLEIGH_SCREEN_X } from "../../core/world";
import { levels, levelById, nextLevelId } from "../../levels";
import { SECTION_LENGTH, sections as endlessSections } from "../../levels/endless";
import { isTouchDevice } from "../../platform/device";
import { publish } from "../../platform/testHooks";
import { isDevMode, levelFromUrl } from "../../platform/url";
import { texts } from "../../texts";
import { BalloonView } from "../entities/BalloonView";
import { BirdView } from "../entities/BirdView";
import { CloudView } from "../entities/CloudView";
import { CollectibleView } from "../entities/CollectibleView";
import type { ElementView } from "../entities/ElementView";
import { GiftView } from "../entities/GiftView";
import { HouseView } from "../entities/HouseView";
import { PlaneView } from "../entities/PlaneView";
import { Sleigh } from "../entities/Sleigh";
import { SnowmanView } from "../entities/SnowmanView";
import { TowerView } from "../entities/TowerView";
import { WindView } from "../entities/WindView";
import { LevelEvents, RegistryKeys, type Hint, type LevelInfo } from "../events";
import { getSave, updateSave } from "../save";
import { Depth, textColors, themes, candy, titleStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { DevTools } from "../systems/DevTools";
import { FogLayer } from "../systems/FogLayer";
import { popText } from "../systems/popups";
import { SleighControl, type InputKind } from "../systems/SleighControl";
import { Trajectory } from "../systems/Trajectory";
import type { PauseSceneData } from "./PauseScene";
import type { ResultsSceneData } from "./ResultsScene";
import { audio } from "../audio/AudioEngine";
import { houseArt, type HouseArt } from "../art/houses";
import { queueArt } from "../art/load";
import { snowPuff, sparkles } from "../systems/fx";

export interface LevelSceneData {
  readonly levelId?: number;
  readonly endless?: boolean;
}

type Phase = "takeoff" | "flying" | "finishing" | "crashed" | "done";

interface Spawnable {
  readonly at: number;
  readonly create: () => void;
}

interface LiveElement {
  readonly view: ElementView;
  readonly born: number;
}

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
const FOG_PROBE = GAME_WIDTH * 0.6;
const SLOW_MOTION = 0.25;
const SLOW_MOTION_MAX_MS = 900;
const HINT_NOW_MS = 2200;
const HINT_EARLY_MS = 4000;
const SPEED_RATE = 1.5;
const ENDLESS_THEMES: readonly Theme[] = [
  "pueblo",
  "bosque",
  "ciudad",
  "barrio",
  "puerto",
  "montana",
  "tormenta",
];

const LAUNCH_WALL = 0x8f86c4;

export class LevelScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private difficulty: Difficulty = "normal";
  private run!: Run;
  private houses: House[] = [];
  private solids: Rect[] = [];
  private winds: WindElement[] = [];
  private fogs: FogElement[] = [];
  private spawnables: Spawnable[] = [];
  private nextSpawn = 0;
  private houseViews = new Map<number, HouseView>();
  private houseArts = new Map<number, HouseArt>();
  private live: LiveElement[] = [];
  private collectibles: CollectibleView[] = [];
  private gifts: LiveGift[] = [];
  private backdrop!: Backdrop;
  private fog!: FogLayer;
  private sleigh!: Sleigh;
  private control!: SleighControl;
  private trajectory!: Trajectory;
  private dev: DevTools | null = null;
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
  private tutorial = false;
  private nowShown = false;
  private earlyShown = false;
  private slowUntilMs = 0;
  private slowing = false;
  private course: EndlessCourse | null = null;
  private nextHouseId = 0;
  private flightSeconds = 0;

  constructor() {
    super("level");
  }

  init(data: LevelSceneData): void {
    this.course = data.endless
      ? new EndlessCourse(endlessSections, Math.floor(Math.random() * 2 ** 31))
      : null;
    this.level = this.course ? endlessLevel() : levelById(pickLevel(data.levelId));
    this.houses = [];
    this.houseArts = new Map();
    this.solids = [];
    this.winds = [];
    this.fogs = [];
    this.spawnables = [];
    this.nextSpawn = 0;
    this.nextHouseId = 0;
    this.flightSeconds = 0;
    this.houseViews = new Map();
    this.live = [];
    this.collectibles = [];
    this.gifts = [];
    this.dev = null;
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
    const save = getSave();
    this.difficulty = save.difficulty;
    this.tutorial = !this.course && this.level.id === 1 && !isCompleted(save, 1);
    this.nowShown = false;
    this.earlyShown = false;
    this.slowing = false;
    if (this.course) this.extendCourse();
    else this.addElements(this.level.elements);
  }

  preload(): void {
    const arts = this.course ? endlessHouseArts() : [...this.houseArts.values()];
    queueArt(
      this,
      arts.map((art) => art.texture),
    );
  }

  create(): void {
    audio.music("level");
    audio.sleighBells(true);
    const save = getSave();
    const settings = DIFFICULTIES[this.difficulty];
    const targets = targetChimneys(this.level);
    this.run = new Run(
      this.course
        ? { hearts: settings.hearts, sack: Number.POSITIVE_INFINITY, minDelivered: 0, targetChimneys: 0 }
        : {
            hearts: settings.hearts,
            sack: sackSize(this.difficulty, targets),
            minDelivered: this.level.minDelivered,
            targetChimneys: targets,
          },
    );
    this.fullSpeed = scrollSpeed(this.difficulty, this.course ? endlessSpeed(0) : this.level.speed);
    this.showTrajectory = showsTrajectory(this.difficulty, this.level.trajectoryHint);

    this.cameras.main.setScroll(0, 0);
    this.cameras.main.setBackgroundColor(themes[this.level.theme].skyTop);
    this.backdrop = new Backdrop(this, this.level.theme);
    this.fog = new FogLayer(this);
    this.drawLaunchRoof();
    if (!this.course) this.drawFinish();
    const golden = this.course !== null && usesGoldenSleigh(save);
    this.sleigh = new Sleigh(this, SLEIGH_SCREEN_X, TAKEOFF_Y, golden);
    this.trajectory = new Trajectory(this);
    this.control = new SleighControl(
      this,
      TAKEOFF_Y,
      () => {
        this.tryThrow();
      },
      (kind: InputKind) => {
        this.registry.set(RegistryKeys.inputKind, kind);
      },
    );
    this.registry.set(RegistryKeys.inputKind, isTouchDevice() ? "touch" : "keyboard");
    const info: LevelInfo = {
      id: this.level.id,
      name: this.level.name,
      tutorial: this.tutorial,
      endless: this.course !== null,
      best: save.endlessBest,
    };
    this.registry.set(RegistryKeys.level, info);

    const onPause = () => {
      this.openPause();
    };
    this.events.on(LevelEvents.pause, onPause);
    this.game.events.on(Phaser.Core.Events.BLUR, onPause);
    this.game.events.on(Phaser.Core.Events.HIDDEN, onPause);
    this.input.keyboard?.on("keydown-P", onPause);
    this.input.keyboard?.on("keydown-ESC", onPause);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(LevelEvents.pause, onPause);
      this.game.events.off(Phaser.Core.Events.BLUR, onPause);
      this.game.events.off(Phaser.Core.Events.HIDDEN, onPause);
    });

    if (isDevMode()) {
      this.dev = new DevTools(this, {
        startLevel: (id) => {
          if (levels.some((level) => level.id === id)) this.scene.restart({ levelId: id });
        },
        skipToEnd: () => {
          this.skipToEnd();
        },
      });
    }

    this.spawnAhead();
    this.publishState();
    this.scene.launch("hud");
    publish({ scene: "level", level: this.level.id, bell: false, mode: this.course ? "endless" : "levels" });
  }

  override update(_time: number, deltaMs: number): void {
    const timeScale = this.slowing ? SLOW_MOTION : 1;
    this.accumulator += (Math.min(deltaMs, 100) / 1000) * timeScale;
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
        if (this.course) this.speedUp(dt);
        this.speed += (this.fullSpeed - this.speed) * (1 - Math.exp(-SPEED_RATE * dt));
        this.control.update(dt, windAt(this.winds, this.sleighX()).push);
        this.sleighY += (this.control.targetY - this.sleighY) * (1 - Math.exp(-FOLLOW_RATE * dt));
        if (this.tutorial) this.guideFirstThrow();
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
    this.extendCourse();
    this.spawnAhead();
    const now = this.simMs / 1000;
    for (const { view, born } of this.live) view.update({ seconds: now - born, distance: this.distance });

    if (this.phase === "flying") {
      this.checkCollisions();
      this.checkCollectibles();
      if (!this.course && this.sleighX() >= this.level.length) this.finish();
    }

    this.despawnBehind();
  }

  private render(dt: number): void {
    this.cameras.main.setScroll(this.distance, 0);
    this.backdrop.update(this.distance);
    this.fog.update(fogAt(this.fogs, this.distance + FOG_PROBE));
    const bob = this.phase === "flying" ? Math.sin(this.simMs / 260) * 3 : 0;
    this.sleigh.setPosition(this.sleighX(), this.sleighY + bob);
    this.sleigh.setBlinking(this.run.isInvulnerable(this.simMs), this.simMs);
    for (const gift of this.gifts) gift.view.update(gift.state.x, gift.state.y, dt);

    if (this.showTrajectory && this.phase === "flying" && this.run.snapshot().giftsLeft > 0) {
      this.trajectory.draw(predictGift(this.launchState(), this.giftWorld(), this.gustAt));
    } else {
      this.trajectory.hide();
    }

    this.dev?.draw({
      sleigh: sleighHitbox(this.sleighX(), this.sleighY),
      hazards: this.live.flatMap(({ view }) => view.hazards()),
      solids: this.solids,
      collectibles: this.collectibles.map((view) => view.box),
      houses: this.giftWorld().houses,
    });
  }

  private readonly gustAt = (x: number): number => windAt(this.winds, x).gust;

  private sleighX(): number {
    return this.distance + SLEIGH_SCREEN_X;
  }

  private launchState(): GiftState {
    return launchGift(this.sleighX(), this.sleighY + GIFT_DROP_OFFSET_Y, this.speed);
  }

  private giftWorld(): GiftWorld {
    const from = this.distance - DESPAWN_BEHIND;
    const to = this.distance + SPAWN_AHEAD;
    return {
      houses: this.houses.filter((house) => house.right >= from && house.left <= to),
      solids: this.solids.filter((solid) => solid.x + solid.width >= from && solid.x <= to),
    };
  }

  private tryThrow(): void {
    if (this.phase !== "flying") return;
    if (this.simMs - this.lastThrowMs < THROW_COOLDOWN_MS) return;
    this.lastThrowMs = this.simMs;
    this.slowUntilMs = 0;
    if (!this.run.throwGift()) {
      popText(this, this.sleighX(), this.sleighY - 60, texts.popups.empty, textColors.cream, 24);
      return;
    }
    audio.play("throw");
    const state = this.launchState();
    this.gifts.push({ state, view: new GiftView(this, state.x, state.y) });
    this.publishState();
  }

  private stepGifts(dt: number): void {
    const world = this.giftWorld();
    this.gifts = this.gifts.filter((gift) => {
      const next = stepGift(gift.state, dt, this.gustAt(gift.state.x));
      const outcome = resolveGift(gift.state, next, world);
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
      snowPuff(this, outcome.x, outcome.y, 6);
      audio.play("miss");
      popText(this, outcome.x, outcome.y - 30, texts.popups.miss, textColors.cream, 22);
      this.publishState();
      if (this.tutorial && !this.earlyShown) {
        this.earlyShown = true;
        this.showHint(texts.hints.early, HINT_EARLY_MS);
      }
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
        this.sleigh.wave();
        audio.play(delivery.special ? "special" : delivery.perfect ? "perfect" : "deliver");
        const multiplier = delivery.multiplier > 1 ? `  ×${delivery.multiplier}` : "";
        const label = delivery.perfect
          ? `${texts.popups.perfect} +${delivery.points}${multiplier}`
          : `+${delivery.points}${multiplier}`;
        popText(this, x, y, label, textColors.yellow, delivery.perfect ? 34 : 30);
        if (delivery.special) {
          popText(this, x, y - 70, texts.popups.special, textColors.yellow, 40);
          this.cameras.main.flash(400, 255, 209, 102);
        }
        break;
      }
      case "repeat":
        popText(this, x, y, texts.popups.repeat, textColors.cream, 24);
        break;
      case "burned":
        popText(this, x, y, `${texts.popups.burned} ${delivery.points}`, "#ff8c42", 28);
        audio.play("burned");
        break;
    }
    this.publishState();
  }

  private checkCollisions(): void {
    if (this.run.isInvulnerable(this.simMs)) return;
    const box = sleighHitbox(this.sleighX(), this.sleighY);
    const hit = this.live.find(({ view }) => view.hazards().some((rect) => intersects(box, rect)));
    if (!hit || !this.run.hit(this.simMs)) return;

    hit.view.hit();
    this.cameras.main.shake(180, 0.006);
    this.sleigh.scare();
    snowPuff(this, this.sleighX() + 40, this.sleighY);
    audio.play("crash");
    audio.play("heart");
    this.publishState();
    if (!this.run.alive) this.crash();
  }

  private checkCollectibles(): void {
    const box = sleighBounds(this.sleighX(), this.sleighY);
    this.collectibles = this.collectibles.filter((view) => {
      if (!intersects(box, view.box)) return true;
      view.collect();
      sparkles(this, view.element.x, view.element.y, view.kind === "giftbox" ? 0x9fe3ff : 0xffd166);
      audio.play(view.kind === "bell" ? "bell" : "collect");
      this.announce(view.element, this.run.collect(view.kind));
      return false;
    });
  }

  private announce(element: CollectibleElement, result: CollectResult): void {
    const { x } = element;
    const y = element.y - 30;
    switch (result.type) {
      case "star":
        popText(this, x, y, `+${result.points}`, textColors.yellow, 22);
        break;
      case "cookie":
        popText(this, x, y, result.healed ? texts.popups.cookie : texts.popups.cookieFull, "#ff8fa3", 26);
        break;
      case "giftbox":
        popText(this, x, y, texts.popups.giftbox, textColors.mint, 26);
        break;
      case "bell":
        popText(this, x, y, texts.popups.bell, textColors.yellow, 36);
        this.cameras.main.flash(250, 255, 209, 102);
        publish({ bell: true });
        break;
    }
    this.publishState();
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
    this.sleigh.scare(true);
    audio.sleighBells(false);
  }

  private showResults(): void {
    audio.sleighBells(false);
    if (!this.result) return;
    this.phase = "done";
    this.scene.pause();
    const result = this.result;
    if (this.course) {
      const endless = recordEndless(getSave(), result.score);
      updateSave(() => endless.save);
      const data: ResultsSceneData = {
        kind: "endless",
        result,
        record: endless,
        seconds: this.flightSeconds,
      };
      this.scene.launch("results", data);
      return;
    }
    const record = recordResult(getSave(), this.level.id, result);
    updateSave(() => record.save);
    const data: ResultsSceneData = {
      kind: "level",
      levelId: this.level.id,
      nextLevelId: nextLevelId(this.level.id),
      result,
      record,
    };
    this.scene.launch("results", data);
  }

  private openPause(): void {
    if (this.phase !== "takeoff" && this.phase !== "flying") return;
    if (!this.scene.isActive()) return;
    this.scene.pause();
    this.scene.pause("hud");
    const data: PauseSceneData = { levelId: this.level.id, endless: this.course !== null };
    this.scene.launch("pause", data);
  }

  private guideFirstThrow(): void {
    if (this.nowShown) {
      if (this.slowing && (this.simMs > this.slowUntilMs || !this.predictsDelivery())) this.slowing = false;
      return;
    }
    const snapshot = this.run.snapshot();
    if (snapshot.delivered > 0 || snapshot.giftsLeft === 0 || !this.predictsDelivery()) return;
    this.nowShown = true;
    this.slowing = true;
    this.slowUntilMs = this.simMs + SLOW_MOTION_MAX_MS;
    this.showHint(texts.hints.now, HINT_NOW_MS);
  }

  private predictsDelivery(): boolean {
    const { outcome } = predictGift(this.launchState(), this.giftWorld(), this.gustAt);
    return outcome.type === "delivered" && outcome.house.chimney.kind !== "lit";
  }

  private showHint(text: string, ms: number): void {
    const hint: Hint = { text, ms };
    this.events.emit(LevelEvents.hint, hint);
  }

  private skipToEnd(): void {
    if (this.phase !== "flying" || this.course) return;
    this.distance = Math.max(this.distance, this.level.length - GAME_WIDTH);
    for (
      let next = this.spawnables[this.nextSpawn];
      next && next.at < this.distance - DESPAWN_BEHIND;
      next = this.spawnables[this.nextSpawn]
    ) {
      this.nextSpawn += 1;
    }
    this.despawnBehind();
  }

  private speedUp(dt: number): void {
    const before = speedLevel(this.flightSeconds);
    this.flightSeconds += dt;
    if (speedLevel(this.flightSeconds) === before) return;
    const faster = scrollSpeed(this.difficulty, endlessSpeed(this.flightSeconds));
    if (faster <= this.fullSpeed) return;
    this.fullSpeed = faster;
    popText(this, this.sleighX() + 60, this.sleighY - 80, texts.endless.faster, textColors.mint, 30);
  }

  private extendCourse(): void {
    const course = this.course;
    if (!course) return;
    while (course.length < this.distance + SPAWN_AHEAD + SECTION_LENGTH) {
      const placed = course.next(this.flightSeconds);
      this.addElements(placed.elements, endlessSections.indexOf(placed.section));
    }
  }

  private addElements(elements: readonly LevelElement[], artId?: number): void {
    const added: Spawnable[] = [];
    for (const element of elements) {
      if (element.kind === "fog") {
        this.fogs.push(element);
        continue;
      }
      if (element.kind === "house") {
        const house = buildHouse(this.nextHouseId, element);
        this.nextHouseId += 1;
        const art = houseArt(artId === undefined ? house : { ...house, id: artId });
        this.houses.push(house);
        this.houseArts.set(house.id, art);
        added.push({
          at: house.left,
          create: () => {
            this.houseViews.set(house.id, new HouseView(this, house, art));
          },
        });
        continue;
      }
      if (element.kind === "wind") this.winds.push(element);
      added.push({
        at: spawnAt(element),
        create: () => {
          this.spawnElement(element);
        },
      });
    }
    this.solids.push(...solidBoxes({ ...this.level, elements }));
    this.spawnables = [...this.spawnables.slice(this.nextSpawn), ...added].sort((a, b) => a.at - b.at);
    this.nextSpawn = 0;
  }

  private spawnElement(element: Exclude<LevelElement, { kind: "house" | "fog" }>): void {
    if (isCollectible(element)) {
      this.collectibles.push(new CollectibleView(this, element));
      return;
    }
    const born = this.simMs / 1000;
    const add = (view: ElementView) => {
      this.live.push({ view, born });
    };
    switch (element.kind) {
      case "cloud":
      case "storm":
        add(new CloudView(this, element));
        break;
      case "bird":
        add(new BirdView(this, element));
        break;
      case "tower":
        add(new TowerView(this, element));
        break;
      case "balloon":
        add(new BalloonView(this, element));
        break;
      case "snowman": {
        const arrival = (element.x - this.sleighX()) / Math.max(1, this.fullSpeed);
        add(new SnowmanView(this, element, firstThrowFor(element, arrival)));
        break;
      }
      case "plane":
        add(new PlaneView(this, element));
        break;
      case "wind":
        add(new WindView(this, element));
        break;
    }
  }

  private spawnAhead(): void {
    for (
      let next = this.spawnables[this.nextSpawn];
      next && next.at <= this.distance + SPAWN_AHEAD;
      next = this.spawnables[this.nextSpawn]
    ) {
      next.create();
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
    this.live = this.live.filter(({ view }) => {
      if (view.right >= limit) return true;
      view.destroy();
      return false;
    });
    this.collectibles = this.collectibles.filter((view) => {
      if (view.right >= limit) return true;
      view.destroy();
      return false;
    });
    if (this.course) this.forgetBehind(limit - DESPAWN_BEHIND);
  }

  private forgetBehind(limit: number): void {
    this.houses = this.houses.filter((house) => {
      if (house.right >= limit) return true;
      this.houseArts.delete(house.id);
      return false;
    });
    this.solids = this.solids.filter((solid) => solid.x + solid.width >= limit);
    this.winds = this.winds.filter((wind) => wind.x + wind.length >= limit);
    this.fogs = this.fogs.filter((fog) => fog.x + fog.length >= limit);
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
    g.fillStyle(LAUNCH_WALL).fillRect(left, top, width, 700 - top);
    g.lineStyle(5, candy.ink).strokeRect(left, top, width, 700 - top);
    g.fillStyle(candy.cream).fillRoundedRect(left - 10, top - 10, width + 20, 18, 9);
    g.lineStyle(4, candy.ink).strokeRoundedRect(left - 10, top - 10, width + 20, 18, 9);
    for (let x = left + 30; x < left + width - 40; x += 70) {
      g.fillStyle(candy.empty).fillRoundedRect(x, top + 40, 30, 36, 4);
      g.lineStyle(4, candy.ink).strokeRoundedRect(x, top + 40, 30, 36, 4);
    }
  }

  private drawFinish(): void {
    const x = this.level.length;
    const g = this.add.graphics().setDepth(Depth.houses);
    g.fillStyle(candy.cream).fillRect(x, 250, 8, 450);
    g.lineStyle(3, candy.ink).strokeRect(x, 250, 8, 450);
    g.fillStyle(candy.pink).fillTriangle(x + 8, 250, x + 8, 320, x + 110, 285);
    g.lineStyle(4, candy.ink).strokeTriangle(x + 8, 250, x + 8, 320, x + 110, 285);
    g.fillStyle(candy.yellow).fillCircle(x + 4, 246, 8);
    g.lineStyle(3, candy.ink).strokeCircle(x + 4, 246, 8);
    this.add.text(x + 14, 272, "Meta", titleStyle(20)).setDepth(Depth.houses);
  }
}

function endlessLevel(): LevelDefinition {
  const theme = ENDLESS_THEMES[Math.floor(Math.random() * ENDLESS_THEMES.length)] ?? "pueblo";
  return {
    id: 0,
    name: texts.endless.title,
    theme,
    speed: 1,
    minDelivered: 0,
    trajectoryHint: false,
    length: Number.POSITIVE_INFINITY,
    elements: [],
  };
}

function endlessHouseArts(): HouseArt[] {
  return endlessSections.flatMap((section, index) =>
    section.elements.flatMap((element) =>
      element.kind === "house" ? [houseArt(buildHouse(index, element))] : [],
    ),
  );
}

function pickLevel(requested: number | undefined): number {
  const id = requested ?? levelFromUrl() ?? 1;
  return levels.some((level) => level.id === id) ? id : 1;
}

function spawnAt(element: Exclude<LevelElement, { kind: "house" | "fog" }>): number {
  switch (element.kind) {
    case "cloud":
      return element.x - CLOUD_SIZE.width / 2;
    case "storm":
      return element.x - STORM_SIZE.width / 2;
    case "plane":
      return element.x + (SPAWN_AHEAD - GAME_WIDTH);
    case "balloon":
    case "snowman":
      return element.x - 50;
    case "tower":
    case "wind":
      return element.x;
    default:
      return element.x - 30;
  }
}
