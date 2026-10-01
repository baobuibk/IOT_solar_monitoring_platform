import { CHART_COLORS, type ChartColorKey } from '../../lib/chartColors'

/** Vòng tròn % + số liệu ở giữa — tương tự các "ring" Active Power/Production/CO2/PR trong EnOS Solar M&C. */
export function RingStat({
  percent,
  label,
  displayValue,
  unit,
  colorKey = 'blue',
  size = 110,
  thickness = 10,
}: {
  /** 0-100, giá trị dùng để vẽ vòng (giá trị thật hiển thị qua displayValue có thể vượt 100, vòng sẽ kẹp ở 100%) */
  percent: number
  label: string
  displayValue: string | number
  unit?: string
  colorKey?: ChartColorKey
  size?: number
  thickness?: number
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const r = (size - thickness) / 2
  const circumference = 2 * Math.PI * r
  const len = (clamped / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className="stroke-gray-100 dark:stroke-ink-800" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={thickness}
            strokeDasharray={`${len} ${circumference - len}`}
            strokeLinecap="round"
            className={CHART_COLORS[colorKey].stroke}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-base font-semibold text-gray-900 dark:text-ink-50">{displayValue}</span>
          {unit && <span className="text-[11px] text-gray-400 dark:text-ink-500">{unit}</span>}
        </div>
      </div>
      <p className="text-xs font-medium text-gray-500 dark:text-ink-400">{label}</p>
    </div>
  )
}
