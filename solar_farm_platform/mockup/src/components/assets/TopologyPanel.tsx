import { useState } from 'react'
import type { Asset } from '../../types'
import { stringCurrents } from '../../lib/mockSeries'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

/** Chẩn đoán string-level: chọn 1 Inverter, xem dòng điện từng string để khoanh vùng bám bụi/che bóng/hỏng. */
export function TopologyPanel({ assets }: { assets: Asset[] }) {
  const inverters = assets.filter((a) => a.type === 'inverter')
  const [selectedId, setSelectedId] = useState(inverters[0]?.id ?? '')
  const selected = inverters.find((i) => i.id === selectedId) ?? inverters[0]

  if (inverters.length === 0) {
    return (
      <Card title="Chẩn đoán String (Topology Analysis)">
        <EmptyState icon="🧵" title="Site chưa có inverter nào để chẩn đoán" />
      </Card>
    )
  }

  const readings = selected ? stringCurrents(selected) : []
  const anomalyCount = readings.filter((r) => r.isAnomaly).length

  return (
    <Card title="Chẩn đoán String (Topology Analysis)">
      <div className="mb-4 flex flex-wrap gap-2">
        {inverters.map((inv) => (
          <button
            key={inv.id}
            onClick={() => setSelectedId(inv.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              selectedId === inv.id || (!selectedId && inv.id === inverters[0].id)
                ? 'bg-brand-600 text-white'
                : 'border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-gray-600 dark:text-ink-300 hover:bg-gray-50 dark:hover:bg-ink-800'
            }`}
          >
            {inv.name}
          </button>
        ))}
      </div>

      {selected && (
        <>
          <p className="mb-3 text-xs text-gray-400 dark:text-ink-500">
            {selected.status === 'offline' ? 'Inverter đang offline — không có dữ liệu string.' : `${readings.length} string · ${anomalyCount} string bất thường (lệch >30% so với baseline)`}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {readings.map((r) => (
              <div
                key={r.label}
                className={`rounded-lg border px-2 py-2 text-center text-xs ${
                  r.isAnomaly ? 'border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300' : 'border-gray-200 dark:border-ink-700 bg-gray-50 dark:bg-ink-950 text-gray-600 dark:text-ink-300'
                }`}
                title={r.isAnomaly ? 'Dòng điện thấp bất thường — nghi bám bụi/che bóng/hỏng' : undefined}
              >
                <p className="font-medium">{r.label}</p>
                <p className="mt-0.5 text-sm font-semibold">{r.currentA} A</p>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}
