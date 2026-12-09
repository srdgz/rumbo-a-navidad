import type { LevelDefinition } from "../core/levels/types";

export const level1: LevelDefinition = {
  id: 1,
  name: "Primer vuelo",
  theme: "pueblo",
  speed: 1,
  minDelivered: 3,
  trajectoryHint: true,
  length: 13200,
  elements: [
    { kind: "house", x: 1500, width: 220, eaveY: 580, chimney: "normal", chimneyOffset: 160 },
    { kind: "cloud", x: 2500, y: 200 },
    { kind: "house", x: 3200, width: 200, eaveY: 600, chimney: "normal", chimneyOffset: 50 },
    { kind: "cloud", x: 4200, y: 360 },
    { kind: "house", x: 5000, width: 240, eaveY: 570, chimney: "normal", chimneyOffset: 180 },
    { kind: "cloud", x: 5950, y: 150 },
    { kind: "house", x: 6800, width: 210, eaveY: 590, chimney: "normal", chimneyOffset: 60 },
    { kind: "cloud", x: 7750, y: 300 },
    { kind: "house", x: 8700, width: 230, eaveY: 575, chimney: "normal", chimneyOffset: 170 },
    { kind: "cloud", x: 9650, y: 390 },
    { kind: "house", x: 10600, width: 220, eaveY: 595, chimney: "normal", chimneyOffset: 55 },
    { kind: "cloud", x: 11550, y: 230 },
  ],
};
