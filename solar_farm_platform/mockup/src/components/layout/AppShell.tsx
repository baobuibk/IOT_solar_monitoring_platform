import { usePlatformData } from '../../state/usePlatformData'
import { platformStore } from '../../state/platformStore'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell({ children }: { children: ReactNode }) {
  usePlatformData()
  const persistenceError = platformStore.getPersistenceError()
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="dark flex h-screen w-full bg-ink-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{persistenceError && <p role="alert" className="mb-4 rounded bg-amber-100 p-3 text-sm text-amber-900">{persistenceError}</p>}{children}</main>
      </div>
    </div>
  )
}
