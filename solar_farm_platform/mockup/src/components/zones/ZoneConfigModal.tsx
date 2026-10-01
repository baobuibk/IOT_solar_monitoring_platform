import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import type { Asset, ZoneConfig } from '../../types'

export function ZoneConfigModal({
  open,
  onClose,
  zone,
  meterOptions,
  weatherStationOptions,
  onSave,
}: {
  open: boolean
  onClose: () => void
  zone: Asset | null
  meterOptions: Asset[]
  weatherStationOptions: Asset[]
  onSave: (zoneId: string, config: ZoneConfig) => void
}) {
  const [meterIds, setMeterIds] = useState<string[]>([])
  const [weatherStationId, setWeatherStationId] = useState<string>('')
  const [ratedCapacityKw, setRatedCapacityKw] = useState('')

  useEffect(() => {
    if (zone) {
      setMeterIds(zone.zoneConfig?.meterIds ?? [])
      setWeatherStationId(zone.zoneConfig?.weatherStationId ?? '')
      setRatedCapacityKw(zone.zoneConfig ? String(zone.zoneConfig.ratedCapacityKw) : '')
    }
  }, [zone])

  if (!zone) return null

  function toggleMeter(id: string) {
    setMeterIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]))
  }

  function handleSave() {
    onSave(zone!.id, {
      meterIds,
      weatherStationId: weatherStationId || null,
      ratedCapacityKw: Number(ratedCapacityKw) || 0,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Cấu hình tổng hợp năng lượng & PR — ${zone.name}`}
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSave} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Lưu cấu hình
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p className="text-xs text-gray-500 dark:text-ink-400">
          Zone này (Asset Model kiểu Inverter Group/Block) cần biết: (1) tổng năng lượng thực tế lấy từ những Power
          Meter nào — cộng dồn nếu có nhiều meter, và (2) Weather Station nào cung cấp bức xạ tham chiếu để tính PR.
        </p>

        <div>
          <p className="mb-1.5 text-xs font-medium text-gray-500 dark:text-ink-400">
            Power Meter đóng góp vào sản lượng zone này (chọn 1 hoặc nhiều — sẽ được <strong>cộng dồn</strong>)
          </p>
          {meterOptions.length === 0 ? (
            <p className="text-xs text-gray-400 dark:text-ink-500">Site chưa có Asset loại Meter nào — thêm ở tab "Sơ đồ thiết bị" trước.</p>
          ) : (
            <div className="space-y-1.5">
              {meterOptions.map((m) => (
                <label key={m.id} className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 px-3 py-2">
                  <input type="checkbox" checked={meterIds.includes(m.id)} onChange={() => toggleMeter(m.id)} />
                  <span className="font-medium text-gray-800 dark:text-ink-100">{m.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-gray-500 dark:text-ink-400">Weather Station tham chiếu để tính PR cho zone này</p>
          {weatherStationOptions.length === 0 ? (
            <p className="text-xs text-gray-400 dark:text-ink-500">Site chưa có Asset loại Weather Station nào.</p>
          ) : (
            <div className="space-y-1.5">
              {weatherStationOptions.map((ws) => (
                <label key={ws.id} className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 px-3 py-2">
                  <input type="radio" name="weatherStation" checked={weatherStationId === ws.id} onChange={() => setWeatherStationId(ws.id)} />
                  <span className="font-medium text-gray-800 dark:text-ink-100">{ws.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Công suất lắp đặt của zone (kWp)</span>
          <input
            type="number"
            value={ratedCapacityKw}
            onChange={(e) => setRatedCapacityKw(e.target.value)}
            placeholder="vd. 25000"
            className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2"
          />
          <span className="mt-1 block text-xs text-gray-400 dark:text-ink-500">Dùng để tính năng lượng lý thuyết: Công suất × Reference Yield (giờ nắng quy đổi từ bức xạ tích luỹ).</span>
        </label>
      </div>
    </Modal>
  )
}
