import { useState } from 'react'
import { Card } from '../components/ui/Card'
import { Tabs } from '../components/ui/Tabs'

const RELEASE_NOTES = [
  { version: 'v0.4.0', date: '2026-09-15', notes: ['Thêm Fleetview, Alarm Log/Config/Snooze/Subscription, General Report, Data Export, Budget, Charting Tool, Client Application.'] },
  { version: 'v0.3.0', date: '2026-08-01', notes: ['Thêm Model Registry, Rule Engine, Sơ đồ đơn tuyến.'] },
  { version: 'v0.2.0', date: '2026-06-10', notes: ['Thêm Gateway & Kết nối, Năng lượng & PR theo Zone.'] },
  { version: 'v0.1.0', date: '2026-04-12', notes: ['Phiên bản mockup đầu tiên: Dashboard, Site, Alarm, Report, User.'] },
]

export function AboutPage() {
  const [tab, setTab] = useState<'manual' | 'notes'>('manual')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Solar Farm Cloud Platform — Mockup</h1>
        <p className="text-sm text-gray-500 dark:text-ink-400">Version v0.4.0 · Cập nhật 2026-09-15</p>
      </div>

      <Card className="!p-0">
        <div className="px-5 pt-4">
          <Tabs
            tabs={[
              { key: 'manual', label: 'User Manual' },
              { key: 'notes', label: 'Release Note' },
            ]}
            active={tab}
            onChange={(k) => setTab(k as 'manual' | 'notes')}
          />
        </div>

        {tab === 'manual' ? (
          <div className="space-y-3 p-5 text-sm text-gray-600 dark:text-ink-300">
            <p>
              Đây là mockup giao diện (không có backend/API thật) minh hoạ toàn bộ chức năng đã mô tả trong tài liệu thiết kế tại{' '}
              <code className="rounded bg-gray-100 dark:bg-ink-800 px-1">docs/</code>, ở mức độ hoàn thiện tương đương nền tảng tham khảo EnOS Solar M&C (xem{' '}
              <code className="rounded bg-gray-100 dark:bg-ink-800 px-1">docs/mockup.md</code>).
            </p>
            <p>Đổi vai trò (Admin/Installer/Site Technician/Site Owner) ở góc trên bên phải để xem giao diện và quyền hạn tương ứng từng vai trò.</p>
            <p>Toàn bộ dữ liệu là mock tĩnh phía client — thao tác tạo/sửa chỉ tồn tại trong phiên làm việc hiện tại, tải lại trang sẽ mất.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-ink-800">
            {RELEASE_NOTES.map((r) => (
              <div key={r.version} className="p-5">
                <p className="text-sm font-semibold text-gray-900 dark:text-ink-50">
                  {r.version} <span className="ml-2 font-normal text-gray-400 dark:text-ink-500">{r.date}</span>
                </p>
                <ul className="mt-1 list-disc pl-5 text-sm text-gray-600 dark:text-ink-300">
                  {r.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
