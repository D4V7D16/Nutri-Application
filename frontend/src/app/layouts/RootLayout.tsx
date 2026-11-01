import { Outlet } from 'react-router'
import { AUTH_MESSAGES, useAuth } from '@/features/auth'
import { WarningsMenu } from '@/features/warnings'
import { Topbar } from '@/shared/layout'
import { useToast } from '@/shared/ui'

export function RootLayout() {
  const { user, logout } = useAuth()
  const showToast = useToast()

  const handleLogout = () => {
    logout()
    showToast(AUTH_MESSAGES.loggedOut)
  }

  return (
    <div className="app">
      <Topbar
        accountInitial={user?.name.charAt(0).toUpperCase()}
        actions={user && <WarningsMenu key={user.id} userId={user.id} />}
        onAccountClick={handleLogout}
      />
      <Outlet />
    </div>
  )
}
