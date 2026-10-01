import { siteById } from '../../state/platformStore'
import { usePlatformData } from '../../state/usePlatformData'
import { Modal } from '../ui/Modal'
import { AlarmStatusBadge, SeverityBadge } from '../ui/DomainBadges'
import { GuardedButton } from '../ui/GuardedButton'
import type { Alarm } from '../../types'

export function AlarmDetailModal({
  alarm,
  onClose,
  onAcknowledge,
  onResolve,
  onCreateWorkOrder,
}: {
  alarm: Alarm | null
  onClose: () => void
  onAcknowledge: (id: string) => void
  onResolve: (id: string) => void
  onCreateWorkOrder: (id: string) => void
}) {
  const data = usePlatformData()
  if (!alarm) return null
  const site = siteById(alarm.siteId)
  const workOrder = alarm.workOrderId ? data.workOrders.find((w) => w.id === alarm.workOrderId) : undefined

  return (
    <Modal open={!!alarm} onClose={onClose} title={alarm.title}>
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-2">
          <SeverityBadge severity={alarm.severity} />
          <AlarmStatusBadge status={alarm.status} />
        </div>

        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-xs text-gray-400 dark:text-ink-500">Site</dt>
            <dd className="font-medium text-gray-800 dark:text-ink-100">{site?.name ?? alarm.siteId}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 dark:text-ink-500">Asset</dt>
            <dd className="font-medium text-gray-800 dark:text-ink-100">{alarm.assetName}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 dark:text-ink-500">Thời điểm phát sinh</dt>
            <dd className="font-medium text-gray-800 dark:text-ink-100">{new Date(alarm.raisedAt).toLocaleString('vi-VN')}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 dark:text-ink-500">Work Order liên kết</dt>
            <dd className="font-medium text-gray-800 dark:text-ink-100">{workOrder ? `${workOrder.title} (${workOrder.status})` : '— chưa có —'}</dd>
          </div>
        </dl>

        <div className="rounded-lg bg-gray-50 dark:bg-ink-950 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-ink-500">Rule kích hoạt</p>
          <p className="mt-1 text-gray-700 dark:text-ink-200">{alarm.ruleDescription}</p>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-gray-100 dark:border-ink-800 pt-4">
          {alarm.status === 'active' && (
            <GuardedButton permission="alarm.ack" variant="secondary" onClick={() => onAcknowledge(alarm.id)}>
              ✓ Xác nhận (Acknowledge)
            </GuardedButton>
          )}
          {alarm.status === 'acknowledged' && (
            <GuardedButton permission="alarm.resolve" onClick={() => onResolve(alarm.id)}>
              ✓ Đánh dấu đã xử lý
            </GuardedButton>
          )}
          {!alarm.workOrderId && alarm.status !== 'resolved' && (
            <GuardedButton permission="workorder.manage" variant="secondary" onClick={() => onCreateWorkOrder(alarm.id)}>
              🛠️ Tạo Work Order
            </GuardedButton>
          )}
        </div>
      </div>
    </Modal>
  )
}
