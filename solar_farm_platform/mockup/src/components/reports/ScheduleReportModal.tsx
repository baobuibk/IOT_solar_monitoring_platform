import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { ReportItem, Site } from '../../types'

export function ScheduleReportModal({
  open,
  onClose,
  sites,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  sites: Site[]
  onCreate: (report: ReportItem) => void
}) {
  const [name, setName] = useState('')
  const [siteId, setSiteId] = useState<string>('all')
  const [period, setPeriod] = useState<ReportItem['period']>('monthly')
  const [recipients, setRecipients] = useState('')

  function handleSubmit() {
    onCreate({
      id: `rp-new-${Date.now()}`,
      siteId: siteId as ReportItem['siteId'],
      name: name || 'Báo cáo chưa đặt tên',
      period,
      lastRun: '—',
      scheduled: true,
      recipients: recipients.split(',').map((r) => r.trim()).filter(Boolean),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lên lịch báo cáo mới"
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Lên lịch
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên báo cáo</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Báo cáo hiệu suất hàng tháng" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Phạm vi</span>
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
            <option value="all">Toàn bộ danh mục (benchmark)</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tần suất</span>
          <select value={period} onChange={(e) => setPeriod(e.target.value as ReportItem['period'])} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
            <option value="daily">Hàng ngày</option>
            <option value="weekly">Hàng tuần</option>
            <option value="monthly">Hàng tháng</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Người nhận (email, cách nhau bởi dấu phẩy)</span>
          <input value={recipients} onChange={(e) => setRecipients(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="ten@congty.vn" />
        </label>
      </div>
    </Modal>
  )
}
