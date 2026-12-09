import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AiUnavailableError } from "./aiClient.ts";
import { type AnthropicMessagesApi, type AnthropicRequestOptions, createAnthropicAiClient } from "./anthropicClient.ts";

type Params = Parameters<AnthropicMessagesApi["create"]>[0];
type Message = Awaited<ReturnType<AnthropicMessagesApi["create"]>>;

const REQUEST = { system: "reglas", user: "datos", schema: { type: "object" } };
const OPTIONS = { timeoutMs: 60_000 };

function fakeMessages(reply: Partial<Message>): AnthropicMessagesApi & { calls: Params[]; options: AnthropicRequestOptions[] } {
  const calls: Params[] = [];
  const options: AnthropicRequestOptions[] = [];
  return {
    calls,
    options,
    async create(params, requestOptions) {
      calls.push(params);
      options.push(requestOptions);
      return { model: "claude-opus-5-5", stop_reason: "end_turn", content: [], ...reply } as Message;
    },
  };
}

// Never answers, so the only way out is the abort signal.
const hangingMessages: AnthropicMessagesApi = {
  create: (_params, { signal }) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true })),
};

const textBlock = (text: string) => ({ type: "text", text }) as Message["content"][number];

describe("Anthropic AI client", () => {
  it("sends structured output, explicit effort and server-side refusal fallbacks without thinking or prefill", async () => {
    const messages = fakeMessages({ content: [textBlock('{"ok":true}')] });
    await createAnthropicAiClient(messages, "claude-opus-5-5").generateJson(REQUEST, OPTIONS);
    const [params] = messages.calls;
    assert.equal(params?.model, "claude-opus-5-5");
    assert.deepEqual(params?.betas, ["server-side-fallback-2026-07-01"]);
    assert.equal(params?.fallbacks, "default");
    assert.deepEqual(params?.output_config, { effort: "medium", format: { type: "json_schema", schema: REQUEST.schema } });
    assert.equal(params?.thinking, undefined);
    assert.deepEqual(params?.messages, [{ role: "user", content: "datos" }]);
    assert.ok(messages.options[0]?.signal instanceof AbortSignal);
  });

  it("aborts the request when its time budget ends", async () => {
    await assert.rejects(createAnthropicAiClient(hangingMessages, "m").generateJson(REQUEST, { timeoutMs: 1 }), { name: "TimeoutError" });
  });

  it("returns the parsed JSON and the model that served it, skipping thinking blocks", async () => {
    const thinking = { type: "thinking", thinking: "", signature: "x" } as Message["content"][number];
    const messages = fakeMessages({ model: "claude-opus-5", content: [thinking, textBlock('{"days":[]}')] });
    assert.deepEqual(await createAnthropicAiClient(messages, "claude-opus-5-5").generateJson(REQUEST, OPTIONS), { data: { days: [] }, model: "claude-opus-5" });
  });

  it("treats a refusal or a cut-off reply as unavailable before reading the content", async () => {
    const refused = fakeMessages({ stop_reason: "refusal", content: [textBlock('{"partial":')] });
    await assert.rejects(createAnthropicAiClient(refused, "m").generateJson(REQUEST, OPTIONS), AiUnavailableError);
    const cut = fakeMessages({ stop_reason: "max_tokens", content: [textBlock('{"days":[')] });
    await assert.rejects(createAnthropicAiClient(cut, "m").generateJson(REQUEST, OPTIONS), AiUnavailableError);
  });
});
