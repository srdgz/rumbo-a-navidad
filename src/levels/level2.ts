import { bell, bird, cloud, defineLevel, gapCenter, houseRow, starArc } from "./build";

const cabins = houseRow(1500, 1800, [
  [210, 590, 150],
  [190, 600, 50],
  [230, 580, 170],
  [200, 595, 60],
  [220, 585, 160],
  [200, 600, 45],
  [240, 575, 180],
  [210, 590, 55],
]);

export const level2 = defineLevel({
  id: 2,
  name: "El bosque de abetos",
  theme: "bosque",
  speed: 1.05,
  minDelivered: 5,
  trajectoryHint: true,
  length: 16170,
  elements: [
    cabins,
    bird(gapCenter(cabins, 0) + 300, 250),
    bird(gapCenter(cabins, 1) + 300, 330, "wave"),
    bird(gapCenter(cabins, 2) + 300, 180, "line", 2),
    bird(gapCenter(cabins, 3) + 300, 300, "wave", 2),
    bird(gapCenter(cabins, 4) + 300, 380),
    bird(gapCenter(cabins, 5) + 300, 220, "wave", 3),
    bird(gapCenter(cabins, 6) + 300, 300, "line", 2),
    bird(gapCenter(cabins, 7) + 300, 200, "wave"),
    cloud(4000, 140),
    cloud(11500, 160),
    starArc(2100, 330),
    starArc(6000, 240),
    starArc(9700, 330),
    starArc(13300, 260),
    starArc(15200, 300),
    bell(gapCenter(cabins, 3), 455),
  ],
});
