import * as Phaser from "phaser";
import { GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { levelFromUrl } from "../../platform/url";
import { texts } from "../../texts";
import { Sleigh } from "../entities/Sleigh";
import { endlessUnlocked } from "../../core/progress";
import { getSave } from "../save";
import { Depth, textColors, textStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button } from "../ui/Button";
import { snowTitle } from "../ui/snowTitle";
import { addFullscreenButton } from "../ui/FullscreenButton";
import { showAppleInstallHelp } from "../ui/installHelp";
import { installMode } from "../../platform/install";
import type { NameSceneData } from "./NameScene";
import type { SettingsSceneData } from "./SettingsScene";
import { audio } from "../audio/AudioEngine";

const SLEIGH_SPEED = 190;

export class TitleScene extends Phaser.Scene {
  private backdrop: Backdrop | null = null;
  private sleigh: Sleigh | null = null;
  private seconds = 0;

  constructor() {
    super("title");
  }

  create(): void {
    audio.music("menu");
    this.backdrop = null;
    this.sleigh = null;
    this.seconds = 0;

    const level = levelFromUrl();
    if (level !== null && !this.registry.get("urlLevelUsed")) {
      this.registry.set("urlLevelUsed", true);
      this.scene.start("level", { levelId: level });
      return;
    }

    const cx = GAME_WIDTH / 2;
    this.backdrop = new Backdrop(this, "pueblo");
    this.sleigh = new Sleigh(this, -300, 360);
    snowTitle(this, cx, 150, texts.title, 96).setDepth(Depth.popups);
    this.add.text(cx, 232, texts.titleScreen.subtitle, textStyle(26)).setOrigin(0.5).setDepth(Depth.popups);

    const { playerName } = getSave();
    if (playerName) {
      this.add
        .text(cx, 290, texts.titleScreen.hello(playerName), textStyle(32, textColors.yellow))
        .setOrigin(0.5)
        .setDepth(Depth.popups);
    }

    const play = () => {
      this.play();
    };
    const endless = endlessUnlocked(getSave());
    new Button(this, cx, endless ? 470 : 480, texts.titleScreen.play, play, {
      width: 300,
      height: 84,
      fontSize: 38,
    }).view.setDepth(Depth.popups);
    const settings = () => {
      const data: SettingsSceneData = { returnTo: "title" };
      this.scene.start("settings", data);
    };
    const small = { height: 64, kind: "secondary", fontSize: 28 } as const;
    if (endless) {
      new Button(
        this,
        cx - 150,
        580,
        texts.titleScreen.endless,
        () => {
          this.scene.start("endless");
        },
        { ...small, width: 280 },
      ).view.setDepth(Depth.popups);
      new Button(this, cx + 150, 580, texts.titleScreen.settings, settings, {
        ...small,
        width: 240,
      }).view.setDepth(Depth.popups);
    } else {
      new Button(this, cx, 585, texts.titleScreen.settings, settings, { ...small, width: 240 }).view.setDepth(
        Depth.popups,
      );
    }

    addFullscreenButton(this, GAME_WIDTH - 56, 52);
    if (installMode() === "apple") {
      new Button(
        this,
        cx,
        668,
        texts.install.titleHint,
        () => {
          showAppleInstallHelp(this, () => undefined);
        },
        { width: 600, height: 50, kind: "secondary", fontSize: 22 },
      ).view.setDepth(Depth.popups);
    }

    this.input.keyboard?.once("keydown-ENTER", play);
    this.input.keyboard?.once("keydown-SPACE", play);
    publish({ scene: "title" });
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.backdrop || !this.sleigh) return;
    this.seconds += deltaMs / 1000;
    this.backdrop.update(this.seconds * 60);
    const x = ((this.seconds * SLEIGH_SPEED) % (GAME_WIDTH + 700)) - 300;
    this.sleigh.setPosition(x, 360 + Math.sin(this.seconds * 1.6) * 18);
  }

  private play(): void {
    if (getSave().playerName === null) {
      const data: NameSceneData = { next: { key: "map" } };
      this.scene.start("name", data);
    } else {
      this.scene.start("map");
    }
  }
}
