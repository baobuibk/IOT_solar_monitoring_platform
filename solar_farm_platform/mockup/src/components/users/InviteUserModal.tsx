import { usePlatformData } from '../../state/usePlatformData'
import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { ROLE_LABELS } from '../../data/permissions'
import type { PlatformUser, Role } from '../../types'

const INVITABLE_ROLES: Role[] = ['admin', 'installer', 'site_technician', 'site_owner']

export function InviteUserModal({
  open,
  onClose,
  onInvite,
  restrictToRole,
}: {
  open: boolean
  onClose: () => void
  onInvite: (user: PlatformUser) => void
  /** Nếu truyền vào, chỉ cho phép mời đúng 1 vai trò này (vd. Installer chỉ được mời Site Owner) */
  restrictToRole?: Role
}) {
  const data = usePlatformData()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>(restrictToRole ?? 'site_technician')
  const [siteIds, setSiteIds] = useState<string[]>([])

  function toggleSite(id: string) {
    setSiteIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }

  function reset() {
    setName('')
    setEmail('')
    setRole(restrictToRole ?? 'site_technician')
    setSiteIds([])
  }

  function handleSubmit() {
    onInvite({
      id: `u-new-${Date.now()}`,
      name: name || email || 'Người dùng mới',
      email,
      role,
      scopeSiteIds: role === 'admin' ? 'all' : siteIds,
      status: 'invited',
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
      title="Mời người dùng mới"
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
            Gửi lời mời
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Họ tên</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" placeholder="ten@congty.vn" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Vai trò</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            disabled={!!restrictToRole}
            className="w-full rounded-lg border border-gray-300 dark:border-ink-600 px-3 py-2 disabled:bg-gray-50 dark:disabled:bg-ink-950 disabled:text-gray-400 dark:disabled:text-ink-500"
          >
            {INVITABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </label>

        {role !== 'admin' && (
          <div>
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Phạm vi Site được cấp quyền</span>
            <div className="grid grid-cols-2 gap-1.5">
              {data.sites.map((s) => (
                <label key={s.id} className="flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-ink-700 px-2 py-1.5 text-xs">
                  <input type="checkbox" checked={siteIds.includes(s.id)} onChange={() => toggleSite(s.id)} />
                  {s.name}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
