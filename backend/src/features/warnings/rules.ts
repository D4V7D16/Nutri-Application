import { BMI_REFERENCE, calculateBmi, formatDecimal } from "../../shared/lib/bodyMetrics.ts";
import { daysBetween } from "../../shared/lib/dates.ts";
import {
  WARNING_RULE,
  type ConditionRuleInput,
  type GoalRuleInput,
  type MeasurementRuleInput,
  type WarningDraft,
  type WarningRule,
  type WarningRuleCode,
} from "./types.ts";

const RAPID_CHANGE_MIN_DAYS = 3;
const RAPID_CHANGE_MAX_KG_PER_WEEK = 1;
const DAYS_PER_WEEK = 7;
const PROFESSIONAL_SUPPORT_NOTE = "Te recomendamos consultar a un profesional de la salud.";

const RULE_CONDITION_VALUES = {
  DISEASE: "disease",
  ALLERGY: "allergy",
  PREGNANCY_LACTATION: "pregnancy_lactation",
  SEVERE: "severe",
} as const;

function professionalWarning(ruleCode: WarningRuleCode, message: string, dedupeKey: string = ruleCode): WarningDraft {
  return { ruleCode, dedupeKey, message, suggestsProfessional: true };
}

// Keyed by the declared condition so each one gets its own warning naming it.
function perConditionWarning(ruleCode: WarningRuleCode, description: string, message: string): WarningDraft {
  return professionalWarning(ruleCode, message, `${ruleCode}:${description}`);
}

const bmiLow: WarningRule<MeasurementRuleInput> = ({ current }) => {
  const bmi = calculateBmi(current.weightKg, current.heightCm);
  if (bmi >= BMI_REFERENCE.normalFrom) return null;
  return professionalWarning(
    WARNING_RULE.BMI_LOW,
    `Tu IMC registrado (${formatDecimal(bmi)}) está por debajo del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
  );
};

const bmiHigh: WarningRule<MeasurementRuleInput> = ({ current }) => {
  const bmi = calculateBmi(current.weightKg, current.heightCm);
  if (bmi < BMI_REFERENCE.obesityFrom) return null;
  return professionalWarning(
    WARNING_RULE.BMI_HIGH,
    `Tu IMC registrado (${formatDecimal(bmi)}) está por encima del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
  );
};

// Compares against the previous measurement only when they are far enough apart to be meaningful.
const rapidWeightChange: WarningRule<MeasurementRuleInput> = ({ current, previous }) => {
  if (!previous) return null;
  const days = daysBetween(previous.measuredAt, current.measuredAt);
  if (days < RAPID_CHANGE_MIN_DAYS) return null;
  const changeKg = Math.abs(current.weightKg - previous.weightKg);
  if (changeKg / (days / DAYS_PER_WEEK) <= RAPID_CHANGE_MAX_KG_PER_WEEK) return null;
  return professionalWarning(
    WARNING_RULE.RAPID_WEIGHT_CHANGE,
    `Tu peso cambió ${formatDecimal(changeKg)} kg en ${days} días, más de 1 kg por semana. Los cambios graduales suelen ser más sostenibles. ${PROFESSIONAL_SUPPORT_NOTE}`,
  );
};

const targetBmiLow: WarningRule<GoalRuleInput> = ({ targetWeightKg, heightCm }) => {
  if (targetWeightKg === null || heightCm === null) return null;
  const bmi = calculateBmi(targetWeightKg, heightCm);
  if (bmi >= BMI_REFERENCE.normalFrom) return null;
  return professionalWarning(
    WARNING_RULE.TARGET_BMI_LOW,
    `Con tu estatura, el peso objetivo que registraste corresponde a un IMC de ${formatDecimal(bmi)}, por debajo del rango de referencia de la OMS. ${PROFESSIONAL_SUPPORT_NOTE}`,
  );
};

const medicalCondition: WarningRule<ConditionRuleInput> = ({ type, description }) =>
  type !== RULE_CONDITION_VALUES.DISEASE
    ? null
    : perConditionWarning(
        WARNING_RULE.MEDICAL_CONDITION,
        description,
        `Registraste una condición médica: ${description}. Los planes de NutriVida son orientativos y se ajustan a lo que nos cuentas. ${PROFESSIONAL_SUPPORT_NOTE}`,
      );

const severeAllergy: WarningRule<ConditionRuleInput> = ({ type, severity, description }) =>
  type !== RULE_CONDITION_VALUES.ALLERGY || severity !== RULE_CONDITION_VALUES.SEVERE
    ? null
    : perConditionWarning(
        WARNING_RULE.SEVERE_ALLERGY,
        description,
        `Registraste una alergia severa a ${description}. Los planes la tendrán en cuenta, pero revisa siempre las etiquetas de los alimentos. ${PROFESSIONAL_SUPPORT_NOTE}`,
      );

const pregnancyLactation: WarningRule<ConditionRuleInput> = ({ type }) =>
  type !== RULE_CONDITION_VALUES.PREGNANCY_LACTATION
    ? null
    : professionalWarning(
        WARNING_RULE.PREGNANCY_LACTATION,
        `Los planes de NutriVida son orientativos y no están diseñados para el embarazo o la lactancia. ${PROFESSIONAL_SUPPORT_NOTE}`,
      );

function evaluateRules<Input>(rules: readonly WarningRule<Input>[], input: Input): WarningDraft[] {
  return rules.map((rule) => rule(input)).filter((draft) => draft !== null);
}

export function evaluateMeasurementRules(input: MeasurementRuleInput): WarningDraft[] {
  return evaluateRules([bmiLow, bmiHigh, rapidWeightChange], input);
}

export function evaluateGoalRules(input: GoalRuleInput): WarningDraft[] {
  return evaluateRules([targetBmiLow], input);
}

export function evaluateConditionRules(input: ConditionRuleInput): WarningDraft[] {
  return evaluateRules([medicalCondition, severeAllergy, pregnancyLactation], input);
}
