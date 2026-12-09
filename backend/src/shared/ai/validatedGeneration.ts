import type { AiClient, AiJsonRequest } from "./aiClient.ts";

export type Validation<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export interface AiGeneration<T> {
  value: T;
  model: string;
}

const MAX_ATTEMPTS = 2;

function withFeedback(request: AiJsonRequest, errors: readonly string[]): AiJsonRequest {
  const feedback = errors.map((error) => `- ${error}`).join("\n");
  return {
    ...request,
    user: `${request.user}\n\nTu respuesta anterior fue rechazada por no cumplir estas reglas:\n${feedback}\nGenera la respuesta completa de nuevo corrigiéndolas.`,
  };
}

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

// Asks the model, and once more with the rejection reasons; null tells the caller to use its deterministic fallback.
export async function generateValidated<T>(
  ai: AiClient | null,
  request: AiJsonRequest,
  validate: (data: unknown) => Validation<T>,
): Promise<AiGeneration<T> | null> {
  if (!ai) return null;
  let current = request;
  try {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const response = await ai.generateJson(current);
      const result = validate(response.data);
      if (result.ok) return { value: result.value, model: response.model };
      console.warn(`AI output rejected (attempt ${attempt}): ${result.errors.join("; ")}`);
      current = withFeedback(request, result.errors);
    }
  } catch (error) {
    console.warn(`AI generation unavailable, using fallback: ${describeError(error)}`);
  }
  return null;
}
