import { usePlatformData } from '../../state/usePlatformData'
import { useState } from 'react'
import type { Asset, AssetType } from '../../types'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Tabs } from '../ui/Tabs'

const SCOPE_TABS: { key: AssetType; label: string }[] = [
  { key: 'inverter', label: 'Inverter' },
  { key: 'meter', label: 'Meter' },
  { key: 'weather_station', label: 'Weather Station' },
]

const STATUS_LABEL: Record<Asset['status'], string> = { online: 'Online', offline: 'Offline', fault: 'Fault' }
const STATUS_COLOR: Record<Asset['status'], string> = { online: 'text-emerald-600', offline: 'text-gray-400 dark:text-ink-500', fault: 'text-red-600' }

/** Bảng trạng thái sống theo loại thiết bị — bổ sung góc nhìn dạng bảng cho AssetTree (dạng cây). */
export function DeviceListPanel({ assets }: { assets: Asset[] }) {
  const data = usePlatformData()
  const [scope, setScope] = useState<AssetType>('inverter')
  const rows = assets.filter((a) => a.type === scope)

  return (
    <Card title="Danh sách thiết bị (Device List)" className="!p-0">
      <div className="px-5 pt-4">
        <Tabs tabs={SCOPE_TABS.map((t) => ({ key: t.key, label: `${t.label} (${assets.filter((a) => a.type === t.key).length})` }))} active={scope} onChange={(k) => setScope(k as AssetType)} />
      </div>
      {rows.length === 0 ? (
        <div className="p-5">
          <EmptyState icon="📋" title="Site chưa có thiết bị loại này" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
              <tr>
                <th className="px-5 py-3 font-medium">Tên thiết bị</th>
                <th className="px-5 py-3 font-medium">Model</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
                {rows[0]?.metrics.map((m) => (
                  <th key={m.key} className="px-5 py-3 font-medium">
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
              {rows.map((a) => {
                const model = data.assetModels.find((m) => m.id === a.assetModelId)
                return (
                  <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{a.name}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{model?.name ?? '—'}</td>
                    <td className={`px-5 py-3 font-medium ${STATUS_COLOR[a.status]}`}>{STATUS_LABEL[a.status]}</td>
                    {a.metrics.map((m) => (
                      <td key={m.key} className="px-5 py-3 text-gray-500 dark:text-ink-400">
                        {m.value} {m.unit}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
