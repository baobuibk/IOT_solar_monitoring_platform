import { userById } from '../state/platformStore'
import { usePlatformData, useCollection } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Alarm, Asset, Site, SiteDiagram, ZoneConfig } from '../types'
import { Card } from '../components/ui/Card'
import { KpiCard } from '../components/dashboard/KpiCard'
import { Tabs } from '../components/ui/Tabs'
import { SiteStatusBadge, SeverityBadge, AlarmStatusBadge, RoleBadge } from '../components/ui/DomainBadges'
import { GuardedButton } from '../components/ui/GuardedButton'
import { AssetTree } from '../components/assets/AssetTree'
import { DeviceListPanel } from '../components/assets/DeviceListPanel'
import { TopologyPanel } from '../components/assets/TopologyPanel'
import { AvailabilityPanel } from '../components/assets/AvailabilityPanel'
import { AddAssetModal } from '../components/sites/AddAssetModal'
import { AssignPersonModal } from '../components/users/AssignPersonModal'
import { AlarmDetailModal } from '../components/alarms/AlarmDetailModal'
import { SiteGatewaysPanel } from '../components/gateways/SiteGatewaysPanel'
import { SiteDiagramEditor } from '../components/diagram/SiteDiagramEditor'
import { ZonePrPanel } from '../components/zones/ZonePrPanel'
import { EmptyState } from '../components/ui/EmptyState'
import { ComboChart } from '../components/charts/ComboChart'
import { hourlyPowerCurve, inverterProductionShares } from '../lib/mockSeries'

export function SiteDetailPage() {
  usePlatformData()
  const { siteId = '' } = useParams()
  const { canSeeSite } = useAuth()
  const [sites, setSites] = useCollection('sites')
  const [assets, setAssets] = useCollection('assets')
  const [gateways, setGateways] = useCollection('gateways')
  const [bindings, setBindings] = useCollection('bindings')
  const [diagrams, setDiagrams] = useCollection('diagrams')
  const [alarms, setAlarms] = useCollection('alarms')
  const [tab, setTab] = useState('overview')
  const [assetModalOpen, setAssetModalOpen] = useState(false)
  const [inviteOwnerOpen, setInviteOwnerOpen] = useState(false)
  const [assignTechOpen, setAssignTechOpen] = useState(false)
  const [selectedAlarm, setSelectedAlarm] = useState<Alarm | null>(null)

  const site = sites.find((s) => s.id === siteId)

  const siteAssets = useMemo(() => assets.filter((a) => a.siteId === siteId), [assets, siteId])
  const siteAlarms = useMemo(
    () => alarms.filter((a) => a.siteId === siteId).sort((a, b) => new Date(b.raisedAt).getTime() - new Date(a.raisedAt).getTime()),
    [alarms, siteId],
  )

  if (!site) return <EmptyState icon="🤷" title="Không tìm thấy site" />
  if (!canSeeSite(siteId)) return <Navigate to="/dashboard" replace />

  const allOwnerIds = site.ownerIds
  const allTechnicianIds = site.technicianIds

  function updateAlarm(id: string, patch: Partial<Alarm>) {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
    setSelectedAlarm((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev))
  }

  function updateZoneConfig(zoneId: string, config: ZoneConfig) {
    setAssets((prev) => prev.map((a) => (a.id === zoneId ? { ...a, zoneConfig: config } : a)))
  }

  const siteDiagram: SiteDiagram = diagrams.find((d) => d.siteId === siteId) ?? { siteId, nodes: [], edges: [] }

  function updateDiagram(next: SiteDiagram) {
    setDiagrams((prev) => (prev.some((d) => d.siteId === siteId) ? prev.map((d) => (d.siteId === siteId ? next : d)) : [...prev, next]))
  }

  return (
    <div className="space-y-5">
      <div>
        <Link to="/sites" className="text-xs font-medium text-gray-400 dark:text-ink-500 hover:text-gray-600 dark:hover:text-ink-300">
          ← Quay lại danh sách Site
        </Link>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">{site.name}</h1>
            <SiteStatusBadge status={site.status} />
          </div>
          <GuardedButton permission="device.provision" onClick={() => setAssetModalOpen(true)}>
            + Thêm Asset/Device
          </GuardedButton>
        </div>
        <p className="text-sm text-gray-500 dark:text-ink-400">{site.address}</p>
        <p className="text-sm text-gray-500 dark:text-ink-400">
          {site.region} · {(site.capacityKwp / 1000).toLocaleString('vi-VN')} MWp lắp đặt · Lắp đặt từ {site.installDate} · Vận hành thương mại từ {site.commissionedAt}
        </p>
        <p className="text-xs text-gray-400 dark:text-ink-500">
          Toạ độ: {site.coordinates.lat.toFixed(4)}, {site.coordinates.lng.toFixed(4)}
        </p>
      </div>

      <Tabs
        tabs={[
          { key: 'overview', label: 'Tổng quan (Site KPI)' },
          { key: 'assets', label: `Sơ đồ thiết bị (${siteAssets.length})` },
          { key: 'devices', label: 'Danh sách thiết bị' },
          { key: 'topology', label: 'Chẩn đoán String' },
          { key: 'availability', label: 'Availability' },
          { key: 'diagram', label: `Sơ đồ đơn tuyến (${siteDiagram.nodes.length})` },
          { key: 'gateways', label: `Gateway & Kết nối (${gateways.filter((g) => g.siteId === siteId).length})` },
          { key: 'energy', label: `Năng lượng & PR (${siteAssets.filter((a) => a.type === 'inverter_group').length})` },
          { key: 'alarms', label: `Cảnh báo (${siteAlarms.filter((a) => a.status === 'active').length})` },
          { key: 'users', label: 'Người dùng của site' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <KpiCard icon="⚡" label="Công suất hiện tại" value={(site.kpis.currentPowerKw / 1000).toLocaleString('vi-VN')} unit="MW" />
            <KpiCard icon="🔆" label="Sản lượng hôm nay" value={site.kpis.todayEnergyKwh.toLocaleString('vi-VN')} unit="kWh" />
            <KpiCard icon="📐" label="Performance Ratio" value={site.kpis.prToday || '—'} unit="%" />
            <KpiCard icon="📈" label="Specific Yield" value={site.kpis.specificYield || '—'} unit="kWh/kWp" />
            <KpiCard icon="✅" label="Availability" value={site.kpis.availability || '—'} unit="%" />
            <KpiCard icon="🏭" label="Công suất lắp đặt" value={(site.capacityKwp / 1000).toLocaleString('vi-VN')} unit="MWp" />
          </div>

          <Card title="Production & Irradiation (hôm nay)">
            <SiteOverviewChart site={site} />
          </Card>

          <Card title="Inverter Ranking (theo Sản lượng ước tính)" className="!p-0">
            <InverterRankingTable assets={siteAssets} />
          </Card>
        </div>
      )}

      {tab === 'assets' && (
        <Card title="Cây phân cấp Asset (Site → Inverter Group → Inverter → Combiner Box → String)">
          <AssetTree assets={siteAssets} />
        </Card>
      )}

      {tab === 'devices' && <DeviceListPanel assets={siteAssets} />}

      {tab === 'topology' && <TopologyPanel assets={siteAssets} />}

      {tab === 'availability' && <AvailabilityPanel site={site} />}

      {tab === 'diagram' && (
        <Card title="Sơ đồ đơn tuyến (Single-line diagram)">
          <SiteDiagramEditor assets={siteAssets} diagram={siteDiagram} onChange={updateDiagram} />
        </Card>
      )}

      {tab === 'gateways' && (
        <SiteGatewaysPanel site={site} assets={siteAssets} setAssets={setAssets} gateways={gateways} setGateways={setGateways} bindings={bindings} setBindings={setBindings} />
      )}

      {tab === 'energy' && <ZonePrPanel assets={siteAssets} onUpdateZoneConfig={updateZoneConfig} />}

      {tab === 'alarms' && (
        <Card className="!p-0">
          {siteAlarms.length === 0 ? (
            <EmptyState icon="✅" title="Site này chưa có cảnh báo nào" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Mức độ</th>
                    <th className="px-5 py-3 font-medium">Cảnh báo</th>
                    <th className="px-5 py-3 font-medium">Trạng thái</th>
                    <th className="px-5 py-3 font-medium">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                  {siteAlarms.map((alarm) => (
                    <tr key={alarm.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-ink-800" onClick={() => setSelectedAlarm(alarm)}>
                      <td className="px-5 py-3">
                        <SeverityBadge severity={alarm.severity} />
                      </td>
                      <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">
                        {alarm.title}
                        <span className="ml-2 text-xs font-normal text-gray-400 dark:text-ink-500">{alarm.assetName}</span>
                      </td>
                      <td className="px-5 py-3">
                        <AlarmStatusBadge status={alarm.status} />
                      </td>
                      <td className="px-5 py-3 text-gray-400 dark:text-ink-500">{new Date(alarm.raisedAt).toLocaleString('vi-VN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'users' && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card
            title="Installer"
            action={<span className="text-xs text-gray-400 dark:text-ink-500">Khởi tạo & commissioning</span>}
          >
            <PersonRow userId={site.installerId} role="installer" />
          </Card>
          <Card
            title="Site Technician"
            action={
              <GuardedButton permission="technician.assign" variant="secondary" onClick={() => setAssignTechOpen(true)}>
                + Gán
              </GuardedButton>
            }
          >
            {allTechnicianIds.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-ink-500">Chưa gán kỹ thuật viên phụ trách.</p>
            ) : (
              <div className="space-y-2">
                {allTechnicianIds.map((id) => (
                  <PersonRow key={id} userId={id} role="site_technician" />
                ))}
              </div>
            )}
          </Card>
          <Card
            title="Site Owner"
            action={
              <GuardedButton permission="user.invite_owner" variant="secondary" onClick={() => setInviteOwnerOpen(true)}>
                + Mời
              </GuardedButton>
            }
          >
            {allOwnerIds.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-ink-500">Site chưa bàn giao cho Site Owner nào.</p>
            ) : (
              <div className="space-y-2">
                {allOwnerIds.map((id) => (
                  <PersonRow key={id} userId={id} role="site_owner" />
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      <AddAssetModal
        open={assetModalOpen}
        onClose={() => setAssetModalOpen(false)}
        siteId={siteId}
        existingAssets={siteAssets}
        onAdd={(asset) => setAssets((prev) => [...prev, asset])}
      />

      <AssignPersonModal
        open={inviteOwnerOpen}
        onClose={() => setInviteOwnerOpen(false)}
        title="Mời Site Owner cho site này"
        role="site_owner"
        allowInviteNew={{ emailLabel: 'Email của Site Owner' }}
        onAssign={(id) => setSites((prev) => prev.map((s) => s.id === siteId ? { ...s, ownerIds: [...new Set([...s.ownerIds, id])] } : s))}
      />

      <AssignPersonModal
        open={assignTechOpen}
        onClose={() => setAssignTechOpen(false)}
        title="Gán Site Technician phụ trách site này"
        role="site_technician"
        onAssign={(id) => setSites((prev) => prev.map((s) => s.id === siteId ? { ...s, technicianIds: [...new Set([...s.technicianIds, id])] } : s))}
      />

      <AlarmDetailModal
        alarm={selectedAlarm}
        onClose={() => setSelectedAlarm(null)}
        onAcknowledge={(id) => updateAlarm(id, { status: 'acknowledged' })}
        onResolve={(id) => updateAlarm(id, { status: 'resolved' })}
        onCreateWorkOrder={(id) => updateAlarm(id, { workOrderId: `wo-new-${Date.now()}` })}
      />
    </div>
  )
}

function SiteOverviewChart({ site }: { site: Site }) {
  usePlatformData()
  const points = hourlyPowerCurve(site, '2026-09-15')
  return (
    <ComboChart
      categories={points.map((p) => `${p.hour}h`)}
      bars={[{ name: 'Production (kWh)', values: points.map((p) => p.productionKwh), colorKey: 'blue' }]}
      lines={[{ name: 'Irradiance (W/m²)', values: points.map((p) => p.irradianceWm2), colorKey: 'amber', axis: 'right' }]}
    />
  )
}

function InverterRankingTable({ assets }: { assets: Asset[] }) {
  const data = usePlatformData()
  const inverters = assets.filter((a) => a.type === 'inverter')
  if (inverters.length === 0) return <EmptyState icon="🔌" title="Site chưa có inverter nào" />

  const site = data.sites.find((s) => s.id === inverters[0].siteId)
  const productions = inverterProductionShares(
    inverters.map((i) => i.id),
    site?.kpis.todayEnergyKwh ?? 0,
  )
  const ranked = inverters
    .map((inv, i) => ({ inv, production: productions[i] }))
    .sort((a, b) => b.production - a.production)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
          <tr>
            <th className="px-5 py-3 font-medium">#</th>
            <th className="px-5 py-3 font-medium">Inverter</th>
            <th className="px-5 py-3 font-medium">Production (kWh)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
          {ranked.map((r, i) => (
            <tr key={r.inv.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
              <td className="px-5 py-3 text-gray-400 dark:text-ink-500">{i + 1}</td>
              <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{r.inv.name}</td>
              <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{r.production.toLocaleString('vi-VN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PersonRow({ userId, role }: { userId: string | null; role: 'installer' | 'site_technician' | 'site_owner' }) {
  usePlatformData()
  if (!userId) return <p className="text-sm text-gray-400 dark:text-ink-500">Chưa gán.</p>
  const isInvited = userId.startsWith('invited:')
  const user = isInvited ? null : userById(userId)
  const label = isInvited ? userId.replace('invited:', '') : (user?.name ?? userId)

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 dark:border-ink-800 px-3 py-2">
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-ink-100">{label}</p>
        {user && <p className="text-xs text-gray-400 dark:text-ink-500">{user.email}</p>}
        {isInvited && <p className="text-xs text-amber-600">Đang chờ nhận lời mời</p>}
      </div>
      <RoleBadge role={role} />
    </div>
  )
}
