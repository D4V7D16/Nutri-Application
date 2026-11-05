import type { Measurement } from '@/features/measurements'
import { Card, CardHeader } from '@/shared/ui'

interface WeightChartCardProps {
  entries: readonly Measurement[]
  targetWeightKg: number | null
}

const W = 320
const H = 160
const PAD = { top: 16, right: 16, bottom: 32, left: 36 }
const INNER_W = W - PAD.left - PAD.right
const INNER_H = H - PAD.top - PAD.bottom

function toPoints(xs: number[], ys: number[]): string {
  return xs.map((x, i) => `${x},${ys[i]}`).join(' ')
}

export function WeightChartCard({ entries, targetWeightKg }: WeightChartCardProps) {
  const ordered = [...entries].sort((a, b) => a.measuredAt.localeCompare(b.measuredAt))

  if (ordered.length < 2) {
    return (
      <Card wide>
        <CardHeader title="Evolucion del peso" />
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #666)', padding: '0.5rem 0' }}>
          Registra al menos dos mediciones para ver la grafica.
        </p>
      </Card>
    )
  }

  const weights = ordered.map((e) => e.weightKg)
  const allValues = targetWeightKg !== null ? [...weights, targetWeightKg] : weights
  const minW = Math.min(...allValues)
  const maxW = Math.max(...allValues)
  const range = maxW - minW || 1

  const scaleX = (i: number) => PAD.left + (i / (ordered.length - 1)) * INNER_W
  const scaleY = (w: number) => PAD.top + INNER_H - ((w - minW) / range) * INNER_H

  const xs = ordered.map((_, i) => scaleX(i))
  const ys = weights.map((w) => scaleY(w))
  const polyline = toPoints(xs, ys)

  const targetY = targetWeightKg !== null ? scaleY(targetWeightKg) : null

  // Y-axis labels (3 ticks)
  const ticks = [minW, (minW + maxW) / 2, maxW].map((v) => ({
    label: v.toFixed(1),
    y: scaleY(v),
  }))

  // X-axis: show first, middle and last date labels
  const xLabels = [0, Math.floor((ordered.length - 1) / 2), ordered.length - 1]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((i) => ({ label: ordered[i].measuredAt.slice(5), x: scaleX(i) }))

  return (
    <Card wide>
      <CardHeader title="Evolucion del peso" />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, display: 'block', margin: '0 auto' }}
        aria-label="Grafica de evolucion del peso"
        role="img"
      >
        {/* Grid lines */}
        {ticks.map((tick) => (
          <line key={tick.label} x1={PAD.left} x2={W - PAD.right} y1={tick.y} y2={tick.y} stroke="#ddd" strokeWidth="1" />
        ))}

        {/* Target weight line */}
        {targetY !== null && (
          <>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={targetY}
              y2={targetY}
              stroke="#2d6a4f"
              strokeWidth="1.5"
              strokeDasharray="5 3"
              opacity="0.7"
            />
            <text x={W - PAD.right + 2} y={targetY + 4} fontSize="9" fill="#2d6a4f">
              meta
            </text>
          </>
        )}

        {/* Weight line */}
        <polyline points={polyline} fill="none" stroke="#2d6a4f" strokeWidth="2" strokeLinejoin="round" />

        {/* Dots */}
        {xs.map((x, i) => (
          <circle key={i} cx={x} cy={ys[i]} r="3" fill="#2d6a4f" />
        ))}

        {/* Y-axis labels */}
        {ticks.map((tick) => (
          <text key={tick.label} x={PAD.left - 4} y={tick.y + 4} fontSize="9" textAnchor="end" fill="#666">
            {tick.label}
          </text>
        ))}

        {/* X-axis labels */}
        {xLabels.map((item) => (
          <text key={item.label} x={item.x} y={H - 4} fontSize="9" textAnchor="middle" fill="#666">
            {item.label}
          </text>
        ))}
      </svg>
      {targetWeightKg !== null && (
        <p style={{ fontSize: '0.78rem', color: '#666', marginTop: '0.25rem' }}>
          Linea punteada: peso objetivo ({targetWeightKg} kg)
        </p>
      )}
    </Card>
  )
}
