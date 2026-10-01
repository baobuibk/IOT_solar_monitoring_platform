import { CHART_COLORS, type ChartColorKey } from '../../lib/chartColors'

export interface DonutSlice {
  label: string
  percent: number
  colorKey: ChartColorKey
}

export function DonutChart({
  data,
  size = 150,
  thickness = 20,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string
}) {
  const r = (size - thickness) / 2
  const circumference = 2 * Math.PI * r

  const slices = data.reduce<{ label: string; len: number; offset: number; colorKey: ChartColorKey }[]>((rows, d) => {
    if (d.percent <= 0) return rows
    const len = (d.percent / 100) * circumference
    const offset = rows.length > 0 ? rows[rows.length - 1].offset + rows[rows.length - 1].len : 0
    return [...rows, { label: d.label, len, offset, colorKey: d.colorKey }]
  }, [])

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className="stroke-gray-100 dark:stroke-ink-800" />
          {slices.map((s) => (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              strokeWidth={thickness}
              strokeDasharray={`${s.len} ${circumference - s.len}`}
              strokeDashoffset={-s.offset}
              className={CHART_COLORS[s.colorKey].stroke}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        {(centerLabel || centerValue) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {centerValue && <span className="text-lg font-semibold text-gray-900 dark:text-ink-50">{centerValue}</span>}
            {centerLabel && <span className="text-[11px] text-gray-400 dark:text-ink-500">{centerLabel}</span>}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2 text-xs text-gray-600 dark:text-ink-300">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${CHART_COLORS[d.colorKey].bg}`} />
            <span className="w-44 truncate">{d.label}</span>
            <span className="font-medium text-gray-800 dark:text-ink-100">{d.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
