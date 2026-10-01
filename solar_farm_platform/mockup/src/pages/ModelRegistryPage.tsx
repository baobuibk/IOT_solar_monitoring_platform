import { useCollection } from '../state/usePlatformData'
import { useState } from 'react'
import { DRIVERS } from '../data/mockData'
import type { AssetModel, AssetModelTestReport } from '../types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Tabs } from '../components/ui/Tabs'
import { GuardedButton } from '../components/ui/GuardedButton'
import { AssetModelForm } from '../components/config/AssetModelForm'
import { SandboxTestModal } from '../components/model-registry/SandboxTestModal'

const STATUS_BADGE: Record<AssetModel['status'], { label: string; color: 'green' | 'amber' | 'gray' }> = {
  draft: { label: 'Draft', color: 'amber' },
  published: { label: 'Published (Production)', color: 'green' },
  deprecated: { label: 'Deprecated', color: 'gray' },
}

export function ModelRegistryPage() {
  const [tab, setTab] = useState('models')
  const [assetModels, setAssetModels] = useCollection('assetModels')
  const [modelFormOpen, setModelFormOpen] = useState(false)
  const [testingModel, setTestingModel] = useState<AssetModel | null>(null)

  function handleTestComplete(modelId: string, report: AssetModelTestReport) {
    setAssetModels((prev) => prev.map((m) => (m.id === modelId ? { ...m, testReport: report } : m)))
    setTestingModel((prev) => (prev && prev.id === modelId ? { ...prev, testReport: report } : prev))
  }

  function handlePublish(modelId: string) {
    setAssetModels((prev) => prev.map((m) => (m.id === modelId && m.status === 'draft' && m.testReport?.overallPass ? { ...m, status: 'published' } : m)))
  }

  function handleDeprecate(modelId: string) {
    setAssetModels((prev) => prev.map((m) => (m.id === modelId ? { ...m, status: 'deprecated' } : m)))
  }

  const order: Record<AssetModel['status'], number> = { draft: 0, published: 1, deprecated: 2 }
  const sortedModels = [...assetModels].sort((a, b) => order[a.status] - order[b.status])

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Model Registry</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">
          Nơi tạo, kiểm thử (Sandbox Test) và publish Asset Model/Driver — tách biệt khỏi hệ thống giám sát/điều khiển
          đang chạy dữ liệu thật. Core Platform (Site, Asset, Dashboard, Alarm...) <strong>chỉ nhìn thấy model đã Published</strong>.
        </p>
      </div>

      <Tabs
        tabs={[
          { key: 'models', label: `Asset Models (${assetModels.length})` },
          { key: 'drivers', label: `Driver Marketplace (${DRIVERS.length})` },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'models' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <GuardedButton permission="assetmodel.manage" onClick={() => setModelFormOpen(true)}>
              + Tạo Asset Model
            </GuardedButton>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {sortedModels.map((m) => {
              const driver = DRIVERS.find((d) => d.id === m.driverId)
              const canPublish = m.status === 'draft' && !!m.testReport?.overallPass
              return (
                <Card key={m.id} title={m.name} action={<Badge color={STATUS_BADGE[m.status].color}>{STATUS_BADGE[m.status].label}</Badge>}>
                  <p className="text-xs text-gray-400 dark:text-ink-500">
                    Hãng: {m.vendor} · Driver: {driver?.name ?? '—'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.metrics.map((metric) => (
                      <span key={metric.key} className="rounded bg-gray-100 dark:bg-ink-800 px-2 py-1 text-xs text-gray-600 dark:text-ink-300">
                        {metric.label} ({metric.unit})
                      </span>
                    ))}
                  </div>

                  {m.testReport && (
                    <p className="mt-3 text-xs text-gray-400 dark:text-ink-500">
                      Lần test gần nhất: {new Date(m.testReport.ranAt).toLocaleString('vi-VN')} —{' '}
                      <span className={m.testReport.overallPass ? 'font-medium text-emerald-600' : 'font-medium text-red-600'}>
                        {m.testReport.overallPass ? 'PASS' : 'FAIL'}
                      </span>
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.status !== 'deprecated' && (
                      <GuardedButton permission="assetmodel.manage" variant="secondary" onClick={() => setTestingModel(m)}>
                        🧪 {m.testReport ? 'Chạy lại Sandbox Test' : 'Chạy Sandbox Test'}
                      </GuardedButton>
                    )}
                    {m.status === 'draft' && (
                      <GuardedButton
                        permission="assetmodel.publish"
                        onClick={() => handlePublish(m.id)}
                        className={!canPublish ? 'pointer-events-none opacity-50' : ''}
                      >
                        🚀 Publish
                      </GuardedButton>
                    )}
                    {m.status === 'published' && (
                      <GuardedButton permission="assetmodel.publish" variant="danger" onClick={() => handleDeprecate(m.id)}>
                        Deprecate
                      </GuardedButton>
                    )}
                  </div>
                  {m.status === 'draft' && !canPublish && (
                    <p className="mt-2 text-xs text-amber-600">
                      {m.testReport ? 'Sandbox Test đang FAIL — sửa model và chạy lại trước khi publish.' : 'Chưa chạy Sandbox Test — bắt buộc trước khi publish.'}
                    </p>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'drivers' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <GuardedButton permission="driver.manage" onClick={() => alert('Demo: mở form đăng ký Driver mới (container image, protocol, supported asset types).')}>
              + Đăng ký Driver mới
            </GuardedButton>
          </div>
          <Card className="!p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Driver</th>
                    <th className="px-5 py-3 font-medium">Giao thức</th>
                    <th className="px-5 py-3 font-medium">Phiên bản</th>
                    <th className="px-5 py-3 font-medium">Phạm vi</th>
                    <th className="px-5 py-3 font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                  {DRIVERS.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                      <td className="px-5 py-3 font-medium text-gray-800 dark:text-ink-100">{d.name}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{d.protocol}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{d.version}</td>
                      <td className="px-5 py-3">
                        <Badge color={d.scope === 'public' ? 'blue' : 'purple'}>{d.scope === 'public' ? 'Dùng chung' : 'Riêng tenant'}</Badge>
                      </td>
                      <td className="px-5 py-3">
                        <Badge color={d.status === 'published' ? 'green' : 'amber'}>{d.status === 'published' ? 'Published' : 'Beta'}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <AssetModelForm open={modelFormOpen} onClose={() => setModelFormOpen(false)} onCreate={(m) => setAssetModels((prev) => [m, ...prev])} />
      <SandboxTestModal open={!!testingModel} onClose={() => setTestingModel(null)} model={testingModel} onTestComplete={handleTestComplete} />
    </div>
  )
}
