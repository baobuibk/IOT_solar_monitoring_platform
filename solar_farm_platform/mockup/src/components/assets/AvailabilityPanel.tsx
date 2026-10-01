import type { Site } from '../../types'
import { availabilityBreakdown, availabilityRings, availabilityTrend } from '../../lib/mockSeries'
import { Card } from '../ui/Card'
import { RingStat } from '../charts/RingStat'
import { DonutChart } from '../charts/DonutChart'
import { ComboChart } from '../charts/ComboChart'

/** Availability chi tiết: 3 chỉ số Time-based Availability, phân rã lý do downtime, xu hướng 30 ngày. */
export function AvailabilityPanel({ site }: { site: Site }) {
  const rings = availabilityRings(site)
  const breakdown = availabilityBreakdown(site)
  const trend = availabilityTrend(site, 30)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <RingStat percent={rings.operational} displayValue={`${rings.operational}%`} label="Operational (Time-based)" colorKey="blue" />
        </Card>
        <Card>
          <RingStat percent={rings.technical} displayValue={`${rings.technical}%`} label="Technical (Time-based)" colorKey="green" />
        </Card>
        <Card>
          <RingStat percent={rings.customized} displayValue={`${rings.customized}%`} label="Customized (Time-based)" colorKey="brand" />
        </Card>
      </div>

      <Card title="Phân rã trạng thái (State Statistics)">
        <DonutChart data={breakdown} />
      </Card>

      <Card title="Xu hướng Availability (30 ngày)">
        <ComboChart categories={trend.map((_, i) => `D-${29 - i}`)} lines={[{ name: 'Availability (%)', values: trend, colorKey: 'blue' }]} formatLeft={(v) => `${v}%`} />
      </Card>
    </div>
  )
}
