import Anthropic from "@anthropic-ai/sdk";
import { type AiClient, type AiJsonRequest, type AiJsonResponse, AiUnavailableError } from "./aiClient.ts";

export const DEFAULT_AI_MODEL = "claude-opus-5-5";

const MAX_RETRIES = 1;
const MAX_TOKENS = 16_000;
const EFFORT = "medium";
const SERVER_SIDE_FALLBACK_BETA = "server-side-fallback-2026-07-01";

type MessageParams = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming;
type Message = Anthropic.Beta.Messages.BetaMessage;

export interface AnthropicRequestOptions {
  signal: AbortSignal;
}

export interface AnthropicMessagesApi {
  create(params: MessageParams, options: AnthropicRequestOptions): Promise<Message>;
}

export interface AnthropicClientOptions {
  apiKey: string;
  model: string;
}

function toRequest(model: string, { system, user, schema }: AiJsonRequest): MessageParams {
  return {
    model,
    max_tokens: MAX_TOKENS,
    betas: [SERVER_SIDE_FALLBACK_BETA],
    fallbacks: "default",
    system,
    messages: [{ role: "user", content: user }],
    output_config: { effort: EFFORT, format: { type: "json_schema", schema } },
  };
}

// A refusal (after the server-side fallback) or a cut-off reply has no usable JSON, so the caller falls back.
function toResponse(message: Message): AiJsonResponse {
  if (message.stop_reason !== "end_turn") throw new AiUnavailableError(`AI response stopped with ${message.stop_reason}`);
  const text = message.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
  try {
    return { data: JSON.parse(text), model: message.model };
  } catch {
    throw new AiUnavailableError("AI response was not valid JSON");
  }
}

// The signal, unlike the SDK's per-attempt `timeout`, also bounds reading the body and the SDK's own retry and backoff.
export function createAnthropicAiClient(messages: AnthropicMessagesApi, model: string): AiClient {
  return {
    async generateJson(request, { timeoutMs }) {
      return toResponse(await messages.create(toRequest(model, request), { signal: AbortSignal.timeout(timeoutMs) }));
    },
  };
}

export function createAiClientFromKey({ apiKey, model }: AnthropicClientOptions): AiClient {
  const client = new Anthropic({ apiKey, maxRetries: MAX_RETRIES });
  return createAnthropicAiClient(client.beta.messages, model);
}
