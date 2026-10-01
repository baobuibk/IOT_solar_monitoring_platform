import { usePlatformData } from '../state/usePlatformData'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dailyProductionKwh, dateRange, hourlyPowerCurve, seededUnit } from '../lib/mockSeries'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { RingStat } from '../components/charts/RingStat'
import { ComboChart } from '../components/charts/ComboChart'

const CO2_KG_PER_KWH = 0.8

export function InvestorViewPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const site = sites.find((s) => s.id === siteId) ?? sites[0]

  if (sites.length === 0) {
    return (
      <Card>
        <EmptyState icon="💼" title="Bạn chưa sở hữu site nào" />
      </Card>
    )
  }
  if (!site) return null

  const budget = data.budgets.find((b) => b.siteId === site.id && b.type === 'production' && b.year === 2026)
  const month = 9 // "hôm nay" của mockup là 2026-09-15
  const monthBudget = budget?.monthlyValues[month - 1] ?? 0
  const monthActual = dailyProductionKwh(site, '2026-09-15') * 15 // ước lượng MTD (15 ngày đầu tháng)
  const completionRate = monthBudget > 0 ? Math.round((monthActual / monthBudget) * 1000) / 10 : 0

  const co2Tons = Math.round((site.kpis.todayEnergyKwh * CO2_KG_PER_KWH) / 1000)
  const days = dateRange('2026-09-01', '2026-09-15')
  const productionSeries = days.map((d) => dailyProductionKwh(site, d))
  const prSeries = days.map((d) => Math.max(0, Math.round((site.kpis.prToday + (seededUnit(`${site.id}-${d}-pr`) - 0.5) * 10) * 10) / 10))
  const todayCurve = hourlyPowerCurve(site, '2026-09-15')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Ứng dụng khách hàng (Client Application)</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Dashboard rút gọn dành cho nhà đầu tư — tách biệt khỏi giao diện vận hành chi tiết.</p>
        </div>
        {sites.length > 1 && (
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm">
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <RingStat percent={completionRate} displayValue={`${completionRate}%`} label="Hoàn thành kế hoạch (MTD)" colorKey="green" />
        </Card>
        <Card>
          <RingStat percent={site.kpis.availability} displayValue={`${site.kpis.availability || 0}%`} label="Power Ratio (Availability)" colorKey="blue" />
        </Card>
        <Card>
          <RingStat percent={site.kpis.prToday} displayValue={`${site.kpis.prToday || 0}%`} label="Performance Ratio" colorKey="brand" />
        </Card>
        <Card>
          <RingStat percent={Math.min(100, site.kpis.specificYield * 20)} displayValue={`${site.kpis.specificYield || 0}`} unit="kWh/kWp" label="Yield hôm nay" colorKey="amber" />
        </Card>
      </div>

      <Card title="Site Metric">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-ink-50">{site.kpis.todayEnergyKwh.toLocaleString('vi-VN')}</p>
            <p className="text-xs text-gray-400 dark:text-ink-500">Sản lượng hôm nay (kWh)</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-ink-50">{co2Tons}</p>
            <p className="text-xs text-gray-400 dark:text-ink-500">CO₂ giảm phát (tấn)</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-ink-50">{(site.capacityKwp / 1000).toLocaleString('vi-VN')}</p>
            <p className="text-xs text-gray-400 dark:text-ink-500">Công suất lắp đặt (MWp)</p>
          </div>
        </div>
      </Card>

      <Card title="Real Time Power vs Irradiance (hôm nay)">
        <ComboChart
          categories={todayCurve.map((p) => `${p.hour}h`)}
          lines={[
            { name: 'Active Power (kWh)', values: todayCurve.map((p) => p.productionKwh), colorKey: 'blue' },
            { name: 'Irradiance (W/m²)', values: todayCurve.map((p) => p.irradianceWm2), colorKey: 'amber', axis: 'right' },
          ]}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Production vs Irradiation (15 ngày)">
          <ComboChart categories={days.map((d) => d.slice(8))} bars={[{ name: 'Production (kWh)', values: productionSeries, colorKey: 'blue' }]} />
        </Card>
        <Card title="PR theo ngày (15 ngày)">
          <ComboChart categories={days.map((d) => d.slice(8))} lines={[{ name: 'PR (%)', values: prSeries, colorKey: 'green' }]} formatLeft={(v) => `${v}%`} />
        </Card>
      </div>
    </div>
  )
}
