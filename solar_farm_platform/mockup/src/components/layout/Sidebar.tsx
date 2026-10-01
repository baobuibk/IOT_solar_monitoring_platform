import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isAllowed } from '../../data/permissions'

interface NavLeaf {
  type: 'link'
  to: string
  label: string
  icon: string
  show: boolean
}

interface NavGroup {
  type: 'group'
  label: string
  icon: string
  show: boolean
  children: NavLeaf[]
}

type NavEntry = NavLeaf | NavGroup

function link(to: string, label: string, icon: string, show: boolean): NavLeaf {
  return { type: 'link', to, label, icon, show }
}

export function Sidebar() {
  const { role } = useAuth()
  const location = useLocation()
  const isOwner = role === 'site_owner'

  const items: NavEntry[] = [
    link('/dashboard', isOwner ? 'Site của tôi' : 'Fleet Dashboard', '📊', true),
    link('/connected-monitoring', 'Giám sát kết nối', '🔌', true),
    link('/fleet-map', 'Fleetview', '🗺️', !isOwner),
    link('/sites', 'Site & Thiết bị', '🏭', !isOwner),
    {
      type: 'group',
      label: 'Cảnh báo',
      icon: '🚨',
      show: true,
      children: [
        link('/alarms', 'Đang mở (Active)', '🔴', true),
        link('/alarms/log', 'Nhật ký (Log)', '📜', true),
        link('/alarms/config', 'Cấu hình (Config)', '⚙️', isAllowed(role, 'alarmconfig.manage')),
        link('/alarms/snooze', 'Tạm ẩn (Snooze)', '🔕', isAllowed(role, 'alarmsnooze.manage')),
        link('/alarms/subscriptions', 'Đăng ký nhận tin', '🔔', isAllowed(role, 'alarmsubscription.manage')),
      ],
    },
    {
      type: 'group',
      label: 'Phân tích & Báo cáo',
      icon: '📈',
      show: true,
      children: [
        link('/reports', 'Báo cáo & Xếp hạng', '🏆', true),
        link('/reports/general', 'Báo cáo tổng hợp', '📄', true),
        link('/charting-tool', 'Công cụ biểu đồ', '📐', true),
        link('/data-export', 'Xuất dữ liệu', '📦', isAllowed(role, 'dataexport.create')),
        link('/budget/production', 'Ngân sách Sản lượng', '💰', true),
        link('/budget/grid-inject', 'Ngân sách Phát lên lưới', '🔌', true),
        link('/budget/insolation', 'Ngân sách Bức xạ', '☀️', true),
      ],
    },
    link('/model-registry', 'Model Registry', '🧪', isAllowed(role, 'assetmodel.manage') || isAllowed(role, 'driver.manage')),
    link('/configuration', 'Rule Engine', '🔀', isAllowed(role, 'alarmrule.default.manage') || isAllowed(role, 'alarmrule.site.manage')),
    link('/users', 'Người dùng & Phân quyền', '👥', isAllowed(role, 'user.manage') || isAllowed(role, 'user.invite_owner')),
    link('/investor-view', 'Ứng dụng khách hàng', '💼', isAllowed(role, 'investorview.view')),
    link('/about', 'About', 'ℹ️', true),
  ]

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 md:flex">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="text-2xl">☀️</span>
        <div>
          <p className="text-sm font-semibold leading-tight text-gray-900 dark:text-ink-50">Solar Farm Cloud</p>
          <p className="text-xs text-gray-400 dark:text-ink-500">GreenVolt O&M — mockup</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {items
          .filter((i) => i.show)
          .map((item) =>
            item.type === 'link' ? (
              <NavLinkItem key={item.to} item={item} />
            ) : (
              <NavGroupItem key={item.label} group={item} currentPath={location.pathname} />
            ),
          )}
      </nav>
      <div className="border-t border-gray-100 dark:border-ink-800 px-5 py-4 text-xs text-gray-400 dark:text-ink-500">
        Prototype UI — dữ liệu mẫu, không kết nối backend thật.
      </div>
    </aside>
  )
}

function NavLinkItem({ item }: { item: NavLeaf }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
          isActive ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300' : 'text-gray-600 dark:text-ink-300 hover:bg-gray-50 dark:hover:bg-ink-800 hover:text-gray-900 dark:hover:text-ink-50'
        }`
      }
    >
      <span className="text-base">{item.icon}</span>
      {item.label}
    </NavLink>
  )
}

function NavGroupItem({ group, currentPath }: { group: NavGroup; currentPath: string }) {
  const visibleChildren = group.children.filter((c) => c.show)
  const hasActiveChild = visibleChildren.some((c) => currentPath.startsWith(c.to))
  const [open, setOpen] = useState(hasActiveChild)

  if (visibleChildren.length === 0) return null

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
          hasActiveChild ? 'text-brand-700 dark:text-brand-300' : 'text-gray-600 dark:text-ink-300 hover:bg-gray-50 dark:hover:bg-ink-800 hover:text-gray-900 dark:hover:text-ink-50'
        }`}
      >
        <span className="text-base">{group.icon}</span>
        <span className="flex-1 text-left">{group.label}</span>
        <span className={`text-xs text-gray-400 dark:text-ink-500 transition-transform ${open ? 'rotate-90' : ''}`}>›</span>
      </button>
      {open && (
        <div className="ml-3 space-y-0.5 border-l border-gray-100 dark:border-ink-800 pl-3">
          {visibleChildren.map((child) => (
            <NavLinkItem key={child.to} item={child} />
          ))}
        </div>
      )}
    </div>
  )
}
