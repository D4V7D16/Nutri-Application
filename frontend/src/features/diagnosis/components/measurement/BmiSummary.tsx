import { calculateBmi, classifyBmi } from '@/shared/lib/bmi'
import { formatDecimal } from '@/shared/lib/format'
import { Tag } from '@/shared/ui'
import { BMI_CATEGORY_COPY, DIAGNOSIS_MESSAGES } from '../../constants'
import type { BmiPreview } from '../../types'

function describeSource({ weightKg, heightCm, measuredAt }: BmiPreview): string {
  const values = `${formatDecimal(weightKg)} kg · ${heightCm} cm`
  return measuredAt ? `Última medición: ${measuredAt} · ${values}` : `Con los datos ingresados (${values}). Guarda para registrarlo.`
}

export function BmiSummary({ preview }: { preview: BmiPreview | null }) {
  if (!preview) return <p className="small muted">Ingresa tu peso y estatura para ver tu índice de masa corporal (IMC).</p>

  const bmi = calculateBmi(preview.weightKg, preview.heightCm)
  const category = BMI_CATEGORY_COPY[classifyBmi(bmi)]

  return (
    <div className="bmi-summary" aria-live="polite">
      <div className="split">
        <div>
          <small className="muted">Tu IMC</small>
          <strong className="bmi-value">{formatDecimal(bmi)}</strong>
        </div>
        <Tag tone={category.tone}>{category.label}</Tag>
      </div>
      <p className="small muted">{describeSource(preview)}</p>
      <p className="small muted">Referencia OMS: bajo peso &lt; 18,5 · normal 18,5–24,9 · sobrepeso 25–29,9 · obesidad ≥ 30</p>
      <div className="notice">{DIAGNOSIS_MESSAGES.bmiNotice}</div>
    </div>
  )
}
