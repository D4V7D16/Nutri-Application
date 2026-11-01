import type { InputHTMLAttributes, ReactNode } from 'react'

interface FieldShellProps {
  id: string
  label: ReactNode
  aside?: ReactNode
  children: ReactNode
}

export function FieldShell({ id, label, aside, children }: FieldShellProps) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {aside}
      </label>
      {children}
    </div>
  )
}

interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'onChange' | 'value'> {
  id: string
  label: string
  hint?: string
  value: string
  onValueChange: (value: string) => void
}

export function InputField({ id, label, hint, value, onValueChange, ...inputProps }: InputFieldProps) {
  return (
    <FieldShell id={id} label={label} aside={hint && <span className="muted">{hint}</span>}>
      <input id={id} value={value} onChange={(event) => onValueChange(event.target.value)} {...inputProps} />
    </FieldShell>
  )
}

interface TextAreaFieldProps {
  id: string
  label: string
  hint?: string
  value: string
  maxLength?: number
  placeholder?: string
  onValueChange: (value: string) => void
}

export function TextAreaField({ id, label, hint, value, maxLength, placeholder, onValueChange }: TextAreaFieldProps) {
  return (
    <FieldShell id={id} label={label} aside={hint && <span className="muted">{hint}</span>}>
      <textarea
        id={id}
        rows={3}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </FieldShell>
  )
}

export interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectFieldProps<T extends string> {
  id: string
  label: string
  value: T
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
}

// Maps the raw DOM value back to a typed option, so no cast is needed.
export function SelectField<T extends string>({ id, label, value, options, onValueChange }: SelectFieldProps<T>) {
  const handleChange = (raw: string) => {
    const option = options.find((candidate) => candidate.value === raw)
    if (option) onValueChange(option.value)
  }

  return (
    <FieldShell id={id} label={label}>
      <select id={id} value={value} onChange={(event) => handleChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}
