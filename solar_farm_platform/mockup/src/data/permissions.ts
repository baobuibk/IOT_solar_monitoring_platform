import type { Role } from '../types'

export type PermissionLevel = 'yes' | 'scoped' | 'no'

export interface PermissionRow {
  key: string
  label: string
  category: string
  levels: Record<Role, PermissionLevel>
  note?: Partial<Record<Role, string>>
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  installer: 'Installer',
  site_technician: 'Site Technician',
  site_owner: 'Site Owner',
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Quản trị viên tổ chức — toàn quyền trong phạm vi tenant.',
  installer: 'Khởi tạo site mới, provisioning & commissioning thiết bị, bàn giao site.',
  site_technician: 'Kỹ thuật viên bảo trì hiện trường, được gán vào site cụ thể.',
  site_owner: 'Khách hàng sở hữu site — chỉ xem site của mình, không sửa cấu hình.',
}

// Nguồn: docs/features/user-access-management.md — giữ đồng bộ 2 chiều với tài liệu.
export const PERMISSIONS: PermissionRow[] = [
  {
    key: 'user.manage',
    label: 'Quản lý user (mời/xoá/đổi vai trò) trong tenant',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'user.invite_owner',
    label: 'Mời Site Owner cho site vừa bàn giao',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'billing.manage',
    label: 'Cấu hình gói dịch vụ/billing',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'driver.manage',
    label: 'Quản lý Driver Registry (thêm/duyệt driver)',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'assetmodel.manage',
    label: 'Tạo Asset Model (Draft) & chạy Sandbox Test trong Model Registry',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'no', site_owner: 'no' },
    note: { installer: 'Chỉ tạo/test trong Model Registry, không tự publish sang production' },
  },
  {
    key: 'assetmodel.publish',
    label: 'Publish Asset Model đã qua Sandbox Test sang production (Core Platform)',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'auditlog.view',
    label: 'Xem audit log',
    category: 'Quản trị nền tảng & tổ chức',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'no' },
    note: {
      installer: 'Chỉ log liên quan site phụ trách',
      site_technician: 'Chỉ log liên quan site được gán',
    },
  },
  {
    key: 'site.create',
    label: 'Tạo Site mới',
    category: 'Quản lý Site & Thiết bị',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'site.delete',
    label: 'Xoá Site',
    category: 'Quản lý Site & Thiết bị',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'device.provision',
    label: 'Provisioning/commissioning Device, Gateway',
    category: 'Quản lý Site & Thiết bị',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'scoped', site_owner: 'no' },
    note: { site_technician: 'Chỉ thay thế thiết bị cùng Asset Model trong site được gán' },
  },
  {
    key: 'device.edit_connection',
    label: 'Sửa connection_config của Device đang chạy',
    category: 'Quản lý Site & Thiết bị',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'scoped', site_owner: 'no' },
    note: { site_technician: 'Trong site được gán' },
  },
  {
    key: 'technician.assign',
    label: 'Gán Site Technician phụ trách 1 site',
    category: 'Quản lý Site & Thiết bị',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'no', site_owner: 'no' },
    note: { installer: 'Trong bước bàn giao' },
  },
  {
    key: 'alarmrule.default.manage',
    label: 'Cấu hình Alarm Rule mặc định theo Asset Model (toàn tenant)',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'alarmrule.site.manage',
    label: 'Cấu hình Alarm Rule riêng cho 1 site',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'no' },
    note: {
      installer: 'Trong giai đoạn commissioning',
      site_technician: 'Chỉ đề xuất điều chỉnh ngưỡng',
    },
  },
  {
    key: 'alarm.ack',
    label: 'Xác nhận (acknowledge) Alarm',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'yes', site_owner: 'scoped' },
    note: {
      installer: 'Site phụ trách',
      site_owner: 'Chỉ xác nhận đã biết, không xử lý kỹ thuật',
    },
  },
  {
    key: 'alarm.resolve',
    label: 'Đánh dấu Alarm đã xử lý kỹ thuật (resolve)',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'yes', site_owner: 'no' },
    note: { installer: 'Site phụ trách' },
  },
  {
    key: 'workorder.manage',
    label: 'Tạo/đóng Work Order',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'yes', site_owner: 'scoped' },
    note: { site_owner: 'Chỉ tạo yêu cầu, không tự đóng' },
  },
  {
    key: 'control.command',
    label: 'Gửi lệnh điều khiển thiết bị (setpoint/curtailment)',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'scoped' },
    note: {
      installer: 'Chỉ trong test/commissioning',
      site_technician: 'Cần được cấp quyền riêng + audit chặt',
      site_owner: 'Chỉ duyệt yêu cầu, không thao tác trực tiếp',
    },
  },
  {
    key: 'alarmconfig.manage',
    label: 'Cấu hình mức độ nghiêm trọng & popup cảnh báo (Alarm Config)',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'alarmsnooze.manage',
    label: 'Tạm ẩn (snooze) cảnh báo có kiểm soát',
    category: 'Vận hành, Alarm & Điều khiển',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'no' },
    note: { installer: 'Trong giai đoạn commissioning', site_technician: 'Site được gán' },
  },
  {
    key: 'dashboard.fleet',
    label: 'Xem dashboard tổng hợp nhiều site (fleet view)',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'no' },
    note: { installer: 'Site được phân công', site_technician: 'Site được gán' },
  },
  {
    key: 'dashboard.site',
    label: 'Xem dashboard/báo cáo của 1 site cụ thể',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'yes' },
  },
  {
    key: 'report.export',
    label: 'Xuất/lên lịch báo cáo định kỳ',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'no', site_technician: 'scoped', site_owner: 'yes' },
    note: { site_technician: 'Báo cáo bảo trì' },
  },
  {
    key: 'customfield.manage',
    label: 'Quản lý Custom Field',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'alarmsubscription.manage',
    label: 'Đăng ký nhận cảnh báo theo nhu cầu riêng (Alarm Subscription)',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'yes', site_technician: 'yes', site_owner: 'yes' },
  },
  {
    key: 'budget.manage',
    label: 'Thiết lập ngân sách sản lượng/phát lưới/bức xạ (Budget)',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'no' },
  },
  {
    key: 'dataexport.create',
    label: 'Xuất dữ liệu thô hàng loạt (Data Export) theo site/thiết bị',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'scoped', site_technician: 'scoped', site_owner: 'scoped' },
    note: { installer: 'Site được phân công', site_technician: 'Site được gán', site_owner: 'Site sở hữu' },
  },
  {
    key: 'investorview.view',
    label: 'Xem dashboard rút gọn dành cho nhà đầu tư (Client Application)',
    category: 'Dashboard, Báo cáo & Thông báo',
    levels: { admin: 'yes', installer: 'no', site_technician: 'no', site_owner: 'yes' },
  },
]

export function permissionLevel(role: Role, key: string): PermissionLevel {
  const row = PERMISSIONS.find((p) => p.key === key)
  if (!row) return 'no'
  return row.levels[role]
}

export function isAllowed(role: Role, key: string): boolean {
  return permissionLevel(role, key) !== 'no'
}

export function permissionNote(role: Role, key: string): string | undefined {
  const row = PERMISSIONS.find((p) => p.key === key)
  return row?.note?.[role]
}
