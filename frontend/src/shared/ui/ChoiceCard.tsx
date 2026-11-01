import { cx } from '@/shared/lib/classNames'

interface ChoiceCardProps {
  type: 'radio' | 'checkbox'
  name?: string
  value?: string
  checked: boolean
  highlighted?: boolean
  title: string
  description: string
  onChange: (checked: boolean) => void
}

export function ChoiceCard({ type, name, value, checked, highlighted = false, title, description, onChange }: ChoiceCardProps) {
  return (
    <label className={cx('goal', highlighted && 'active')}>
      <input type={type} name={name} value={value} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </label>
  )
}
