import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { ToastProvider } from '@/shared/ui'
import { router } from './router'
import { seedDemoData } from './seedDemoData'

export function App() {
  return (
    <ToastProvider>
      <AuthProvider onDemoUserCreated={seedDemoData}>
        <RouterProvider router={router} />
      </AuthProvider>
    </ToastProvider>
  )
}
