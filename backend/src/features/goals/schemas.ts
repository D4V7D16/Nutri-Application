import { z } from "zod";
import { weightSchema } from "../../shared/lib/bodyMetrics.ts";
import { GOAL_STATUS, GOAL_TYPE, type GoalInput } from "./types.ts";

const commonFields = {
  targetDate: z.iso.date({ error: "Ingresa una fecha objetivo válida" }).nullish(),
  previousOutcome: z
    .enum([GOAL_STATUS.ACHIEVED, GOAL_STATUS.ABANDONED], { error: "Indica si cumpliste o dejaste tu objetivo anterior" })
    .nullish(),
};

const maintainGoal = z.object({ ...commonFields, type: z.literal(GOAL_TYPE.MAINTAIN) });

const targetGoal = z.object({
  ...commonFields,
  type: z.enum([GOAL_TYPE.LOSE_WEIGHT, GOAL_TYPE.GAIN_MUSCLE]),
  targetWeightKg: weightSchema("Ingresa un peso objetivo entre 30 y 300 kg"),
});

// A maintain goal has no target weight, so any value sent for it is dropped.
export const goalSchema = z
  .discriminatedUnion("type", [maintainGoal, targetGoal], { error: "Selecciona tu objetivo principal" })
  .transform(
    (goal): GoalInput => ({
      type: goal.type,
      targetWeightKg: "targetWeightKg" in goal ? goal.targetWeightKg : null,
      targetDate: goal.targetDate ?? null,
      previousOutcome: goal.previousOutcome ?? null,
    }),
  );
