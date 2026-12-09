import { type AiClient, GENERATION_MODE } from "../../shared/ai/aiClient.ts";
import { generateValidated } from "../../shared/ai/validatedGeneration.ts";
import { buildRoutineRequest } from "./prompt.ts";
import { buildRoutineDraft, routineWeek } from "./routine.ts";
import type { RoutineContext, RoutineDraft } from "./types.ts";
import { validateRoutineOutput } from "./validation.ts";

// The AI routine when it is available and passes validation; otherwise the level template (risks R03/R10).
export async function draftRoutine(ai: AiClient | null, context: RoutineContext, today: string): Promise<RoutineDraft> {
  const generated = await generateValidated(ai, buildRoutineRequest(context), (data) => validateRoutineOutput(data, context.lowImpact));
  if (!generated) return buildRoutineDraft(context.facts, today);
  return {
    level: context.level,
    ...routineWeek(today),
    generationMode: GENERATION_MODE.AI,
    aiModel: generated.model,
    exercises: generated.value,
  };
}
