import { usePlatformData } from '../../state/usePlatformData'
import { useState, type Dispatch, type SetStateAction } from 'react'
import type { Asset, Gateway, ModbusBinding, Site } from '../../types'
import { unboundAssetsForSite } from '../../lib/gatewayConfig'
import { seedMetricsForAsset } from '../../lib/liveData'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { GuardedButton } from '../ui/GuardedButton'
import { EmptyState } from '../ui/EmptyState'
import { AddGatewayModal } from './AddGatewayModal'
import { AddInterfaceModal } from './AddInterfaceModal'
import { BindDeviceModal } from './BindDeviceModal'
import { GatewayConfigModal } from './GatewayConfigModal'
import { LiveDataModal } from './LiveDataModal'

const GATEWAY_STATUS: Record<Gateway['status'], { label: string; color: 'green' | 'gray' | 'amber' }> = {
  online: { label: 'Online', color: 'green' },
  offline: { label: 'Offline', color: 'gray' },
  pending: { label: 'Chờ commissioning', color: 'amber' },
}

const CONFIG_STATUS: Record<Gateway['configStatus'], { label: string; color: 'green' | 'amber' | 'red' | 'blue' }> = {
  in_sync: { label: 'Đã đồng bộ', color: 'green' },
  pending_push: { label: 'Chưa đẩy cấu hình', color: 'amber' },
  applying: { label: 'Đang áp dụng...', color: 'blue' },
  failed: { label: 'Đẩy cấu hình thất bại', color: 'red' },
}

export function SiteGatewaysPanel({
  site,
  assets,
  setAssets,
  gateways,
  setGateways,
  bindings,
  setBindings,
}: {
  site: Site
  assets: Asset[]
  setAssets: Dispatch<SetStateAction<Asset[]>>
  gateways: Gateway[]
  setGateways: Dispatch<SetStateAction<Gateway[]>>
  bindings: ModbusBinding[]
  setBindings: Dispatch<SetStateAction<ModbusBinding[]>>
}) {
  const data = usePlatformData()
  const [addGatewayOpen, setAddGatewayOpen] = useState(false)
  const [addInterfaceFor, setAddInterfaceFor] = useState<string | null>(null)
  const [bindTarget, setBindTarget] = useState<{ gatewayId: string; interfaceId: string; interfaceName: string } | null>(null)
  const [configGateway, setConfigGateway] = useState<Gateway | null>(null)
  const [liveDataGateway, setLiveDataGateway] = useState<Gateway | null>(null)

  const siteGateways = gateways.filter((g) => g.siteId === site.id)
  const unbound = unboundAssetsForSite(assets, bindings, site.id)

  function handlePush(gatewayId: string) {
    setGateways((prev) =>
      prev.map((g) => (g.id === gatewayId ? { ...g, configStatus: 'in_sync', configVersion: g.configVersion + 1, status: 'online', lastSeenAt: new Date().toISOString() } : g)),
    )
    // Gateway vừa báo in_sync → thiết bị vừa gán vào topology bắt đầu có dữ liệu thật
    // (mô phỏng), để tab "Dữ liệu trực tiếp" có gì đó cho Installer xác nhận ngay.
    const boundAssetIds = new Set(bindings.filter((b) => b.gatewayId === gatewayId).map((b) => b.assetId))
    setAssets((prev) => prev.map((a) => (boundAssetIds.has(a.id) && a.status === 'offline' ? { ...a, status: 'online', metrics: seedMetricsForAsset(a) } : a)))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-800 dark:text-ink-100">Gateway & Kết nối Modbus</h3>
          <p className="text-xs text-gray-400 dark:text-ink-500">Một site có thể có nhiều Gateway; mỗi Gateway có 1+ interface Modbus (RS485/TCP) để đọc dữ liệu từ thiết bị.</p>
        </div>
        <GuardedButton permission="device.provision" onClick={() => setAddGatewayOpen(true)}>
          + Thêm Gateway
        </GuardedButton>
      </div>

      {unbound.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          <span>⚠️</span>
          <span>
            Còn <strong>{unbound.length}</strong> thiết bị chưa được gán vào Gateway/Interface nào:{' '}
            {unbound.map((a) => a.name).join(', ')}. Gán thiết bị vào 1 interface bên dưới để bắt đầu thu thập dữ liệu.
          </span>
        </div>
      )}

      {siteGateways.length === 0 ? (
        <Card>
          <EmptyState icon="📡" title="Site này chưa có Gateway nào" description="Thêm Gateway đầu tiên để bắt đầu kết nối thiết bị qua Modbus." />
        </Card>
      ) : (
        siteGateways.map((gw) => (
          <Card
            key={gw.id}
            title={
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800 dark:text-ink-100">{gw.name}</span>
                <Badge color={GATEWAY_STATUS[gw.status].color}>{GATEWAY_STATUS[gw.status].label}</Badge>
                <Badge color={CONFIG_STATUS[gw.configStatus].color}>{CONFIG_STATUS[gw.configStatus].label}</Badge>
              </div>
            }
            action={
              <div className="flex gap-2">
                <GuardedButton permission="device.provision" variant="secondary" onClick={() => setAddInterfaceFor(gw.id)}>
                  + Interface
                </GuardedButton>
                <GuardedButton permission="device.provision" onClick={() => setConfigGateway(gw)}>
                  ⚙️ Cấu hình JSON
                </GuardedButton>
                <button
                  onClick={() => setLiveDataGateway(gw)}
                  disabled={gw.status !== 'online'}
                  title={gw.status !== 'online' ? 'Gateway cần ở trạng thái online (đã đẩy cấu hình) mới có dữ liệu để xem' : undefined}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 px-3.5 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 transition hover:bg-gray-50 dark:hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  📶 Dữ liệu trực tiếp
                </button>
              </div>
            }
          >
            <p className="mb-3 text-xs text-gray-400 dark:text-ink-500">
              {gw.model} · S/N {gw.serialNumber} · configVersion {gw.configVersion} · lần cuối online:{' '}
              {gw.lastSeenAt === '—' ? '—' : new Date(gw.lastSeenAt).toLocaleString('vi-VN')}
            </p>

            <div className="space-y-3">
              {gw.interfaces.map((iface) => {
                const ifaceBindings = bindings.filter((b) => b.gatewayId === gw.id && b.interfaceId === iface.id)
                return (
                  <div key={iface.id} className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-ink-200">{iface.name}</p>
                        <p className="text-xs text-gray-400 dark:text-ink-500">
                          {iface.type === 'modbus_rtu'
                            ? `RS485 · ${iface.rtu?.port} · ${iface.rtu?.baudRate} baud, ${iface.rtu?.parity}${iface.rtu?.dataBits}${iface.rtu?.stopBits}`
                            : `Modbus TCP · ${iface.tcp?.host}:${iface.tcp?.port}`}
                        </p>
                      </div>
                      <GuardedButton
                        permission="device.provision"
                        variant="secondary"
                        onClick={() => setBindTarget({ gatewayId: gw.id, interfaceId: iface.id, interfaceName: iface.name })}
                      >
                        + Gán thiết bị
                      </GuardedButton>
                    </div>

                    {ifaceBindings.length === 0 ? (
                      <p className="mt-2 text-xs text-gray-400 dark:text-ink-500">Chưa có thiết bị nào gán vào interface này.</p>
                    ) : (
                      <table className="mt-2 w-full text-left text-xs">
                        <thead className="text-gray-400 dark:text-ink-500">
                          <tr>
                            <th className="py-1 pr-3 font-medium">Thiết bị</th>
                            <th className="py-1 pr-3 font-medium">Unit ID</th>
                            <th className="py-1 pr-3 font-medium">Asset Model</th>
                            <th className="py-1 pr-3 font-medium">Chu kỳ đọc</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                          {ifaceBindings
                            .sort((a, b) => a.unitId - b.unitId)
                            .map((b) => {
                              const asset = assets.find((a) => a.id === b.assetId)
                              const model = asset ? data.assetModels.find((m) => m.id === asset.assetModelId) : undefined
                              return (
                                <tr key={b.id}>
                                  <td className="py-1.5 pr-3 font-medium text-gray-700 dark:text-ink-200">{asset?.name ?? b.assetId}</td>
                                  <td className="py-1.5 pr-3 text-gray-500 dark:text-ink-400">{b.unitId}</td>
                                  <td className="py-1.5 pr-3 text-gray-500 dark:text-ink-400">{model?.name ?? '—'}</td>
                                  <td className="py-1.5 pr-3 text-gray-500 dark:text-ink-400">{b.pollIntervalSec}s</td>
                                </tr>
                              )
                            })}
                        </tbody>
                      </table>
                    )}
                  </div>
                )
              })}
            </div>
          </Card>
        ))
      )}

      <AddGatewayModal open={addGatewayOpen} onClose={() => setAddGatewayOpen(false)} siteId={site.id} onCreate={(gw) => setGateways((prev) => [...prev, gw])} />

      <AddInterfaceModal
        open={!!addInterfaceFor}
        onClose={() => setAddInterfaceFor(null)}
        onCreate={(iface) => {
          setGateways((prev) => prev.map((g) => (g.id === addInterfaceFor ? { ...g, interfaces: [...g.interfaces, iface] } : g)))
        }}
      />

      <BindDeviceModal
        open={!!bindTarget}
        onClose={() => setBindTarget(null)}
        gatewayId={bindTarget?.gatewayId ?? ''}
        interfaceId={bindTarget?.interfaceId ?? ''}
        interfaceName={bindTarget?.interfaceName ?? ''}
        candidateAssets={unbound}
        existingBindingsOnInterface={bindings.filter((b) => b.gatewayId === bindTarget?.gatewayId && b.interfaceId === bindTarget?.interfaceId)}
        onBind={(binding) => setBindings((prev) => [...prev, binding])}
      />

      <GatewayConfigModal
        open={!!configGateway}
        onClose={() => setConfigGateway(null)}
        gateway={configGateway}
        bindings={bindings}
        assets={assets}
        site={site}
        onPush={handlePush}
      />

      <LiveDataModal open={!!liveDataGateway} onClose={() => setLiveDataGateway(null)} gateway={liveDataGateway} bindings={bindings} assets={assets} />
    </div>
  )
}
