import { Badge } from './Badge'
import { ROLE_LABELS } from '../../data/permissions'
import type { AlarmCategory, AlarmSeverity, AlarmStatus, BudgetType, Role, SiteStatus } from '../../types'

export function SiteStatusBadge({ status }: { status: SiteStatus }) {
  const map: Record<SiteStatus, { label: string; color: 'green' | 'amber' | 'red' | 'blue' }> = {
    healthy: { label: 'Hoạt động tốt', color: 'green' },
    warning: { label: 'Có cảnh báo', color: 'amber' },
    critical: { label: 'Nghiêm trọng', color: 'red' },
    commissioning: { label: 'Đang commissioning', color: 'blue' },
  }
  const cfg = map[status]
  return <Badge color={cfg.color}>{cfg.label}</Badge>
}

export function SeverityBadge({ severity }: { severity: AlarmSeverity }) {
  const map: Record<AlarmSeverity, { label: string; color: 'red' | 'amber' | 'blue' | 'gray' }> = {
    critical: { label: 'Critical', color: 'red' },
    major: { label: 'Major', color: 'amber' },
    minor: { label: 'Minor', color: 'blue' },
    warning: { label: 'Warning', color: 'gray' },
  }
  const cfg = map[severity]
  return <Badge color={cfg.color}>{cfg.label}</Badge>
}

export function AlarmStatusBadge({ status }: { status: AlarmStatus }) {
  const map: Record<AlarmStatus, { label: string; color: 'red' | 'amber' | 'green' }> = {
    active: { label: 'Đang mở', color: 'red' },
    acknowledged: { label: 'Đã xác nhận', color: 'amber' },
    resolved: { label: 'Đã xử lý', color: 'green' },
  }
  const cfg = map[status]
  return <Badge color={cfg.color}>{cfg.label}</Badge>
}

export function AlarmCategoryBadge({ category }: { category: AlarmCategory }) {
  const map: Record<AlarmCategory, { label: string; color: 'blue' | 'purple' | 'amber' }> = {
    device: { label: 'Device Alarm', color: 'blue' },
    performance: { label: 'Performance Alarm', color: 'purple' },
    facility: { label: 'Facility Alarm', color: 'amber' },
  }
  const cfg = map[category]
  return <Badge color={cfg.color}>{cfg.label}</Badge>
}

export function BudgetTypeBadge({ type }: { type: BudgetType }) {
  const map: Record<BudgetType, { label: string; color: 'blue' | 'green' | 'amber' }> = {
    production: { label: 'Sản lượng', color: 'green' },
    grid_inject: { label: 'Phát lên lưới', color: 'blue' },
    insolation: { label: 'Bức xạ', color: 'amber' },
  }
  const cfg = map[type]
  return <Badge color={cfg.color}>{cfg.label}</Badge>
}

export function RoleBadge({ role }: { role: Role }) {
  const map: Record<Role, 'purple' | 'blue' | 'green' | 'gray'> = {
    admin: 'purple',
    installer: 'blue',
    site_technician: 'green',
    site_owner: 'gray',
  }
  return <Badge color={map[role]}>{ROLE_LABELS[role]}</Badge>
}
