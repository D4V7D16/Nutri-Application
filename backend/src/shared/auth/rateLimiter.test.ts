import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createRateLimiter } from "./rateLimiter.ts";

function limiterAt(start = 0, maxKeys?: number) {
  const clock = { now: start };
  const limiter = createRateLimiter({ limit: 3, windowMs: 60_000, maxKeys, now: () => clock.now });
  return { limiter, clock };
}

function consumeTimes(limiter: ReturnType<typeof createRateLimiter>, key: string, times: number) {
  return Array.from({ length: times }, () => limiter.consume(key).allowed);
}

describe("rate limiter", () => {
  it("allows up to the limit and then blocks with the seconds left", () => {
    const { limiter, clock } = limiterAt();
    assert.deepEqual(consumeTimes(limiter, "a", 3), [true, true, true]);
    clock.now = 20_500;
    assert.deepEqual(limiter.consume("a"), { allowed: false, retryAfterSeconds: 40 });
  });

  it("opens a new window once the previous one ends", () => {
    const { limiter, clock } = limiterAt();
    consumeTimes(limiter, "a", 4);
    clock.now = 60_000;
    assert.equal(limiter.consume("a").allowed, true);
  });

  it("counts each key separately", () => {
    const { limiter } = limiterAt();
    consumeTimes(limiter, "a", 4);
    assert.equal(limiter.consume("b").allowed, true);
  });

  it("starts a key over after a reset, leaving the other keys as they were", () => {
    const { limiter } = limiterAt();
    consumeTimes(limiter, "a", 4);
    consumeTimes(limiter, "b", 4);
    limiter.reset("a");
    assert.deepEqual(consumeTimes(limiter, "a", 4), [true, true, true, false]);
    assert.equal(limiter.consume("b").allowed, false);
  });

  it("never keeps more keys than allowed, dropping expired ones first and then the oldest", () => {
    const { limiter, clock } = limiterAt(0, 2);
    limiter.consume("a");
    clock.now = 30_000;
    limiter.consume("b");
    clock.now = 61_000;
    limiter.consume("c");
    assert.equal(limiter.size(), 2);
    limiter.consume("d");
    assert.equal(limiter.size(), 2);
    assert.deepEqual(consumeTimes(limiter, "c", 3), [true, true, false]);
    assert.deepEqual(consumeTimes(limiter, "b", 3), [true, true, true]);
  });
});
