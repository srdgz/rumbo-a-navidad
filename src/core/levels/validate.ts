import { sackSize } from "../difficulty";
import { CHIMNEY_WIDTH } from "../house";
import { GROUND_Y } from "../world";
import { houses, normalChimneys, type LevelDefinition } from "./types";

const CLOUD_MIN_Y = 60;
const CLOUD_MAX_Y = 460;
const MIN_EAVE_Y = 540;
const MAX_EAVE_Y = 640;

export function validateLevel(level: LevelDefinition): string[] {
  const errors: string[] = [];

  level.elements.forEach((element, index) => {
    const previous = level.elements[index - 1];
    if (previous && previous.x > element.x) errors.push(`element ${index} is not sorted by x`);
    if (element.x < 0 || element.x > level.length) errors.push(`element ${index} is outside the level`);
    if (element.kind === "cloud" && (element.y < CLOUD_MIN_Y || element.y > CLOUD_MAX_Y)) {
      errors.push(`cloud ${index} is outside the sky`);
    }
  });

  const levelHouses = houses(level);
  levelHouses.forEach((house, index) => {
    const next = levelHouses[index + 1];
    if (next && house.x + house.width > next.x) errors.push(`house at ${house.x} overlaps the next one`);
    if (house.x + house.width > level.length) errors.push(`house at ${house.x} ends after the finish`);
    if (house.eaveY < MIN_EAVE_Y || house.eaveY > MAX_EAVE_Y || house.eaveY >= GROUND_Y) {
      errors.push(`house at ${house.x} has its eaves out of range`);
    }
    const half = CHIMNEY_WIDTH / 2;
    if (house.chimneyOffset < half || house.chimneyOffset > house.width - half) {
      errors.push(`house at ${house.x} has its chimney outside the roof`);
    }
  });

  const targets = normalChimneys(level);
  if (targets < level.minDelivered) errors.push("there are fewer normal chimneys than the minimum");
  if (sackSize("normal", targets) < level.minDelivered) errors.push("the sack is too small");

  return errors;
}
