import { usePlatformData } from '../../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Modal } from '../ui/Modal'
import type { Asset, ModbusBinding } from '../../types'

export function BindDeviceModal({
  open,
  onClose,
  gatewayId,
  interfaceId,
  interfaceName,
  candidateAssets,
  existingBindingsOnInterface,
  onBind,
}: {
  open: boolean
  onClose: () => void
  gatewayId: string
  interfaceId: string
  interfaceName: string
  candidateAssets: Asset[]
  existingBindingsOnInterface: ModbusBinding[]
  onBind: (binding: ModbusBinding) => void
}) {
  const data = usePlatformData()
  const [assetId, setAssetId] = useState(candidateAssets[0]?.id ?? '')
  const [unitId, setUnitId] = useState('1')
  const [pollInterval, setPollInterval] = useState('10')

  const usedUnitIds = useMemo(() => new Set(existingBindingsOnInterface.map((b) => b.unitId)), [existingBindingsOnInterface])
  const unitIdConflict = usedUnitIds.has(Number(unitId))

  function reset() {
    setAssetId(candidateAssets[0]?.id ?? '')
    setUnitId('1')
    setPollInterval('10')
  }

  function handleSubmit() {
    if (!assetId || unitIdConflict) return
    onBind({
      id: `mb-new-${Date.now()}`,
      gatewayId,
      interfaceId,
      assetId,
      unitId: Number(unitId) || 1,
      pollIntervalSec: Number(pollInterval) || 10,
    })
    reset()
    onClose()
  }

  const selectedAsset = candidateAssets.find((a) => a.id === assetId)
  const model = selectedAsset ? data.assetModels.find((m) => m.id === selectedAsset.assetModelId) : undefined

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title={`Gán thiết bị vào ${interfaceName}`}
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
            disabled={!assetId || unitIdConflict}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Gán thiết bị
          </button>
        </>
      }
    >
      {candidateAssets.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-400 dark:text-ink-500">
          Tất cả thiết bị của site đã được gán vào một Gateway. Hãy tạo Asset mới ở tab "Sơ đồ thiết bị" trước.
        </p>
      ) : (
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Thiết bị (Asset chưa gán)</span>
            <select value={assetId} onChange={(e) => setAssetId(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
              {candidateAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {model && <span className="mt-1 block text-xs text-gray-400 dark:text-ink-500">Asset Model: {model.name}</span>}
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Modbus Unit ID (slave address)</span>
              <input
                type="number"
                min={1}
                max={247}
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 ${unitIdConflict ? 'border-red-400' : 'border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50'}`}
              />
              {unitIdConflict && <span className="mt-1 block text-xs text-red-600">Unit ID này đã dùng trên interface này — mỗi thiết bị cần 1 địa chỉ Modbus riêng.</span>}
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Chu kỳ đọc dữ liệu (giây)</span>
              <input type="number" min={1} value={pollInterval} onChange={(e) => setPollInterval(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
            </label>
          </div>
        </div>
      )}
    </Modal>
  )
}
