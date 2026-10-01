import { usePlatformData, useCollection } from '../../state/usePlatformData'
import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { Role } from '../../types'

export function AssignPersonModal({
  open,
  onClose,
  title,
  role,
  onAssign,
  allowInviteNew,
}: {
  open: boolean
  onClose: () => void
  title: string
  role: Role
  onAssign: (userId: string) => void
  allowInviteNew?: { emailLabel: string }
}) {
  const data = usePlatformData()
  const [, setUsers] = useCollection('users')
  const candidates = data.users.filter((u) => u.role === role)
  const [selected, setSelected] = useState<string>(candidates[0]?.id ?? '')
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  const [newEmail, setNewEmail] = useState('')

  function handleSubmit() {
    if (mode === 'existing' && selected) {
      onAssign(selected)
    } else if (mode === 'new' && newEmail) {
      const id = `invited:${newEmail.trim().toLowerCase()}`
      setUsers((previous) => previous.some((user) => user.id === id) ? previous : [...previous, {
        id, name: newEmail.trim(), email: newEmail.trim(), role,
        scopeSiteIds: [], status: 'invited',
      }])
      onAssign(id)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button onClick={onClose} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Gửi lời mời
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        {allowInviteNew && (
          <div className="flex gap-2 rounded-lg bg-gray-100 dark:bg-ink-800 p-1">
            <button
              onClick={() => setMode('existing')}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium ${mode === 'existing' ? 'bg-white dark:bg-ink-900 shadow-sm' : 'text-gray-500 dark:text-ink-400'}`}
            >
              Chọn tài khoản có sẵn
            </button>
            <button
              onClick={() => setMode('new')}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium ${mode === 'new' ? 'bg-white dark:bg-ink-900 shadow-sm' : 'text-gray-500 dark:text-ink-400'}`}
            >
              Mời qua email mới
            </button>
          </div>
        )}

        {mode === 'existing' ? (
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Chọn người dùng</span>
            <select value={selected} onChange={(e) => setSelected(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2">
              {candidates.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">{allowInviteNew?.emailLabel}</span>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ten@congty.vn"
              className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2"
            />
            <span className="mt-1 block text-xs text-gray-400 dark:text-ink-500">
              Người được mời sẽ tự đặt mật khẩu qua link gửi tới email này, không cần Admin tạo tài khoản thủ công.
            </span>
          </label>
        )}
      </div>
    </Modal>
  )
}
