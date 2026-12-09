import { bell, cloud, cookie, defineLevel, gapCenter, houseRow, star, starArc, tower } from "./build";

const homes = houseRow(1500, 1950, [
  [200, 590, 150],
  [210, 580, 55],
  [190, 600, 140],
  [220, 585, 60],
  [200, 595, 150],
  [230, 575, 170],
  [200, 590, 50],
  [210, 600, 160],
  [220, 580, 60],
]);

const towers = [
  tower(gapCenter(homes, 0), 150, 300),
  tower(gapCenter(homes, 1), 26, 230, "antenna"),
  tower(gapCenter(homes, 2), 170, 340),
  tower(gapCenter(homes, 3), 26, 250, "antenna"),
  tower(gapCenter(homes, 4), 140, 280),
  tower(gapCenter(homes, 5), 180, 330),
  tower(gapCenter(homes, 6), 26, 200, "antenna"),
  tower(gapCenter(homes, 7), 160, 300),
];

export const level3 = defineLevel({
  id: 3,
  name: "Luces de la ciudad",
  theme: "ciudad",
  speed: 1.1,
  minDelivered: 6,
  trajectoryHint: false,
  length: 19360,
  elements: [
    homes,
    towers,
    cloud(gapCenter(homes, 2) + 650, 160),
    cloud(gapCenter(homes, 5) + 650, 180),
    starArc(gapCenter(homes, 0) - 70, 230),
    starArc(gapCenter(homes, 2) - 70, 270),
    starArc(gapCenter(homes, 4) - 70, 210),
    starArc(gapCenter(homes, 7) - 70, 230),
    star(gapCenter(homes, 5), 260),
    cookie(gapCenter(homes, 5) + 400, 320),
    bell(gapCenter(homes, 6), 160),
  ],
});
