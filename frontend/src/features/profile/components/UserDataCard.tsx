import { calculateAge, PERSONAL_DATA_INCOMPLETE_MESSAGE, SEX_OPTIONS, usePendingPersonalData } from '@/features/auth'
import { FieldError } from '@/shared/api'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, InputField, SelectField } from '@/shared/ui'
import { useProfileForm } from '../hooks/useProfileForm'
import { isPersonalDataIncomplete } from '../lib/profileForm'
import type { Profile } from '../types'
import './UserDataCard.css'

// The signup draft is only used while the saved profile is still incomplete, so it never overrides completed data.
export function UserDataCard({ profile }: { profile: Profile }) {
  const isIncomplete = isPersonalDataIncomplete(profile)
  const signupDraft = usePendingPersonalData()
  const pending = isIncomplete ? signupDraft : null
  const { form, fieldErrors, isSaving, isDirty, setField, cancelChanges, save } = useProfileForm(profile, pending)
  const age = calculateAge(form.birthDate)

  return (
    <Card>
      <CardHeader title="◎ Datos personales · HU-05" />
      {isIncomplete && (
        <p className="form-error" role="alert">
          {PERSONAL_DATA_INCOMPLETE_MESSAGE} {pending?.message}
        </p>
      )}

      <InputField id="profileName" label="Nombre" autoComplete="name" value={form.name} onValueChange={(value) => setField('name', value)} />
      <FieldError message={fieldErrors.name} />

      <InputField
        id="profileEmail"
        label="Correo electrónico"
        type="email"
        hint="No se puede modificar"
        value={profile.email}
        readOnly
        onValueChange={() => undefined}
      />

      <InputField
        id="profileBirthDate"
        label="Fecha de nacimiento"
        type="date"
        hint={age === null ? undefined : `${age} años`}
        max={todayIsoDate()}
        value={form.birthDate}
        onValueChange={(value) => setField('birthDate', value)}
      />
      <FieldError message={fieldErrors.birthDate} />

      <SelectField id="profileSex" label="Sexo" value={form.sex} options={SEX_OPTIONS} onValueChange={(value) => setField('sex', value)} />
      <FieldError message={fieldErrors.sex} />

      <p className="profile-change-status" role="status">
        {isDirty ? '○ Tienes cambios pendientes por guardar' : '✓ La información está actualizada'}
      </p>

      <div className="profile-actions">
        <Button onClick={save} disabled={!isDirty || isSaving}>
          {isSaving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
        {isDirty && (
          <Button variant="secondary" onClick={cancelChanges} disabled={isSaving}>
            Cancelar edición
          </Button>
        )}
      </div>
    </Card>
  )
}
