import { usePlatformData } from '../../state/usePlatformData'
import { Link } from 'react-router-dom'
import type { Site } from '../../types'
import { SiteStatusBadge } from '../ui/DomainBadges'

export function SiteCard({ site }: { site: Site }) {
  const data = usePlatformData()
  const activeAlarms = data.alarms.filter((a) => a.siteId === site.id && a.status === 'active').length

  return (
    <Link
      to={`/sites/${site.id}`}
      className="block rounded-xl border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-ink-50">{site.name}</p>
          <p className="text-xs text-gray-400 dark:text-ink-500">{site.region}</p>
        </div>
        <SiteStatusBadge status={site.status} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-400 dark:text-ink-500">Công suất lắp đặt</p>
          <p className="font-medium text-gray-800 dark:text-ink-100">{(site.capacityKwp / 1000).toLocaleString('vi-VN')} MWp</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 dark:text-ink-500">Công suất hiện tại</p>
          <p className="font-medium text-gray-800 dark:text-ink-100">{(site.kpis.currentPowerKw / 1000).toLocaleString('vi-VN')} MW</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 dark:text-ink-500">Performance Ratio</p>
          <p className="font-medium text-gray-800 dark:text-ink-100">{site.kpis.prToday || '—'}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 dark:text-ink-500">Cảnh báo đang mở</p>
          <p className={`font-medium ${activeAlarms > 0 ? 'text-red-600' : 'text-gray-800 dark:text-ink-100'}`}>{activeAlarms}</p>
        </div>
      </div>
    </Link>
  )
}
