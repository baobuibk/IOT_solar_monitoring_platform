import { usePlatformData } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Site } from '../types'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { KpiCard } from '../components/dashboard/KpiCard'
import { SiteStatusBadge } from '../components/ui/DomainBadges'
import { FleetMap } from '../components/sites/FleetMap'

export function FleetMapPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const sites = useMemo(() => data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id)), [visibleSiteIds, data.sites])
  const regions = useMemo(() => ['all', ...Array.from(new Set(sites.map((s) => s.region)))], [sites])
  const [region, setRegion] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = region === 'all' ? sites : sites.filter((s) => s.region === region)
  const selected: Site | null = filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null
  const activeAlarms = selected ? data.alarms.filter((a) => a.siteId === selected.id && a.status === 'active').length : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Fleetview</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Bản đồ toàn danh mục theo toạ độ thật của site — chọn khu vực để thu hẹp, click 1 site để xem nhanh.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-1.5">
          <span className="text-xs font-medium text-gray-400 dark:text-ink-500">Khu vực</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="bg-transparent text-sm text-gray-700 dark:text-ink-200 focus:outline-none">
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === 'all' ? 'Toàn bộ' : r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon="🗺️" title="Không có site nào trong phạm vi/khu vực này" />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <Card className="!p-2">
            <FleetMap sites={filtered} selectedId={selected?.id} onSelect={(s) => setSelectedId(s.id)} />
          </Card>

          {selected && (
            <Card title={selected.name}>
              <div className="space-y-3">
                <SiteStatusBadge status={selected.status} />
                <p className="text-xs text-gray-400 dark:text-ink-500">{selected.address}</p>
                <div className="grid grid-cols-2 gap-3">
                  <KpiCard icon="⚡" label="Công suất hiện tại" value={(selected.kpis.currentPowerKw / 1000).toLocaleString('vi-VN')} unit="MW" />
                  <KpiCard icon="🔆" label="Sản lượng hôm nay" value={selected.kpis.todayEnergyKwh.toLocaleString('vi-VN')} unit="kWh" />
                  <KpiCard icon="📐" label="PR hôm nay" value={selected.kpis.prToday || '—'} unit="%" />
                  <KpiCard icon="🚨" label="Cảnh báo đang mở" value={activeAlarms} />
                </div>
                <Link
                  to={`/sites/${selected.id}`}
                  className="block rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-brand-700"
                >
                  Site View →
                </Link>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
