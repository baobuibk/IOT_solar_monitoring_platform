import { usePlatformData } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dailyIrradiationWhm2, dailyProductionKwh, hourlyPowerCurve, inverterProductionShares, seededUnit } from '../lib/mockSeries'
import type { Site } from '../types'
import { Card } from '../components/ui/Card'
import { Tabs } from '../components/ui/Tabs'
import { EmptyState } from '../components/ui/EmptyState'
import { ComboChart } from '../components/charts/ComboChart'

type ReportTab = 'production' | 'operation' | 'site' | 'device'

function lastDates(days: number, endISO: string): string[] {
  const end = new Date(endISO)
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end)
    d.setDate(d.getDate() - (days - 1 - i))
    return d.toISOString().slice(0, 10)
  })
}

export function GeneralReportsPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const sites = useMemo(() => data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id)), [visibleSiteIds, data.sites])
  const [tab, setTab] = useState<ReportTab>('production')
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const [date, setDate] = useState('2026-09-15')
  const site = sites.find((s) => s.id === siteId) ?? sites[0]

  if (sites.length === 0) {
    return (
      <Card>
        <EmptyState icon="📄" title="Không có site nào trong phạm vi của bạn" />
      </Card>
    )
  }

  const dates = lastDates(10, '2026-09-15')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Báo cáo tổng hợp (General Report)</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">Production / Operation / Site / Device Report — mỗi loại là 1 bảng/biểu đồ khác nhau, có thể chọn site và khoảng thời gian.</p>
      </div>

      <Tabs
        tabs={[
          { key: 'production', label: 'Production Report' },
          { key: 'operation', label: 'Operation Report' },
          { key: 'site', label: 'Site Report' },
          { key: 'device', label: 'Device Report' },
        ]}
        active={tab}
        onChange={(k) => setTab(k as ReportTab)}
      />

      {tab === 'production' && (
        <Card title="Sản lượng theo ngày, tất cả site trong phạm vi" className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Ngày</th>
                  <th className="px-5 py-3 font-medium">Site</th>
                  <th className="px-5 py-3 font-medium">Capacity (MWp)</th>
                  <th className="px-5 py-3 font-medium">Irradiation Today (Wh/m²)</th>
                  <th className="px-5 py-3 font-medium">Daily Production (kWh)</th>
                  <th className="px-5 py-3 font-medium">Monthly Budget Completion Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {dates.flatMap((d) =>
                  sites.map((s) => {
                    const month = new Date(d).getMonth() + 1
                    const year = new Date(d).getFullYear()
                    const budget = data.budgets.find((b) => b.siteId === s.id && b.type === 'production' && b.year === year)
                    const monthBudget = budget?.monthlyValues[month - 1] ?? 0
                    const monthActualEstimate = dailyProductionKwh(s, d) * 30 // ước lượng nhanh cho hàng báo cáo, không phải số chính xác cả tháng
                    const rate = monthBudget > 0 ? Math.round((monthActualEstimate / monthBudget) * 1000) / 10 : null
                    return (
                      <tr key={`${d}-${s.id}`} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{d}</td>
                        <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{s.name}</td>
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{(s.capacityKwp / 1000).toLocaleString('vi-VN')}</td>
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{dailyIrradiationWhm2(s, d).toLocaleString('vi-VN')}</td>
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{dailyProductionKwh(s, d).toLocaleString('vi-VN')}</td>
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{rate === null ? '—' : `${rate}%`}</td>
                      </tr>
                    )
                  }),
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'operation' && site && (
        <Card
          title={`Sản lượng theo giờ — ${site.name}`}
          action={
            <div className="flex items-center gap-2">
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1 text-sm">
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1 text-sm" />
            </div>
          }
        >
          <OperationChart siteId={siteId} date={date} sites={sites} />
        </Card>
      )}

      {tab === 'site' && site && (
        <Card
          title={`Phân tích tổn thất (Loss analysis) — ${site.name}`}
          action={
            <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1 text-sm">
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          }
          className="!p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Ngày</th>
                  <th className="px-5 py-3 font-medium">Power System Failure Loss (kWh)</th>
                  <th className="px-5 py-3 font-medium">Requested Shutdown Loss (kWh)</th>
                  <th className="px-5 py-3 font-medium">Power Limitation Loss (kWh)</th>
                  <th className="px-5 py-3 font-medium">Equipment Failure Loss (kWh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {dates.map((d) => {
                  const base = dailyProductionKwh(site, d)
                  const faultChance = site.status === 'critical' ? 0.4 : site.status === 'warning' ? 0.2 : 0.05
                  const lossFor = (label: string) => (seededUnit(`${site.id}-${d}-${label}`) < faultChance ? Math.round(base * seededUnit(`${site.id}-${d}-${label}-v`) * 0.15) : 0)
                  return (
                    <tr key={d} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{d}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{lossFor('psf') || 0}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{lossFor('shutdown') || 0}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{lossFor('limit') || 0}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{lossFor('equip') || 0}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'device' && site && (
        <DeviceReportTable siteId={siteId} sites={sites} onSiteChange={setSiteId} date={date} />
      )}
    </div>
  )
}

function OperationChart({ siteId, date, sites }: { siteId: string; date: string; sites: Site[] }) {
  usePlatformData()
  const site = sites.find((s) => s.id === siteId)
  if (!site) return null
  const points = hourlyPowerCurve(site, date)
  return (
    <ComboChart
      categories={points.map((p) => `${p.hour}h`)}
      bars={[{ name: 'Production (kWh)', values: points.map((p) => p.productionKwh), colorKey: 'blue' }]}
      lines={[{ name: 'Irradiance (W/m²)', values: points.map((p) => p.irradianceWm2), colorKey: 'amber', axis: 'right' }]}
    />
  )
}

function DeviceReportTable({
  siteId,
  sites,
  onSiteChange,
  date,
}: {
  siteId: string
  sites: Site[]
  onSiteChange: (id: string) => void
  date: string
}) {
  usePlatformData()
  const site = sites.find((s) => s.id === siteId)
  const dayTotal = site ? dailyProductionKwh(site, date) : 0

  return (
    <Card
      title="Sản lượng theo thiết bị (Inverter)"
      action={
        <select value={siteId} onChange={(e) => onSiteChange(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1 text-sm">
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      }
      className="!p-0"
    >
      <DeviceRows siteId={siteId} dayTotal={dayTotal} />
    </Card>
  )
}

function DeviceRows({ siteId, dayTotal }: { siteId: string; dayTotal: number }) {
  const data = usePlatformData()
  const inverters = data.assets.filter((a) => a.siteId === siteId && a.type === 'inverter')

  if (inverters.length === 0) {
    return <EmptyState icon="🔌" title="Site này chưa có inverter nào" />
  }

  const productions = inverterProductionShares(inverters.map((i) => i.id), dayTotal)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
          <tr>
            <th className="px-5 py-3 font-medium">Inverter</th>
            <th className="px-5 py-3 font-medium">Model</th>
            <th className="px-5 py-3 font-medium">Trạng thái</th>
            <th className="px-5 py-3 font-medium">Production ước tính (kWh)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
          {inverters.map((inv, i) => {
            const model = data.assetModels.find((m) => m.id === inv.assetModelId)
            return (
              <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{inv.name}</td>
                <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{model?.name ?? '—'}</td>
                <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{inv.status}</td>
                <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{productions[i].toLocaleString('vi-VN')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
