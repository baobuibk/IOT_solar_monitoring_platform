import { siteById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import type { AlarmSubscription } from '../types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { GuardedButton } from '../components/ui/GuardedButton'
import { AlarmCategoryBadge, SeverityBadge } from '../components/ui/DomainBadges'
import { SubscriptionModal } from '../components/alarms/SubscriptionModal'

const CHANNEL_LABEL: Record<string, string> = { sms: 'SMS', email_summary: 'Email tóm tắt', email_detail: 'Email chi tiết' }

export function AlarmSubscriptionPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [subs, setSubs] = useCollection('subscriptions')
  const [modalOpen, setModalOpen] = useState(false)

  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const visible = subs.filter((s) => s.siteIds === 'all' || visibleSiteIds === 'all' || s.siteIds.some((id) => visibleSiteIds.includes(id)))

  function scopeLabel(sub: AlarmSubscription): string {
    if (sub.siteIds === 'all') return 'Toàn danh mục'
    return sub.siteIds.map((id) => siteById(id)?.name ?? id).join(', ')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Đăng ký nhận cảnh báo (Alarm Subscription)</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Mỗi người có thể tự đăng ký nhiều "hồ sơ nhận tin" khác nhau theo site/loại/mức độ, khác cấu hình kênh mặc định toàn tenant.</p>
        </div>
        <GuardedButton permission="alarmsubscription.manage" onClick={() => setModalOpen(true)}>
          + Đăng ký mới
        </GuardedButton>
      </div>

      <Card className="!p-0">
        {visible.length === 0 ? (
          <EmptyState icon="🔔" title="Chưa có đăng ký nhận cảnh báo nào" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Tên</th>
                  <th className="px-5 py-3 font-medium">Phạm vi</th>
                  <th className="px-5 py-3 font-medium">Loại</th>
                  <th className="px-5 py-3 font-medium">Mức độ</th>
                  <th className="px-5 py-3 font-medium">Kênh</th>
                  <th className="px-5 py-3 font-medium">Người nhận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {visible.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{sub.name}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{scopeLabel(sub)}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {sub.alarmCategories.map((c) => (
                          <AlarmCategoryBadge key={c} category={c} />
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {sub.severities.map((s) => (
                          <SeverityBadge key={s} severity={s} />
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {sub.channels.map((c) => (
                          <Badge key={c} color="gray">
                            {CHANNEL_LABEL[c]}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{sub.recipients.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <SubscriptionModal open={modalOpen} onClose={() => setModalOpen(false)} sites={sites} onCreate={(sub) => setSubs((prev) => [sub, ...prev])} />
    </div>
  )
}
