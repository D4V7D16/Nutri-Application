import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AiClient } from "./aiClient.ts";
import { GENERATION_BUDGET_MS, generateValidated, MIN_ATTEMPT_MS, startDeadline, type Validation } from "./validatedGeneration.ts";

const REQUEST = { system: "reglas", user: "datos", schema: { type: "object" } };
const VALID = "valid";

const validate = (data: unknown): Validation<string> => (data === VALID ? { ok: true, value: data } : { ok: false, errors: ["invalid"] });

// Each call moves the fake clock forward by `elapsedMs`, as if the model took that long to answer.
function timedAi(clock: { nowMs: number }, elapsedMs: number, ...outputs: unknown[]): AiClient & { timeouts: number[] } {
  const timeouts: number[] = [];
  return {
    timeouts,
    async generateJson(_request, { timeoutMs }) {
      timeouts.push(timeoutMs);
      clock.nowMs += elapsedMs;
      const output = outputs[timeouts.length - 1];
      if (output instanceof Error) throw output;
      return { data: output, model: "m" };
    },
  };
}

function startClock() {
  const clock = { nowMs: 0 };
  return { clock, deadline: startDeadline(GENERATION_BUDGET_MS, () => clock.nowMs) };
}

describe("AI generation deadline", () => {
  it("gives the first attempt the whole budget and the retry only what is left", async () => {
    const { clock, deadline } = startClock();
    const ai = timedAi(clock, 35_000, "invalid", VALID);
    assert.deepEqual(await generateValidated(ai, REQUEST, validate, deadline), { value: VALID, model: "m" });
    assert.deepEqual(ai.timeouts, [GENERATION_BUDGET_MS, GENERATION_BUDGET_MS - 35_000]);
  });

  it("skips the retry when less than the minimum attempt time is left", async () => {
    const { clock, deadline } = startClock();
    const ai = timedAi(clock, GENERATION_BUDGET_MS - MIN_ATTEMPT_MS + 1, "invalid", VALID);
    assert.equal(await generateValidated(ai, REQUEST, validate, deadline), null);
    assert.equal(ai.timeouts.length, 1);
  });

  it("falls back when an attempt is aborted at the deadline", async () => {
    const { clock, deadline } = startClock();
    const ai = timedAi(clock, GENERATION_BUDGET_MS, new DOMException("The operation was aborted due to timeout", "TimeoutError"));
    assert.equal(await generateValidated(ai, REQUEST, validate, deadline), null);
    assert.equal(ai.timeouts.length, 1);
    assert.equal(deadline.remainingMs(), 0);
  });

  it("never reports a negative remaining time", () => {
    const clock = { nowMs: 0 };
    const deadline = startDeadline(1000, () => clock.nowMs);
    clock.nowMs = 5000;
    assert.equal(deadline.remainingMs(), 0);
  });
});
