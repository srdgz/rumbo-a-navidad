import * as Phaser from "phaser";
import { bellsFound, currentLevel, isUnlocked, levelProgress, totalStars } from "../../core/progress";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { levels } from "../../levels";
import { publish } from "../../platform/testHooks";
import { isDevMode } from "../../platform/url";
import { texts } from "../../texts";
import { getSave } from "../save";
import { colors, Depth, textStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button } from "../ui/Button";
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
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.4);
    this.drawPath();

    this.add.text(GAME_WIDTH / 2, 48, texts.map.title, textStyle(40, "#ffd166")).setOrigin(0.5);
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

    this.selection = this.add.circle(0, 0, NODE_RADIUS + 12).setStrokeStyle(5, colors.snow, 0.9);
    this.tweens.add({ targets: this.selection, scale: 1.1, duration: 600, yoyo: true, repeat: -1 });
    levels.forEach((level, index) => {
      const node = NODES[index];
      if (node)
        this.drawNode(level.id, level.name, node, unlocked(level.id), level.id === currentLevel(save, ids));
    });
    this.message = this.add
      .text(GAME_WIDTH / 2, 690, "", textStyle(22, "#c5cfdd"))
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
    const g = this.add.graphics();
    g.fillStyle(colors.snow, 0.75);
    NODES.forEach((node, index) => {
      const next = NODES[index + 1];
      if (!next) return;
      const length = Math.hypot(next.x - node.x, next.y - node.y);
      for (let d = NODE_RADIUS + 10; d < length - NODE_RADIUS - 6; d += 22) {
        const t = d / length;
        g.fillCircle(node.x + (next.x - node.x) * t, node.y + (next.y - node.y) * t, 5);
      }
    });
  }

  private drawTotals(stars: number, bells: number): void {
    const y = 104;
    starIcon(this, GAME_WIDTH / 2 - 120, y, 16, true);
    this.add.text(GAME_WIDTH / 2 - 96, y, `${stars} / ${levels.length * 3}`, textStyle(24)).setOrigin(0, 0.5);
    bellIcon(this, GAME_WIDTH / 2 + 50, y, 14, true);
    this.add.text(GAME_WIDTH / 2 + 74, y, `${bells} / ${levels.length}`, textStyle(24)).setOrigin(0, 0.5);
  }

  private drawNode(
    id: number,
    name: string,
    at: { x: number; y: number },
    open: boolean,
    current: boolean,
  ): void {
    const progress = levelProgress(getSave(), id);
    const fill = !open ? 0x2c3e66 : progress.stars > 0 ? colors.green : colors.red;
    const circle = this.add
      .circle(at.x, at.y, NODE_RADIUS, fill)
      .setStrokeStyle(5, open ? colors.gold : 0x4a5f8f)
      .setInteractive({ useHandCursor: true });
    circle.on("pointerdown", () => {
      this.select(id);
      this.open(id, open);
    });

    if (open) this.add.text(at.x, at.y, String(id), textStyle(40)).setOrigin(0.5);
    else lockIcon(this, at.x, at.y, 26);

    this.add
      .text(at.x, at.y + NODE_RADIUS + 18, name, textStyle(18, open ? "#f4f7fb" : "#8a96ab"))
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
