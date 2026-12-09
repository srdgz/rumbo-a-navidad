import type { ChimneyKind, HouseElement } from "./levels/types";

export const ROOF_HEIGHT = 60;
export const CHIMNEY_WIDTH = 40;
export const CHIMNEY_RISE = 85;
export const MOUTH_MARGIN = 12;
export const MOUTH_HALF_WIDTH = CHIMNEY_WIDTH / 2 + MOUTH_MARGIN;

export interface Chimney {
  readonly kind: ChimneyKind;
  readonly centerX: number;
  readonly left: number;
  readonly right: number;
  readonly topY: number;
}

export interface House {
  readonly id: number;
  readonly left: number;
  readonly right: number;
  readonly eaveY: number;
  readonly peakX: number;
  readonly peakY: number;
  readonly chimney: Chimney;
}

export function buildHouse(id: number, element: HouseElement): House {
  const left = element.x;
  const right = element.x + element.width;
  const centerX = left + element.chimneyOffset;
  return {
    id,
    left,
    right,
    eaveY: element.eaveY,
    peakX: left + element.width / 2,
    peakY: element.eaveY - ROOF_HEIGHT,
    chimney: {
      kind: element.chimney,
      centerX,
      left: centerX - CHIMNEY_WIDTH / 2,
      right: centerX + CHIMNEY_WIDTH / 2,
      topY: element.eaveY - CHIMNEY_RISE,
    },
  };
}

export function roofYAt(house: House, x: number): number | null {
  if (x < house.left || x > house.right) return null;
  if (x <= house.peakX) {
    return house.eaveY - ((x - house.left) / (house.peakX - house.left)) * ROOF_HEIGHT;
  }
  return house.eaveY - ((house.right - x) / (house.right - house.peakX)) * ROOF_HEIGHT;
}
