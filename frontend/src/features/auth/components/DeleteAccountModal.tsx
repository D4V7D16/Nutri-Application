import type { SubmitEvent } from 'react'
import { FieldError } from '@/shared/api'
import { Button, InputField, Modal } from '@/shared/ui'
import { DELETE_ACCOUNT_COPY } from '../constants'
import { useDeleteAccountForm } from '../hooks/useDeleteAccountForm'

export function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const form = useDeleteAccountForm()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.submit()
  }

  return (
    <Modal title={DELETE_ACCOUNT_COPY.title} description={DELETE_ACCOUNT_COPY.description} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <InputField
          id="deleteAccountPassword"
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          placeholder="Ingresa tu contraseña"
          value={form.password}
          onValueChange={form.setPassword}
        />
        <FieldError message={form.error ?? undefined} />
        <label className="remember-row">
          <input type="checkbox" checked={form.isConfirmed} onChange={(event) => form.setConfirmed(event.target.checked)} />
          {DELETE_ACCOUNT_COPY.confirmLabel}
        </label>
        <div className="btnrow">
          <Button type="submit" variant="danger" disabled={!form.isConfirmed || form.isDeleting}>
            {form.isDeleting ? DELETE_ACCOUNT_COPY.submitting : DELETE_ACCOUNT_COPY.submit}
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={form.isDeleting}>
            {DELETE_ACCOUNT_COPY.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
