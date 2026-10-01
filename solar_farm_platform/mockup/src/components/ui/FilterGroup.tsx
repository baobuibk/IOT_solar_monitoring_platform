/** Pill lọc dùng chung: label + native select — tái sử dụng ở mọi trang có nhiều bộ lọc (Alarm, Report, Data Export...). */
export function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  labelFor,
}: {
  label: string
  options: T[]
  value: T
  onChange: (v: T) => void
  labelFor: (v: T) => string
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-1.5">
      <span className="text-xs font-medium text-gray-400 dark:text-ink-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="bg-transparent text-sm text-gray-700 dark:text-ink-200 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {labelFor(o)}
          </option>
        ))}
      </select>
    </div>
  )
}
