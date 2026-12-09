import { sackSize, scrollSpeed } from "../difficulty";
import { intersects, type Rect } from "../geometry";
import { launchGift, predictGift } from "../gift";
import { buildHouse, CHIMNEY_WIDTH, type House } from "../house";
import { staticHazardBoxes, solidBoxes, windAt } from "../obstacles";
import { GIFT_DROP_OFFSET_Y, SLEIGH_BOUNDS, SLEIGH_HITBOX_FACTOR, sleighHitbox } from "../sleigh";
import { GROUND_Y, SLEIGH_MAX_Y, SLEIGH_MIN_Y } from "../world";
import { elementsOf, houses, isCollectible, targetChimneys, type LevelDefinition } from "./types";

const SKY_MIN_Y = 60;
const SKY_MAX_Y = 460;
const MIN_EAVE_Y = 540;
const MAX_EAVE_Y = 640;
const MIN_TOWER_TOP = 150;
const MAX_TOWER_TOP = 560;
const GAP_STEP_X = 16;
const GAP_STEP_Y = 4;
const MIN_FREE_GAP = 1.6;
const HITBOX_HEIGHT = SLEIGH_BOUNDS.height * SLEIGH_HITBOX_FACTOR;

export function validateLevel(level: LevelDefinition, expectedBells = 1): string[] {
  const errors: string[] = [];
  checkElements(level, expectedBells, errors);
  checkHouses(level, errors);
  checkTargets(level, errors);

  const statics = staticHazardBoxes(level);
  const blocked = firstBlockedColumn(level, statics);
  if (blocked !== null) errors.push(`there is no free gap at x=${blocked}`);

  const levelHouses = houses(level).map((element, index) => buildHouse(index, element));
  for (const house of levelHouses) {
    if (house.chimney.kind === "lit") continue;
    if (!chimneyReachable(level, house, levelHouses, statics)) {
      errors.push(`the chimney at ${house.chimney.centerX} cannot be reached`);
    }
  }
  return errors;
}

function checkElements(level: LevelDefinition, expectedBells: number, errors: string[]): void {
  const reachTop = SLEIGH_MIN_Y + SLEIGH_BOUNDS.top - 22;
  const reachBottom = SLEIGH_MAX_Y + SLEIGH_BOUNDS.top + SLEIGH_BOUNDS.height + 22;

  level.elements.forEach((element, index) => {
    const previous = level.elements[index - 1];
    if (previous && previous.x > element.x) errors.push(`element ${index} is not sorted by x`);
    if (element.x < 0 || element.x > level.length) errors.push(`element ${index} is outside the level`);

    switch (element.kind) {
      case "cloud":
      case "storm":
      case "bird":
      case "plane":
        if (element.y < SKY_MIN_Y || element.y > SKY_MAX_Y)
          errors.push(`${element.kind} ${index} is outside the sky`);
        break;
      case "balloon":
        if (element.y < 300 || element.y > GROUND_Y) errors.push(`balloon ${index} starts outside its range`);
        break;
      case "tower":
        if (element.top < MIN_TOWER_TOP || element.top > MAX_TOWER_TOP) {
          errors.push(`tower ${index} has an invalid height`);
        }
        break;
      case "snowman":
        if (element.interval < 1.5 || element.power < 700 || element.power > 1050) {
          errors.push(`snowman ${index} throws out of range`);
        }
        break;
      case "wind":
      case "fog":
        if (element.length <= 0 || element.x + element.length > level.length) {
          errors.push(`${element.kind} ${index} does not fit in the level`);
        }
        break;
      case "house":
        break;
      default:
        if (isCollectible(element) && (element.y < reachTop || element.y > reachBottom)) {
          errors.push(`${element.kind} ${index} cannot be reached`);
        }
    }
  });

  const bells = elementsOf(level, "bell").length;
  if (bells !== expectedBells) errors.push(`the level has ${bells} bells instead of ${expectedBells}`);
}

function checkHouses(level: LevelDefinition, errors: string[]): void {
  const levelHouses = houses(level);
  levelHouses.forEach((house, index) => {
    const next = levelHouses[index + 1];
    if (next && house.x + house.width > next.x) errors.push(`house at ${house.x} overlaps the next one`);
    if (house.x + house.width > level.length) errors.push(`house at ${house.x} ends after the finish`);
    if (house.eaveY < MIN_EAVE_Y || house.eaveY > MAX_EAVE_Y) {
      errors.push(`house at ${house.x} has its eaves out of range`);
    }
    const half = CHIMNEY_WIDTH / 2;
    if (house.chimneyOffset < half || house.chimneyOffset > house.width - half) {
      errors.push(`house at ${house.x} has its chimney outside the roof`);
    }
  });

  const grounded = [
    ...elementsOf(level, "tower").map((tower) => ({
      x: tower.x,
      right: tower.x + tower.width,
      what: "tower",
    })),
    ...elementsOf(level, "snowman").map((snowman) => ({
      x: snowman.x - 30,
      right: snowman.x + 30,
      what: "snowman",
    })),
  ];
  for (const item of grounded) {
    if (levelHouses.some((house) => item.x < house.x + house.width && house.x < item.right)) {
      errors.push(`${item.what} at ${item.x} stands on a house`);
    }
  }

  const specials = levelHouses.filter((house) => house.chimney === "special");
  if (specials.length > 1) errors.push("there is more than one special chimney");
  if (specials.length === 1 && levelHouses.at(-1)?.chimney !== "special") {
    errors.push("the special chimney must be the last one");
  }
}

function checkTargets(level: LevelDefinition, errors: string[]): void {
  const targets = targetChimneys(level);
  if (targets < level.minDelivered) errors.push("there are fewer target chimneys than the minimum");
  if (sackSize("normal", targets) < level.minDelivered) errors.push("the sack is too small");
}

function freeAt(x: number, y: number, statics: readonly Rect[]): boolean {
  const box = sleighHitbox(x, y);
  return !statics.some((rect) => intersects(box, rect));
}

export function firstBlockedColumn(level: LevelDefinition, statics: readonly Rect[]): number | null {
  const needed = (MIN_FREE_GAP - 1) * HITBOX_HEIGHT;
  for (let x = 0; x <= level.length; x += GAP_STEP_X) {
    const probe = sleighHitbox(x, 0);
    const nearby = statics.filter((rect) => rect.x < probe.x + probe.width && probe.x < rect.x + rect.width);
    if (nearby.length === 0) continue;
    let run = 0;
    let best = 0;
    for (let y = SLEIGH_MIN_Y; y <= SLEIGH_MAX_Y; y += GAP_STEP_Y) {
      run = freeAt(x, y, nearby) ? run + GAP_STEP_Y : 0;
      best = Math.max(best, run);
    }
    if (best < needed) return x;
  }
  return null;
}

function chimneyReachable(
  level: LevelDefinition,
  target: House,
  levelHouses: readonly House[],
  statics: readonly Rect[],
): boolean {
  const speed = scrollSpeed("normal", level.speed);
  const winds = elementsOf(level, "wind");
  const near = (left: number) => Math.abs(left - target.left) < 900;
  const world = {
    houses: levelHouses.filter((house) => near(house.left)),
    solids: solidBoxes(level).filter((solid) => near(solid.x)),
  };
  const gustAt = (x: number) => windAt(winds, x).gust;
  const cx = target.chimney.centerX;

  for (let y = SLEIGH_MIN_Y; y <= SLEIGH_MAX_Y; y += 20) {
    for (let launchX = cx - 450; launchX <= cx + 40; launchX += 6) {
      if (!freeAt(launchX, y, statics)) continue;
      const { outcome } = predictGift(launchGift(launchX, y + GIFT_DROP_OFFSET_Y, speed), world, gustAt);
      if (outcome.type === "delivered" && outcome.house.id === target.id) return true;
    }
  }
  return false;
}
