import { mentionsKeyword, normalizeText, tokenize } from "../../shared/ai/textMatching.ts";
import { CONDITION_TYPE, type ConditionType, type HealthCondition } from "../conditions/types.ts";

interface RestrictionRule {
  triggers: readonly string[];
  foods: readonly string[];
}

const PEANUT = ["mani", "cacahuate", "cacahuete"];
const TREE_NUTS = [
  "frutos secos", "nuez", "almendra", "maranon", "anacardo", "pistacho", "avellana", "macadamia", "pecana", "castana", "mazapan", "turron",
  "nutella",
];
const SHELLFISH = [
  "marisco", "crustaceo", "molusco", "camaron", "langostino", "langosta", "cangrejo", "jaiba", "calamar", "pulpo", "mejillon", "almeja",
  "ostra", "piangua", "chipichipi", "caracol", "vieira", "gamba", "paella", "ceviche",
];
const FISH = [
  "pescado", "atun", "salmon", "tilapia", "mojarra", "trucha", "bagre", "sardina", "bocachico", "merluza", "robalo", "corvina", "bacalao",
  "pargo", "cachama", "anchoa", "arenque", "lenguado", "surimi", "sushi", "ceviche",
];
const EGG = [
  "huevo", "clara", "yema", "omelet", "omelette", "revoltillo", "perico", "tortilla espanola", "mayonesa", "alioli", "salsa tartara",
  "merengue", "flan", "carbonara", "apanado", "apanada", "rebozado", "rebozada", "empanizado", "empanizada", "pancake", "panqueque", "crepe",
  "crepa", "waffle", "ponque", "bizcocho", "brownie", "bunuelo", "almojabana", "pandebono", "pan de bono",
];
const DAIRY = [
  "leche", "lacteo", "lactosa", "queso", "quesito", "quesillo", "quesadilla", "cuajada", "requeson", "mozzarella", "mozarela", "ricotta",
  "ricota", "parmesano", "mascarpone", "cheddar", "yogur", "yogurt", "kumis", "kefir", "suero", "mantequilla", "ghee", "crema", "nata",
  "chantilly", "natilla", "flan", "arequipe", "manjar", "helado", "pandebono", "pan de bono", "pandeyuca", "pan de yuca", "almojabana",
  "bunuelo",
];
const WHEAT = [
  "trigo", "harina", "pan", "pancito", "panecillo", "sanduche", "sandwich", "hamburguesa", "perro caliente", "pizza", "pasta", "fideo", "tallarin", "espagueti", "spaghetti",
  "macarron", "lasana", "ravioli", "galleta", "tostada", "cuscus", "semola", "bulgur", "seitan", "espelta", "empanada", "apanado", "apanada",
  "rebozado", "rebozada", "empanizado", "empanizada", "milanesa", "croqueta", "pancake", "panqueque", "crepe", "crepa", "waffle", "ponque",
  "bizcocho", "brownie", "salsa de soya", "salsa de soja",
];
// Oats are included because Colombian oats are not certified gluten-free and are commonly cross-contaminated.
const GLUTEN = [...WHEAT, "gluten", "cebada", "centeno", "avena", "granola", "muesli", "malta", "cerveza", "refajo", "salsa inglesa"];
const SOY = ["soya", "soja", "tofu", "tempeh", "edamame", "miso"];
const FRUCTOSE = [
  "fructosa", "miel", "agave", "jarabe", "almibar", "mango", "manzana", "pera", "sandia", "uva", "cereza", "higo", "mermelada", "jugo",
  "nectar", "gaseosa",
];
const PORK = [
  "cerdo", "puerco", "marrano", "tocino", "tocineta", "beicon", "bacon", "panceta", "chicharron", "jamon", "pernil", "chorizo", "salchicha",
  "salchipapa", "perro caliente", "salchichon", "butifarra", "longaniza", "mortadela", "salami", "pepperoni", "embutido", "morcilla", "lechona",
  "tamal", "bandeja paisa", "manteca", "gelatina", "grenetina",
];
const MEAT = [
  "carne", "res", "ternera", "pollo", "pavo", "gallina", "pato", "codorniz", "cordero", "conejo", "chivo", "higado", "lomo", "pechuga",
  "costilla", "chuleta", "churrasco", "sobrebarriga", "bistec", "hamburguesa", "albondiga", "mondongo", "ajiaco", "sancocho", "alitas",
  ...PORK,
];
const VEGETARIAN = [...MEAT, ...FISH, ...SHELLFISH];
const HONEY = ["miel", "jalea real"];
const ALCOHOL = [
  "alcohol", "vino", "cerveza", "refajo", "licor", "aguardiente", "ron", "chicha", "canelazo", "whisky", "vodka", "tequila", "brandy",
  "sangria", "champana",
];
const NON_KOSHER = ["bagre", "anguila", "tiburon", "conejo"];
const GLUTEN_FREE_FLOURS = [
  "harina de maiz", "harina precocida de maiz", "harina de arroz", "harina de almendra", "harina de yuca", "harina de garbanzo",
  "harina de coco",
];

// Phrases that start with a restricted food but are safe, so plain "harina" is rejected and "harina de maiz" is not.
const SAFE_PHRASES = new Map<string, readonly string[]>([["harina", GLUTEN_FREE_FLOURS]]);

// Ported from the restriction keywords of the frontend demo generator, extended with the condition suggestions of HU-06.
const RESTRICTION_RULES: readonly RestrictionRule[] = [
  { triggers: ["mani", "cacahuate", "cacahuete"], foods: PEANUT },
  { triggers: ["frutos secos", "nuez", "almendra"], foods: TREE_NUTS },
  { triggers: ["marisco", "camaron", "crustaceo", "molusco"], foods: SHELLFISH },
  { triggers: ["pescado"], foods: FISH },
  { triggers: ["huevo"], foods: EGG },
  { triggers: ["leche", "lactosa", "lacteo"], foods: DAIRY },
  { triggers: ["trigo"], foods: WHEAT },
  { triggers: ["gluten", "celiaca", "celiaco", "celiaquia"], foods: GLUTEN },
  { triggers: ["soya", "soja"], foods: SOY },
  { triggers: ["fructosa"], foods: FRUCTOSE },
  { triggers: ["cerdo", "puerco"], foods: PORK },
  { triggers: ["alcohol"], foods: ALCOHOL },
  { triggers: ["vegetariana", "vegetariano"], foods: VEGETARIAN },
  { triggers: ["vegana", "vegano"], foods: [...VEGETARIAN, ...DAIRY, ...EGG, ...HONEY] },
  { triggers: ["halal"], foods: [...PORK, ...ALCOHOL] },
  { triggers: ["kosher"], foods: [...PORK, ...SHELLFISH, ...NON_KOSHER] },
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
  return restrictedFoods.filter((food) => mentionsKeyword(text, food, SAFE_PHRASES.get(food)));
}
