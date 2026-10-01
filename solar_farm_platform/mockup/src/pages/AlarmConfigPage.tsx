import { useCollection } from '../state/usePlatformData'
import { useAuth } from '../context/AuthContext'
import { isAllowed } from '../data/permissions'
import type { AlarmCategory, AlarmSeverity } from '../types'
import { Card } from '../components/ui/Card'
import { AlarmCategoryBadge, SeverityBadge } from '../components/ui/DomainBadges'

const SEVERITIES: AlarmSeverity[] = ['critical', 'major', 'minor', 'warning']
const CATEGORIES: AlarmCategory[] = ['device', 'performance', 'facility']

export function AlarmConfigPage() {
  const { role } = useAuth()
  const canEdit = isAllowed(role, 'alarmconfig.manage')
  const [cells, setCells] = useCollection('alarmConfig')

  function cellFor(severity: AlarmSeverity, category: AlarmCategory) {
    return cells.find((c) => c.severity === severity && c.category === category)!
  }

  function toggle(severity: AlarmSeverity, category: AlarmCategory, field: 'popup' | 'requireAck') {
    if (!canEdit) return
    setCells((prev) => prev.map((c) => (c.severity === severity && c.category === category ? { ...c, [field]: !c[field] } : c)))
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Cấu hình cảnh báo (Alarm Config)</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">
          Ma trận Severity × Category: bật popup khi có alarm mới, bắt buộc acknowledgment, mã màu hiển thị riêng từng ô.
        </p>
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-dashed border-gray-300 dark:border-ink-600 bg-gray-50 dark:bg-ink-950 px-4 py-2 text-xs text-gray-500 dark:text-ink-400">
          🔒 Chỉ Admin có quyền chỉnh sửa ma trận này — bạn đang xem ở chế độ chỉ đọc.
        </div>
      )}

      <Card className="!p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
              <tr>
                <th className="px-5 py-3 font-medium">Severity</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Màu hiển thị</th>
                <th className="px-5 py-3 font-medium">Popup khi có alarm mới</th>
                <th className="px-5 py-3 font-medium">Bắt buộc Acknowledgment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
              {SEVERITIES.map((severity) =>
                CATEGORIES.map((category, ci) => {
                  const cell = cellFor(severity, category)
                  return (
                    <tr key={`${severity}-${category}`} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                      {ci === 0 && (
                        <td rowSpan={CATEGORIES.length} className="border-r border-gray-100 dark:border-ink-800 px-5 py-3 align-top">
                          <SeverityBadge severity={severity} />
                        </td>
                      )}
                      <td className="px-5 py-3">
                        <AlarmCategoryBadge category={category} />
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: cell.color }} />
                          <span className="font-mono text-xs text-gray-500 dark:text-ink-400">{cell.color}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="checkbox"
                          checked={cell.popup}
                          disabled={!canEdit}
                          onChange={() => toggle(severity, category, 'popup')}
                          className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400 disabled:opacity-50"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="checkbox"
                          checked={cell.requireAck}
                          disabled={!canEdit}
                          onChange={() => toggle(severity, category, 'requireAck')}
                          className="h-4 w-4 rounded border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 text-brand-600 dark:text-brand-400 disabled:opacity-50"
                        />
                      </td>
                    </tr>
                  )
                }),
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
