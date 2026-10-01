import { PERMISSIONS, ROLE_LABELS, type PermissionLevel } from '../../data/permissions'
import type { Role } from '../../types'
import { useAuth } from '../../context/AuthContext'

const ROLES: Role[] = ['admin', 'installer', 'site_technician', 'site_owner']

const LEVEL_ICON: Record<PermissionLevel, string> = { yes: '✅', scoped: '⚠️', no: '❌' }

function groupByCategory() {
  const groups = new Map<string, typeof PERMISSIONS>()
  for (const row of PERMISSIONS) {
    const list = groups.get(row.category) ?? []
    list.push(row)
    groups.set(row.category, list)
  }
  return groups
}

export function PermissionMatrix() {
  const { role: currentRole } = useAuth()
  const groups = groupByCategory()

  return (
    <div className="space-y-6">
      <p className="text-xs text-gray-400 dark:text-ink-500">
        ✅ Toàn quyền · ⚠️ Giới hạn/theo phạm vi được gán · ❌ Không có quyền — cột{' '}
        <span className="font-medium text-brand-600 dark:text-brand-400">{ROLE_LABELS[currentRole]}</span> là vai trò bạn đang đăng nhập.
      </p>

      {[...groups.entries()].map(([category, rows]) => (
        <div key={category}>
          <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-ink-200">{category}</h3>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-ink-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-ink-950 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Hành động</th>
                  {ROLES.map((r) => (
                    <th
                      key={r}
                      className={`px-4 py-2.5 text-center font-medium ${r === currentRole ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300' : ''}`}
                    >
                      {ROLE_LABELS[r]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td className="px-4 py-2.5 text-gray-700 dark:text-ink-200">{row.label}</td>
                    {ROLES.map((r) => (
                      <td
                        key={r}
                        title={row.note?.[r]}
                        className={`px-4 py-2.5 text-center ${r === currentRole ? 'bg-brand-50 dark:bg-brand-500/10/60' : ''}`}
                      >
                        <span>{LEVEL_ICON[row.levels[r]]}</span>
                        {row.note?.[r] && <span className="ml-1 cursor-help text-xs text-gray-300">ⓘ</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
