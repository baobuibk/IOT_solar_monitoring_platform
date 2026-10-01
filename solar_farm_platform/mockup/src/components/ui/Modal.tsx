import type { ReactNode } from 'react'

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  width?: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-16">
      <button
        aria-label="Đóng"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
        tabIndex={-1}
      />
      <div className={`relative w-full ${width} rounded-xl bg-white dark:bg-ink-900 shadow-xl`}>
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-ink-800 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-ink-50">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 dark:text-ink-500 hover:bg-gray-100 dark:hover:bg-ink-800 hover:text-gray-600 dark:hover:text-ink-300"
          >
            ✕
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-ink-800 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}
