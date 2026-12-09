import type { BmiCategory } from '@/shared/lib/bmi'
import type { SelectOption, TagTone } from '@/shared/ui'
import type {
  ConditionField,
  ConditionFormError,
  GoalField,
  GoalFormError,
  GoalOption,
  GoalStatus,
  HealthConditionDraft,
  HealthConditionType,
  HealthConditionTypeOption,
  MeasurementFormError,
  MeasurementFormField,
  ProfessionalConfirmation,
  SetupTab,
  Severity,
  YesNo,
} from './types'

export const SETUP_TAB_ORDER: readonly SetupTab[] = ['conditions', 'measurement', 'goal']

export const SETUP_TAB_LABELS: Record<SetupTab, string> = {
  conditions: 'Condiciones de salud',
  measurement: 'Medición base',
  goal: 'Objetivo',
}

export const SETUP_TABS_ID_PREFIX = 'health-setup'

export const CONDITION_TYPE_OPTIONS: readonly HealthConditionTypeOption[] = [
  {
    value: 'allergy',
    label: 'Alergia',
    icon: '⚠️',
    suggestions: ['maní', 'frutos secos', 'mariscos', 'pescado', 'huevo', 'leche', 'trigo', 'soya'],
  },
  { value: 'intolerance', label: 'Intolerancia', icon: '🥛', suggestions: ['lactosa', 'gluten', 'fructosa'] },
  {
    value: 'disease',
    label: 'Condición médica',
    icon: '🩺',
    suggestions: [
      'diabetes tipo 1',
      'diabetes tipo 2',
      'hipertensión',
      'hipotiroidismo',
      'enfermedad celíaca',
      'colesterol alto',
      'enfermedad renal',
    ],
  },
  {
    value: 'dietary_restriction',
    label: 'Restricción alimentaria',
    icon: '🥗',
    suggestions: ['vegetariana', 'vegana', 'sin cerdo', 'halal', 'kosher'],
  },
  {
    value: 'physical_limitation',
    label: 'Lesión o limitación física',
    icon: '🦵',
    suggestions: ['rodilla', 'espalda', 'hombro', 'tobillo', 'condición cardíaca'],
  },
  { value: 'pregnancy_lactation', label: 'Embarazo o lactancia', icon: '🤱', suggestions: ['embarazo', 'lactancia'] },
]

export const CONDITION_TYPE_SELECT_OPTIONS: readonly SelectOption<HealthConditionType | ''>[] = [
  { value: '', label: 'Selecciona un tipo' },
  ...CONDITION_TYPE_OPTIONS.map(({ value, label }) => ({ value, label })),
]

export const STEP_BUTTON_LABELS = {
  'first-run': 'Guardar y continuar →',
  editing: 'Guardar cambios',
} as const

export const TYPES_WITH_SEVERITY: readonly HealthConditionType[] = ['allergy', 'intolerance']

export const TYPES_WITH_TREATMENT: readonly HealthConditionType[] = ['disease', 'physical_limitation']

export const SEVERITY_OPTIONS: readonly SelectOption<Severity | ''>[] = [
  { value: '', label: 'Selecciona la severidad' },
  { value: 'mild', label: 'Leve' },
  { value: 'moderate', label: 'Moderada' },
  { value: 'severe', label: 'Severa' },
]

export const SEVERITY_TONES: Record<Severity, TagTone> = { mild: 'neutral', moderate: 'warn', severe: 'danger' }

export const PROFESSIONAL_OPTIONS: readonly SelectOption<ProfessionalConfirmation | ''>[] = [
  { value: '', label: 'Selecciona una opción' },
  { value: 'yes', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'No estoy seguro' },
]

export const PROFESSIONAL_SUMMARY: Record<ProfessionalConfirmation, string> = {
  yes: 'Confirmado por un profesional',
  no: 'Sin confirmación profesional',
  unsure: 'Sin confirmación clara',
}

export const TREATMENT_OPTIONS: readonly SelectOption<YesNo | ''>[] = [
  { value: '', label: 'Selecciona una opción' },
  { value: 'yes', label: 'Sí' },
  { value: 'no', label: 'No' },
]

export const CONDITION_FIELDS: readonly ConditionField[] = [
  'type',
  'description',
  'severity',
  'diagnosedByProfessional',
  'underTreatment',
  'notes',
]

export const MEASUREMENT_FORM_FIELDS: readonly MeasurementFormField[] = ['weightKg', 'heightCm', 'activityLevel']

export const GOAL_FIELDS: readonly GoalField[] = ['type', 'targetWeightKg', 'targetDate', 'previousOutcome']

export const CONDITION_LIMITS = { description: 255, notes: 300 } as const

export const EMPTY_CONDITION_DRAFT: HealthConditionDraft = {
  type: '',
  description: '',
  severity: '',
  diagnosedByProfessional: '',
  underTreatment: '',
  notes: '',
}

export const GOAL_OPTIONS: readonly GoalOption[] = [
  { value: 'lose_weight', title: 'Bajar de peso', description: 'Hábitos sostenibles y seguimiento gradual.' },
  { value: 'maintain', title: 'Mantenerme', description: 'Equilibrio nutricional y hábitos estables.' },
  { value: 'gain_muscle', title: 'Ganar masa muscular', description: 'Apoyo a la actividad y aporte nutricional.' },
]

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: 'Activo',
  achieved: 'Cumplido',
  abandoned: 'Dejado',
}

export const BMI_CATEGORY_COPY: Record<BmiCategory, { label: string; tone: TagTone }> = {
  underweight: { label: 'Bajo peso', tone: 'warn' },
  normal: { label: 'Normal', tone: 'neutral' },
  overweight: { label: 'Sobrepeso', tone: 'warn' },
  obesity: { label: 'Obesidad', tone: 'danger' },
}

export const CONDITION_ERROR_MESSAGES: Record<ConditionFormError, string> = {
  missing_type: 'Selecciona el tipo de condición',
  missing_description: 'Describe la condición',
  missing_severity: 'Indica qué tan severa es',
  missing_professional: 'Indica si te lo confirmó un profesional de la salud',
  missing_treatment: 'Indica si estás en tratamiento',
}

export const MEASUREMENT_ERROR_MESSAGES: Record<MeasurementFormError, string> = {
  invalid_weight: 'Ingresa un peso entre 30 y 300 kg, con máximo un decimal',
  invalid_height: 'Ingresa una estatura entre 100 y 250 cm',
  missing_activity: 'Selecciona tu nivel de actividad física',
}

export const GOAL_ERROR_MESSAGES: Record<GoalFormError, string> = {
  missing_type: 'Selecciona tu objetivo principal',
  missing_measurement: 'Primero registra tu medición base',
  invalid_target: 'Ingresa un peso objetivo entre 30 y 300 kg',
  target_not_below: 'Para bajar de peso, el peso objetivo debe ser menor a tu peso actual',
  target_not_above: 'Para ganar masa muscular, el peso objetivo debe ser mayor a tu peso actual',
  date_not_future: 'La fecha objetivo debe ser posterior a hoy',
}

export const DIAGNOSIS_MESSAGES = {
  conditionSaved: 'Condición guardada',
  conditionDeleted: 'Condición eliminada',
  measurementSaved: 'Medición guardada',
  goalSaved: 'Objetivo guardado',
  conditionsIncomplete: 'Agrega una condición o marca que no tienes ninguna',
  noConditionsSaved: 'Guardamos que no tienes condiciones para registrar',
  bmiNotice: 'Este valor es solo una referencia y no constituye un diagnóstico.',
  loadingSetup: 'Cargando tu diagnóstico…',
  loadingConditions: 'Cargando tus condiciones de salud…',
  loadingMeasurement: 'Cargando tu última medición…',
  loadingGoals: 'Cargando tus objetivos…',
  saving: 'Guardando…',
} as const
