import { usePlatformData } from '../../state/usePlatformData'
import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { DRIVERS } from '../../data/mockData'
import type { Asset } from '../../types'

export function AddAssetModal({
  open,
  onClose,
  siteId,
  existingAssets,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  siteId: string
  existingAssets: Asset[]
  onAdd: (asset: Asset) => void
}) {
  const data = usePlatformData()
  // Core Platform (nơi commissioning thiết bị thật) chỉ được chọn Asset Model đã "published" —
  // model đang draft/deprecated trong Model Registry không xuất hiện ở đây.
  const publishedModels = data.assetModels.filter((m) => m.status === 'published')

  const [assetModelId, setAssetModelId] = useState(publishedModels[0]?.id ?? '')
  const [parentId, setParentId] = useState<string>('')
  const [name, setName] = useState('')

  const model = publishedModels.find((m) => m.id === assetModelId)
  const driver = model ? DRIVERS.find((d) => d.id === model.driverId) : undefined

  function reset() {
    setAssetModelId(publishedModels[0]?.id ?? '')
    setParentId('')
    setName('')
  }

  function handleSubmit() {
    if (!model) return
    const asset: Asset = {
      id: `a-new-${Date.now()}`,
      siteId,
      parentId: parentId || null,
      assetModelId,
      type: model.type,
      name: name || `${model.name} (chưa đặt tên)`,
      status: 'offline',
      metrics: [],
    }
    onAdd(asset)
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
      title="Thêm Asset / Device mới"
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
          <button
            onClick={handleSubmit}
            disabled={!model}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tạo Asset
          </button>
        </>
      }
    >
      {publishedModels.length === 0 || !model ? (
        <p className="py-6 text-center text-sm text-gray-400 dark:text-ink-500">
          Chưa có Asset Model nào được publish trong Model Registry. Vào trang <strong>Model Registry</strong> để tạo, chạy
          Sandbox Test và publish trước khi commissioning thiết bị thật.
        </p>
      ) : (
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Asset Model (loại thiết bị)</span>
            <select
              value={assetModelId}
              onChange={(e) => setAssetModelId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm"
            >
              {publishedModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            {driver && (
              <p className="mt-1 text-xs text-gray-400 dark:text-ink-500">
                Driver: {driver.name} · {driver.protocol} — tự động gán theo Asset Model, không cần cấu hình lại.
              </p>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Asset cha (tuỳ chọn, để trống nếu là gốc)</span>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm"
            >
              <option value="">— Không có (cấp gốc của site) —</option>
              {existingAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên hiển thị</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`vd. ${model.name.split(' — ')[0]} #01`}
              className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2 text-sm"
            />
          </label>

          <div className="rounded-lg bg-gray-50 dark:bg-ink-950 p-3 text-xs text-gray-500 dark:text-ink-400">
            <p className="font-medium text-gray-600 dark:text-ink-300">Metric sẽ thu thập theo Asset Model:</p>
            <p className="mt-1">{model.metrics.map((m) => `${m.label} (${m.unit})`).join(' · ')}</p>
          </div>
        </div>
      )}
    </Modal>
  )
}
