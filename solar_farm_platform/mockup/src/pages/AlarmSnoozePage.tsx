import { siteById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { MOCK_NOW } from '../data/mockData'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Tabs } from '../components/ui/Tabs'
import { EmptyState } from '../components/ui/EmptyState'
import { GuardedButton } from '../components/ui/GuardedButton'
import { SnoozeRuleModal } from '../components/alarms/SnoozeRuleModal'

export function AlarmSnoozePage() {
  const data = usePlatformData()
  const { visibleSiteIds, persona } = useAuth()
  const [rules, setRules] = useCollection('snoozeRules')
  const [tab, setTab] = useState<'valid' | 'invalid'>('valid')
  const [modalOpen, setModalOpen] = useState(false)

  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const now = new Date(MOCK_NOW).getTime()

  const scoped = useMemo(() => rules.filter((r) => visibleSiteIds === 'all' || visibleSiteIds.includes(r.siteId)), [rules, visibleSiteIds])
  const valid = scoped.filter((r) => new Date(r.to).getTime() >= now)
  const invalid = scoped.filter((r) => new Date(r.to).getTime() < now)
  const rows = tab === 'valid' ? valid : invalid

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Tạm ẩn cảnh báo (Alarm Snooze)</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Tạm ẩn alarm có kiểm soát trong thời gian bảo trì đã lên lịch trước, luôn ghi lại lý do.</p>
        </div>
        <GuardedButton permission="alarmsnooze.manage" onClick={() => setModalOpen(true)}>
          + Tạo rule
        </GuardedButton>
      </div>

      <Tabs
        tabs={[
          { key: 'valid', label: `Valid Rules (${valid.length})` },
          { key: 'invalid', label: `Invalid Rules (${invalid.length})` },
        ]}
        active={tab}
        onChange={(k) => setTab(k as 'valid' | 'invalid')}
      />

      <Card className="!p-0">
        {rows.length === 0 ? (
          <EmptyState icon="🔕" title={tab === 'valid' ? 'Không có rule nào đang hiệu lực' : 'Chưa có rule nào hết hạn'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Site</th>
                  <th className="px-5 py-3 font-medium">Thiết bị</th>
                  <th className="px-5 py-3 font-medium">Lý do</th>
                  <th className="px-5 py-3 font-medium">Hiệu lực</th>
                  <th className="px-5 py-3 font-medium">Người tạo</th>
                  <th className="px-5 py-3 font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{siteById(r.siteId)?.name ?? r.siteId}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.assetName ?? 'Toàn site'}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.reason}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">
                      {new Date(r.from).toLocaleString('vi-VN')} → {new Date(r.to).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.createdBy}</td>
                    <td className="px-5 py-3">
                      <Badge color={tab === 'valid' ? 'green' : 'gray'}>{tab === 'valid' ? 'Đang hiệu lực' : 'Đã hết hạn'}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <SnoozeRuleModal open={modalOpen} onClose={() => setModalOpen(false)} sites={sites} createdBy={persona.name} onCreate={(rule) => setRules((prev) => [rule, ...prev])} />
    </div>
  )
}
