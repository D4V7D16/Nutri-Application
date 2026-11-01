import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/shared/lib/classNames'

export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  fullWidth?: boolean
  compact?: boolean
}

export function Button({ variant = 'primary', fullWidth = false, compact = false, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'primary' && variant, fullWidth && 'full', compact && 'compact', className)}
      {...rest}
    />
  )
}
