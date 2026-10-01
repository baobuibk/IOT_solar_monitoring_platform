import { usePlatformData } from '../state/usePlatformData'
import { useAuth } from '../context/AuthContext'
import { KpiCard } from '../components/dashboard/KpiCard'
import { SiteCard } from '../components/dashboard/SiteCard'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

const STATUS_LABEL: Record<string, string> = {
  healthy: 'Hoạt động tốt',
  warning: 'Có cảnh báo',
  critical: 'Nghiêm trọng',
  commissioning: 'Commissioning',
}
const STATUS_COLOR: Record<string, string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
  commissioning: 'bg-blue-500',
}

export function DashboardPage() {
  const data = usePlatformData()
  const { visibleSiteIds, role } = useAuth()
  const isOwner = role === 'site_owner'
  const sites = data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id))

  const totalCapacity = sites.reduce((sum, s) => sum + s.capacityKwp, 0)
  const totalPower = sites.reduce((sum, s) => sum + s.kpis.currentPowerKw, 0)
  const activeAlarms = data.alarms.filter((a) => sites.some((s) => s.id === a.siteId) && a.status === 'active').length
  const avgPr = sites.length
    ? Math.round((sites.reduce((sum, s) => sum + s.kpis.prToday, 0) / sites.length) * 10) / 10
    : 0

  const statusCounts = sites.reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">{isOwner ? 'Site của tôi' : 'Fleet Dashboard'}</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">
          {isOwner
            ? 'Tổng quan các site bạn sở hữu.'
            : 'Tổng quan toàn bộ site trong phạm vi được phân quyền, cập nhật gần thời gian thực.'}
        </p>
      </div>

      {sites.length === 0 ? (
        <Card>
          <EmptyState icon="🏭" title="Chưa có site nào trong phạm vi của bạn" />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <KpiCard icon="🏭" label="Số site" value={sites.length} hint={`Tổng ${(totalCapacity / 1000).toLocaleString('vi-VN')} MWp lắp đặt`} />
            <KpiCard icon="⚡" label="Công suất hiện tại" value={(totalPower / 1000).toLocaleString('vi-VN')} unit="MW" />
            <KpiCard icon="📐" label="Performance Ratio TB" value={avgPr || '—'} unit="%" />
            <KpiCard icon="🚨" label="Cảnh báo đang mở" value={activeAlarms} hint={activeAlarms > 0 ? 'Cần xử lý' : 'Ổn định'} />
          </div>

          {!isOwner && (
            <Card title="Phân bố trạng thái site (thay thế cho bản đồ GIS)">
              <div className="space-y-2">
                {Object.entries(statusCounts).map(([status, count]) => (
                  <div key={status} className="flex items-center gap-3">
                    <span className="w-36 shrink-0 text-sm text-gray-600 dark:text-ink-300">{STATUS_LABEL[status]}</span>
                    <div className="h-2.5 flex-1 rounded-full bg-gray-100 dark:bg-ink-800">
                      <div
                        className={`h-2.5 rounded-full ${STATUS_COLOR[status]}`}
                        style={{ width: `${(count / sites.length) * 100}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-sm font-medium text-gray-700 dark:text-ink-200">{count}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-gray-400 dark:text-ink-500">
                🗺️ Placeholder cho bản đồ GIS thật (vị trí site theo toạ độ) — xem{' '}
                <code className="rounded bg-gray-100 dark:bg-ink-800 px-1">features/site-device-management.md</code>.
              </p>
            </Card>
          )}

          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-700 dark:text-ink-200">Danh sách site ({sites.length})</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sites.map((site) => (
                <SiteCard key={site.id} site={site} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
