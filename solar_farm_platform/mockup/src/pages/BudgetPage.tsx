import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isAllowed } from '../data/permissions'
import { monthlyActualSeries } from '../lib/mockSeries'
import type { BudgetType } from '../types'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { ComboChart } from '../components/charts/ComboChart'

const MONTH_LABELS = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12']
const URL_TO_TYPE: Record<string, BudgetType> = { production: 'production', 'grid-inject': 'grid_inject', insolation: 'insolation' }
const TYPE_META: Record<BudgetType, { title: string; unit: string }> = {
  production: { title: 'Ngân sách Sản lượng (Budget Production)', unit: 'kWh' },
  grid_inject: { title: 'Ngân sách Phát lên lưới (Budget Grid-inject)', unit: 'kWh' },
  insolation: { title: 'Ngân sách Bức xạ (Budget Insolation)', unit: 'kWh/m²' },
}

export function BudgetPage() {
  const data = usePlatformData()
  const { type: typeParam = '' } = useParams()
  const type = URL_TO_TYPE[typeParam]
  const { visibleSiteIds, role, persona } = useAuth()
  const [entries, setEntries] = useCollection('budgets')
  const [year, setYear] = useState(2026)

  const sites = useMemo(() => data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id)), [visibleSiteIds, data.sites])
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const site = sites.find((s) => s.id === siteId) ?? sites[0]
  const canEdit = isAllowed(role, 'budget.manage')

  if (!type) return <Navigate to="/reports" replace />
  if (sites.length === 0) {
    return (
      <Card>
        <EmptyState icon="💰" title="Không có site nào trong phạm vi của bạn" />
      </Card>
    )
  }

  const entry = entries.find((e) => e.siteId === siteId && e.type === type && e.year === year)
  const actual = site ? monthlyActualSeries(site, year, type) : Array(12).fill(0)
  const meta = TYPE_META[type]

  function updateMonth(monthIndex: number, value: number) {
    if (!canEdit || !entry) return
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entry.id
          ? { ...e, monthlyValues: e.monthlyValues.map((v, i) => (i === monthIndex ? value : v)), updatedBy: persona.name, updatedAt: '2026-09-15' }
          : e,
      ),
    )
  }

  const completionRate = entry ? entry.monthlyValues.map((budget, i) => (budget > 0 ? Math.round((actual[i] / budget) * 1000) / 10 : 0)) : Array(12).fill(0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">{meta.title}</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Nhập ngân sách theo tháng/năm, so sánh với thực tế và tỉ lệ hoàn thành — nguồn dữ liệu cho bảng Xếp hạng ở Phân tích & Báo cáo.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm">
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm">
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
          </select>
        </div>
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-dashed border-gray-300 dark:border-ink-600 bg-gray-50 dark:bg-ink-950 px-4 py-2 text-xs text-gray-500 dark:text-ink-400">
          🔒 Chỉ Admin có quyền chỉnh sửa ngân sách — bạn đang xem ở chế độ chỉ đọc.
        </div>
      )}

      {!entry ? (
        <Card>
          <EmptyState icon="💰" title="Chưa có dữ liệu ngân sách cho site/năm này" />
        </Card>
      ) : (
        <>
          <Card title={`So sánh Budget vs Actual — ${site?.name} (${year})`}>
            <ComboChart
              categories={MONTH_LABELS}
              bars={[
                { name: `Budget (${meta.unit})`, values: entry.monthlyValues, colorKey: 'gray' },
                { name: `Actual (${meta.unit})`, values: actual, colorKey: 'blue' },
              ]}
              lines={[{ name: 'Completion Rate (%)', values: completionRate, colorKey: 'green', axis: 'right' }]}
              formatRight={(v) => `${v}%`}
            />
          </Card>

          <Card title="Bảng nhập ngân sách theo tháng" className="!p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                  <tr>
                    {MONTH_LABELS.map((m) => (
                      <th key={m} className="px-3 py-3 font-medium">
                        {m}
                      </th>
                    ))}
                    <th className="px-3 py-3 font-medium">Cập nhật</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {entry.monthlyValues.map((v, i) => (
                      <td key={i} className="px-3 py-2">
                        <input
                          type="number"
                          value={v}
                          disabled={!canEdit}
                          onChange={(e) => updateMonth(i, Number(e.target.value))}
                          className="w-24 rounded-lg border border-gray-300 dark:border-ink-600 px-2 py-1.5 text-sm disabled:bg-gray-50 dark:disabled:bg-ink-950 disabled:text-gray-400 dark:disabled:text-ink-500"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2 text-xs text-gray-400 dark:text-ink-500">
                      {entry.updatedBy}
                      <br />
                      {entry.updatedAt}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
