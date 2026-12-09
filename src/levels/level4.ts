import { CHIMNEY_RISE } from "../core/house";
import {
  bell,
  bird,
  cloud,
  cookie,
  defineLevel,
  gapCenter,
  giftbox,
  houseRow,
  starArc,
  tower,
} from "./build";

const street = houseRow(1400, 1450, [
  [210, 590, 150],
  [200, 580, 55],
  [220, 585, 160, "lit"],
  [190, 600, 50],
  [230, 575, 170],
  [200, 590, 60],
  [220, 580, 150, "lit"],
  [210, 595, 160],
  [200, 585, 50],
  [220, 590, 165],
  [210, 580, 60, "lit"],
  [230, 600, 170],
  [200, 585, 55],
]);

const litBellHouse = street[6];
if (!litBellHouse) throw new Error("Missing house 6");

export const level4 = defineLevel({
  id: 4,
  name: "Chimeneas con humo",
  theme: "barrio",
  speed: 1.1,
  minDelivered: 7,
  trajectoryHint: false,
  length: 20570,
  elements: [
    street,
    cloud(gapCenter(street, 0), 200),
    bird(gapCenter(street, 1) + 250, 300, "wave"),
    cloud(gapCenter(street, 2), 330),
    bird(gapCenter(street, 3) + 250, 220, "line", 2),
    tower(gapCenter(street, 4), 150, 340),
    cloud(gapCenter(street, 5), 170),
    bird(gapCenter(street, 7) + 250, 350, "wave", 2),
    cloud(gapCenter(street, 8), 260),
    bird(gapCenter(street, 9) + 250, 200, "line", 3),
    cloud(gapCenter(street, 10), 360),
    bird(gapCenter(street, 11) + 250, 280, "wave"),
    starArc(gapCenter(street, 1) - 70, 260),
    starArc(gapCenter(street, 4) - 70, 270),
    starArc(gapCenter(street, 8) - 70, 360),
    starArc(gapCenter(street, 11) - 70, 220),
    cookie(gapCenter(street, 5) + 300, 380),
    giftbox(gapCenter(street, 9) - 300, 250),
    bell(litBellHouse.x + litBellHouse.chimneyOffset, litBellHouse.eaveY - CHIMNEY_RISE - 55),
  ],
});
