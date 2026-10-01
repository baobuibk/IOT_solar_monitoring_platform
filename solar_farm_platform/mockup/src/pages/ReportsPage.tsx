import { siteById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { monthlyActualSeries } from '../lib/mockSeries'
import type { ReportItem } from '../types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { GuardedButton } from '../components/ui/GuardedButton'
import { EmptyState } from '../components/ui/EmptyState'
import { ComboChart } from '../components/charts/ComboChart'
import { ScheduleReportModal } from '../components/reports/ScheduleReportModal'

const PERIOD_LABEL: Record<ReportItem['period'], string> = { daily: 'Hàng ngày', weekly: 'Hàng tuần', monthly: 'Hàng tháng' }
type RankMetric = 'prToday' | 'specificYield'

export function ReportsPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [reports, setReports] = useCollection('reports')
  const [modalOpen, setModalOpen] = useState(false)
  const [rankMetric, setRankMetric] = useState<RankMetric>('prToday')

  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const visibleReports = reports.filter((r) => r.siteId === 'all' || visibleSiteIds === 'all' || visibleSiteIds.includes(r.siteId))

  const budgetRanking = useMemo(() => {
    const year = 2026
    return sites
      .map((s) => {
        const entry = data.budgets.find((b) => b.siteId === s.id && b.type === 'production' && b.year === year)
        const actual = monthlyActualSeries(s, year, 'production').reduce((a, b) => a + b, 0)
        const budget = entry ? entry.monthlyValues.reduce((a, b) => a + b, 0) : 0
        const rate = budget > 0 ? Math.round((actual / budget) * 1000) / 10 : 0
        return { site: s, rate }
      })
      .sort((a, b) => b.rate - a.rate)
  }, [sites, data.budgets])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Phân tích & Báo cáo</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Xếp hạng (Leaderboard), benchmark hiệu suất giữa các site và quản lý báo cáo định kỳ.</p>
        </div>
        <GuardedButton permission="report.export" onClick={() => setModalOpen(true)}>
          + Tạo báo cáo
        </GuardedButton>
      </div>

      <Card title="Production Budget Completion Rate (Leaderboard)">
        {budgetRanking.length === 0 ? (
          <EmptyState icon="🏆" title="Không có dữ liệu ngân sách để xếp hạng" />
        ) : (
          <div className="space-y-2">
            {budgetRanking.map((r) => (
              <div key={r.site.id} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate text-sm text-gray-700 dark:text-ink-200">{r.site.name}</span>
                <div className="h-2.5 flex-1 rounded-full bg-gray-100 dark:bg-ink-800">
                  <div
                    className={`h-2.5 rounded-full ${r.rate >= 100 ? 'bg-emerald-500' : r.rate >= 75 ? 'bg-blue-500' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(100, r.rate)}%` }}
                  />
                </div>
                <span className="w-14 shrink-0 text-right text-sm font-medium text-gray-800 dark:text-ink-100">{r.rate}%</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card
        title="Performance Ranking"
        action={
          <div className="flex gap-2">
            <button
              onClick={() => setRankMetric('prToday')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${rankMetric === 'prToday' ? 'bg-brand-600 text-white' : 'border border-gray-200 dark:border-ink-700 text-gray-600 dark:text-ink-300'}`}
            >
              PR
            </button>
            <button
              onClick={() => setRankMetric('specificYield')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${rankMetric === 'specificYield' ? 'bg-brand-600 text-white' : 'border border-gray-200 dark:border-ink-700 text-gray-600 dark:text-ink-300'}`}
            >
              Yield
            </button>
          </div>
        }
      >
        <ComboChart
          categories={[...sites].sort((a, b) => b.kpis[rankMetric] - a.kpis[rankMetric]).map((s) => s.name)}
          bars={[{ name: rankMetric === 'prToday' ? 'PR (%)' : 'Specific Yield (kWh/kWp)', values: [...sites].sort((a, b) => b.kpis[rankMetric] - a.kpis[rankMetric]).map((s) => s.kpis[rankMetric]), colorKey: 'blue' }]}
          showLegend={false}
        />
      </Card>

      <Card title={`Benchmark hiệu suất (${sites.length} site trong phạm vi của bạn)`}>
        {sites.length === 0 ? (
          <EmptyState icon="📊" title="Không có site nào để so sánh" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Site</th>
                  <th className="py-2 pr-4 font-medium">Công suất</th>
                  <th className="py-2 pr-4 font-medium">Performance Ratio</th>
                  <th className="py-2 pr-4 font-medium">Specific Yield</th>
                  <th className="py-2 pr-4 font-medium">Availability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {[...sites]
                  .sort((a, b) => b.kpis.prToday - a.kpis.prToday)
                  .map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 pr-4 font-medium text-gray-800 dark:text-ink-100">{s.name}</td>
                      <td className="py-2 pr-4 text-gray-500 dark:text-ink-400">{(s.capacityKwp / 1000).toLocaleString('vi-VN')} MWp</td>
                      <td className="py-2 pr-4">
                        <Badge color={s.kpis.prToday >= 75 ? 'green' : s.kpis.prToday >= 60 ? 'amber' : 'red'}>
                          {s.kpis.prToday || '—'}%
                        </Badge>
                      </td>
                      <td className="py-2 pr-4 text-gray-500 dark:text-ink-400">{s.kpis.specificYield || '—'} kWh/kWp</td>
                      <td className="py-2 pr-4 text-gray-500 dark:text-ink-400">{s.kpis.availability || '—'}%</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="Báo cáo định kỳ" className="!p-0">
        {visibleReports.length === 0 ? (
          <EmptyState icon="📄" title="Chưa có báo cáo nào được lên lịch" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Tên báo cáo</th>
                  <th className="px-5 py-3 font-medium">Phạm vi</th>
                  <th className="px-5 py-3 font-medium">Tần suất</th>
                  <th className="px-5 py-3 font-medium">Chạy lần cuối</th>
                  <th className="px-5 py-3 font-medium">Trạng thái</th>
                  <th className="px-5 py-3 font-medium">Người nhận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {visibleReports.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{r.name}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.siteId === 'all' ? 'Toàn danh mục' : (siteById(r.siteId)?.name ?? r.siteId)}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{PERIOD_LABEL[r.period]}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.lastRun}</td>
                    <td className="px-5 py-3">
                      <Badge color={r.scheduled ? 'green' : 'gray'}>{r.scheduled ? 'Đã lên lịch' : 'Thủ công'}</Badge>
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.recipients.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ScheduleReportModal open={modalOpen} onClose={() => setModalOpen(false)} sites={sites} onCreate={(r) => setReports((prev) => [r, ...prev])} />
    </div>
  )
}
