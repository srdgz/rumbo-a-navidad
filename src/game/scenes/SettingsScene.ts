import * as Phaser from "phaser";
import type { Difficulty } from "../../core/difficulty";
import { resetProgress, withAudio, withDifficulty } from "../../core/progress";
import { GAME_HEIGHT, GAME_WIDTH } from "../../core/world";
import { installMode, onInstallChange, promptInstall } from "../../platform/install";
import { publish } from "../../platform/testHooks";
import { showAppleInstallHelp } from "../ui/installHelp";
import { texts } from "../../texts";
import { getSave, updateSave } from "../save";
import { colors, textColors, textStyle, titleStyle } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button, drawPanel } from "../ui/Button";
import { VolumeControl } from "../ui/VolumeControl";
import type { NameSceneData } from "./NameScene";
import { audio } from "../audio/AudioEngine";

export interface SettingsSceneData {
  readonly returnTo: "title" | "map";
}

const LEFT = 290;

export class SettingsScene extends Phaser.Scene {
  private returnTo: SettingsSceneData["returnTo"] = "title";
  private confirm: Phaser.GameObjects.Container | null = null;
  private help: Phaser.GameObjects.Container | null = null;

  constructor() {
    super("settings");
  }

  create({ returnTo }: SettingsSceneData): void {
    audio.music("menu");
    this.returnTo = returnTo;
    this.confirm = null;
    this.help = null;
    const cx = GAME_WIDTH / 2;
    const save = getSave();

    new Backdrop(this, "pueblo");
    drawPanel(this, cx, 385, 800, 600);
    this.add.text(cx, 48, texts.settings.title, titleStyle(46, textColors.yellow)).setOrigin(0.5);
    new Button(
      this,
      100,
      50,
      texts.common.back,
      () => {
        this.back();
      },
      {
        width: 160,
        height: 58,
        kind: "secondary",
        fontSize: 24,
      },
    );

    this.add.text(LEFT, 130, texts.settings.difficulty, textStyle(26)).setOrigin(0, 0.5);
    const help = this.add.text(cx, 192, "", textStyle(20, textColors.muted)).setOrigin(0.5);
    const easy = new Button(
      this,
      640,
      130,
      texts.settings.easy,
      () => {
        setDifficulty("facil");
      },
      {
        width: 180,
        height: 58,
        fontSize: 26,
      },
    );
    const normal = new Button(
      this,
      840,
      130,
      texts.settings.normal,
      () => {
        setDifficulty("normal");
      },
      {
        width: 180,
        height: 58,
        fontSize: 26,
      },
    );
    const showDifficulty = (difficulty: Difficulty) => {
      easy.setKind(difficulty === "facil" ? "selected" : "secondary");
      normal.setKind(difficulty === "normal" ? "selected" : "secondary");
      help.setText(difficulty === "facil" ? texts.settings.easyHelp : texts.settings.normalHelp);
      publish({ difficulty });
    };
    const setDifficulty = (difficulty: Difficulty) => {
      updateSave((current) => withDifficulty(current, difficulty));
      showDifficulty(difficulty);
    };
    showDifficulty(save.difficulty);

    new VolumeControl(this, LEFT, 270, texts.settings.music, save.audio.music, (music) => {
      updateSave((current) => withAudio(current, { music }));
    });
    new VolumeControl(this, LEFT, 350, texts.settings.sfx, save.audio.sfx, (sfx) => {
      updateSave((current) => withAudio(current, { sfx }));
    });

    this.add.text(LEFT, 440, texts.settings.name, textStyle(26)).setOrigin(0, 0.5);
    this.add
      .text(LEFT + 200, 440, save.playerName || texts.settings.noName, textStyle(26, textColors.mint))
      .setOrigin(0, 0.5);
    new Button(
      this,
      910,
      440,
      texts.settings.changeName,
      () => {
        const data: NameSceneData = { next: { key: "settings", data: { returnTo: this.returnTo } } };
        this.scene.start("name", data);
      },
      { width: 180, height: 58, kind: "secondary", fontSize: 24 },
    );

    const status = this.add.text(cx, 610, "", textStyle(22, textColors.mint)).setOrigin(0.5);
    const install = this.addInstallButton(cx + 170, 540);
    new Button(
      this,
      install ? cx - 170 : cx,
      540,
      texts.settings.reset,
      () => {
        this.askReset(() => {
          updateSave(resetProgress);
          status.setText(texts.settings.resetDone);
          publish({ totalStars: 0 });
        });
      },
      { width: 300, height: 62, kind: "secondary", fontSize: 26 },
    );

    this.input.keyboard?.on("keydown-ESC", () => {
      if (this.help) this.help.destroy();
      else if (this.confirm) this.closeConfirm();
      else this.back();
      this.help = null;
    });
    publish({ scene: "settings" });
  }

  private addInstallButton(x: number, y: number): Button | null {
    const mode = installMode();
    if (mode === "none") return null;
    const button = new Button(
      this,
      x,
      y,
      mode === "apple" ? texts.install.apple : texts.install.button,
      () => {
        if (installMode() === "apple") {
          this.help = showAppleInstallHelp(this, () => {
            this.help = null;
          });
        } else {
          void promptInstall();
        }
      },
      { width: 300, height: 62, fontSize: 26 },
    );
    const stop = onInstallChange((next) => {
      if (next === "none") button.view.setVisible(false);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    return button;
  }

  private back(): void {
    this.scene.start(this.returnTo);
  }

  private askReset(onYes: () => void): void {
    if (this.confirm) return;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const shade = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, colors.skyTop, 0.7).setInteractive();
    const panel = drawPanel(this, cx, cy, 680, 280);
    const question = this.add
      .text(cx, cy - 60, texts.settings.resetQuestion, {
        ...textStyle(28),
        align: "center",
        wordWrap: { width: 600 },
      })
      .setOrigin(0.5);
    const yes = new Button(this, cx - 140, cy + 60, texts.common.yes, () => {
      this.closeConfirm();
      onYes();
    });
    const no = new Button(
      this,
      cx + 140,
      cy + 60,
      texts.common.no,
      () => {
        this.closeConfirm();
      },
      {
        kind: "secondary",
      },
    );
    this.confirm = this.add.container(0, 0, [shade, panel, question, yes.view, no.view]);
  }

  private closeConfirm(): void {
    this.confirm?.destroy();
    this.confirm = null;
  }
}
