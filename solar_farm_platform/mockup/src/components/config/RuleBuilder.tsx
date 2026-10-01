import { usePlatformData } from '../../state/usePlatformData'
import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { AlarmRule, AlarmSeverity } from '../../types'

const METRICS = ['ac_power', 'dc_voltage', 'temperature', 'poa_irradiance', 'string_current', 'soc']
const OPERATORS = ['<', '<=', '>', '>=', '=='] as const
const CHANNEL_OPTIONS = ['email', 'push', 'sms', 'webhook']

export function RuleBuilder({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (rule: AlarmRule) => void
}) {
  const data = usePlatformData()
  const [name, setName] = useState('')
  const [metric, setMetric] = useState(METRICS[0])
  const [operator, setOperator] = useState<(typeof OPERATORS)[number]>('<')
  const [threshold, setThreshold] = useState('')
  const [duration, setDuration] = useState('15')
  const [severity, setSeverity] = useState<AlarmSeverity>('major')
  const [scope, setScope] = useState<'tenant_default' | 'site_override'>('tenant_default')
  const [siteId, setSiteId] = useState(data.sites[0]?.id ?? '')
  const [channels, setChannels] = useState<string[]>(['email'])

  function toggleChannel(c: string) {
    setChannels((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
  }

  function reset() {
    setName('')
    setMetric(METRICS[0])
    setOperator('<')
    setThreshold('')
    setDuration('15')
    setSeverity('major')
    setScope('tenant_default')
    setChannels(['email'])
  }

  function handleSubmit() {
    onCreate({
      id: `r-new-${Date.now()}`,
      name: name || `Rule: ${metric} ${operator} ${threshold}`,
      scope,
      siteId: scope === 'site_override' ? siteId : undefined,
      appliesTo: scope === 'tenant_default' ? 'Mọi Asset Model phù hợp' : (data.sites.find((s) => s.id === siteId)?.name ?? siteId),
      condition: `${metric} ${operator} ${threshold} trong ${duration} phút`,
      severity,
      channels,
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
      title="Tạo Alarm Rule mới (IF … THEN …)"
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
            Tạo Rule
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên rule</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="vd. Cảnh báo suy giảm hiệu suất inverter" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
        </label>

        <div className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">IF (điều kiện)</p>
          <div className="flex flex-wrap items-center gap-2">
            <select value={metric} onChange={(e) => setMetric(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5">
              {METRICS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select value={operator} onChange={(e) => setOperator(e.target.value as (typeof OPERATORS)[number])} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5">
              {OPERATORS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
            <input value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="giá trị" className="w-24 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5" />
            <span className="text-gray-400 dark:text-ink-500">trong</span>
            <input value={duration} onChange={(e) => setDuration(e.target.value)} className="w-16 rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5" />
            <span className="text-gray-400 dark:text-ink-500">phút</span>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">THEN (hành động)</p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-ink-400">Mức độ</span>
              <select value={severity} onChange={(e) => setSeverity(e.target.value as AlarmSeverity)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5">
                <option value="critical">Critical</option>
                <option value="major">Major</option>
                <option value="minor">Minor</option>
                <option value="warning">Warning</option>
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-ink-400">Kênh thông báo:</span>
              {CHANNEL_OPTIONS.map((c) => (
                <label key={c} className="flex items-center gap-1 rounded-full border border-gray-200 dark:border-ink-700 px-2 py-1 text-xs">
                  <input type="checkbox" checked={channels.includes(c)} onChange={() => toggleChannel(c)} />
                  {c}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">Phạm vi áp dụng</p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs">
              <input type="radio" checked={scope === 'tenant_default'} onChange={() => setScope('tenant_default')} />
              Mặc định toàn tenant (theo Asset Model)
            </label>
            <label className="flex items-center gap-1.5 text-xs">
              <input type="radio" checked={scope === 'site_override'} onChange={() => setScope('site_override')} />
              Riêng cho 1 site
            </label>
            {scope === 'site_override' && (
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs">
                {data.sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
