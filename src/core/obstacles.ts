import { shrink, type Point, type Rect } from "./geometry";
import type {
  BalloonElement,
  BirdElement,
  CloudElement,
  CollectibleElement,
  FogElement,
  LevelDefinition,
  SnowmanElement,
  TowerElement,
  WindElement,
} from "./levels/types";
import { elementsOf } from "./levels/types";
import { GRAVITY, GROUND_Y } from "./world";

interface Size {
  readonly width: number;
  readonly height: number;
}

export const HAZARD_HITBOX_FACTOR = 0.7;
export const CLOUD_SIZE: Size = { width: 180, height: 90 };
export const STORM_SIZE: Size = { width: 240, height: 120 };
export const BIRD_SIZE: Size = { width: 50, height: 30 };
export const BIRD_SPEED = 110;
export const BIRD_WAVE = { amplitude: 45, period: 1.6 } as const;
export const BALLOON_SIZE: Size = { width: 70, height: 100 };
export const BALLOON_RISE = 45;
export const PLANE_SIZE: Size = { width: 170, height: 50 };
export const PLANE_SPEED = 420;
export const PLANE_WARNING_SECONDS = 1.5;
export const SNOWMAN_HEIGHT = 90;
export const SNOWBALL_SIZE: Size = { width: 28, height: 28 };
export const SNOWBALL_VX = -70;
export const SNOWBALL_FIRST_THROW = 0.6;
export const SNOWBALL_LEAD = 0.8;
export const TOWER_MARGIN = 4;
export const COLLECTIBLE_SIZE: Size = { width: 44, height: 44 };
export const FOG_FADE = 400;

export function centeredBox(center: Point, size: Size): Rect {
  return {
    x: center.x - size.width / 2,
    y: center.y - size.height / 2,
    width: size.width,
    height: size.height,
  };
}

function hazardBox(center: Point, size: Size): Rect {
  return shrink(centeredBox(center, size), HAZARD_HITBOX_FACTOR);
}

export function cloudBox(cloud: CloudElement): Rect {
  return hazardBox(cloud, cloud.kind === "storm" ? STORM_SIZE : CLOUD_SIZE);
}

export function towerBox(tower: TowerElement): Rect {
  return {
    x: tower.x + TOWER_MARGIN,
    y: tower.top + TOWER_MARGIN,
    width: tower.width - TOWER_MARGIN * 2,
    height: GROUND_Y - tower.top - TOWER_MARGIN,
  };
}

const flock: Record<BirdElement["count"], readonly Point[]> = {
  1: [{ x: 0, y: 0 }],
  2: [
    { x: 0, y: 0 },
    { x: 60, y: -28 },
  ],
  3: [
    { x: 0, y: 0 },
    { x: 60, y: -30 },
    { x: 60, y: 30 },
  ],
};

export function birdPositions(bird: BirdElement, t: number): Point[] {
  const wave =
    bird.pattern === "wave" ? BIRD_WAVE.amplitude * Math.sin((2 * Math.PI * t) / BIRD_WAVE.period) : 0;
  return flock[bird.count].map((offset) => ({
    x: bird.x - BIRD_SPEED * t + offset.x,
    y: bird.y + offset.y + wave,
  }));
}

export function birdBoxes(bird: BirdElement, t: number): Rect[] {
  return birdPositions(bird, t).map((position) => hazardBox(position, BIRD_SIZE));
}

export function balloonPosition(balloon: BalloonElement, t: number): Point {
  return { x: balloon.x + 12 * Math.sin(t * 1.3), y: balloon.y - BALLOON_RISE * t };
}

export function balloonBox(balloon: BalloonElement, t: number): Rect {
  return hazardBox(balloonPosition(balloon, t), BALLOON_SIZE);
}

export function planePosition(startX: number, y: number, t: number): Point {
  return { x: startX - PLANE_SPEED * t, y };
}

export function planeBox(position: Point): Rect {
  return hazardBox(position, PLANE_SIZE);
}

export function snowballLaunch(snowman: SnowmanElement): Point {
  return { x: snowman.x, y: GROUND_Y - SNOWMAN_HEIGHT };
}

export function firstThrowFor(snowman: SnowmanElement, arrivalSeconds: number): number {
  const wanted = arrivalSeconds - SNOWBALL_LEAD;
  if (wanted <= SNOWBALL_FIRST_THROW) return SNOWBALL_FIRST_THROW;
  const remainder = (wanted - SNOWBALL_FIRST_THROW) % snowman.interval;
  return SNOWBALL_FIRST_THROW + remainder;
}

export function snowballPositions(
  snowman: SnowmanElement,
  t: number,
  firstThrow = SNOWBALL_FIRST_THROW,
): Point[] {
  const launch = snowballLaunch(snowman);
  const positions: Point[] = [];
  for (let throwAt = firstThrow; throwAt <= t; throwAt += snowman.interval) {
    const age = t - throwAt;
    const y = launch.y - snowman.power * age + 0.5 * GRAVITY * age * age;
    if (y <= GROUND_Y) positions.push({ x: launch.x + SNOWBALL_VX * age, y });
  }
  return positions;
}

export function snowballBoxes(snowman: SnowmanElement, t: number, firstThrow = SNOWBALL_FIRST_THROW): Rect[] {
  return snowballPositions(snowman, t, firstThrow).map((position) => hazardBox(position, SNOWBALL_SIZE));
}

export function snowballApex(snowman: SnowmanElement): number {
  return snowballLaunch(snowman).y - (snowman.power * snowman.power) / (2 * GRAVITY);
}

export interface Wind {
  readonly push: number;
  readonly gust: number;
}

const calm: Wind = { push: 0, gust: 0 };

export function windAt(winds: readonly WindElement[], x: number): Wind {
  return winds.find((wind) => x >= wind.x && x <= wind.x + wind.length) ?? calm;
}

export function fogAt(fogs: readonly FogElement[], x: number): number {
  let strongest = 0;
  for (const fog of fogs) {
    if (x < fog.x || x > fog.x + fog.length) continue;
    const edge = Math.min(x - fog.x, fog.x + fog.length - x);
    strongest = Math.max(strongest, Math.min(1, edge / FOG_FADE));
  }
  return strongest;
}

export function collectibleBox(collectible: CollectibleElement): Rect {
  return centeredBox(collectible, COLLECTIBLE_SIZE);
}

export function staticHazardBoxes(level: LevelDefinition): Rect[] {
  return [...elementsOf(level, "cloud", "storm").map(cloudBox), ...elementsOf(level, "tower").map(towerBox)];
}

export function solidBoxes(level: LevelDefinition): Rect[] {
  return elementsOf(level, "tower").map(towerBox);
}
