import { siteById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import type { Alarm, AlarmCategory, AlarmSeverity } from '../types'
import { Card } from '../components/ui/Card'
import { AlarmCategoryBadge, AlarmStatusBadge, SeverityBadge } from '../components/ui/DomainBadges'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterGroup } from '../components/ui/FilterGroup'
import { AlarmDetailModal } from '../components/alarms/AlarmDetailModal'

const SEVERITIES: (AlarmSeverity | 'all')[] = ['all', 'critical', 'major', 'minor', 'warning']
const CATEGORIES: (AlarmCategory | 'all')[] = ['all', 'device', 'performance', 'facility']
const CATEGORY_LABEL: Record<string, string> = { all: 'Tất cả', device: 'Device Alarm', performance: 'Performance Alarm', facility: 'Facility Alarm' }
type AckFilter = 'all' | 'ack' | 'unack'
type StatusFilter = 'all' | 'active' | 'recovered'

export function AlarmLogPage() {
  usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [alarms, setAlarms] = useCollection('alarms')
  const [severity, setSeverity] = useState<AlarmSeverity | 'all'>('all')
  const [category, setCategory] = useState<AlarmCategory | 'all'>('all')
  const [ack, setAck] = useState<AckFilter>('all')
  const [alarmStatus, setAlarmStatus] = useState<StatusFilter>('all')
  const [from, setFrom] = useState('2026-01-01')
  const [to, setTo] = useState('2026-12-31')
  const [selected, setSelected] = useState<Alarm | null>(null)

  const filtered = useMemo(
    () =>
      alarms
        .filter((a) => visibleSiteIds === 'all' || visibleSiteIds.includes(a.siteId))
        .filter((a) => severity === 'all' || a.severity === severity)
        .filter((a) => category === 'all' || a.category === category)
        .filter((a) => ack === 'all' || (ack === 'unack' ? a.status === 'active' : a.status !== 'active'))
        .filter((a) => alarmStatus === 'all' || (alarmStatus === 'recovered' ? a.status === 'resolved' : a.status !== 'resolved'))
        .filter((a) => {
          const d = a.raisedAt.slice(0, 10)
          return d >= from && d <= to
        })
        .sort((a, b) => new Date(b.raisedAt).getTime() - new Date(a.raisedAt).getTime()),
    [alarms, visibleSiteIds, severity, category, ack, alarmStatus, from, to],
  )

  function updateAlarm(id: string, patch: Partial<Alarm>) {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev))
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Nhật ký cảnh báo (Alarm Log)</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">Lịch sử đầy đủ, lọc theo thời gian, mức độ, loại, trạng thái xác nhận và trạng thái xử lý.</p>
      </div>

      <Card title="Bộ lọc">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Từ ngày</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Đến ngày</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <div className="flex flex-wrap items-end gap-2">
            <FilterGroup<AlarmSeverity | 'all'> label="Severity" options={SEVERITIES} value={severity} onChange={setSeverity} labelFor={(v) => (v === 'all' ? 'Tất cả' : v)} />
          </div>
          <FilterGroup<AlarmCategory | 'all'> label="Category" options={CATEGORIES} value={category} onChange={setCategory} labelFor={(v) => CATEGORY_LABEL[v]} />
          <FilterGroup<AckFilter>
            label="ACK Status"
            options={['all', 'ack', 'unack']}
            value={ack}
            onChange={setAck}
            labelFor={(v) => ({ all: 'Tất cả', ack: 'Acknowledged', unack: 'Unacknowledged' })[v]}
          />
          <FilterGroup<StatusFilter>
            label="Alarm Status"
            options={['all', 'active', 'recovered']}
            value={alarmStatus}
            onChange={setAlarmStatus}
            labelFor={(v) => ({ all: 'Tất cả', active: 'Active', recovered: 'Recovered' })[v]}
          />
        </div>
      </Card>

      <Card className="!p-0" title={`Kết quả (${filtered.length})`}>
        {filtered.length === 0 ? (
          <EmptyState icon="📭" title="Không có cảnh báo nào khớp bộ lọc" />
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
                {filtered.map((a) => (
                  <tr key={a.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-ink-800" onClick={() => setSelected(a)}>
                    <td className="px-5 py-3">
                      <SeverityBadge severity={a.severity} />
                    </td>
                    <td className="px-5 py-3">{a.category ? <AlarmCategoryBadge category={a.category} /> : '—'}</td>
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{a.title}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">
                      {siteById(a.siteId)?.name} · {a.assetName}
                    </td>
                    <td className="px-5 py-3">
                      <AlarmStatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3 text-gray-400 dark:text-ink-500">{new Date(a.raisedAt).toLocaleString('vi-VN')}</td>
                  </tr>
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
