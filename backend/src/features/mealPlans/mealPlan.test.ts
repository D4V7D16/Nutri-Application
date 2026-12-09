import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../shared/http/errors.ts";
import type { HealthCondition } from "../conditions/types.ts";
import type { Goal } from "../goals/types.ts";
import type { Measurement } from "../measurements/types.ts";
import { toMealPlanContext } from "./mealPlan.ts";
import { ageOn, dailyKcalTarget } from "./nutrition.ts";
import { findRestrictedMentions, restrictedFoodsFor } from "./restrictions.ts";
import type { EnergyFacts } from "./types.ts";

const TODAY = "2026-12-08";
const MEASUREMENT: Measurement = { id: "1", weightKg: 70, heightCm: 170, activityLevel: "light", measuredAt: TODAY, createdAt: "" };
const GOAL: Goal = { id: "2", type: "lose_weight", targetWeightKg: 65, targetDate: null, status: "active", createdAt: "" };

function condition(type: HealthCondition["type"], description: string, notes = ""): HealthCondition {
  return { id: "3", type, description, severity: null, diagnosedByProfessional: "yes", underTreatment: null, notes, createdAt: "", updatedAt: "" };
}

function energy(overrides: Partial<EnergyFacts>): EnergyFacts {
  return { weightKg: 70, heightCm: 170, activityLevel: "light", goalType: "maintain", age: null, sex: null, pregnantOrLactating: false, ...overrides };
}

describe("daily kcal target", () => {
  it("uses Mifflin-St Jeor with age and sex, the activity factor and no adjustment to maintain", () => {
    assert.equal(dailyKcalTarget(energy({ weightKg: 80, heightCm: 180, age: 30, sex: "male", activityLevel: "moderate" })), 2760);
  });

  it("uses a neutral estimate (30 years, midpoint sex offset) when the profile is missing", () => {
    assert.equal(dailyKcalTarget(energy({})), 2110);
  });

  it("adds a moderate surplus to gain muscle", () => {
    assert.equal(dailyKcalTarget(energy({ weightKg: 70, heightCm: 175, age: 25, sex: "male", activityLevel: "active", goalType: "gain_muscle" })), 3190);
  });

  it("applies a moderate deficit but never goes below the safe floor", () => {
    assert.equal(dailyKcalTarget(energy({ goalType: "lose_weight", age: 30, sex: "male", activityLevel: "moderate" })), 2010);
    assert.equal(dailyKcalTarget(energy({ weightKg: 60, heightCm: 165, age: 40, sex: "female", activityLevel: "sedentary", goalType: "lose_weight" })), 1200);
    assert.equal(dailyKcalTarget(energy({ weightKg: 50, heightCm: 150, age: 60, activityLevel: "sedentary", goalType: "lose_weight" })), 1500);
  });

  it("never applies a deficit during pregnancy or lactation", () => {
    const pregnant = energy({ weightKg: 60, heightCm: 165, age: 30, sex: "female", goalType: "lose_weight", pregnantOrLactating: true });
    assert.equal(dailyKcalTarget(pregnant), dailyKcalTarget({ ...pregnant, goalType: "maintain" }));
  });
});

describe("age", () => {
  it("counts whole years and only after the birthday", () => {
    assert.equal(ageOn("1990-12-09", TODAY), 35);
    assert.equal(ageOn("1990-12-08", TODAY), 36);
  });
});

describe("meal plan context", () => {
  it("reports every missing prerequisite with the routine's details", () => {
    assert.throws(
      () => toMealPlanContext({ measurement: null, goal: null, conditions: [], pantry: [], profile: null }, TODAY),
      (error: unknown) =>
        error instanceof AppError &&
        error.status === 409 &&
        error.code === "PREREQUISITES_MISSING" &&
        error.details?.map((detail) => detail.field).join(",") === "measurement,goal",
    );
  });

  it("uses age and sex from the saved profile, and the neutral estimate without one or with an impossible birth date", () => {
    const facts = { measurement: MEASUREMENT, goal: GOAL, conditions: [], pantry: [] };
    const context = toMealPlanContext({ ...facts, profile: { birthDate: "1996-01-15", sex: "female" } }, TODAY);
    assert.deepEqual([context.energy.age, context.energy.sex, context.targetWeightKg], [30, "female", 65]);
    const neutral = toMealPlanContext({ ...facts, profile: null }, TODAY);
    assert.deepEqual([neutral.energy.age, neutral.energy.sex], [null, null]);
    const future = toMealPlanContext({ ...facts, profile: { birthDate: TODAY, sex: "male" } }, TODAY);
    assert.deepEqual([future.energy.age, future.energy.sex], [null, "male"]);
  });

  it("marks pregnancy or lactation from the conditions", () => {
    const context = toMealPlanContext(
      { measurement: MEASUREMENT, goal: GOAL, conditions: [condition("pregnancy_lactation", "Embarazo")], pantry: [], profile: null },
      TODAY,
    );
    assert.equal(context.energy.pregnantOrLactating, true);
  });
});

describe("restricted foods", () => {
  it("maps allergies and intolerances to their foods and keeps the described words", () => {
    const foods = restrictedFoodsFor([condition("allergy", "Alergia severa al maní"), condition("intolerance", "Intolerancia a la lactosa")]);
    for (const food of ["mani", "cacahuate", "leche", "queso", "yogur", "lactosa"]) assert.ok(foods.includes(food), food);
    assert.ok(!foods.includes("alergia") && !foods.includes("severa") && !foods.includes("al"));
  });

  it("maps celiac disease and notes, but never the words of a disease description", () => {
    const foods = restrictedFoodsFor([condition("disease", "Enfermedad celíaca"), condition("disease", "Diabetes tipo 2", "evitar el maní")]);
    assert.ok(foods.includes("trigo") && foods.includes("avena") && foods.includes("mani"));
    assert.ok(!foods.includes("diabetes") && !foods.includes("enfermedad"));
  });

  it("maps dietary restrictions such as vegan diets", () => {
    const foods = restrictedFoodsFor([condition("dietary_restriction", "Vegana")]);
    for (const food of ["carne", "pollo", "pescado", "huevo", "leche", "miel"]) assert.ok(foods.includes(food), food);
  });
});

interface RestrictionCase {
  restriction: HealthCondition;
  rejected: readonly string[];
  accepted: readonly string[];
}

const RESTRICTION_CASES: readonly RestrictionCase[] = [
  {
    restriction: condition("disease", "Enfermedad celíaca"),
    rejected: [
      "Sopa de fideos con pollo", "Pasta boloñesa", "Espaguetis con tomate", "Macarrones gratinados", "Empanadas de carne", "Arepa de trigo",
      "Tortilla de harina", "Pan integral con aguacate", "Galletas de soda", "Tostadas con mermelada", "Cuscús con verduras", "Sémola cocida",
      "Sopa de cebada", "Pan de centeno", "Avena en hojuelas", "Cerveza sin alcohol", "Pollo apanado", "Pescado rebozado", "Milanesa de res",
      "Arroz con salsas de soya", "Torta de harina", "Pan de harina de trigo", "Arepa de harina de maíz y harina de trigo",
    ],
    accepted: [
      "Agua de panela", "Pancita guisada", "Arepa de maíz con aguacate", "Arroz con pollo y ensalada", "Arepa de harina de maíz",
      "Arepa de harina precocida de maíz", "Colada de harina de arroz", "Torta de harinas de almendras", "Bollo de harina de yuca",
      "Buñuelos de harina de garbanzo", "Torta de harina de coco",
    ],
  },
  {
    restriction: condition("allergy", "Huevo"),
    rejected: [
      "Tortilla de claras con espinaca", "Yemas cocidas", "Revoltillo con tomate", "Perico con arepa", "Tortilla de huevo con papa",
      "Ensalada con mayonesa", "Merengue de fresa", "Flan de caramelo", "Pollo apanado", "Buñuelos",
    ],
    accepted: ["Nuevas lentejas con arroz", "Caldo de papa"],
  },
  {
    restriction: condition("intolerance", "Intolerancia a la lactosa"),
    rejected: [
      "Natilla de canela", "Fresas con nata", "Pizza con mozzarella", "Pasta con ricotta", "Espinaca con parmesano", "Kumis con fruta",
      "Obleas con arequipe", "Cuajada con melao", "Suero costeño con yuca", "Kéfir de frutas", "Arroz con ghee", "Helado de mora",
      "Fresas con crema de leche", "Quesito antioqueño", "Quesos variados", "Arepa con mantequilla", "Yogures griegos", "Crema de ahuyama",
    ],
    accepted: ["Ensalada de lechuga y tomate", "Lechona tolimense", "Agua de panela"],
  },
  { restriction: condition("allergy", "Maní"), rejected: ["Maníes tostados", "Cacahuates"], accepted: ["Manzana verde", "Mango"] },
  {
    restriction: condition("allergy", "Frutos secos"),
    rejected: ["Nueces de Brasil", "Marañones", "Turrón de almendras", "Mazapán"],
    accepted: ["Arepa con aguacate"],
  },
  {
    restriction: condition("allergy", "Mariscos"),
    rejected: ["Arroz con camarones", "Ceviche de chipichipi", "Cazuela de mariscos", "Calamares fritos", "Paella valenciana"],
    accepted: ["Arroz con pollo"],
  },
  {
    restriction: condition("allergy", "Pescado"),
    rejected: ["Atún en lata", "Pargo frito", "Cachama asada", "Sardinas", "Sushi"],
    accepted: ["Pollo dorado al horno"],
  },
  { restriction: condition("allergy", "Soya"), rejected: ["Tofu salteado", "Edamames", "Sopa miso"], accepted: ["Sopa de lentejas"] },
  {
    restriction: condition("intolerance", "Fructosa"),
    rejected: ["Uvas", "Jugo de mango", "Jarabe de agave", "Peras en almíbar"],
    accepted: ["Papaya picada", "Arroz con pollo"],
  },
  {
    restriction: condition("dietary_restriction", "Sin cerdo"),
    rejected: ["Chicharrón", "Tocino frito", "Salchichas", "Jamón", "Tamal tolimense", "Bandeja paisa", "Perros calientes", "Gelatina de fresa"],
    accepted: ["Pollo asado"],
  },
  {
    restriction: condition("dietary_restriction", "Vegetariana"),
    rejected: ["Ajiaco santafereño", "Sancocho de gallina", "Atún", "Camarones", "Gelatina"],
    accepted: ["Lentejas con arroz", "Frijoles con plátano maduro"],
  },
  {
    restriction: condition("dietary_restriction", "Vegana"),
    rejected: ["Miel de abejas", "Huevos pericos", "Queso campesino", "Gelatina", "Jalea real"],
    accepted: ["Tofu con verduras", "Arroz con frijoles"],
  },
  {
    restriction: condition("dietary_restriction", "Halal"),
    rejected: ["Chicharrón", "Jamón", "Gelatina", "Cerveza", "Vino tinto", "Aguardiente", "Refajo"],
    accepted: ["Cordero asado", "Pollo con arroz"],
  },
  {
    restriction: condition("dietary_restriction", "Kosher"),
    rejected: ["Camarones", "Tocineta", "Bagre frito", "Gelatina"],
    accepted: ["Tilapia al horno", "Pollo asado"],
  },
];

describe("restricted foods by restriction", () => {
  for (const { restriction, rejected, accepted } of RESTRICTION_CASES) {
    it(`${restriction.description}: rejects its foods in any case, accent or plural, and keeps the safe ones`, () => {
      const foods = restrictedFoodsFor([restriction]);
      for (const meal of [...rejected, ...rejected.map((text) => text.toUpperCase())]) assert.notDeepEqual(findRestrictedMentions(meal, foods), [], meal);
      for (const meal of accepted) assert.deepEqual(findRestrictedMentions(meal, foods), [], meal);
    });
  }
});
