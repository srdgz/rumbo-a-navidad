import { describe, expect, it } from "vitest";
import { INVULNERABLE_MS, Run } from "./run";

function newRun() {
  return new Run({ hearts: 3, sack: 8, minDelivered: 3, normalChimneys: 6 });
}

describe("run", () => {
  it("spends one gift per throw and stops when the sack is empty", () => {
    const run = new Run({ hearts: 3, sack: 2, minDelivered: 1, normalChimneys: 1 });
    expect(run.throwGift()).toBe(true);
    expect(run.throwGift()).toBe(true);
    expect(run.throwGift()).toBe(false);
    expect(run.snapshot().giftsLeft).toBe(0);
  });

  it("counts each chimney once", () => {
    const run = newRun();
    expect(run.deliver(1, "normal", false)).toMatchObject({ type: "delivered", points: 100 });
    expect(run.deliver(1, "normal", false)).toEqual({ type: "repeat" });
    expect(run.snapshot().delivered).toBe(1);
  });

  it("breaks the streak on a miss", () => {
    const run = newRun();
    run.deliver(1, "normal", false);
    run.deliver(2, "normal", false);
    run.miss();
    expect(run.deliver(3, "normal", false)).toMatchObject({ multiplier: 1 });
  });

  it("burns gifts thrown into lit chimneys without going below zero", () => {
    const run = newRun();
    expect(run.deliver(1, "lit", false)).toEqual({ type: "burned", points: 0 });
    run.deliver(2, "normal", false);
    expect(run.deliver(3, "lit", false)).toEqual({ type: "burned", points: -50 });
    expect(run.snapshot()).toMatchObject({ score: 50, delivered: 1, streak: 0 });
  });

  it("ignores hits while the sleigh is blinking", () => {
    const run = newRun();
    expect(run.hit(1000)).toBe(true);
    expect(run.hit(1000 + INVULNERABLE_MS - 1)).toBe(false);
    expect(run.hit(1000 + INVULNERABLE_MS)).toBe(true);
    expect(run.snapshot().hearts).toBe(1);
  });

  it("completes with three stars when every chimney gets a gift without damage", () => {
    const run = newRun();
    for (let id = 1; id <= 6; id += 1) {
      run.throwGift();
      run.deliver(id, "normal", false);
    }
    const result = run.finish();
    expect(result).toMatchObject({ completed: true, delivered: 6, stars: 3, leftoverBonus: 40 });
    expect(result.score).toBe(100 + 100 + 200 + 200 + 200 + 300 + 40);
  });

  it("is not completed below the minimum", () => {
    const run = newRun();
    run.deliver(1, "normal", false);
    expect(run.finish()).toMatchObject({ completed: false, stars: 0, leftoverBonus: 0 });
  });

  it("ends when the hearts run out", () => {
    const run = newRun();
    for (let i = 0; i < 3; i += 1) run.hit(i * INVULNERABLE_MS);
    expect(run.alive).toBe(false);
    expect(run.throwGift()).toBe(false);
    expect(run.finish()).toMatchObject({ completed: false, outOfHearts: true, heartsLost: 3 });
  });

  it("keeps the first result once finished", () => {
    const run = newRun();
    const first = run.finish();
    run.deliver(1, "normal", false);
    expect(run.finish()).toBe(first);
  });
});
