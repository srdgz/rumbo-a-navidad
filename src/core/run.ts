import type { ChimneyKind, CollectibleKind } from "./levels/types";
import { deliveryPoints, POINTS, streakMultiplier } from "./scoring";
import { computeStars, type Stars } from "./stars";

export const INVULNERABLE_MS = 1500;

export interface RunConfig {
  readonly hearts: number;
  readonly sack: number;
  readonly minDelivered: number;
  readonly targetChimneys: number;
}

export type DeliveryResult =
  | {
      readonly type: "delivered";
      readonly points: number;
      readonly perfect: boolean;
      readonly special: boolean;
      readonly multiplier: number;
    }
  | { readonly type: "repeat" }
  | { readonly type: "burned"; readonly points: number };

export type CollectResult =
  | { readonly type: "star"; readonly points: number }
  | { readonly type: "cookie"; readonly healed: boolean }
  | { readonly type: "giftbox" }
  | { readonly type: "bell" };

export interface RunResult {
  readonly completed: boolean;
  readonly outOfHearts: boolean;
  readonly delivered: number;
  readonly minDelivered: number;
  readonly targetChimneys: number;
  readonly heartsLost: number;
  readonly leftoverBonus: number;
  readonly score: number;
  readonly stars: Stars;
  readonly bell: boolean;
}

export interface RunSnapshot {
  readonly hearts: number;
  readonly maxHearts: number;
  readonly giftsLeft: number;
  readonly delivered: number;
  readonly minDelivered: number;
  readonly score: number;
  readonly streak: number;
  readonly bell: boolean;
}

export class Run {
  private hearts: number;
  private giftsLeft: number;
  private score = 0;
  private streak = 0;
  private heartsLost = 0;
  private bell = false;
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
      bell: this.bell,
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
    const special = chimney === "special";
    const points = deliveryPoints(perfect, this.streak) + (special ? POINTS.specialBonus : 0);
    this.score += points;
    return { type: "delivered", points, perfect, special, multiplier: streakMultiplier(this.streak) };
  }

  miss(): void {
    this.streak = 0;
  }

  collect(kind: CollectibleKind): CollectResult {
    switch (kind) {
      case "star":
        this.score += POINTS.star;
        return { type: "star", points: POINTS.star };
      case "cookie": {
        const healed = this.alive && this.hearts < this.config.hearts;
        if (healed) this.hearts += 1;
        return { type: "cookie", healed };
      }
      case "giftbox":
        this.giftsLeft += 1;
        return { type: "giftbox" };
      case "bell":
        this.bell = true;
        return { type: "bell" };
    }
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
      targetChimneys: this.config.targetChimneys,
      heartsLost: this.heartsLost,
      leftoverBonus,
      score: this.score,
      bell: this.bell,
      stars: computeStars({
        completed,
        allDelivered: delivered >= this.config.targetChimneys,
        noDamage: this.heartsLost === 0,
      }),
    };
    return this.result;
  }
}
