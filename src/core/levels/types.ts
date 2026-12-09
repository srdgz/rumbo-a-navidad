export type ChimneyKind = "normal" | "lit";

export type Theme = "pueblo";

export interface HouseElement {
  readonly kind: "house";
  readonly x: number;
  readonly width: number;
  readonly eaveY: number;
  readonly chimney: ChimneyKind;
  readonly chimneyOffset: number;
}

export interface CloudElement {
  readonly kind: "cloud";
  readonly x: number;
  readonly y: number;
}

export type LevelElement = HouseElement | CloudElement;

export interface LevelDefinition {
  readonly id: number;
  readonly name: string;
  readonly theme: Theme;
  readonly speed: number;
  readonly minDelivered: number;
  readonly trajectoryHint: boolean;
  readonly length: number;
  readonly elements: readonly LevelElement[];
}

export function houses(level: LevelDefinition): HouseElement[] {
  return level.elements.filter((element): element is HouseElement => element.kind === "house");
}

export function clouds(level: LevelDefinition): CloudElement[] {
  return level.elements.filter((element): element is CloudElement => element.kind === "cloud");
}

export function normalChimneys(level: LevelDefinition): number {
  return houses(level).filter((house) => house.chimney === "normal").length;
}
