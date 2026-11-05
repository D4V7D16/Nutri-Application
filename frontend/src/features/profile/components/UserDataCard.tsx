
import type { User } from '@/features/auth'
import {
  Button,
  Card,
  CardHeader,
  InputField,
  SelectField,
} from '@/shared/ui'
import { ROLE_OPTIONS } from '../constants'
import { useProfileForm } from '../hooks/useProfileForm'
import './UserDataCard.css'

export function UserDataCard({ user }: { user: User }) {
  const {
    form,
    setField,
    save,
    errors,
    showErrors,
    isDirty,
    cancelChanges,
  } = useProfileForm(user)

  return (
    <Card>
      <CardHeader title="◎ Datos de usuario" />

      <InputField
        id="profileName"
        label="Nombre"
        value={form.name}
        onValueChange={(value) =>
          setField('name', value)
        }
      />

      {showErrors && errors.name && (
        <p className="profile-field-error" role="alert">
          {errors.name}
        </p>
      )}

      <InputField
        id="profileEmail"
        label="Correo electrónico"
        type="email"
        value={form.email}
        onValueChange={(value) =>
          setField('email', value)
        }
      />

      {showErrors && errors.email && (
        <p className="profile-field-error" role="alert">
          {errors.email}
        </p>
      )}

      <SelectField
        id="profileRole"
        label="Tipo de usuario"
        value={form.role}
        options={ROLE_OPTIONS}
        onValueChange={(value) =>
          setField('role', value)
        }
      />

      <p className="profile-change-status" role="status">
        {isDirty
          ? '○ Tienes cambios pendientes por guardar'
          : '✓ La información está actualizada'}
      </p>

      <div className="profile-actions">
        <Button
          onClick={save}
          disabled={!isDirty}
        >
          Guardar cambios
        </Button>

        {isDirty && (
          <Button
            variant="secondary"
            onClick={cancelChanges}
          >
            Cancelar edición
          </Button>
        )}
      </div>
    </Card>
  )
}
