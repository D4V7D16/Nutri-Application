import type { RoutineRepository } from "./repository.ts";
import type { Routine, RoutineLevel } from "./types.ts";

const EXERCISES_BY_LEVEL: Record<RoutineLevel, Array<{ dayNumber: number; name: string; sets: number | null; reps: number | null; durationSeconds: number | null }>> = {
  beginner: [
    { dayNumber: 1, name: "Caminata", sets: null, reps: null, durationSeconds: 1800 },
    { dayNumber: 1, name: "Sentadillas", sets: 3, reps: 10, durationSeconds: null },
    { dayNumber: 3, name: "Flexiones de rodillas", sets: 3, reps: 8, durationSeconds: null },
    { dayNumber: 3, name: "Plancha", sets: 3, reps: null, durationSeconds: 20 },
    { dayNumber: 5, name: "Estiramiento completo", sets: null, reps: null, durationSeconds: 1200 },
  ],
  intermediate: [
    { dayNumber: 1, name: "Trote", sets: null, reps: null, durationSeconds: 1800 },
    { dayNumber: 1, name: "Sentadillas", sets: 4, reps: 12, durationSeconds: null },
    { dayNumber: 2, name: "Flexiones", sets: 4, reps: 12, durationSeconds: null },
    { dayNumber: 3, name: "Zancadas", sets: 3, reps: 10, durationSeconds: null },
    { dayNumber: 4, name: "Plancha", sets: 3, reps: null, durationSeconds: 40 },
    { dayNumber: 5, name: "Burpees", sets: 3, reps: 10, durationSeconds: null },
  ],
  advanced: [
    { dayNumber: 1, name: "Carrera", sets: null, reps: null, durationSeconds: 2400 },
    { dayNumber: 1, name: "Sentadillas con salto", sets: 4, reps: 15, durationSeconds: null },
    { dayNumber: 2, name: "Flexiones diamante", sets: 4, reps: 15, durationSeconds: null },
    { dayNumber: 3, name: "Peso muerto", sets: 4, reps: 12, durationSeconds: null },
    { dayNumber: 4, name: "Plancha lateral", sets: 3, reps: null, durationSeconds: 45 },
    { dayNumber: 5, name: "Burpees", sets: 4, reps: 15, durationSeconds: null },
    { dayNumber: 6, name: "HIIT", sets: null, reps: null, durationSeconds: 1200 },
  ],
};

function resolveLevel(activityLevel: string): RoutineLevel {
  if (activityLevel === "sedentary" || activityLevel === "light") return "beginner";
  if (activityLevel === "moderate") return "intermediate";
  return "advanced";
}

export interface RoutineService {
  generate(userId: number, activityLevel: string): Promise<Routine>;
  getCurrent(userId: number): Promise<Routine | null>;
}

export function createRoutineService(repository: RoutineRepository): RoutineService {
  return {
    async generate(userId, activityLevel) {
      const level = resolveLevel(activityLevel);
      const startDate = new Date().toISOString().slice(0, 10);
      const end = new Date();
      end.setDate(end.getDate() + 6);
      const endDate = end.toISOString().slice(0, 10);
      return repository.create(userId, level, startDate, endDate, EXERCISES_BY_LEVEL[level]);
    },

    async getCurrent(userId) {
      return repository.findActive(userId);
    },
  };
}
