import { CHART_COLORS, type ChartColorKey } from '../../lib/chartColors'

export interface ComboBarSeries {
  name: string
  values: number[]
  colorKey: ChartColorKey
}

export interface ComboLineSeries {
  name: string
  values: number[]
  colorKey: ChartColorKey
  /** Trục nào — dùng khi 2 series có đơn vị khác nhau hẳn (vd. kWh vs Wh/m²) */
  axis?: 'left' | 'right'
}

const VIEW_W = 640

/**
 * Biểu đồ cột + đường kết hợp, hỗ trợ trục phụ (dual-axis) — dùng cho hầu hết chart trong mockup
 * (Production+Irradiation, Budget vs Actual + % hoàn thành, Active Power vs Irradiance...).
 * Chỉ truyền `bars` → biểu đồ cột thuần. Chỉ truyền `lines` → biểu đồ đường thuần.
 */
export function ComboChart({
  categories,
  bars = [],
  lines = [],
  height = 220,
  formatLeft = (v: number) => v.toLocaleString('vi-VN'),
  formatRight = (v: number) => v.toLocaleString('vi-VN'),
  showLegend = true,
}: {
  categories: string[]
  bars?: ComboBarSeries[]
  lines?: ComboLineSeries[]
  height?: number
  formatLeft?: (v: number) => string
  formatRight?: (v: number) => string
  showLegend?: boolean
}) {
  const hasRightAxis = lines.some((l) => l.axis === 'right')

  const leftValues = [
    ...bars.flatMap((b) => b.values),
    ...lines.filter((l) => l.axis !== 'right').flatMap((l) => l.values),
  ]
  const rightValues = lines.filter((l) => l.axis === 'right').flatMap((l) => l.values)
  const leftMax = Math.max(1, ...leftValues, 0) * 1.15
  const rightMax = rightValues.length > 0 ? Math.max(1, ...rightValues) * 1.15 : leftMax

  // Padding trái/phải co giãn theo độ dài nhãn trục dài nhất, để số lớn (vd. ngân sách hàng triệu kWh)
  // không bị cắt chữ ở mép biểu đồ — ước lượng ~5.5 đơn vị viewBox / ký tự ở fontSize 9.
  const leftLabelLen = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => formatLeft(Math.round(leftMax * t)).length))
  const rightLabelLen = hasRightAxis ? Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => formatRight(Math.round(rightMax * t)).length)) : 0
  const padLeft = Math.max(40, leftLabelLen * 5.5 + 14)
  const padRight = hasRightAxis ? Math.max(40, rightLabelLen * 5.5 + 14) : 12
  const padTop = 12
  const padBottom = categories.length > 0 ? 24 : 4
  const plotW = VIEW_W - padLeft - padRight
  const plotH = height - padTop - padBottom

  const n = Math.max(1, categories.length)
  const slotW = plotW / n
  const barGroupW = slotW * 0.62
  const barW = bars.length > 0 ? barGroupW / bars.length : 0

  const xCenter = (i: number) => padLeft + slotW * i + slotW / 2
  const yLeft = (v: number) => padTop + plotH * (1 - v / leftMax)
  const yRight = (v: number) => padTop + plotH * (1 - v / rightMax)

  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const labelStep = categories.length > 14 ? Math.ceil(categories.length / 12) : 1

  function linePoints(values: number[], axis: 'left' | 'right' | undefined) {
    const scale = axis === 'right' ? yRight : yLeft
    return values.map((v, i) => `${xCenter(i)},${scale(v)}`).join(' ')
  }

  return (
    <div>
      <svg viewBox={`0 0 ${VIEW_W} ${height}`} preserveAspectRatio="none" className="h-56 w-full">
        {/* gridlines + left axis labels */}
        {ticks.map((t) => {
          const y = padTop + plotH * (1 - t)
          return (
            <g key={t}>
              <line x1={padLeft} y1={y} x2={VIEW_W - padRight} y2={y} className="stroke-gray-100 dark:stroke-ink-800" strokeWidth={1} />
              <text x={padLeft - 6} y={y + 3} textAnchor="end" fontSize={9} className="fill-gray-400 dark:fill-ink-400">
                {formatLeft(Math.round(leftMax * t))}
              </text>
              {hasRightAxis && (
                <text x={VIEW_W - padRight + 6} y={y + 3} textAnchor="start" fontSize={9} className="fill-gray-400 dark:fill-ink-400">
                  {formatRight(Math.round(rightMax * t))}
                </text>
              )}
            </g>
          )
        })}

        {/* bars */}
        {bars.map((series, si) =>
          series.values.map((v, i) => {
            const x = xCenter(i) - barGroupW / 2 + si * barW
            const y = yLeft(Math.max(0, v))
            const h = padTop + plotH - y
            return (
              <rect
                key={`${series.name}-${i}`}
                x={x}
                y={y}
                width={Math.max(1, barW - 2)}
                height={Math.max(0, h)}
                className={CHART_COLORS[series.colorKey].fill}
                rx={1.5}
              />
            )
          }),
        )}

        {/* lines */}
        {lines.map((series) => (
          <g key={series.name}>
            <polyline
              points={linePoints(series.values, series.axis)}
              fill="none"
              className={CHART_COLORS[series.colorKey].stroke}
              strokeWidth={2}
            />
            {series.values.map((v, i) => (
              <circle
                key={i}
                cx={xCenter(i)}
                cy={(series.axis === 'right' ? yRight : yLeft)(v)}
                r={2.2}
                className={CHART_COLORS[series.colorKey].fill}
              />
            ))}
          </g>
        ))}

        {/* x labels */}
        {categories.map(
          (c, i) =>
            i % labelStep === 0 && (
              <text key={c + i} x={xCenter(i)} y={height - 6} textAnchor="middle" fontSize={9} className="fill-gray-400 dark:fill-ink-400">
                {c}
              </text>
            ),
        )}
      </svg>

      {showLegend && (bars.length > 0 || lines.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {[...bars, ...lines].map((s) => (
            <span key={s.name} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-ink-400">
              <span className={`h-2 w-2 rounded-sm ${CHART_COLORS[s.colorKey].bg}`} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
