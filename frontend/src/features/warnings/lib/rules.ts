import { BMI_REFERENCE, calculateBmi } from '@/shared/lib/bmi'
import { daysBetween } from '@/shared/lib/date'
import { formatDecimal } from '@/shared/lib/format'
import {
  PROFESSIONAL_SUPPORT_NOTE,
  RAPID_CHANGE_MAX_KG_PER_WEEK,
  RAPID_CHANGE_MIN_DAYS,
  RULE_CONDITION_VALUES,
} from '../constants'
import type { ConditionRuleInput, GoalRuleInput, MeasurementRuleInput, WarningDraft, WarningRule } from '../types'

const bmiLow: WarningRule<MeasurementRuleInput> = ({ current }) => {
  const bmi = calculateBmi(current.weightKg, current.heightCm)
  if (bmi >= BMI_REFERENCE.normalFrom) return null
  return {
    ruleCode: 'BMI_LOW',
    message: `Tu IMC registrado (${formatDecimal(bmi)}) está por debajo del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
    suggestsProfessional: true,
  }
}

const bmiHigh: WarningRule<MeasurementRuleInput> = ({ current }) => {
  const bmi = calculateBmi(current.weightKg, current.heightCm)
  if (bmi < BMI_REFERENCE.obesityFrom) return null
  return {
    ruleCode: 'BMI_HIGH',
    message: `Tu IMC registrado (${formatDecimal(bmi)}) está por encima del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
    suggestsProfessional: true,
  }
}

// Compares against the previous measurement only when they are far enough apart to be meaningful.
const rapidWeightChange: WarningRule<MeasurementRuleInput> = ({ current, previous }) => {
  if (!previous) return null
  const days = daysBetween(previous.measuredAt, current.measuredAt)
  if (days < RAPID_CHANGE_MIN_DAYS) return null
  const changeKg = Math.abs(current.weightKg - previous.weightKg)
  if (changeKg / (days / 7) <= RAPID_CHANGE_MAX_KG_PER_WEEK) return null
  return {
    ruleCode: 'RAPID_WEIGHT_CHANGE',
    message: `Tu peso cambió ${formatDecimal(changeKg)} kg en ${days} días, más de 1 kg por semana. Los cambios graduales suelen ser más sostenibles. ${PROFESSIONAL_SUPPORT_NOTE}`,
    suggestsProfessional: true,
  }
}

const targetBmiLow: WarningRule<GoalRuleInput> = ({ targetWeightKg, heightCm }) => {
  if (targetWeightKg === null || heightCm === null) return null
  const bmi = calculateBmi(targetWeightKg, heightCm)
  if (bmi >= BMI_REFERENCE.normalFrom) return null
  return {
    ruleCode: 'TARGET_BMI_LOW',
    message: `Con tu estatura, el peso objetivo que registraste corresponde a un IMC de ${formatDecimal(bmi)}, por debajo del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
    suggestsProfessional: true,
  }
}

const medicalCondition: WarningRule<ConditionRuleInput> = ({ type }) =>
  type !== RULE_CONDITION_VALUES.disease
    ? null
    : {
        ruleCode: 'MEDICAL_CONDITION',
        message: `Registraste una condición médica. Los planes de NutriVida son orientativos y se ajustan a lo que nos cuentas. ${PROFESSIONAL_SUPPORT_NOTE}`,
        suggestsProfessional: true,
      }

const severeAllergy: WarningRule<ConditionRuleInput> = ({ type, severity, description }) =>
  type !== RULE_CONDITION_VALUES.allergy || severity !== RULE_CONDITION_VALUES.severe
    ? null
    : {
        ruleCode: 'SEVERE_ALLERGY',
        message: `Registraste una alergia severa a ${description}. Los planes la tendrán en cuenta, pero revisa siempre las etiquetas de los alimentos.`,
        suggestsProfessional: false,
      }

const pregnancyLactation: WarningRule<ConditionRuleInput> = ({ type }) =>
  type !== RULE_CONDITION_VALUES.pregnancyLactation
    ? null
    : {
        ruleCode: 'PREGNANCY_LACTATION',
        message:
          'Los planes de NutriVida son orientativos y no están diseñados para el embarazo o la lactancia. Un profesional de la salud puede ayudarte a ajustarlos.',
        suggestsProfessional: true,
      }

export const MEASUREMENT_RULES: readonly WarningRule<MeasurementRuleInput>[] = [bmiLow, bmiHigh, rapidWeightChange]
export const GOAL_RULES: readonly WarningRule<GoalRuleInput>[] = [targetBmiLow]
export const CONDITION_RULES: readonly WarningRule<ConditionRuleInput>[] = [medicalCondition, severeAllergy, pregnancyLactation]

export function evaluateRules<Input>(rules: readonly WarningRule<Input>[], input: Input): WarningDraft[] {
  return rules.map((rule) => rule(input)).filter((draft): draft is WarningDraft => draft !== null)
}
