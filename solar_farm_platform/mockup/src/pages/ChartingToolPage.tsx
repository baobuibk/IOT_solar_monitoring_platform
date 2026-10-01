import { siteById } from '../state/platformStore'
import { usePlatformData } from '../state/usePlatformData'
import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dailyIrradiationWhm2, dailyProductionKwh, dateRange, availabilityTrend } from '../lib/mockSeries'
import { Card } from '../components/ui/Card'
import { Tabs } from '../components/ui/Tabs'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { ComboChart } from '../components/charts/ComboChart'

type Metric = 'production' | 'irradiation' | 'availability'
type ChartKind = 'bar' | 'line'

interface SavedAnalysis {
  id: string
  name: string
  siteId: string
  metric: Metric
  chartKind: ChartKind
  from: string
  to: string
}

const METRIC_LABEL: Record<Metric, string> = { production: 'Sản lượng (kWh/ngày)', irradiation: 'Bức xạ (Wh/m²/ngày)', availability: 'Availability (%, 30 ngày)' }

const SYSTEM_TEMPLATES: SavedAnalysis[] = [
  { id: 'sys-1', name: 'Sản lượng 15 ngày gần nhất', siteId: 's1', metric: 'production', chartKind: 'bar', from: '2026-09-01', to: '2026-09-15' },
  { id: 'sys-2', name: 'Availability 30 ngày', siteId: 's1', metric: 'availability', chartKind: 'line', from: '2026-08-17', to: '2026-09-15' },
]

export function ChartingToolPage() {
  const data = usePlatformData()
  const { visibleSiteIds } = useAuth()
  const sites = useMemo(() => data.sites.filter((s) => visibleSiteIds === 'all' || visibleSiteIds.includes(s.id)), [visibleSiteIds, data.sites])
  const [tab, setTab] = useState<'my' | 'system'>('my')
  const [myAnalyses, setMyAnalyses] = useState<SavedAnalysis[]>([])
  const [modalOpen, setModalOpen] = useState(false)

  const list = tab === 'my' ? myAnalyses : SYSTEM_TEMPLATES.filter((a) => sites.some((s) => s.id === a.siteId))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Công cụ biểu đồ (Charting Tool)</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Tự dựng biểu đồ phân tích ad-hoc, không gắn cứng vào 1 dashboard cố định — lưu trong phiên làm việc hiện tại.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-700">
          + New Analysis
        </button>
      </div>

      <Tabs
        tabs={[
          { key: 'my', label: `My Template (${myAnalyses.length})` },
          { key: 'system', label: `System Template (${SYSTEM_TEMPLATES.length})` },
        ]}
        active={tab}
        onChange={(k) => setTab(k as 'my' | 'system')}
      />

      {list.length === 0 ? (
        <Card>
          <EmptyState icon="📊" title="Chưa có phân tích nào" description="Nhấn + New Analysis để tạo biểu đồ đầu tiên." />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((a) => (
            <AnalysisCard key={a.id} analysis={a} onDelete={tab === 'my' ? () => setMyAnalyses((prev) => prev.filter((x) => x.id !== a.id)) : undefined} />
          ))}
        </div>
      )}

      <NewAnalysisModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        sites={sites}
        onCreate={(a) => {
          setMyAnalyses((prev) => [a, ...prev])
          setTab('my')
        }}
      />
    </div>
  )
}

function seriesFor(analysis: SavedAnalysis): { categories: string[]; values: number[] } {
  const site = siteById(analysis.siteId)
  if (!site) return { categories: [], values: [] }
  if (analysis.metric === 'availability') {
    const values = availabilityTrend(site, 30)
    return { categories: values.map((_, i) => `D-${29 - i}`), values }
  }
  const days = dateRange(analysis.from, analysis.to)
  const values = days.map((d) => (analysis.metric === 'production' ? dailyProductionKwh(site, d) : dailyIrradiationWhm2(site, d)))
  return { categories: days.map((d) => d.slice(5)), values }
}

function AnalysisCard({ analysis, onDelete }: { analysis: SavedAnalysis; onDelete?: () => void }) {
  usePlatformData()
  const site = siteById(analysis.siteId)
  const { categories, values } = seriesFor(analysis)

  return (
    <Card
      title={analysis.name}
      action={
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 dark:text-ink-500">{site?.name}</span>
          {onDelete && (
            <button onClick={onDelete} className="text-xs text-gray-400 dark:text-ink-500 hover:text-red-600">
              Xoá
            </button>
          )}
        </div>
      }
    >
      <p className="mb-2 text-xs text-gray-400 dark:text-ink-500">{METRIC_LABEL[analysis.metric]}</p>
      {analysis.chartKind === 'bar' ? (
        <ComboChart categories={categories} bars={[{ name: METRIC_LABEL[analysis.metric], values, colorKey: 'blue' }]} showLegend={false} />
      ) : (
        <ComboChart categories={categories} lines={[{ name: METRIC_LABEL[analysis.metric], values, colorKey: 'green' }]} showLegend={false} />
      )}
    </Card>
  )
}

function NewAnalysisModal({
  open,
  onClose,
  sites,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  sites: { id: string; name: string }[]
  onCreate: (analysis: SavedAnalysis) => void
}) {
  usePlatformData()
  const [name, setName] = useState('')
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '')
  const [metric, setMetric] = useState<Metric>('production')
  const [chartKind, setChartKind] = useState<ChartKind>('bar')
  const [from, setFrom] = useState('2026-09-01')
  const [to, setTo] = useState('2026-09-15')

  function handleSubmit() {
    if (!siteId) return
    onCreate({ id: `my-${Date.now()}`, name: name || 'Phân tích chưa đặt tên', siteId, metric, chartKind, from, to })
    setName('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo phân tích mới"
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên phân tích</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="vd. Sản lượng tuần này" />
        </label>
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
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Chỉ số (Metric)</span>
          <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
            {(Object.keys(METRIC_LABEL) as Metric[]).map((m) => (
              <option key={m} value={m}>
                {METRIC_LABEL[m]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Loại biểu đồ</span>
          <select value={chartKind} onChange={(e) => setChartKind(e.target.value as ChartKind)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
            <option value="bar">Cột</option>
            <option value="line">Đường</option>
          </select>
        </label>
        {metric !== 'availability' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Từ ngày</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Đến ngày</span>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
            </label>
          </div>
        )}
      </div>
    </Modal>
  )
}
