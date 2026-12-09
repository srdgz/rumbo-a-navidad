import type * as Phaser from "phaser";
import type { Theme } from "../core/levels/types";

export const colors = {
  skyTop: 0x0b1d3a,
  skyBottom: 0x1f3b73,
  snow: 0xf4f7fb,
  red: 0xd63a3a,
  green: 0x2f8f5b,
  gold: 0xffd166,
  window: 0xffb347,
  windowDark: 0x24324f,
  brick: 0x9c5a3c,
  brickDark: 0x7d4530,
  smoke: 0x9aa3ad,
  cloud: 0x52607f,
  cloudLight: 0x6c7a99,
  hills: 0x16305e,
  town: 0x1b2f55,
  wall: 0x3b4f73,
  wallAlt: 0x46597d,
  reindeer: 0x8a5a3b,
} as const;

export const roofColors = [0x7a2e2e, 0x2f5a46, 0x6b3f6e, 0x7a2e2e, 0x34507a] as const;

export const font = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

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
    skyTop: 0x0b1d3a,
    skyBottom: 0x1f3b73,
    far: 0x16305e,
    near: 0x1b2f55,
    farShape: "hills",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: false,
  },
  bosque: {
    skyTop: 0x0a1f2e,
    skyBottom: 0x1d4a5e,
    far: 0x123b3a,
    near: 0x0f2f2a,
    farShape: "hills",
    nearShape: "firs",
    stars: true,
    moon: true,
    snowfall: false,
  },
  ciudad: {
    skyTop: 0x150f33,
    skyBottom: 0x3b2a6b,
    far: 0x241d4d,
    near: 0x1c1740,
    farShape: "hills",
    nearShape: "towers",
    stars: true,
    moon: true,
    snowfall: false,
  },
  barrio: {
    skyTop: 0x1a1230,
    skyBottom: 0x4f2f55,
    far: 0x2c2045,
    near: 0x251a3b,
    farShape: "hills",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: true,
  },
  puerto: {
    skyTop: 0x081d33,
    skyBottom: 0x1b5677,
    far: 0x0f3b5a,
    near: 0x12304a,
    farShape: "sea",
    nearShape: "boats",
    stars: true,
    moon: true,
    snowfall: false,
  },
  montana: {
    skyTop: 0x0e1934,
    skyBottom: 0x2c4a7c,
    far: 0x223a66,
    near: 0x1a2c50,
    farShape: "mountains",
    nearShape: "firs",
    stars: true,
    moon: true,
    snowfall: true,
  },
  tormenta: {
    skyTop: 0x262d3d,
    skyBottom: 0x55606f,
    far: 0x3a4454,
    near: 0x323b4a,
    farShape: "hills",
    nearShape: "farms",
    stars: false,
    moon: false,
    snowfall: true,
  },
  casa: {
    skyTop: 0x0b1d3a,
    skyBottom: 0x33306b,
    far: 0x1d2d5c,
    near: 0x1f2a52,
    farShape: "mountains",
    nearShape: "town",
    stars: true,
    moon: true,
    snowfall: true,
  },
};

export function textStyle(size: number, color = "#f4f7fb"): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: font,
    fontSize: `${size}px`,
    fontStyle: "bold",
    color,
    stroke: "#0b1d3a",
    strokeThickness: Math.max(4, Math.round(size / 6)),
  };
}
