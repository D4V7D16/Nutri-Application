import { type AiClient, GENERATION_MODE } from "../../shared/ai/aiClient.ts";
import { type Deadline, generateValidated } from "../../shared/ai/validatedGeneration.ts";
import { buildFallbackMealPlan } from "./fallback.ts";
import { mealPlanWeek } from "./mealPlan.ts";
import { buildMealPlanRequest } from "./prompt.ts";
import type { MealPlanContext, MealPlanDraft } from "./types.ts";
import { validateMealPlanOutput } from "./validation.ts";

// The AI plan when it is available, in time and passes validation; otherwise the deterministic menu.
export async function draftMealPlan(ai: AiClient | null, context: MealPlanContext, today: string, deadline?: Deadline): Promise<MealPlanDraft> {
  const generated = await generateValidated(
    ai,
    buildMealPlanRequest(context),
    (data) => validateMealPlanOutput(data, context.dailyKcalTarget, context.restrictedFoods),
    deadline,
  );
  if (!generated) return buildFallbackMealPlan(context, today);
  return {
    ...mealPlanWeek(today),
    generationMode: GENERATION_MODE.AI,
    aiModel: generated.model,
    dailyKcalTarget: context.dailyKcalTarget,
    items: generated.value,
  };
}
