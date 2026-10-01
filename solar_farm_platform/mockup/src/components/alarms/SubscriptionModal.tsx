import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { AlarmCategory, AlarmSeverity, AlarmSubscription, NotifyChannel, Site } from '../../types'

const CATEGORIES: AlarmCategory[] = ['device', 'performance', 'facility']
const CATEGORY_LABEL: Record<AlarmCategory, string> = { device: 'Device Alarm', performance: 'Performance Alarm', facility: 'Facility Alarm' }
const SEVERITIES: AlarmSeverity[] = ['critical', 'major', 'minor', 'warning']
const CHANNELS: NotifyChannel[] = ['sms', 'email_summary', 'email_detail']
const CHANNEL_LABEL: Record<NotifyChannel, string> = { sms: 'SMS', email_summary: 'Email (tóm tắt)', email_detail: 'Email (chi tiết)' }

function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export function SubscriptionModal({
  open,
  onClose,
  sites,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  sites: Site[]
  onCreate: (sub: AlarmSubscription) => void
}) {
  const [name, setName] = useState('')
  const [scopeAll, setScopeAll] = useState(true)
  const [siteIds, setSiteIds] = useState<string[]>([])
  const [categories, setCategories] = useState<AlarmCategory[]>(['device'])
  const [severities, setSeverities] = useState<AlarmSeverity[]>(['critical', 'major'])
  const [channels, setChannels] = useState<NotifyChannel[]>(['email_summary'])
  const [recipients, setRecipients] = useState('')

  function handleSubmit() {
    if (!name || categories.length === 0 || severities.length === 0 || channels.length === 0) return
    onCreate({
      id: `sub-new-${Date.now()}`,
      name,
      siteIds: scopeAll ? 'all' : siteIds,
      alarmCategories: categories,
      severities,
      channels,
      recipients: recipients.split(',').map((r) => r.trim()).filter(Boolean),
      createdAt: new Date().toISOString().slice(0, 10),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Đăng ký nhận cảnh báo mới"
      width="max-w-xl"
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo đăng ký
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên đăng ký</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Cảnh báo nghiêm trọng site của tôi" />
        </label>

        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Phạm vi site</span>
          <label className="flex items-center gap-2 py-1">
            <input type="checkbox" checked={scopeAll} onChange={(e) => setScopeAll(e.target.checked)} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
            Toàn bộ site trong phạm vi của tôi
          </label>
          {!scopeAll && (
            <div className="flex flex-wrap gap-3 pl-1">
              {sites.map((s) => (
                <label key={s.id} className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
                  <input type="checkbox" checked={siteIds.includes(s.id)} onChange={() => setSiteIds((prev) => toggleIn(prev, s.id))} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
                  {s.name}
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Loại cảnh báo (Category)</span>
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((c) => (
              <label key={c} className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
                <input type="checkbox" checked={categories.includes(c)} onChange={() => setCategories((prev) => toggleIn(prev, c))} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
                {CATEGORY_LABEL[c]}
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Mức độ (Severity)</span>
          <div className="flex flex-wrap gap-3">
            {SEVERITIES.map((s) => (
              <label key={s} className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
                <input type="checkbox" checked={severities.includes(s)} onChange={() => setSeverities((prev) => toggleIn(prev, s))} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
                {s}
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Kênh nhận</span>
          <div className="flex flex-wrap gap-3">
            {CHANNELS.map((c) => (
              <label key={c} className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
                <input type="checkbox" checked={channels.includes(c)} onChange={() => setChannels((prev) => toggleIn(prev, c))} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
                {CHANNEL_LABEL[c]}
              </label>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Người nhận (email, cách nhau bởi dấu phẩy)</span>
          <input value={recipients} onChange={(e) => setRecipients(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="ten@congty.vn" />
        </label>
      </div>
    </Modal>
  )
}
