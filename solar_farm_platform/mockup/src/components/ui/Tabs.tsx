export interface TabItem {
  key: string
  label: string
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: TabItem[]
  active: string
  onChange: (key: string) => void
}) {
  return (
    <div className="border-b border-gray-200 dark:border-ink-700">
      <nav className="-mb-px flex flex-wrap gap-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`whitespace-nowrap border-b-2 px-1 py-2.5 text-sm font-medium transition ${
              active === tab.key
                ? 'border-brand-600 text-brand-700 dark:text-brand-300'
                : 'border-transparent text-gray-500 dark:text-ink-400 hover:border-gray-300 dark:hover:border-ink-500 hover:text-gray-700 dark:hover:text-ink-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
