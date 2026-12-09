export const GENERATION_MODE = {
  AI: "ai",
  FALLBACK: "fallback",
} as const;

export type GenerationMode = (typeof GENERATION_MODE)[keyof typeof GENERATION_MODE];

export interface AiJsonRequest {
  system: string;
  user: string;
  schema: Record<string, unknown>;
}

export interface AiJsonResponse {
  data: unknown;
  model: string;
}

export interface AiCallOptions {
  timeoutMs: number;
}

export interface AiClient {
  generateJson(request: AiJsonRequest, options: AiCallOptions): Promise<AiJsonResponse>;
}

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiUnavailableError";
  }
}
