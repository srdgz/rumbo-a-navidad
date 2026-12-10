import * as Phaser from "phaser";
import { MAX_NAME_LENGTH, normalizeName, withName } from "../../core/progress";
import { GAME_WIDTH } from "../../core/world";
import { publish } from "../../platform/testHooks";
import { texts } from "../../texts";
import { getSave, updateSave } from "../save";
import { textColors, textStyle, titleStyle, font, ink } from "../style";
import { Backdrop } from "../systems/Backdrop";
import { Button, drawPanel } from "../ui/Button";
import { audio } from "../audio/AudioEngine";

export interface SceneTarget {
  readonly key: string;
  readonly data?: object;
}

export interface NameSceneData {
  readonly next: SceneTarget;
}

const INPUT_STYLE = [
  "width: 520px",
  "height: 76px",
  "padding: 0 24px",
  `font: 600 40px ${font}`,
  `color: ${ink}`,
  "background: #fff6e9",
  `border: 5px solid ${ink}`,
  "border-radius: 38px",
  `box-shadow: 0 6px 0 ${ink}`,
  "text-align: center",
  "outline: none",
].join(";");

export class NameScene extends Phaser.Scene {
  constructor() {
    super("name");
  }

  create({ next }: NameSceneData): void {
    audio.music("menu");
    const cx = GAME_WIDTH / 2;
    new Backdrop(this, "pueblo");
    drawPanel(this, cx, 330, 760, 470);
    this.add.text(cx, 160, texts.name.question, titleStyle(46, textColors.yellow)).setOrigin(0.5);

    const field = this.add.dom(cx, 270, "input", INPUT_STYLE);
    const input = field.node as HTMLInputElement;
    input.type = "text";
    input.maxLength = MAX_NAME_LENGTH;
    input.placeholder = texts.name.placeholder;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.enterKeyHint = "done";
    input.setAttribute("aria-label", texts.name.question);
    input.value = getSave().playerName ?? "";

    this.add.text(cx, 340, texts.name.privacy, textStyle(20, textColors.muted)).setOrigin(0.5);

    const finish = (name: string) => {
      updateSave((save) => withName(save, name));
      this.scene.start(next.key, next.data);
    };
    const done = new Button(this, cx + 140, 450, texts.name.done, () => {
      finish(input.value);
    });
    new Button(
      this,
      cx - 140,
      450,
      texts.name.skip,
      () => {
        finish(getSave().playerName ?? "");
      },
      { kind: "secondary", width: 240 },
    );

    const refresh = () => {
      done.setEnabled(normalizeName(input.value).length > 0);
    };
    refresh();
    input.addEventListener("input", refresh);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && normalizeName(input.value).length > 0) finish(input.value);
    });

    const keyboard = this.input.keyboard;
    keyboard?.disableGlobalCapture();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      keyboard?.enableGlobalCapture();
    });
    this.time.delayedCall(100, () => {
      input.focus();
    });
    publish({ scene: "name" });
  }
}
