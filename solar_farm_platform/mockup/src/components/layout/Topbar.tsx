import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { PERSONAS } from '../../data/mockData'
import { ROLE_LABELS } from '../../data/permissions'
import { RoleBadge } from '../ui/DomainBadges'

export function Topbar() {
  const { persona, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-4 md:px-6">
      <div>
        <p className="text-sm font-semibold text-gray-900 dark:text-ink-50">
          Xin chào, {persona.name} <span className="text-gray-400 dark:text-ink-500 font-normal">— {persona.title}</span>
        </p>
        <p className="text-xs text-gray-400 dark:text-ink-500">Đây là bản mockup UI: đổi vai trò để xem giao diện/quyền tương ứng.</p>
      </div>

      <div className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-ink-800"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {persona.avatarInitials}
          </span>
          <RoleBadge role={persona.role} />
          <span className="text-gray-400 dark:text-ink-500">▾</span>
        </button>

        {open && (
          <>
            <button className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} tabIndex={-1} />
            <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-2 shadow-lg">
              <p className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-ink-500">
                Chuyển vai trò (demo)
              </p>
              {PERSONAS.map((p) => (
                <RoleSwitchItem key={p.id} personaId={p.id} onDone={() => setOpen(false)} />
              ))}
              <div className="my-1 border-t border-gray-100 dark:border-ink-800" />
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                  setOpen(false)
                }}
                className="w-full rounded-lg px-2 py-2 text-left text-sm text-gray-600 dark:text-ink-300 hover:bg-gray-50 dark:hover:bg-ink-800"
              >
                🚪 Đăng xuất
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

function RoleSwitchItem({ personaId, onDone }: { personaId: string; onDone: () => void }) {
  const { login, persona } = useAuth()
  const target = PERSONAS.find((p) => p.id === personaId)!
  const isCurrent = persona.id === personaId
  return (
    <button
      onClick={() => {
        login(personaId)
        onDone()
      }}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-ink-800 ${
        isCurrent ? 'bg-brand-50 dark:bg-brand-500/10' : ''
      }`}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 dark:bg-ink-700 text-xs font-semibold text-gray-600 dark:text-ink-300">
        {target.avatarInitials}
      </span>
      <span className="flex-1">
        <span className="block font-medium text-gray-800 dark:text-ink-100">{target.name}</span>
        <span className="block text-xs text-gray-400 dark:text-ink-500">{ROLE_LABELS[target.role]}</span>
      </span>
      {isCurrent && <span className="text-brand-600 dark:text-brand-400">✓</span>}
    </button>
  )
}
