import { cx } from '@/shared/lib/classNames'
import { PANTRY_FILTERS } from '../constants'
import type { PantryFilter } from '../types'

interface PantryFiltersProps {
  active: PantryFilter
  onChange: (filter: PantryFilter) => void
}

export function PantryFilters({ active, onChange }: PantryFiltersProps) {
  return (
    <div className="filters">
      {PANTRY_FILTERS.map((filter) => (
        <button
          key={filter.value}
          type="button"
          className={cx('filter', filter.value === active && 'active')}
          aria-pressed={filter.value === active}
          onClick={() => onChange(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}
