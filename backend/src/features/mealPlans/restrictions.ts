import { mentionsKeyword, normalizeText, tokenize } from "../../shared/ai/textMatching.ts";
import { CONDITION_TYPE, type ConditionType, type HealthCondition } from "../conditions/types.ts";

interface RestrictionRule {
  triggers: readonly string[];
  foods: readonly string[];
}

const PEANUT = ["mani", "cacahuate", "cacahuete"];
const TREE_NUTS = ["frutos secos", "nuez", "nueces", "almendra", "maranon", "pistacho", "avellana", "macadamia", "pecana"];
const SHELLFISH = ["marisco", "camaron", "langostino", "langosta", "cangrejo", "jaiba", "calamar", "pulpo", "mejillon", "almeja", "ostra", "piangua"];
const FISH = ["pescado", "atun", "salmon", "tilapia", "mojarra", "trucha", "bagre", "sardina", "bocachico", "merluza", "robalo", "corvina", "bacalao"];
const EGG = ["huevo", "omelet", "omelette", "mayonesa", "merengue"];
const DAIRY = [
  "leche", "lacteo", "lactosa", "queso", "quesillo", "cuajada", "yogur", "yogurt", "kumis", "kefir", "mantequilla", "crema de leche",
  "arequipe", "suero costeno", "requeson", "helado", "pandebono", "pan de bono", "almojabana", "bunuelo",
];
const WHEAT = ["trigo", "pan", "pasta", "espagueti", "macarron", "galleta", "tostada", "harina de trigo", "cuscus", "seitan"];
const GLUTEN = [...WHEAT, "gluten", "cebada", "centeno", "avena", "malta"];
const SOY = ["soya", "soja", "tofu"];
const FRUCTOSE = ["fructosa", "miel", "agave", "mango", "manzana", "pera", "sandia", "jugo"];
const PORK = ["cerdo", "tocino", "tocineta", "chicharron", "jamon", "chorizo", "salchicha", "salchichon", "morcilla", "lechona"];
const MEAT = ["carne", "res", "ternera", "pollo", "pavo", "gallina", "higado", "lomo", "sobrebarriga", "bistec", "hamburguesa", ...PORK];
const VEGETARIAN = [...MEAT, ...FISH, ...SHELLFISH];
const ALCOHOL = ["alcohol", "vino", "cerveza", "licor", "aguardiente", "ron"];

// Ported from the restriction keywords of the frontend demo generator, extended with the condition suggestions of HU-06.
const RESTRICTION_RULES: readonly RestrictionRule[] = [
  { triggers: ["mani", "cacahuate"], foods: PEANUT },
  { triggers: ["frutos secos", "nuez", "nueces", "almendra"], foods: TREE_NUTS },
  { triggers: ["marisco", "camaron", "crustaceo"], foods: SHELLFISH },
  { triggers: ["pescado"], foods: FISH },
  { triggers: ["huevo"], foods: EGG },
  { triggers: ["leche", "lactosa", "lacteo"], foods: DAIRY },
  { triggers: ["trigo"], foods: WHEAT },
  { triggers: ["gluten", "celiaca", "celiaco", "celiaquia"], foods: GLUTEN },
  { triggers: ["soya", "soja"], foods: SOY },
  { triggers: ["fructosa"], foods: FRUCTOSE },
  { triggers: ["cerdo"], foods: PORK },
  { triggers: ["vegetariana", "vegetariano"], foods: VEGETARIAN },
  { triggers: ["vegana", "vegano"], foods: [...VEGETARIAN, ...DAIRY, ...EGG, "miel"] },
  { triggers: ["halal"], foods: [...PORK, ...ALCOHOL] },
  { triggers: ["kosher"], foods: [...PORK, ...SHELLFISH] },
];

// Conditions whose own description words name foods to avoid; a disease description ("diabetes tipo 2") does not.
const FOOD_DESCRIBING_TYPES: readonly ConditionType[] = [CONDITION_TYPE.ALLERGY, CONDITION_TYPE.INTOLERANCE, CONDITION_TYPE.DIETARY_RESTRICTION];

const MIN_TOKEN_LENGTH = 3;
const GENERIC_WORDS = new Set([
  "alergia", "alergico", "alergica", "intolerancia", "intolerante", "restriccion", "dieta", "alimentaria", "alimentario", "alimento",
  "alimentos", "comida", "comidas", "producto", "productos", "derivado", "derivados", "trazas", "evitar", "consumo", "tipo", "leve",
  "moderada", "moderado", "severa", "severo", "grave", "cronica", "cronico", "proteina", "proteinas", "algunos", "algunas", "ciertos",
  "ciertas", "todo", "todos", "toda", "todas", "cualquier", "como", "que", "con", "sin", "los", "las", "del", "por", "para", "muy", "poco",
]);

function describedFoods(condition: HealthCondition): string[] {
  if (!FOOD_DESCRIBING_TYPES.includes(condition.type)) return [];
  return tokenize(condition.description).filter((token) => token.length >= MIN_TOKEN_LENGTH && !GENERIC_WORDS.has(token));
}

function ruleFoods(condition: HealthCondition): string[] {
  const text = `${condition.description} ${condition.notes}`;
  return RESTRICTION_RULES.filter((rule) => rule.triggers.some((trigger) => mentionsKeyword(text, trigger))).flatMap((rule) => rule.foods);
}

// Every food a plan must never mention: the mapped foods of each condition plus the words of food-related descriptions.
export function restrictedFoodsFor(conditions: readonly HealthCondition[]): string[] {
  const foods = conditions.flatMap((condition) => [...ruleFoods(condition), ...describedFoods(condition)]);
  return [...new Set(foods.map(normalizeText))];
}

export function findRestrictedMentions(text: string, restrictedFoods: readonly string[]): string[] {
  return restrictedFoods.filter((food) => mentionsKeyword(text, food));
}
