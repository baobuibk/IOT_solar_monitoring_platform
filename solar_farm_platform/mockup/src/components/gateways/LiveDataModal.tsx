import { useEffect, useMemo, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Badge } from '../ui/Badge'
import type { Asset, Gateway, ModbusBinding } from '../../types'
import { connectionStateForPoll, jitteredValue, lastLivePollCount, seedMetricsForAsset, type LiveConnectionState } from '../../lib/liveData'

const CONNECTION_BADGE: Record<LiveConnectionState, { label: string; color: 'green' | 'amber' | 'red' }> = {
  live: { label: 'Đang nhận dữ liệu', color: 'green' },
  stale: { label: 'Gói tin bị rớt', color: 'amber' },
  no_data: { label: 'Không có dữ liệu', color: 'red' },
}

/**
 * Cho Installer xem "dữ liệu trực tiếp" của mọi thiết bị đã gán vào 1 Gateway, ngay sau khi
 * đẩy cấu hình xuống — mục đích duy nhất là xác nhận đấu nối Modbus đúng (Unit ID, dây RS485)
 * trước khi bàn giao site, không phải dashboard vận hành lâu dài (xem Bước 5b trong
 * docs/user-stories/site-installation-detailed.md). Dữ liệu ở đây được MÔ PHỎNG hoàn toàn ở
 * phía client (dao động quanh giá trị mock) — không có kết nối MQTT/Modbus thật.
 */
export function LiveDataModal({
  open,
  onClose,
  gateway,
  bindings,
  assets,
}: {
  open: boolean
  onClose: () => void
  gateway: Gateway | null
  bindings: ModbusBinding[]
  assets: Asset[]
}) {
  const [openedAt, setOpenedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!open) return
    setOpenedAt(Date.now())
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [open, gateway?.id])

  const gatewayBindings = useMemo(() => {
    if (!gateway) return []
    return gateway.interfaces.flatMap((iface) =>
      bindings
        .filter((b) => b.gatewayId === gateway.id && b.interfaceId === iface.id)
        .sort((a, b) => a.unitId - b.unitId)
        .map((binding) => ({ binding, iface })),
    )
  }, [gateway, bindings])

  if (!gateway) return null

  const gatewayIsOnline = gateway.status === 'online'
  const elapsedMs = Math.max(0, now - openedAt)

  const rows = gatewayBindings
    .map(({ binding, iface }, index) => {
      const asset = assets.find((a) => a.id === binding.assetId)
      if (!asset) return null
      const pollMs = binding.pollIntervalSec * 1000
      const pollCount = gatewayIsOnline ? Math.floor(elapsedMs / pollMs) : 0
      const msSinceLastPoll = elapsedMs - pollCount * pollMs
      const connection: LiveConnectionState = gatewayIsOnline ? connectionStateForPoll(asset.status, pollCount) : 'no_data'
      const valuePollCount = lastLivePollCount(pollCount, connection)
      const metrics = seedMetricsForAsset(asset)
      return { binding, iface, asset, connection, msSinceLastPoll, valuePollCount, metrics, index }
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)

  const liveCount = rows.filter((r) => r.connection === 'live').length

  return (
    <Modal open={open} onClose={onClose} title={`Dữ liệu trực tiếp — ${gateway.name}`} width="max-w-2xl">
      <div className="space-y-4">
        {!gatewayIsOnline ? (
          <div className="rounded-lg border border-gray-200 dark:border-ink-700 bg-gray-50 dark:bg-ink-950 p-4 text-sm text-gray-500 dark:text-ink-400">
            Gateway chưa <strong>online</strong> (trạng thái hiện tại: {gateway.status}) — chưa có dữ liệu để xem. Đẩy cấu hình xuống Gateway trước (nút ⚙️ Cấu hình JSON), rồi quay lại đây để xác nhận kết nối.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-ink-700 bg-gray-50 dark:bg-ink-950 px-3 py-2">
              <p className="text-xs text-gray-500 dark:text-ink-400">
                Mô phỏng dữ liệu polling theo đúng chu kỳ đọc (poll interval) của từng thiết bị — dùng để xác nhận đấu nối Modbus đúng trước khi bàn giao site.
              </p>
              {rows.length > 0 && (
                <Badge color={liveCount === rows.length ? 'green' : liveCount === 0 ? 'red' : 'amber'}>
                  {liveCount}/{rows.length} thiết bị đang nhận dữ liệu
                </Badge>
              )}
            </div>

            {rows.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-ink-500">Gateway này chưa có thiết bị nào được gán vào interface.</p>
            ) : (
              <div className="space-y-3">
                {rows.map((row) => (
                  <div key={row.binding.id} className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-ink-100">
                          {row.asset.name}{' '}
                          <span className="font-normal text-gray-400 dark:text-ink-500">
                            · Unit ID {row.binding.unitId} · {row.iface.name}
                          </span>
                        </p>
                        <p className="text-xs text-gray-400 dark:text-ink-500">
                          {row.connection === 'no_data'
                            ? 'Chưa từng nhận dữ liệu — kiểm tra nguồn điện/đấu dây RS485 và Unit ID của thiết bị.'
                            : row.connection === 'live'
                              ? `Cập nhật ${Math.floor(row.msSinceLastPoll / 1000)}s trước · chu kỳ đọc ${row.binding.pollIntervalSec}s`
                              : 'Gói tin gần nhất bị rớt, đang chờ chu kỳ đọc kế tiếp...'}
                        </p>
                      </div>
                      <Badge color={CONNECTION_BADGE[row.connection].color}>{CONNECTION_BADGE[row.connection].label}</Badge>
                    </div>

                    {row.metrics.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-4">
                        {row.metrics.map((metric, mIdx) => {
                          const value = row.connection === 'no_data' ? null : jitteredValue(metric.value, row.valuePollCount, row.index * 3 + mIdx)
                          return (
                            <div key={metric.key}>
                              <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-ink-500">{metric.label}</p>
                              <p className="text-sm font-semibold text-gray-800 dark:text-ink-100">
                                {value === null ? '—' : value.toLocaleString('vi-VN')}{' '}
                                <span className="text-xs font-normal text-gray-400 dark:text-ink-500">{metric.unit}</span>
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
