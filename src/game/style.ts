import type * as Phaser from "phaser";
import type { Theme } from "../core/levels/types";

export const colors = {
  skyTop: 0x0f2257,
  snow: 0xfff6e9,
  gold: 0xffd54a,
} as const;

export const candy = {
  ink: 0x3b2250,
  cream: 0xfff6e9,
  pink: 0xff7eb3,
  pinkLight: 0xff9cc6,
  pinkDark: 0xe0508e,
  mint: 0x5fe0c8,
  mintLight: 0x8ef0de,
  mintDark: 0x2fb9a1,
  lilac: 0xb69cff,
  lilacLight: 0xd2c2ff,
  lilacDark: 0x8a6df0,
  yellow: 0xffd54a,
  yellowDark: 0xf0a92e,
  panel: 0x2b3f94,
  panelLight: 0x4d63c2,
  panelDark: 0x1c2a6b,
  empty: 0x3a4a9a,
  shade: 0x0f2257,
} as const;

export const ink = "#3b2250";

export const textColors = {
  cream: "#fff6e9",
  yellow: "#ffd54a",
  mint: "#8ef0de",
  pink: "#ff9cc6",
  muted: "#d9defa",
  dim: "#a9b4e0",
} as const;

export const TITLE_FONT = "Titan One";
export const BODY_FONT = "Fredoka";

export const font = `"${BODY_FONT}", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
export const titleFont = `"${TITLE_FONT}", ${font}`;

export const Depth = {
  sky: -100,
  stars: -90,
  moon: -80,
  hills: -70,
  town: -60,
  houses: 0,
  markers: 2,
  ground: 5,
  wind: 8,
  clouds: 10,
  collectibles: 12,
  fog: 15,
  gifts: 20,
  trajectory: 25,
  sleigh: 30,
  popups: 40,
  warnings: 45,
  debug: 50,
} as const;

export type FarShape = "hills" | "mountains" | "sea" | "firs";
export type NearShape = "town" | "firs" | "towers" | "boats" | "farms";

export interface ThemeStyle {
  readonly skyTop: number;
  readonly skyBottom: number;
  readonly far: number;
  readonly near: number;
  readonly farShape: FarShape;
  readonly nearShape: NearShape;
  readonly stars: boolean;
  readonly moon: boolean;
  readonly snowfall: boolean;
}

export const themes: Record<Theme, ThemeStyle> = {
  pueblo: {
    skyTop: 0x0f2257,
    skyBottom: 0x4a72c4,
    far: 0x4f6cc4,
    near: 0x2f4fa3,
    farShape: "hills",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: false,
  },
  bosque: {
    skyTop: 0x0c2a4a,
    skyBottom: 0x3f7fa8,
    far: 0x3f8f9a,
    near: 0x2a7a78,
    farShape: "hills",
    nearShape: "firs",
    stars: true,
    moon: true,
    snowfall: false,
  },
  ciudad: {
    skyTop: 0x15195a,
    skyBottom: 0x4c5ac4,
    far: 0x5463bd,
    near: 0x343f94,
    farShape: "hills",
    nearShape: "towers",
    stars: true,
    moon: true,
    snowfall: false,
  },
  barrio: {
    skyTop: 0x1a1a55,
    skyBottom: 0x5a62c0,
    far: 0x5a64bd,
    near: 0x3a4394,
    farShape: "hills",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: true,
  },
  puerto: {
    skyTop: 0x0b2a55,
    skyBottom: 0x3a8fc0,
    far: 0x2f7fb8,
    near: 0x23578f,
    farShape: "sea",
    nearShape: "boats",
    stars: true,
    moon: true,
    snowfall: false,
  },
  montana: {
    skyTop: 0x16307a,
    skyBottom: 0x7a9be0,
    far: 0x6f8fd8,
    near: 0x3a66b0,
    farShape: "mountains",
    nearShape: "firs",
    stars: true,
    moon: true,
    snowfall: true,
  },
  tormenta: {
    skyTop: 0x2a2f55,
    skyBottom: 0x6a7299,
    far: 0x5a628f,
    near: 0x454c78,
    farShape: "hills",
    nearShape: "farms",
    stars: false,
    moon: false,
    snowfall: true,
  },
  casa: {
    skyTop: 0x0f2257,
    skyBottom: 0x5f86d6,
    far: 0x4f6cc4,
    near: 0x2f4fa3,
    farShape: "mountains",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: true,
  },
};

export function textStyle(
  size: number,
  color: string = textColors.cream,
): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: font,
    fontSize: `${size}px`,
    fontStyle: "600",
    color,
    stroke: ink,
    strokeThickness: Math.max(4, Math.round(size / 5)),
  };
}

export function titleStyle(
  size: number,
  color: string = textColors.cream,
): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: titleFont,
    fontSize: `${size}px`,
    color,
    stroke: ink,
    strokeThickness: Math.max(5, Math.round(size / 4.5)),
  };
}

export function pillStyle(size: number, title = true): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: title ? titleFont : font,
    fontSize: `${size}px`,
    fontStyle: title ? "normal" : "600",
    color: ink,
  };
}
