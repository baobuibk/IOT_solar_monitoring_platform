import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Badge } from '../ui/Badge'
import { DRIVERS } from '../../data/mockData'
import { runSandboxTest } from '../../lib/modelRegistry'
import type { AssetModel, AssetModelTestReport } from '../../types'

export function SandboxTestModal({
  open,
  onClose,
  model,
  onTestComplete,
}: {
  open: boolean
  onClose: () => void
  model: AssetModel | null
  onTestComplete: (modelId: string, report: AssetModelTestReport) => void
}) {
  const [running, setRunning] = useState(false)
  const [report, setReport] = useState<AssetModelTestReport | null>(null)

  if (!model) return null
  const currentModel = model

  function handleClose() {
    setReport(null)
    setRunning(false)
    onClose()
  }

  function handleRun() {
    setRunning(true)
    setReport(null)
    // Mô phỏng độ trễ của việc kết nối & đọc thử thiết bị giả lập trong sandbox.
    setTimeout(() => {
      const result = runSandboxTest(currentModel, DRIVERS)
      setReport(result)
      setRunning(false)
      onTestComplete(currentModel.id, result)
    }, 900)
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Sandbox Test — ${model.name}`}
      footer={
        <>
          <button onClick={handleClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Đóng
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? 'Đang kiểm tra...' : model.testReport ? 'Chạy lại Sandbox Test' : 'Chạy Sandbox Test'}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <p className="text-xs text-gray-500 dark:text-ink-400">
          Sandbox mô phỏng kết nối tới một thiết bị giả lập (dựa trên Driver đã gán) để xác minh register map và đơn vị
          đo trước khi model được phép publish sang hệ thống giám sát/điều khiển thật — Core Platform sẽ không bao giờ
          thấy model này cho đến khi nó ở trạng thái <strong>Published</strong>.
        </p>

        {running && <p className="text-sm text-gray-400 dark:text-ink-500">⏳ Đang kết nối thiết bị giả lập và đọc thử từng metric…</p>}

        {!running && report && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700 dark:text-ink-200">Kết quả:</span>
              <Badge color={report.overallPass ? 'green' : 'red'}>{report.overallPass ? 'PASS — sẵn sàng publish' : 'FAIL — cần sửa lại'}</Badge>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="py-1 pr-3 font-medium">Metric</th>
                  <th className="py-1 pr-3 font-medium">Kết quả</th>
                  <th className="py-1 pr-3 font-medium">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {report.results.map((r, i) => (
                  <tr key={`${r.metricKey}-${i}`}>
                    <td className="py-1.5 pr-3 font-mono text-gray-700 dark:text-ink-200">{r.metricKey}</td>
                    <td className="py-1.5 pr-3">
                      <Badge color={r.status === 'pass' ? 'green' : 'red'}>{r.status === 'pass' ? 'Pass' : 'Fail'}</Badge>
                    </td>
                    <td className="py-1.5 pr-3 text-gray-500 dark:text-ink-400">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!running && !report && model.testReport && (
          <p className="text-xs text-gray-400 dark:text-ink-500">
            Lần test gần nhất: {new Date(model.testReport.ranAt).toLocaleString('vi-VN')} —{' '}
            {model.testReport.overallPass ? 'PASS' : 'FAIL'}. Bấm "Chạy lại Sandbox Test" để kiểm tra lại.
          </p>
        )}
      </div>
    </Modal>
  )
}
