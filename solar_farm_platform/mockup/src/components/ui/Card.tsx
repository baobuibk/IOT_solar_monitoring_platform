import type { ReactNode } from 'react'

export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`rounded-xl border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-ink-800 px-5 py-3">
          {typeof title === 'string' ? <h3 className="text-sm font-semibold text-gray-800 dark:text-ink-100">{title}</h3> : title}
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  )
}
