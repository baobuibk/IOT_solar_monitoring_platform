# Solar Farm Cloud Platform — UI Mockup

Prototype giao diện (clickable mockup) cho nền tảng mô tả tại `../docs/` (mkdocs). Toàn bộ dữ liệu là **mock phía client** (prototype dùng dữ liệu demo; API thử nghiệm riêng tại `../backend/`) — mục đích để xem trực quan các page/component/luồng thao tác theo 4 vai trò: **Admin, Installer, Site Technician, Site Owner**.

## Chạy thử

Yêu cầu Node.js 20.19+ (nhánh 20.x) hoặc ≥ 22.12, theo `engines` của Vite 8 và `@vitejs/plugin-react` hiện tại.

```bash
cd mockup
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ Vite in ra (mặc định `http://localhost:5173`). Trang đầu tiên là **Login (demo)** — chọn 1 trong 4 persona để vào ứng dụng với đúng quyền hạn của vai trò đó. Có thể đổi vai trò bất kỳ lúc nào qua avatar ở góc trên bên phải (**Chuyển vai trò**), không cần đăng xuất.

```bash
npm run build     # build production vào dist/
npm run preview   # xem thử bản build
```

## Các trang (pages)

| Page (route) | Component chính | Tài liệu liên quan |
|---|---|---|
| `/login` | Chọn persona hoặc email demo + mật khẩu không rỗng | [Quản lý người dùng & phân quyền](../docs/features/user-access-management.md) |
| `/signup`, `/forgot-password`, `/reset-password` | Form mô phỏng; chưa tạo tài khoản, gửi email hay lưu mật khẩu | [Quản lý người dùng & phân quyền](../docs/features/user-access-management.md) |
| `/connected-monitoring` | `ConnectedMonitoringPage`: API local, token scope, AC power và timestamp/quality/source | [Giám sát cục bộ](../docs/local-monitoring.md) |
| `/dashboard` | `KpiCard`, `SiteCard` | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/sites` | `AddSiteWizard` | [Quản lý Site & Thiết bị](../docs/features/site-device-management.md) |
| `/sites/:id` | `AssetTree`, `AddAssetModal`, `AssignPersonModal` | [Domain Model](../docs/architecture/domain-model.md), [Tích hợp thiết bị & giao thức](../docs/architecture/device-integration.md) |
| `/sites/:id` → tab **Sơ đồ đơn tuyến** | `SiteDiagramEditor` — kéo-thả khối thiết bị/ký hiệu tự do, vẽ đường nối | [Site Diagram](../docs/architecture/domain-model.md#site-diagram), [Quản lý Site & Thiết bị](../docs/features/site-device-management.md) |
| `/sites/:id` → tab **Gateway & Kết nối** | `SiteGatewaysPanel`, `AddGatewayModal`, `AddInterfaceModal`, `BindDeviceModal`, `GatewayConfigModal`, `LiveDataModal` | [Tích hợp thiết bị & giao thức](../docs/architecture/device-integration.md#modbus-topology-json), [Detailed Story — Lắp đặt & Commissioning Site](../docs/user-stories/site-installation-detailed.md#step-5b-kiem-tra-du-lieu-truc-tiep) |
| `/sites/:id` → tab **Năng lượng & PR** | `ZonePrPanel`, `ZoneConfigModal` — gán nhiều Meter + 1 Weather Station cho mỗi Zone | [Phân tích & Báo cáo](../docs/features/analytics-reporting.md#zone-energy-pr), [Domain Model](../docs/architecture/domain-model.md) |
| `/sites/:id` → tab **Danh sách thiết bị** | `DeviceListPanel` — bảng trạng thái mock theo loại thiết bị (Inverter/Meter/Weather Station) | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/sites/:id` → tab **Chẩn đoán String** | `TopologyPanel` — chọn Inverter, xem dòng điện từng string, đánh dấu bất thường | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/sites/:id` → tab **Availability** | `AvailabilityPanel` — 3 ring Time-based Availability, `DonutChart` phân rã downtime, xu hướng 30 ngày | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/fleet-map` | `FleetMap` — bản đồ pin theo toạ độ thật, drill-down theo khu vực | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/alarms` | `AlarmDetailModal` | [Cảnh báo & Alarm](../docs/features/alarm-management.md) |
| `/alarms/log` | Bộ lọc đầy đủ (thời gian/severity/category/ACK/status) | [Cảnh báo & Alarm](../docs/features/alarm-management.md) |
| `/alarms/config` | Ma trận Severity × Category | [Cảnh báo & Alarm](../docs/features/alarm-management.md) |
| `/alarms/snooze` | `SnoozeRuleModal`, tab Valid/Invalid Rules | [Cảnh báo & Alarm](../docs/features/alarm-management.md) |
| `/alarms/subscriptions` | `SubscriptionModal` | [Cảnh báo & Alarm](../docs/features/alarm-management.md) |
| `/reports` | Bảng benchmark, Leaderboard (Budget Completion + Performance Ranking), `ScheduleReportModal` | [Phân tích & Báo cáo](../docs/features/analytics-reporting.md) |
| `/reports/general` | Tab Production/Operation/Site/Device Report | [Phân tích & Báo cáo](../docs/features/analytics-reporting.md) |
| `/charting-tool` | Template My/System, `NewAnalysisModal` | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md) |
| `/data-export` | `ExportTaskModal` | [Phân tích & Báo cáo](../docs/features/analytics-reporting.md) |
| `/budget/production`, `/budget/grid-inject`, `/budget/insolation` | `BudgetPage` (dùng chung, tham số hoá theo loại) | [Phân tích & Báo cáo](../docs/features/analytics-reporting.md) |
| `/investor-view` | Dashboard rút gọn (`RingStat`, `ComboChart`) | [Giám sát & Dashboard](../docs/features/monitoring-dashboard.md), [User Stories — Site Owner](../docs/user-stories/site-owner.md) |
| `/model-registry` | `AssetModelForm`, `SandboxTestModal` — Draft → Test → Publish/Deprecate | [Model Registry](../docs/architecture/model-registry.md), [Cấu hình & Mở rộng](../docs/features/configuration-extensibility.md) |
| `/configuration` | `RuleBuilder` (Rule Engine) | [Khả năng mở rộng cấu hình](../docs/architecture/extensibility.md), [Cấu hình & Mở rộng](../docs/features/configuration-extensibility.md) |
| `/users` | `InviteUserModal`, `PermissionMatrix` | [Quản lý người dùng & phân quyền](../docs/features/user-access-management.md) |
| `/about` | User Manual / Release Note | — |


## Cách RBAC được mô phỏng

- `src/data/permissions.ts` chứa **đúng ma trận quyền** mô tả trong `docs/features/user-access-management.md`, dùng chung cho:
  - Component `<GuardedButton permission="...">` — tự động disable + tooltip giải thích khi vai trò hiện tại không đủ quyền.
  - Trang `/users` → tab **Ma trận quyền** — render trực tiếp từ cùng dữ liệu, cột vai trò hiện tại được highlight.
  - Ẩn/hiện mục trong sidebar theo `isAllowed(role, ...)`.
- `src/context/AuthContext.tsx` mô phỏng phạm vi truy cập site (`visibleSiteIds`) theo vai trò: Admin thấy toàn bộ, Installer/Site Technician thấy site được phân công/gán, Site Owner chỉ thấy site sở hữu.

## Giới hạn của mockup

- Prototype dùng store trình duyệt; API thử nghiệm riêng tại `../backend/` đã có SQLite và reader Modbus TCP, chưa kiểm chứng thiết bị thật. Fixture ở `src/data/mockData.ts`, chuỗi lịch sử tổng hợp ở `src/lib/mockSeries.ts`, số đo trực tiếp mô phỏng ở `src/lib/liveData.ts`.
- Persona ID được lưu trong localStorage. Login email mẫu + mật khẩu không rỗng không phải xác thực thật.
- Site/asset/model/alarm và cấu hình dùng store chung, lưu localStorage; đã đồng bộ giữa các page. Template biểu đồ cá nhân vẫn là state page.
- Bản đồ dùng pin theo toạ độ trên panel trừu tượng, chưa có GIS/tile server.
- Gateway push, sandbox test, notification, lịch báo cáo và export chưa chạy dịch vụ thật; chưa có file export/download.

Xem [Hiện trạng triển khai & phần còn thiếu](../docs/implementation-status.md) và [Build & Chạy thử](../docs/build-and-run.md). Chạy `npm test`, `npm run build` và `npm run lint` trước khi gửi thay đổi; test store cần Node 22.12+.
