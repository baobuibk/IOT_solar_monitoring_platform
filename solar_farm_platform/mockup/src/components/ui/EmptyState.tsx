export function EmptyState({ icon = '📭', title, description }: { icon?: string; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="text-4xl">{icon}</div>
      <p className="text-sm font-medium text-gray-700 dark:text-ink-200">{title}</p>
      {description && <p className="max-w-sm text-sm text-gray-400 dark:text-ink-500">{description}</p>}
    </div>
  )
}

export function PermissionNotice({ requiredRoles }: { requiredRoles: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-300 dark:border-ink-600 bg-gray-50 dark:bg-ink-950 py-16 text-center">
      <div className="text-4xl">🔒</div>
      <p className="text-sm font-semibold text-gray-700 dark:text-ink-200">Bạn không có quyền truy cập trang này</p>
      <p className="max-w-sm text-sm text-gray-400 dark:text-ink-500">
        Chức năng này yêu cầu vai trò <span className="font-medium text-gray-600 dark:text-ink-300">{requiredRoles}</span>. Hãy chuyển vai
        trò ở góc trên bên phải để xem thử.
      </p>
    </div>
  )
}
