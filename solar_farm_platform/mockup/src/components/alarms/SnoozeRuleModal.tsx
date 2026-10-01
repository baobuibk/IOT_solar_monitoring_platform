import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { AlarmSnoozeRule, Site } from '../../types'

export function SnoozeRuleModal({
  open,
  onClose,
  sites,
  createdBy,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  sites: Site[]
  createdBy: string
  onCreate: (rule: AlarmSnoozeRule) => void
}) {
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const [assetName, setAssetName] = useState('')
  const [reason, setReason] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  function handleSubmit() {
    if (!siteId || !reason || !from || !to) return
    onCreate({
      id: `snz-new-${Date.now()}`,
      siteId,
      assetName: assetName || undefined,
      reason,
      from,
      to,
      createdBy,
    })
    setAssetName('')
    setReason('')
    setFrom('')
    setTo('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo rule tạm ẩn cảnh báo (Snooze)"
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo rule
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Site</span>
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Thiết bị (để trống = áp dụng toàn site)</span>
          <input value={assetName} onChange={(e) => setAssetName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Inverter A-01" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">
            Lý do <span className="text-red-500">*</span>
          </span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Đang bảo trì theo kế hoạch" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Từ</span>
            <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Đến</span>
            <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
        </div>
      </div>
    </Modal>
  )
}
