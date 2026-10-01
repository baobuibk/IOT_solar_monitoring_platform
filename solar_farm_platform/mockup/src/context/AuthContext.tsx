import { usePlatformData } from '../state/usePlatformData'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PERSONAS } from '../data/mockData'
import type { Persona, Role, Site } from '../types'

const STORAGE_KEY = 'solarfarm-mockup-persona-id'

interface AuthContextValue {
  persona: Persona
  role: Role
  login: (personaId: string) => void
  logout: () => void
  isAuthenticated: boolean
  /** Danh sách site mà persona hiện tại được phép nhìn thấy ('all' = không giới hạn) */
  visibleSiteIds: string[] | 'all'
  canSeeSite: (siteId: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function computeVisibleSiteIds(persona: Persona | null, sites: Site[]): string[] | 'all' {
  if (!persona) return []
  if (persona.role === 'admin') return 'all'
  if (persona.role === 'installer') {
    return sites.filter((s) => s.installerId === persona.id).map((s) => s.id)
  }
  if (persona.role === 'site_technician') {
    return sites.filter((s) => s.technicianIds.includes(persona.id)).map((s) => s.id)
  }
  return sites.filter((s) => s.ownerIds.includes(persona.id)).map((s) => s.id)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { sites } = usePlatformData()
  const [personaId, setPersonaId] = useState<string | null>(() => {
    try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
  })

  useEffect(() => {
    try {
      if (personaId) localStorage.setItem(STORAGE_KEY, personaId)
      else localStorage.removeItem(STORAGE_KEY)
    } catch { /* Login still works in memory if browser storage is unavailable. */ }
  }, [personaId])

  const persona = useMemo(() => PERSONAS.find((p) => p.id === personaId) ?? null, [personaId])
  const visibleSiteIds = useMemo(() => computeVisibleSiteIds(persona, sites), [persona, sites])

  const value: AuthContextValue = {
    persona: persona ?? PERSONAS[0],
    role: (persona ?? PERSONAS[0]).role,
    login: (id: string) => setPersonaId(id),
    logout: () => setPersonaId(null),
    isAuthenticated: !!persona,
    visibleSiteIds,
    canSeeSite: (siteId: string) => visibleSiteIds === 'all' || visibleSiteIds.includes(siteId),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
