import { siteById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { Fragment, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import type { Alarm, AlarmCategory, AlarmSeverity, AlarmStatus } from '../types'
import { Card } from '../components/ui/Card'
import { AlarmCategoryBadge, AlarmStatusBadge, SeverityBadge } from '../components/ui/DomainBadges'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterGroup } from '../components/ui/FilterGroup'
import { AlarmDetailModal } from '../components/alarms/AlarmDetailModal'

const SEVERITIES: (AlarmSeverity | 'all')[] = ['all', 'critical', 'major', 'minor', 'warning']
const STATUSES: (AlarmStatus | 'all')[] = ['all', 'active', 'acknowledged', 'resolved']
const STATUS_LABEL: Record<string, string> = { all: 'Tất cả', active: 'Đang mở', acknowledged: 'Đã xác nhận', resolved: 'Đã xử lý' }
const CATEGORIES: (AlarmCategory | 'all')[] = ['all', 'device', 'performance', 'facility']
const CATEGORY_LABEL: Record<string, string> = { all: 'Tất cả', device: 'Device Alarm', performance: 'Performance Alarm', facility: 'Facility Alarm' }
type AggregateBy = 'none' | 'site' | 'severity' | 'category'
const AGGREGATE_OPTIONS: AggregateBy[] = ['none', 'site', 'severity', 'category']
const AGGREGATE_LABEL: Record<AggregateBy, string> = { none: 'Không gộp nhóm', site: 'Theo Site', severity: 'Theo mức độ', category: 'Theo loại' }

export function AlarmsPage() {
  usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [alarms, setAlarms] = useCollection('alarms')
  const [severityFilter, setSeverityFilter] = useState<AlarmSeverity | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<AlarmStatus | 'all'>('all')
  const [categoryFilter, setCategoryFilter] = useState<AlarmCategory | 'all'>('all')
  const [aggregateBy, setAggregateBy] = useState<AggregateBy>('none')
  const [selected, setSelected] = useState<Alarm | null>(null)

  const filtered = useMemo(
    () =>
      alarms
        .filter((a) => visibleSiteIds === 'all' || visibleSiteIds.includes(a.siteId))
        .filter((a) => severityFilter === 'all' || a.severity === severityFilter)
        .filter((a) => statusFilter === 'all' || a.status === statusFilter)
        .filter((a) => categoryFilter === 'all' || a.category === categoryFilter)
        .sort((a, b) => new Date(b.raisedAt).getTime() - new Date(a.raisedAt).getTime()),
    [alarms, visibleSiteIds, severityFilter, statusFilter, categoryFilter],
  )

  const groups = useMemo(() => {
    if (aggregateBy === 'none') return [{ key: 'all', label: '', rows: filtered }]
    const keyOf = (a: Alarm) =>
      aggregateBy === 'site' ? (siteById(a.siteId)?.name ?? a.siteId) : aggregateBy === 'severity' ? a.severity : (a.category ?? 'Chưa phân loại')
    const map = new Map<string, Alarm[]>()
    for (const a of filtered) {
      const k = keyOf(a)
      map.set(k, [...(map.get(k) ?? []), a])
    }
    return Array.from(map.entries()).map(([key, rows]) => ({ key, label: key, rows }))
  }, [filtered, aggregateBy])

  function updateAlarm(id: string, patch: Partial<Alarm>) {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev))
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Cảnh báo (Alarms)</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">Danh sách cảnh báo trong phạm vi site bạn được phân quyền xem.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <FilterGroup<AlarmSeverity | 'all'>
          label="Mức độ"
          options={SEVERITIES}
          value={severityFilter}
          onChange={setSeverityFilter}
          labelFor={(v) => (v === 'all' ? 'Tất cả' : v)}
        />
        <FilterGroup<AlarmStatus | 'all'>
          label="Trạng thái"
          options={STATUSES}
          value={statusFilter}
          onChange={setStatusFilter}
          labelFor={(v) => STATUS_LABEL[v]}
        />
        <FilterGroup<AlarmCategory | 'all'>
          label="Loại"
          options={CATEGORIES}
          value={categoryFilter}
          onChange={setCategoryFilter}
          labelFor={(v) => CATEGORY_LABEL[v]}
        />
        <FilterGroup<AggregateBy> label="Aggregate By" options={AGGREGATE_OPTIONS} value={aggregateBy} onChange={setAggregateBy} labelFor={(v) => AGGREGATE_LABEL[v]} />
      </div>

      <Card className="!p-0">
        {filtered.length === 0 ? (
          <EmptyState icon="✅" title="Không có cảnh báo nào khớp bộ lọc" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Mức độ</th>
                  <th className="px-5 py-3 font-medium">Loại</th>
                  <th className="px-5 py-3 font-medium">Cảnh báo</th>
                  <th className="px-5 py-3 font-medium">Site / Asset</th>
                  <th className="px-5 py-3 font-medium">Trạng thái</th>
                  <th className="px-5 py-3 font-medium">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {groups.map((group) => (
                  <Fragment key={group.key}>
                    {group.label && (
                      <tr key={`h-${group.key}`} className="bg-gray-50 dark:bg-ink-950">
                        <td colSpan={6} className="px-5 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-ink-400">
                          {group.label} · {group.rows.length}
                        </td>
                      </tr>
                    )}
                    {group.rows.map((alarm) => (
                      <tr key={alarm.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-ink-800" onClick={() => setSelected(alarm)}>
                        <td className="px-5 py-3">
                          <SeverityBadge severity={alarm.severity} />
                        </td>
                        <td className="px-5 py-3">{alarm.category ? <AlarmCategoryBadge category={alarm.category} /> : '—'}</td>
                        <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{alarm.title}</td>
                        <td className="px-5 py-3 text-gray-500 dark:text-ink-400">
                          {siteById(alarm.siteId)?.name} · {alarm.assetName}
                        </td>
                        <td className="px-5 py-3">
                          <AlarmStatusBadge status={alarm.status} />
                        </td>
                        <td className="px-5 py-3 text-gray-400 dark:text-ink-500">{new Date(alarm.raisedAt).toLocaleString('vi-VN')}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AlarmDetailModal
        alarm={selected}
        onClose={() => setSelected(null)}
        onAcknowledge={(id) => updateAlarm(id, { status: 'acknowledged' })}
        onResolve={(id) => updateAlarm(id, { status: 'resolved' })}
        onCreateWorkOrder={(id) => updateAlarm(id, { workOrderId: `wo-new-${Date.now()}` })}
      />
    </div>
  )
}
