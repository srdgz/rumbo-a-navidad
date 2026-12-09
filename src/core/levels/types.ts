export type ChimneyKind = "normal" | "lit" | "special";

export type Theme = "pueblo" | "bosque" | "ciudad" | "barrio" | "puerto" | "montana" | "tormenta" | "casa";

export interface HouseElement {
  readonly kind: "house";
  readonly x: number;
  readonly width: number;
  readonly eaveY: number;
  readonly chimney: ChimneyKind;
  readonly chimneyOffset: number;
}

export interface CloudElement {
  readonly kind: "cloud" | "storm";
  readonly x: number;
  readonly y: number;
}

export interface BirdElement {
  readonly kind: "bird";
  readonly x: number;
  readonly y: number;
  readonly pattern: "line" | "wave";
  readonly count: 1 | 2 | 3;
}

export interface TowerElement {
  readonly kind: "tower";
  readonly x: number;
  readonly width: number;
  readonly top: number;
  readonly style: "building" | "antenna" | "lighthouse";
}

export interface BalloonElement {
  readonly kind: "balloon";
  readonly x: number;
  readonly y: number;
}

export interface SnowmanElement {
  readonly kind: "snowman";
  readonly x: number;
  readonly interval: number;
  readonly power: number;
}

export interface PlaneElement {
  readonly kind: "plane";
  readonly x: number;
  readonly y: number;
}

export interface WindElement {
  readonly kind: "wind";
  readonly x: number;
  readonly length: number;
  readonly push: number;
  readonly gust: number;
}

export interface FogElement {
  readonly kind: "fog";
  readonly x: number;
  readonly length: number;
}

export type CollectibleKind = "star" | "cookie" | "giftbox" | "bell";

export interface CollectibleElement {
  readonly kind: CollectibleKind;
  readonly x: number;
  readonly y: number;
}

export type LevelElement =
  | HouseElement
  | CloudElement
  | BirdElement
  | TowerElement
  | BalloonElement
  | SnowmanElement
  | PlaneElement
  | WindElement
  | FogElement
  | CollectibleElement;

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

type ElementOf<K extends LevelElement["kind"]> = Extract<LevelElement, { readonly kind: K }>;

export function elementsOf<K extends LevelElement["kind"]>(
  level: LevelDefinition,
  ...kinds: readonly K[]
): ElementOf<K>[] {
  return level.elements.filter((element): element is ElementOf<K> => kinds.includes(element.kind as K));
}

export function houses(level: LevelDefinition): HouseElement[] {
  return elementsOf(level, "house");
}

export function targetChimneys(level: LevelDefinition): number {
  return houses(level).filter((house) => house.chimney !== "lit").length;
}

export function isCollectible(element: LevelElement): element is CollectibleElement {
  return (
    element.kind === "star" ||
    element.kind === "cookie" ||
    element.kind === "giftbox" ||
    element.kind === "bell"
  );
}
