export const POINTS = {
  delivery: 100,
  perfectBonus: 50,
  specialBonus: 500,
  burned: -50,
  leftoverGift: 20,
  star: 10,
} as const;

export function streakMultiplier(streak: number): number {
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function deliveryPoints(perfect: boolean, streak: number): number {
  const base = POINTS.delivery + (perfect ? POINTS.perfectBonus : 0);
  return base * streakMultiplier(streak);
}
