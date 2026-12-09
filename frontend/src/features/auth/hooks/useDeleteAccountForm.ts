import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { AUTH_MESSAGES, AUTH_VALIDATION_MESSAGES, DELETE_ACCOUNT_COPY } from '../constants'
import { useAuth } from '../context/useAuth'
import { getAuthErrorMessage, isInvalidCredentials } from '../lib/authErrors'

// A wrong password keeps the session open; success clears it, which unmounts every private screen.
export function useDeleteAccountForm() {
  const { deleteAccount } = useAuth()
  const showToast = useToast()
  const [password, setPassword] = useState('')
  const [isConfirmed, setConfirmed] = useState(false)
  const [isDeleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const remove = async () => {
    setDeleting(true)
    setError(null)
    try {
      await deleteAccount(password)
      showToast(AUTH_MESSAGES.accountDeleted)
    } catch (caught) {
      setError(isInvalidCredentials(caught) ? DELETE_ACCOUNT_COPY.wrongPassword : getAuthErrorMessage(caught))
    } finally {
      setDeleting(false)
    }
  }

  const submit = () => {
    if (isDeleting || !isConfirmed) return
    if (password === '') return setError(AUTH_VALIDATION_MESSAGES.deletePasswordRequired)
    void remove()
  }

  return {
    password,
    isConfirmed,
    isDeleting,
    error,
    setPassword: (value: string) => {
      setPassword(value)
      setError(null)
    },
    setConfirmed,
    submit,
  }
}
