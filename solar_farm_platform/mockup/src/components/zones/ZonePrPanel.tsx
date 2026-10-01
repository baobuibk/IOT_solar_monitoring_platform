import { useMemo, useState } from 'react'
import type { Asset, ZoneConfig } from '../../types'
import { computeSitePr, computeZonePr, siteTotalEnergyKwh } from '../../lib/prCalculation'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { KpiCard } from '../dashboard/KpiCard'
import { GuardedButton } from '../ui/GuardedButton'
import { EmptyState } from '../ui/EmptyState'
import { ZoneConfigModal } from './ZoneConfigModal'

export function ZonePrPanel({
  assets,
  onUpdateZoneConfig,
}: {
  assets: Asset[]
  onUpdateZoneConfig: (zoneId: string, config: ZoneConfig) => void
}) {
  const [editingZone, setEditingZone] = useState<Asset | null>(null)

  const zones = assets.filter((a) => a.type === 'inverter_group')
  const meters = assets.filter((a) => a.type === 'meter')
  const weatherStations = assets.filter((a) => a.type === 'weather_station')

  const zoneResults = useMemo(() => zones.map((z) => computeZonePr(z, assets)), [zones, assets])
  const sitePr = computeSitePr(zoneResults)
  const totalEnergy = siteTotalEnergyKwh(assets)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <KpiCard icon="🔌" label="Tổng sản lượng hôm nay" value={totalEnergy.toLocaleString('vi-VN')} unit="kWh" hint={`Cộng dồn từ ${meters.length} power meter`} />
        <KpiCard icon="📐" label="PR toàn site (weighted)" value={sitePr ?? '—'} unit="%" hint={sitePr === null ? 'Chưa đủ zone được cấu hình' : `Từ ${zoneResults.filter((r) => r.configured).length}/${zones.length} zone`} />
        <KpiCard icon="🌤️" label="Weather Station" value={weatherStations.length} hint="Số trạm khí tượng tại site" />
      </div>

      <Card title="Cấu hình theo Zone (Inverter Group / Block)">
        {zones.length === 0 ? (
          <EmptyState icon="🗂️" title="Site chưa có Zone (Inverter Group) nào" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Zone</th>
                  <th className="py-2 pr-4 font-medium">Power Meter đã gán</th>
                  <th className="py-2 pr-4 font-medium">Weather Station</th>
                  <th className="py-2 pr-4 font-medium">Sản lượng thực tế</th>
                  <th className="py-2 pr-4 font-medium">PR</th>
                  <th className="py-2 pr-4 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {zoneResults.map((r) => (
                  <tr key={r.zone.id}>
                    <td className="py-2.5 pr-4 font-medium text-gray-800 dark:text-ink-100">{r.zone.name}</td>
                    <td className="py-2.5 pr-4 text-gray-500 dark:text-ink-400">
                      {r.meterNames.length > 0 ? r.meterNames.join(' + ') : <span className="text-amber-600">Chưa gán</span>}
                    </td>
                    <td className="py-2.5 pr-4 text-gray-500 dark:text-ink-400">{r.weatherStationName ?? <span className="text-amber-600">Chưa gán</span>}</td>
                    <td className="py-2.5 pr-4 text-gray-500 dark:text-ink-400">{r.actualEnergyKwh > 0 ? `${r.actualEnergyKwh.toLocaleString('vi-VN')} kWh` : '—'}</td>
                    <td className="py-2.5 pr-4">
                      {r.prPercent === null ? (
                        <Badge color="amber">Chưa cấu hình</Badge>
                      ) : (
                        <Badge color={r.prPercent >= 75 ? 'green' : r.prPercent >= 60 ? 'amber' : 'red'}>{r.prPercent}%</Badge>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 text-right">
                      <GuardedButton permission="device.provision" variant="secondary" onClick={() => setEditingZone(r.zone)}>
                        ⚙️ Cấu hình
                      </GuardedButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-gray-400 dark:text-ink-500">
          Công thức: PR = Sản lượng thực tế (kWh) ÷ [Công suất zone (kWp) × Reference Yield]. Reference Yield lấy từ
          metric "Bức xạ tích luỹ hôm nay" (kWh/m²) của Weather Station được gán — tương đương "giờ nắng chuẩn hoá".
        </p>
      </Card>

      <ZoneConfigModal
        open={!!editingZone}
        onClose={() => setEditingZone(null)}
        zone={editingZone}
        meterOptions={meters}
        weatherStationOptions={weatherStations}
        onSave={onUpdateZoneConfig}
      />
    </div>
  )
}
