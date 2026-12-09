import type * as Phaser from "phaser";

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
  clouds: 10,
  gifts: 20,
  trajectory: 25,
  sleigh: 30,
  popups: 40,
} as const;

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
