export function KpiCard({
  icon,
  label,
  value,
  unit,
  hint,
}: {
  icon: string
  label: string
  value: string | number
  unit?: string
  hint?: string
}) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-gray-400 dark:text-ink-500">
        <span className="text-lg">{icon}</span>
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-ink-50">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-gray-400 dark:text-ink-500">{unit}</span>}
      </p>
      {hint && <p className="mt-1 text-xs text-gray-400 dark:text-ink-500">{hint}</p>}
    </div>
  )
}
