import { Outlet } from 'react-router'
import { useAuth, useLogout } from '@/features/auth'
import { WarningsMenu } from '@/features/warnings'
import { Topbar } from '@/shared/layout'

export function RootLayout() {
  const { user } = useAuth()
  const logout = useLogout()

  return (
    <div className="app">
      <Topbar
        accountInitial={user?.name.charAt(0).toUpperCase()}
        actions={user && <WarningsMenu key={user.id} />}
        onAccountClick={logout}
      />
      <Outlet />
    </div>
  )
}
