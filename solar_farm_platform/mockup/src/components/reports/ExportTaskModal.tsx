import { usePlatformData } from '../../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Modal } from '../ui/Modal'
import type { ExportScope, ExportTask, Site } from '../../types'

const SCOPE_LABEL: Record<ExportScope, string> = { site: 'Site (toàn bộ)', inverter: 'Inverter', weather_station: 'Weather Station', meter: 'Energy Meter' }
const SCOPE_ASSET_TYPE: Record<Exclude<ExportScope, 'site'>, string> = { inverter: 'inverter', weather_station: 'weather_station', meter: 'meter' }

function toggleIn(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export function ExportTaskModal({
  open,
  onClose,
  sites,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  sites: Site[]
  onCreate: (task: ExportTask) => void
}) {
  const data = usePlatformData()
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const [scope, setScope] = useState<ExportScope>('site')
  const [deviceNames, setDeviceNames] = useState<string[]>([])
  const [tags, setTags] = useState('')
  const [dateFrom, setDateFrom] = useState('2026-08-01')
  const [dateTo, setDateTo] = useState('2026-09-15')
  const [mode, setMode] = useState<'merged' | 'separate'>('merged')

  const scopedAssets = useMemo(() => {
    if (scope === 'site') return []
    return data.assets.filter((a) => a.siteId === siteId && a.type === SCOPE_ASSET_TYPE[scope])
  }, [siteId, scope, data.assets])

  function handleSubmit() {
    const site = sites.find((s) => s.id === siteId)
    if (!site) return
    onCreate({
      id: `exp-new-${Date.now()}`,
      siteId,
      siteName: site.name,
      scope,
      deviceNames: scope === 'site' ? ['Toàn bộ thiết bị site'] : deviceNames.length > 0 ? deviceNames : scopedAssets.map((a) => a.name),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      dateFrom,
      dateTo,
      createdAt: new Date().toISOString(),
      mode,
      status: 'success',
      downloadCount: 0,
      expired: false,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo tác vụ xuất dữ liệu mới"
      width="max-w-xl"
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo tác vụ
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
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
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Phạm vi</span>
          <select
            value={scope}
            onChange={(e) => {
              setScope(e.target.value as ExportScope)
              setDeviceNames([])
            }}
            className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2"
          >
            {(Object.keys(SCOPE_LABEL) as ExportScope[]).map((s) => (
              <option key={s} value={s}>
                {SCOPE_LABEL[s]}
              </option>
            ))}
          </select>
        </label>

        {scope !== 'site' && (
          <div>
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Thiết bị (để trống = chọn tất cả)</span>
            {scopedAssets.length === 0 ? (
              <p className="text-xs text-gray-400 dark:text-ink-500">Site này chưa có thiết bị loại {SCOPE_LABEL[scope]}.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {scopedAssets.map((a) => (
                  <label key={a.id} className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
                    <input type="checkbox" checked={deviceNames.includes(a.name)} onChange={() => setDeviceNames((prev) => toggleIn(prev, a.name))} className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
                    {a.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tag / Metric (cách nhau bởi dấu phẩy)</span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Active Power, Daily Energy" />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Từ ngày</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Đến ngày</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Cách xuất file</span>
          <div className="flex gap-4">
            <label className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
              <input type="radio" checked={mode === 'merged'} onChange={() => setMode('merged')} className="h-4 w-4 border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
              Gộp file cùng site/thiết bị
            </label>
            <label className="flex items-center gap-1.5 text-gray-600 dark:text-ink-300">
              <input type="radio" checked={mode === 'separate'} onChange={() => setMode('separate')} className="h-4 w-4 border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400" />
              Tách riêng từng file
            </label>
          </div>
        </div>
      </div>
    </Modal>
  )
}
