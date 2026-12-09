import type { Rect } from "../../core/geometry";

export interface FrameInfo {
  readonly seconds: number;
  readonly distance: number;
}

export interface ElementView {
  readonly right: number;
  update(frame: FrameInfo): void;
  hazards(): readonly Rect[];
  hit(): void;
  destroy(): void;
}
