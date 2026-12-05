import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { SubscriptionProvider } from '@/context/SubscriptionContext'
import { AdminProvider } from '@/context/AdminContext'
import { Analytics } from '@/components/seo/Analytics'
import { router } from '@/router'

export default function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <AdminProvider>
          <Analytics />
          <RouterProvider router={router} />
        </AdminProvider>
      </SubscriptionProvider>
    </AuthProvider>
  )
}
