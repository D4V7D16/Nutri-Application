import type { AiClient, AiJsonRequest } from "./aiClient.ts";

export type Validation<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export interface AiGeneration<T> {
  value: T;
  model: string;
}

export interface Deadline {
  remainingMs(): number;
}

export const GENERATION_BUDGET_MS = 100_000;
export const MIN_ATTEMPT_MS = 20_000;
const MAX_ATTEMPTS = 2;

export function startDeadline(budgetMs: number, now: () => number = Date.now): Deadline {
  const endsAt = now() + budgetMs;
  return { remainingMs: () => Math.max(0, endsAt - now()) };
}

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

// Asks the model, and once more with the rejection reasons, each attempt within what is left of one budget;
// null tells the caller to use its deterministic fallback.
export async function generateValidated<T>(
  ai: AiClient | null,
  request: AiJsonRequest,
  validate: (data: unknown) => Validation<T>,
  deadline: Deadline = startDeadline(GENERATION_BUDGET_MS),
): Promise<AiGeneration<T> | null> {
  if (!ai) return null;
  let current = request;
  try {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const timeoutMs = deadline.remainingMs();
      if (timeoutMs < MIN_ATTEMPT_MS) {
        console.warn(`AI generation budget exhausted before attempt ${attempt}, using fallback`);
        return null;
      }
      const response = await ai.generateJson(current, { timeoutMs });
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
