import * as Phaser from "phaser";
import { bellsFound, currentLevel, isUnlocked, levelProgress, totalStars } from "../../core/progress";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { levels } from "../../levels";
import { publish } from "../../platform/testHooks";
import { isDevMode } from "../../platform/url";
import { texts } from "../../texts";
import { getSave } from "../save";
import { Depth, textColors, textStyle, titleStyle, candy, pillStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button, drawPill } from "../ui/Button";
import { bellIcon, lockIcon, starIcon } from "../ui/icons";
import type { LevelSceneData } from "./LevelScene";
import type { SettingsSceneData } from "./SettingsScene";
import { audio } from "../audio/AudioEngine";

const NODE_RADIUS = 44;
const NODES = [
  { x: 160, y: 575 },
  { x: 410, y: 530 },
  { x: 660, y: 580 },
  { x: 910, y: 530 },
  { x: 1120, y: 400 },
  { x: 910, y: 280 },
  { x: 660, y: 235 },
  { x: 410, y: 280 },
] as const;
const DEV_ALL_OPEN = "devAllOpen";
const ROAD_POINTS = 240;
const ROAD_DOT_EVERY = 9;
const LOCKED = 0x8f86c4;
const LOCKED_DARK = 0x6c63a6;

export class MapScene extends Phaser.Scene {
  private selected = 1;
  private selection!: Phaser.GameObjects.Arc;
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super("map");
  }

  create(): void {
    audio.music("menu");
    const save = getSave();
    const allOpen = isDevMode() && this.registry.get(DEV_ALL_OPEN) === true;
    const unlocked = (id: number) => allOpen || isUnlocked(save, id);
    const ids = levels.map((level) => level.id);
    this.selected = currentLevel(save, ids);

    new Backdrop(this, "casa");
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, candy.shade, 0.3);
    this.drawPath();

    this.add.text(GAME_WIDTH / 2, 48, texts.map.title, titleStyle(44, textColors.yellow)).setOrigin(0.5);
    this.drawTotals(totalStars(save), bellsFound(save));
    new Button(this, 100, 50, texts.common.back, () => this.scene.start("title"), {
      width: 160,
      height: 58,
      kind: "secondary",
      fontSize: 24,
    });
    new Button(
      this,
      GAME_WIDTH - 100,
      50,
      texts.map.settings,
      () => {
        const data: SettingsSceneData = { returnTo: "map" };
        this.scene.start("settings", data);
      },
      { width: 160, height: 58, kind: "secondary", fontSize: 24 },
    );

    this.selection = this.add.circle(0, 0, NODE_RADIUS + 14).setStrokeStyle(6, candy.yellow);
    this.tweens.add({ targets: this.selection, scale: 1.1, duration: 600, yoyo: true, repeat: -1 });
    levels.forEach((level, index) => {
      const node = NODES[index];
      if (node)
        this.drawNode(level.id, level.name, node, unlocked(level.id), level.id === currentLevel(save, ids));
    });
    this.message = this.add
      .text(GAME_WIDTH / 2, 690, "", textStyle(22, textColors.muted))
      .setOrigin(0.5)
      .setDepth(Depth.popups);
    if (allOpen) this.message.setText(texts.map.allOpen);
    this.select(this.selected);

    const keyboard = this.input.keyboard;
    keyboard?.on("keydown-RIGHT", () => {
      this.moveSelection(1, unlocked);
    });
    keyboard?.on("keydown-LEFT", () => {
      this.moveSelection(-1, unlocked);
    });
    const play = () => {
      this.open(this.selected, unlocked(this.selected));
    };
    keyboard?.on("keydown-ENTER", play);
    keyboard?.on("keydown-SPACE", play);
    keyboard?.on("keydown-ESC", () => this.scene.start("title"));
    if (isDevMode()) {
      keyboard?.on("keydown-A", () => {
        this.registry.set(DEV_ALL_OPEN, !allOpen);
        this.scene.restart();
      });
    }

    publish({
      scene: "map",
      unlocked: ids.filter((id) => unlocked(id)).length,
      totalStars: totalStars(save),
    });
  }

  private drawPath(): void {
    const road = new Phaser.Curves.Spline(NODES.map((node) => new Phaser.Math.Vector2(node.x, node.y)));
    const points = road.getPoints(ROAD_POINTS);
    const g = this.add.graphics();
    g.lineStyle(36, candy.ink).strokePoints(points, false, false);
    for (const point of [points[0], points[points.length - 1]]) {
      if (point) g.fillStyle(candy.ink).fillCircle(point.x, point.y, 18);
    }
    g.lineStyle(24, candy.cream).strokePoints(points, false, false);
    g.fillStyle(candy.pinkLight);
    points.forEach((point, index) => {
      if (index % ROAD_DOT_EVERY === 0) g.fillCircle(point.x, point.y, 3.5);
    });
  }

  private drawTotals(stars: number, bells: number): void {
    const y = 108;
    drawPill(this.add.graphics(), GAME_WIDTH / 2 - 160, y - 25, 320, 50);
    starIcon(this, GAME_WIDTH / 2 - 118, y, 15, true);
    this.add.text(GAME_WIDTH / 2 - 94, y, `${stars} / ${levels.length * 3}`, pillStyle(24)).setOrigin(0, 0.5);
    bellIcon(this, GAME_WIDTH / 2 + 40, y, 13, true);
    this.add.text(GAME_WIDTH / 2 + 64, y, `${bells} / ${levels.length}`, pillStyle(24)).setOrigin(0, 0.5);
  }

  private drawNode(
    id: number,
    name: string,
    at: { x: number; y: number },
    open: boolean,
    current: boolean,
  ): void {
    const progress = levelProgress(getSave(), id);
    const done = progress.stars > 0;
    const fill = !open ? LOCKED : done ? candy.mint : candy.pink;
    const dark = !open ? LOCKED_DARK : done ? candy.mintDark : candy.pinkDark;
    this.add.circle(at.x, at.y + 7, NODE_RADIUS, dark).setStrokeStyle(5, candy.ink);
    const circle = this.add
      .circle(at.x, at.y, NODE_RADIUS, fill)
      .setStrokeStyle(5, candy.ink)
      .setInteractive({ useHandCursor: true });
    this.add
      .graphics()
      .lineStyle(7, 0xffffff, 0.55)
      .beginPath()
      .arc(at.x, at.y, NODE_RADIUS - 12, Math.PI * 1.08, Math.PI * 1.42)
      .strokePath();
    circle.on("pointerdown", () => {
      this.select(id);
      this.open(id, open);
    });

    if (open) this.add.text(at.x, at.y, String(id), titleStyle(42)).setOrigin(0.5);
    else lockIcon(this, at.x, at.y, 26);

    this.add
      .text(at.x, at.y + NODE_RADIUS + 20, name, textStyle(19, open ? textColors.cream : textColors.dim))
      .setOrigin(0.5);
    for (let i = 0; i < 3; i += 1) {
      starIcon(this, at.x + (i - 1) * 30, at.y + NODE_RADIUS + 46, 12, i < progress.stars);
    }
    if (open) bellIcon(this, at.x + NODE_RADIUS + 4, at.y - NODE_RADIUS + 6, 12, progress.bell);

    if (current && open) {
      this.tweens.add({
        targets: circle,
        scale: 1.08,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.InOut",
      });
    }
  }

  private select(id: number): void {
    const node = NODES[id - 1];
    if (!node) return;
    this.selected = id;
    this.selection.setPosition(node.x, node.y);
  }

  private moveSelection(step: number, unlocked: (id: number) => boolean): void {
    const next = this.selected + step;
    if (next < 1 || next > levels.length || !unlocked(next)) return;
    this.select(next);
  }

  private open(id: number, open: boolean): void {
    if (!open) {
      this.message.setText(texts.map.locked);
      this.tweens.add({ targets: this.message, alpha: { from: 1, to: 0.4 }, duration: 200, yoyo: true });
      return;
    }
    const data: LevelSceneData = { levelId: id };
    this.scene.start("level", data);
  }
}
