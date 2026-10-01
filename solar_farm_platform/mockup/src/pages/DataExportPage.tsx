import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import type { ExportScope } from '../types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { GuardedButton } from '../components/ui/GuardedButton'
import { FilterGroup } from '../components/ui/FilterGroup'
import { ExportTaskModal } from '../components/reports/ExportTaskModal'

const SCOPE_LABEL: Record<ExportScope, string> = { site: 'Site', inverter: 'Inverter', weather_station: 'Weather Station', meter: 'Energy Meter' }
const SCOPES: (ExportScope | 'all')[] = ['all', 'site', 'inverter', 'weather_station', 'meter']

export function DataExportPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [tasks, setTasks] = useCollection('exportTasks')
  const [scopeFilter, setScopeFilter] = useState<ExportScope | 'all'>('all')
  const [modalOpen, setModalOpen] = useState(false)

  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const scoped = useMemo(
    () => tasks.filter((t) => visibleSiteIds === 'all' || visibleSiteIds.includes(t.siteId)).filter((t) => scopeFilter === 'all' || t.scope === scopeFilter),
    [tasks, visibleSiteIds, scopeFilter],
  )

  const counts = useMemo(() => {
    const withinScope = tasks.filter((t) => visibleSiteIds === 'all' || visibleSiteIds.includes(t.siteId))
    return {
      all: withinScope.length,
      site: withinScope.filter((t) => t.scope === 'site').length,
      inverter: withinScope.filter((t) => t.scope === 'inverter').length,
      weather_station: withinScope.filter((t) => t.scope === 'weather_station').length,
      meter: withinScope.filter((t) => t.scope === 'meter').length,
    }
  }, [tasks, visibleSiteIds])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Xuất dữ liệu (Data Export)</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Trung tâm tác vụ xuất dữ liệu thô theo site/thiết bị/khoảng thời gian, tách khỏi báo cáo định kỳ.</p>
        </div>
        <GuardedButton permission="dataexport.create" onClick={() => setModalOpen(true)}>
          + New Export Task
        </GuardedButton>
      </div>

      <FilterGroup<ExportScope | 'all'>
        label={`Phạm vi (Total ${counts.all})`}
        options={SCOPES}
        value={scopeFilter}
        onChange={setScopeFilter}
        labelFor={(v) => (v === 'all' ? `Total (${counts.all})` : `${SCOPE_LABEL[v]} (${counts[v]})`)}
      />

      {scoped.length === 0 ? (
        <Card>
          <EmptyState icon="📦" title="Chưa có tác vụ xuất dữ liệu nào" />
        </Card>
      ) : (
        <div className="space-y-3">
          {scoped
            .slice()
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((t) => (
              <Card key={t.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-400 dark:text-ink-500">
                      {new Date(t.createdAt).toLocaleString('vi-VN')} · {t.mode === 'merged' ? 'Gộp file' : 'Tách riêng từng file'} ·{' '}
                      {t.downloadCount} lượt tải
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-ink-50">{t.siteName}</p>
                    <p className="text-xs text-gray-400 dark:text-ink-500">Số thiết bị: {t.deviceNames.length}</p>
                    <p className="text-xs text-gray-500 dark:text-ink-400">Thiết bị: {t.deviceNames.join(', ')}</p>
                    {t.tags.length > 0 && <p className="text-xs text-gray-500 dark:text-ink-400">Tags: {t.tags.join(', ')}</p>}
                    <p className="text-xs text-gray-400 dark:text-ink-500">
                      Khoảng thời gian: {t.dateFrom} → {t.dateTo}
                    </p>
                    {t.expired && <p className="mt-1 text-xs text-amber-600">Liên kết tải đã hết hạn.</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge color="green">Success</Badge>
                    <Badge color="gray">{SCOPE_LABEL[t.scope]}</Badge>
                  </div>
                </div>
              </Card>
            ))}
        </div>
      )}

      <ExportTaskModal open={modalOpen} onClose={() => setModalOpen(false)} sites={sites} onCreate={(task) => setTasks((prev) => [task, ...prev])} />
    </div>
  )
}
