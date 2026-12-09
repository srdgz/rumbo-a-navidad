import type { ChimneyKind } from "./levels/types";
import { deliveryPoints, POINTS, streakMultiplier } from "./scoring";
import { computeStars, type Stars } from "./stars";

export const INVULNERABLE_MS = 1500;

export interface RunConfig {
  readonly hearts: number;
  readonly sack: number;
  readonly minDelivered: number;
  readonly normalChimneys: number;
}

export type DeliveryResult =
  | {
      readonly type: "delivered";
      readonly points: number;
      readonly perfect: boolean;
      readonly multiplier: number;
    }
  | { readonly type: "repeat" }
  | { readonly type: "burned"; readonly points: number };

export interface RunResult {
  readonly completed: boolean;
  readonly outOfHearts: boolean;
  readonly delivered: number;
  readonly minDelivered: number;
  readonly normalChimneys: number;
  readonly heartsLost: number;
  readonly leftoverBonus: number;
  readonly score: number;
  readonly stars: Stars;
}

export interface RunSnapshot {
  readonly hearts: number;
  readonly maxHearts: number;
  readonly giftsLeft: number;
  readonly delivered: number;
  readonly minDelivered: number;
  readonly score: number;
  readonly streak: number;
}

export class Run {
  private hearts: number;
  private giftsLeft: number;
  private score = 0;
  private streak = 0;
  private heartsLost = 0;
  private invulnerableUntil = Number.NEGATIVE_INFINITY;
  private readonly deliveredHouses = new Set<number>();
  private result: RunResult | null = null;

  constructor(private readonly config: RunConfig) {
    this.hearts = config.hearts;
    this.giftsLeft = config.sack;
  }

  get alive(): boolean {
    return this.hearts > 0;
  }

  get finished(): boolean {
    return this.result !== null;
  }

  snapshot(): RunSnapshot {
    return {
      hearts: this.hearts,
      maxHearts: this.config.hearts,
      giftsLeft: this.giftsLeft,
      delivered: this.deliveredHouses.size,
      minDelivered: this.config.minDelivered,
      score: this.score,
      streak: this.streak,
    };
  }

  throwGift(): boolean {
    if (!this.alive || this.finished || this.giftsLeft <= 0) return false;
    this.giftsLeft -= 1;
    return true;
  }

  deliver(houseId: number, chimney: ChimneyKind, perfect: boolean): DeliveryResult {
    if (chimney === "lit") {
      this.streak = 0;
      const before = this.score;
      this.score = Math.max(0, this.score + POINTS.burned);
      return { type: "burned", points: this.score - before };
    }
    if (this.deliveredHouses.has(houseId)) return { type: "repeat" };

    this.deliveredHouses.add(houseId);
    this.streak += 1;
    const points = deliveryPoints(perfect, this.streak);
    this.score += points;
    return { type: "delivered", points, perfect, multiplier: streakMultiplier(this.streak) };
  }

  miss(): void {
    this.streak = 0;
  }

  isInvulnerable(nowMs: number): boolean {
    return nowMs < this.invulnerableUntil;
  }

  hit(nowMs: number): boolean {
    if (!this.alive || this.finished || this.isInvulnerable(nowMs)) return false;
    this.hearts -= 1;
    this.heartsLost += 1;
    this.streak = 0;
    this.invulnerableUntil = nowMs + INVULNERABLE_MS;
    return true;
  }

  finish(): RunResult {
    if (this.result) return this.result;
    const delivered = this.deliveredHouses.size;
    const completed = this.alive && delivered >= this.config.minDelivered;
    const leftoverBonus = completed ? this.giftsLeft * POINTS.leftoverGift : 0;
    this.score += leftoverBonus;
    this.result = {
      completed,
      outOfHearts: !this.alive,
      delivered,
      minDelivered: this.config.minDelivered,
      normalChimneys: this.config.normalChimneys,
      heartsLost: this.heartsLost,
      leftoverBonus,
      score: this.score,
      stars: computeStars({
        completed,
        allDelivered: delivered >= this.config.normalChimneys,
        noDamage: this.heartsLost === 0,
      }),
    };
    return this.result;
  }
}
