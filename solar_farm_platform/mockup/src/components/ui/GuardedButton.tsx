import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { isAllowed, permissionLevel, permissionNote, ROLE_LABELS } from '../../data/permissions'

export function GuardedButton({
  permission,
  onClick,
  children,
  variant = 'primary',
  className = '',
}: {
  permission: string
  onClick: () => void
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  className?: string
}) {
  const { role } = useAuth()
  const level = permissionLevel(role, permission)
  const allowed = isAllowed(role, permission)
  const note = permissionNote(role, permission)

  const base = 'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50'
  const variantClasses = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:hover:bg-brand-600',
    secondary: 'border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }[variant]

  const title = !allowed
    ? `Yêu cầu vai trò có quyền thực hiện (vai trò hiện tại: ${ROLE_LABELS[role]})`
    : level === 'scoped' && note
      ? `Phạm vi giới hạn: ${note}`
      : undefined

  return (
    <button disabled={!allowed} onClick={onClick} title={title} className={`${base} ${variantClasses} ${className}`}>
      {children}
      {allowed && level === 'scoped' && <span className="text-xs opacity-70">(giới hạn)</span>}
    </button>
  )
}
