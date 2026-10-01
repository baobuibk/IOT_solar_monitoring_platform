import { userById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { SiteStatus } from '../types'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SiteStatusBadge } from '../components/ui/DomainBadges'
import { GuardedButton } from '../components/ui/GuardedButton'
import { AddSiteWizard } from '../components/sites/AddSiteWizard'

function names(ids: string[]): string {
  if (ids.length === 0) return '—'
  return ids.map((id) => userById(id)?.name ?? id).join(', ')
}

const STATUS_TABS: (SiteStatus | 'all')[] = ['all', 'healthy', 'warning', 'critical', 'commissioning']
const STATUS_TAB_LABEL: Record<SiteStatus | 'all', string> = {
  all: 'Tất cả',
  healthy: 'Bình thường',
  warning: 'Có cảnh báo',
  critical: 'Nghiêm trọng',
  commissioning: 'Commissioning',
}

export function SitesPage() {
  usePlatformData()
  const { visibleSiteIds } = useAuth()
  const [sites, setSites] = useCollection('sites')
  const [wizardOpen, setWizardOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<SiteStatus | 'all'>('all')

  const inScope = sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))
  const visible = useMemo(() => (statusFilter === 'all' ? inScope : inScope.filter((s) => s.status === statusFilter)), [inScope, statusFilter])
  const counts = useMemo(() => {
    const c: Record<SiteStatus | 'all', number> = { all: inScope.length, healthy: 0, warning: 0, critical: 0, commissioning: 0 }
    for (const s of inScope) c[s.status]++
    return c
  }, [inScope])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Site & Thiết bị</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Quản lý site, khởi tạo commissioning và bàn giao cho Site Owner/Site Technician.</p>
        </div>
        <GuardedButton permission="site.create" onClick={() => setWizardOpen(true)}>
          + Thêm Site
        </GuardedButton>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              statusFilter === s ? 'bg-brand-600 text-white' : 'border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-gray-600 dark:text-ink-300 hover:bg-gray-50 dark:hover:bg-ink-800'
            }`}
          >
            {STATUS_TAB_LABEL[s]} {counts[s]}
          </button>
        ))}
      </div>

      <Card className="!p-0">
        {visible.length === 0 ? (
          <EmptyState icon="🏭" title="Không có site nào khớp bộ lọc" />
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
              <tr>
                <th className="px-5 py-3 font-medium">Site</th>
                <th className="px-5 py-3 font-medium">Khu vực</th>
                <th className="px-5 py-3 font-medium">Công suất</th>
                <th className="px-5 py-3 font-medium">Ngày lắp đặt</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
                <th className="px-5 py-3 font-medium">Installer</th>
                <th className="px-5 py-3 font-medium">Technician</th>
                <th className="px-5 py-3 font-medium">Site Owner</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
              {visible.map((site) => (
                <tr key={site.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-ink-50">{site.name}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{site.region}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{(site.capacityKwp / 1000).toLocaleString('vi-VN')} MWp</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{site.installDate}</td>
                  <td className="px-5 py-3">
                    <SiteStatusBadge status={site.status} />
                  </td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{site.installerId ? (userById(site.installerId)?.name ?? '—') : '—'}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{names(site.technicianIds)}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{names(site.ownerIds)}</td>
                  <td className="px-5 py-3 text-right">
                    <Link to={`/sites/${site.id}`} className="font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300">
                      Xem →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </Card>

      <AddSiteWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreate={(site) => setSites((prev) => [site, ...prev])}
      />
    </div>
  )
}
