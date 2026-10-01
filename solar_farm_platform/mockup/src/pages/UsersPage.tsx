import { getPlatformData } from '../state/platformStore'
import { useCollection } from '../state/usePlatformData'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { isAllowed } from '../data/permissions'
import type { PlatformUser } from '../types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { RoleBadge } from '../components/ui/DomainBadges'
import { Tabs } from '../components/ui/Tabs'
import { GuardedButton } from '../components/ui/GuardedButton'
import { PermissionNotice } from '../components/ui/EmptyState'
import { InviteUserModal } from '../components/users/InviteUserModal'
import { PermissionMatrix } from '../components/users/PermissionMatrix'

const STATUS_COLOR: Record<PlatformUser['status'], 'green' | 'amber' | 'gray'> = {
  active: 'green',
  invited: 'amber',
  disabled: 'gray',
}
const STATUS_LABEL: Record<PlatformUser['status'], string> = {
  active: 'Đang hoạt động',
  invited: 'Đã mời — chờ kích hoạt',
  disabled: 'Đã vô hiệu hoá',
}

function scopeLabel(user: PlatformUser): string {
  if (user.scopeSiteIds === 'all') return 'Toàn bộ tenant'
  if (user.scopeSiteIds.length === 0) return '—'
  return user.scopeSiteIds.map((id) => getPlatformData().sites.find((s) => s.id === id)?.name ?? id).join(', ')
}

export function UsersPage() {
  const { role } = useAuth()
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useCollection('users')
  const [inviteOpen, setInviteOpen] = useState(false)

  const canAccess = isAllowed(role, 'user.manage') || isAllowed(role, 'user.invite_owner')
  if (!canAccess) return <PermissionNotice requiredRoles="Admin hoặc Installer" />

  const isFullAdmin = isAllowed(role, 'user.manage')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Người dùng & Phân quyền</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">Quản lý tài khoản nội bộ tenant và khách hàng Site Owner.</p>
        </div>
        <GuardedButton permission={isFullAdmin ? 'user.manage' : 'user.invite_owner'} onClick={() => setInviteOpen(true)}>
          + Mời người dùng
        </GuardedButton>
      </div>

      <Tabs tabs={[{ key: 'users', label: `Người dùng (${users.length})` }, { key: 'matrix', label: 'Ma trận quyền' }]} active={tab} onChange={setTab} />

      {tab === 'users' && (
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 dark:border-ink-800 text-xs uppercase tracking-wide text-gray-400 dark:text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Người dùng</th>
                  <th className="px-5 py-3 font-medium">Vai trò</th>
                  <th className="px-5 py-3 font-medium">Phạm vi site</th>
                  <th className="px-5 py-3 font-medium">Trạng thái</th>
                  <th className="px-5 py-3 font-medium">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-ink-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-ink-800">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-800 dark:text-ink-100">{u.name}</p>
                      <p className="text-xs text-gray-400 dark:text-ink-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-ink-400">{scopeLabel(u)}</td>
                    <td className="px-5 py-3">
                      <Badge color={STATUS_COLOR[u.status]}>{STATUS_LABEL[u.status]}</Badge>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-400 dark:text-ink-500">{u.note ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!isFullAdmin && (
            <p className="border-t border-gray-100 dark:border-ink-800 px-5 py-3 text-xs text-gray-400 dark:text-ink-500">
              Vai trò Installer chỉ có thể mời Site Owner cho site mình phụ trách — danh sách trên chỉ để tham khảo (read-only).
            </p>
          )}
        </Card>
      )}

      {tab === 'matrix' && (
        <Card>
          <PermissionMatrix />
        </Card>
      )}

      <InviteUserModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        restrictToRole={isFullAdmin ? undefined : 'site_owner'}
        onInvite={(u) => setUsers((prev) => [u, ...prev])}
      />
    </div>
  )
}
