import type { SubmitEvent } from 'react'
import { FieldError } from '@/shared/api'
import { Button } from '@/shared/ui'
import { RESET_PASSWORD_COPY } from '../constants'
import type { ResetPasswordFormController } from '../hooks/useResetPasswordForm'
import { AuthAlert } from './AuthFeedback'
import { ConfirmPasswordField } from './ConfirmPasswordField'
import { PasswordField } from './PasswordField'
import { PasswordGuide } from './PasswordGuide'
import './LoginForm.css'

export function ResetPasswordForm({ form }: { form: ResetPasswordFormController }) {
  const { form: values, fieldErrors } = form

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.submit()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PasswordField
        value={values.password}
        isVisible={form.isPasswordVisible}
        autoComplete="new-password"
        label={RESET_PASSWORD_COPY.passwordLabel}
        placeholder={RESET_PASSWORD_COPY.passwordPlaceholder}
        onValueChange={(value) => form.setField('password', value)}
        onToggleVisibility={form.togglePasswordVisibility}
      />
      <FieldError message={fieldErrors.password} />

      <PasswordGuide password={values.password} />

      <ConfirmPasswordField
        password={values.password}
        value={values.confirmPassword}
        onValueChange={(value) => form.setField('confirmPassword', value)}
      />
      <FieldError message={fieldErrors.confirmPassword} />

      {form.error && <AuthAlert title={RESET_PASSWORD_COPY.alertTitle}>{form.error}</AuthAlert>}

      <Button type="submit" fullWidth className="login-submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? (
          <>
            <span className="login-spinner" aria-hidden="true" />
            {RESET_PASSWORD_COPY.submitting}
          </>
        ) : (
          <>
            {RESET_PASSWORD_COPY.submit}
            <span>→</span>
          </>
        )}
      </Button>
    </form>
  )
}
