export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obesity'

export const BMI_REFERENCE = {
  normalFrom: 18.5,
  overweightFrom: 25,
  obesityFrom: 30,
} as const

// Rounded to one decimal so the displayed value and its classification never disagree.
export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10
}

export function classifyBmi(bmi: number): BmiCategory {
  if (bmi < BMI_REFERENCE.normalFrom) return 'underweight'
  if (bmi < BMI_REFERENCE.overweightFrom) return 'normal'
  if (bmi < BMI_REFERENCE.obesityFrom) return 'overweight'
  return 'obesity'
}
