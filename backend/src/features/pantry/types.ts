export const PANTRY_UNIT = {
  GRAMS: "g",
  KILOGRAMS: "kg",
  MILLILITERS: "ml",
  LITERS: "l",
  UNIT: "unit",
} as const;

export type PantryUnit = (typeof PANTRY_UNIT)[keyof typeof PANTRY_UNIT];

export const PANTRY_CATEGORY = {
  FRUITS: "fruits",
  VEGETABLES: "vegetables",
  PROTEINS: "proteins",
  GRAINS: "grains",
  DAIRY: "dairy",
  FATS: "fats",
  OTHER: "other",
} as const;

export type PantryCategory = (typeof PANTRY_CATEGORY)[keyof typeof PANTRY_CATEGORY];

export interface PantryItemInput {
  name: string;
  quantity: number;
  unit: PantryUnit;
  category: PantryCategory;
}

export type PantryItemPatch = Partial<PantryItemInput>;

export interface PantryItem extends PantryItemInput {
  id: string;
  updatedAt: string;
}
