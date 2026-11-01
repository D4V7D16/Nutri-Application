import type { User } from '@/features/auth'
import { Button, Card, CardHeader, InputField, SelectField } from '@/shared/ui'
import { ROLE_OPTIONS } from '../constants'
import { useProfileForm } from '../hooks/useProfileForm'

export function UserDataCard({ user }: { user: User }) {
  const { form, setField, save } = useProfileForm(user)

  return (
    <Card>
      <CardHeader title="◎ Datos de usuario" />
      <InputField id="profileName" label="Nombre" value={form.name} onValueChange={(value) => setField('name', value)} />
      <InputField
        id="profileEmail"
        label="Correo electrónico"
        type="email"
        value={form.email}
        onValueChange={(value) => setField('email', value)}
      />
      <SelectField
        id="profileRole"
        label="Tipo de usuario"
        value={form.role}
        options={ROLE_OPTIONS}
        onValueChange={(value) => setField('role', value)}
      />
      <Button onClick={save}>Guardar cambios</Button>
    </Card>
  )
}
