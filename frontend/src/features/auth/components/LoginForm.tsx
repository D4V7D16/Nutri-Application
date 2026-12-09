import type { SubmitEvent } from 'react'
import { FieldError } from '@/shared/api'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, FieldShell, InputField, SelectField } from '@/shared/ui'
import { AUTH_MESSAGES, LOGIN_MODE_COPY, PASSWORD_RECOVERY_ENABLED, SEX_OPTIONS, TERMS_LABEL } from '../constants'
import type { LoginFormController } from '../hooks/useLoginForm'
import { calculateAge } from '../lib/personalData'
import { AuthAlert, AuthNotice } from './AuthFeedback'
import { ConfirmPasswordField } from './ConfirmPasswordField'
import { PasswordField } from './PasswordField'
import { PasswordGuide } from './PasswordGuide'
import './LoginForm.css'

export function LoginForm({ form }: { form: LoginFormController }) {
  const { mode, form: values, fieldErrors } = form
  const isSignup = mode === 'signup'
  const copy = LOGIN_MODE_COPY[mode]

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.submit()
  }

  return (
    <form onSubmit={handleSubmit} noValidate={mode !== 'login'}>
      {isSignup && (
        <>
          <FieldShell id="signupName" label="Nombre">
            <input
              id="signupName"
              placeholder="¿Cómo te llamas?"
              autoComplete="name"
              required
              value={values.name}
              onChange={(event) => form.setField('name', event.target.value)}
            />
          </FieldShell>
          <FieldError message={fieldErrors.name} />
        </>
      )}

      <FieldShell id="loginEmail" label="Correo electrónico">
        <input
          id="loginEmail"
          type="email"
          placeholder="tu@correo.com"
          autoComplete={isSignup ? 'email' : 'username'}
          required
          value={values.email}
          onChange={(event) => form.setField('email', event.target.value)}
        />
      </FieldShell>
      <FieldError message={fieldErrors.email} />

      {mode !== 'forgot' && (
        <>
          <PasswordField
            value={values.password}
            isVisible={form.isPasswordVisible}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            onValueChange={(value) => form.setField('password', value)}
            onToggleVisibility={form.togglePasswordVisibility}
            onForgot={mode === 'login' && PASSWORD_RECOVERY_ENABLED ? () => form.changeMode('forgot') : undefined}
          />
          <FieldError message={fieldErrors.password} />
        </>
      )}

      {isSignup && <SignupExtras form={form} />}

      {form.authError && <AuthAlert title={copy.alertTitle}>{form.authError}</AuthAlert>}
      {form.isRecoverySent && <AuthNotice>{AUTH_MESSAGES.recoverySent}</AuthNotice>}

      {mode === 'login' && (
        <label className="remember-row">
          <input type="checkbox" checked={form.rememberMe} onChange={(event) => form.setRememberMe(event.target.checked)} />
          Recordarme en este dispositivo
        </label>
      )}

      <Button type="submit" fullWidth className="login-submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? (
          <>
            <span className="login-spinner" aria-hidden="true" />
            {copy.submittingLabel}
          </>
        ) : (
          <>
            {copy.submitLabel}
            <span>→</span>
          </>
        )}
      </Button>
    </form>
  )
}

function SignupExtras({ form }: { form: LoginFormController }) {
  const { form: values, fieldErrors } = form
  const age = calculateAge(values.birthDate)

  return (
    <>
      <PasswordGuide password={values.password} />

      <ConfirmPasswordField
        password={values.password}
        value={values.confirmPassword}
        onValueChange={(value) => form.setField('confirmPassword', value)}
      />
      <FieldError message={fieldErrors.confirmPassword} />

      <InputField
        id="signupBirthDate"
        label="Fecha de nacimiento"
        type="date"
        autoComplete="bday"
        required
        max={todayIsoDate()}
        hint={age === null ? undefined : `${age} años`}
        value={values.birthDate}
        onValueChange={(value) => form.setField('birthDate', value)}
      />
      <FieldError message={fieldErrors.birthDate} />

      <SelectField id="signupSex" label="Sexo" value={values.sex} options={SEX_OPTIONS} onValueChange={(value) => form.setField('sex', value)} />
      <FieldError message={fieldErrors.sex} />

      <label className="remember-row">
        <input
          type="checkbox"
          required
          checked={values.acceptTerms}
          onChange={(event) => form.setField('acceptTerms', event.target.checked)}
        />
        {TERMS_LABEL}
      </label>
      <FieldError message={fieldErrors.acceptTerms} />
    </>
  )
}
