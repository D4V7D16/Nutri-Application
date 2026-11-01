import type { Measurement } from '@/features/measurements'
import { calculateBmi, classifyBmi } from '@/shared/lib/bmi'
import { formatDecimal } from '@/shared/lib/format'
import { Tag } from '@/shared/ui'
import { BMI_CATEGORY_COPY, DIAGNOSIS_MESSAGES } from '../../constants'

export function BmiSummary({ measurement }: { measurement: Measurement | null }) {
  if (!measurement) return <p className="small muted">Guarda tu medición para ver tu índice de masa corporal (IMC).</p>

  const bmi = calculateBmi(measurement.weightKg, measurement.heightCm)
  const category = BMI_CATEGORY_COPY[classifyBmi(bmi)]

  return (
    <div className="bmi-summary">
      <div className="split">
        <div>
          <small className="muted">Tu IMC</small>
          <strong className="bmi-value">{formatDecimal(bmi)}</strong>
        </div>
        <Tag tone={category.tone}>{category.label}</Tag>
      </div>
      <p className="small muted">
        Última medición: {measurement.measuredAt} · {formatDecimal(measurement.weightKg)} kg · {measurement.heightCm} cm
      </p>
      <p className="small muted">Referencia OMS: bajo peso &lt; 18,5 · normal 18,5–24,9 · sobrepeso 25–29,9 · obesidad ≥ 30</p>
      <div className="notice">{DIAGNOSIS_MESSAGES.bmiNotice}</div>
    </div>
  )
}
