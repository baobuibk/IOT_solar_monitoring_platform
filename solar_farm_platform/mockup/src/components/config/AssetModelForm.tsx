import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { DRIVERS } from '../../data/mockData'
import type { AssetModel, AssetModelMetric, AssetType } from '../../types'

const ASSET_TYPES: AssetType[] = ['inverter', 'weather_station', 'meter', 'bess', 'inverter_group', 'combiner_box', 'string']

export function AssetModelForm({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (model: AssetModel) => void
}) {
  const [name, setName] = useState('')
  const [vendor, setVendor] = useState('')
  const [type, setType] = useState<AssetType>('inverter')
  const [driverId, setDriverId] = useState(DRIVERS[0].id)
  const [metrics, setMetrics] = useState<AssetModelMetric[]>([{ key: 'ac_power', label: 'Công suất AC', unit: 'kW' }])

  function reset() {
    setName('')
    setVendor('')
    setType('inverter')
    setDriverId(DRIVERS[0].id)
    setMetrics([{ key: 'ac_power', label: 'Công suất AC', unit: 'kW' }])
  }

  function updateMetric(index: number, patch: Partial<AssetModelMetric>) {
    setMetrics((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)))
  }

  function addMetric() {
    setMetrics((prev) => [...prev, { key: '', label: '', unit: '' }])
  }

  function removeMetric(index: number) {
    setMetrics((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSubmit() {
    onCreate({
      id: `am-new-${Date.now()}`,
      name: name || 'Asset Model chưa đặt tên',
      type,
      vendor: vendor || '—',
      driverId,
      metrics: metrics.filter((m) => m.key),
      defaultAlarmRules: [],
      status: 'draft',
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Tạo Asset Model mới trong Model Registry (Draft)"
      width="max-w-2xl"
      footer={
        <>
          <button
            onClick={() => {
              reset()
              onClose()
            }}
            className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800"
          >
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo Draft
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên Asset Model</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="vd. Inverter — Sungrow SG250HX" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Hãng sản xuất</span>
            <input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="vd. Sungrow" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Loại Asset</span>
            <select value={type} onChange={(e) => setType(e.target.value as AssetType)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Driver</span>
            <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.protocol})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-ink-400">Metric / Data point</span>
            <button onClick={addMetric} className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300">
              + Thêm metric
            </button>
          </div>
          <div className="space-y-2">
            {metrics.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={m.key}
                  onChange={(e) => updateMetric(i, { key: e.target.value })}
                  placeholder="key (vd. ac_power)"
                  className="w-1/3 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs"
                />
                <input
                  value={m.label}
                  onChange={(e) => updateMetric(i, { label: e.target.value })}
                  placeholder="Nhãn hiển thị"
                  className="flex-1 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs"
                />
                <input
                  value={m.unit}
                  onChange={(e) => updateMetric(i, { unit: e.target.value })}
                  placeholder="Đơn vị"
                  className="w-20 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs"
                />
                <button onClick={() => removeMetric(i)} className="text-gray-400 dark:text-ink-500 hover:text-red-600">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <p className="rounded-lg bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
          Model mới luôn bắt đầu ở trạng thái <strong>Draft</strong> trong Model Registry — chưa thể chọn khi tạo Asset ở
          site thật. Cần chạy <strong>Sandbox Test</strong> đạt rồi Admin mới publish sang production được.
        </p>
      </div>
    </Modal>
  )
}
