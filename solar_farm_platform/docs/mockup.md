# Mockup / Prototype

Song song với tài liệu kiến trúc/chức năng, repo có sẵn một **mockup giao diện chạy được** tại thư mục `mockup/` (ngang cấp với `docs/`, xem gốc repo) — React + TypeScript + Vite + Tailwind, cho phép build và xem thử các page/component/luồng thao tác mô tả trong [User Stories](user-stories/index.md) và [Chức năng hệ thống](features/site-device-management.md).

Đây **không phải** ứng dụng production: màn hình prototype chưa nối vào API giám sát cục bộ, không có time-series thiết bị thật — dữ liệu gồm fixture (`mockup/src/data/mockData.ts`), chuỗi lịch sử tổng hợp (`src/lib/mockSeries.ts`) và số đo trực tiếp mô phỏng (`src/lib/liveData.ts`). Mục tiêu duy nhất là giúp hình dung **page nào có gì, component nào làm gì, và RBAC theo 4 vai trò trông như thế nào khi thao tác thật**.

## Trạng thái dữ liệu và đăng nhập

Đăng nhập chọn persona hoặc email tài khoản mẫu với mật khẩu bất kỳ không rỗng; không xác thực với server. Persona và collection cấu hình được lưu trong localStorage. Site/asset/model/alarm dùng store chung nên giữ được qua navigation/reload. Store này chưa đồng bộ với database API local.

Đây là giới hạn của prototype, không phải cam kết về lưu trữ hoặc cách ly tenant. Xem [Hiện trạng triển khai & phần còn thiếu](implementation-status.md).

## Chạy thử

```bash
cd mockup
npm install
npm run dev
```

Yêu cầu Node.js 20.19+ (nhánh 20.x) hoặc ≥ 22.12, theo `engines` của Vite 8 và `@vitejs/plugin-react` hiện tại. Xem chi tiết tại `mockup/README.md` (ở gốc repo, ngoài phạm vi site tài liệu này).

## Bản đồ Page ↔ Component ↔ Tài liệu chức năng

| Page (route) | Component chính | Tài liệu liên quan |
|---|---|---|
| `/login` | Chọn persona hoặc email demo + mật khẩu không rỗng | [Quản lý người dùng & phân quyền](features/user-access-management.md) |
| `/signup`, `/forgot-password`, `/reset-password` | Form mô phỏng; chưa tạo tài khoản, gửi email hay lưu mật khẩu | [Quản lý người dùng & phân quyền](features/user-access-management.md) |
| `/connected-monitoring` | `ConnectedMonitoringPage`: API local, token scope, AC power và timestamp/quality/source | [Giám sát cục bộ](local-monitoring.md) |
| `/dashboard` | `KpiCard`, `SiteCard` | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/sites` | `AddSiteWizard` | [Quản lý Site & Thiết bị](features/site-device-management.md) |
| `/sites/:id` | `AssetTree`, `AddAssetModal`, `AssignPersonModal` | [Domain Model](architecture/domain-model.md), [Tích hợp thiết bị & giao thức](architecture/device-integration.md) |
| `/sites/:id` → tab **Sơ đồ đơn tuyến** | `SiteDiagramEditor` — kéo-thả khối thiết bị/ký hiệu tự do, vẽ đường nối | [Site Diagram](architecture/domain-model.md#site-diagram), [Quản lý Site & Thiết bị](features/site-device-management.md) |
| `/sites/:id` → tab **Gateway & Kết nối** | `SiteGatewaysPanel`, `AddGatewayModal`, `AddInterfaceModal`, `BindDeviceModal`, `GatewayConfigModal`, `LiveDataModal` | [Tích hợp thiết bị & giao thức](architecture/device-integration.md#modbus-topology-json), [Detailed Story — Lắp đặt & Commissioning Site](user-stories/site-installation-detailed.md#step-5b-kiem-tra-du-lieu-truc-tiep) |
| `/sites/:id` → tab **Năng lượng & PR** | `ZonePrPanel`, `ZoneConfigModal` — gán nhiều Meter + 1 Weather Station cho mỗi Zone | [Phân tích & Báo cáo](features/analytics-reporting.md#zone-energy-pr), [Domain Model](architecture/domain-model.md) |
| `/sites/:id` → tab **Danh sách thiết bị** | `DeviceListPanel` — bảng trạng thái mock theo loại thiết bị (Inverter/Meter/Weather Station) | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/sites/:id` → tab **Chẩn đoán String** | `TopologyPanel` — chọn Inverter, xem dòng điện từng string, đánh dấu bất thường | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/sites/:id` → tab **Availability** | `AvailabilityPanel` — 3 ring Time-based Availability, `DonutChart` phân rã downtime, xu hướng 30 ngày | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/fleet-map` | `FleetMap` — bản đồ pin theo toạ độ thật, drill-down theo khu vực | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/alarms` | `AlarmDetailModal` | [Cảnh báo & Alarm](features/alarm-management.md) |
| `/alarms/log` | Bộ lọc đầy đủ (thời gian/severity/category/ACK/status) | [Cảnh báo & Alarm](features/alarm-management.md) |
| `/alarms/config` | Ma trận Severity × Category | [Cảnh báo & Alarm](features/alarm-management.md) |
| `/alarms/snooze` | `SnoozeRuleModal`, tab Valid/Invalid Rules | [Cảnh báo & Alarm](features/alarm-management.md) |
| `/alarms/subscriptions` | `SubscriptionModal` | [Cảnh báo & Alarm](features/alarm-management.md) |
| `/reports` | Bảng benchmark, Leaderboard (Budget Completion + Performance Ranking), `ScheduleReportModal` | [Phân tích & Báo cáo](features/analytics-reporting.md) |
| `/reports/general` | Tab Production/Operation/Site/Device Report | [Phân tích & Báo cáo](features/analytics-reporting.md) |
| `/charting-tool` | Template My/System, `NewAnalysisModal` | [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| `/data-export` | `ExportTaskModal` | [Phân tích & Báo cáo](features/analytics-reporting.md) |
| `/budget/production`, `/budget/grid-inject`, `/budget/insolation` | `BudgetPage` (dùng chung, tham số hoá theo loại) | [Phân tích & Báo cáo](features/analytics-reporting.md) |
| `/investor-view` | Dashboard rút gọn (`RingStat`, `ComboChart`) | [Giám sát & Dashboard](features/monitoring-dashboard.md), [User Stories — Site Owner](user-stories/site-owner.md) |
| `/model-registry` | `AssetModelForm`, `SandboxTestModal` — Draft → Test → Publish/Deprecate | [Model Registry](architecture/model-registry.md), [Cấu hình & Mở rộng](features/configuration-extensibility.md) |
| `/configuration` | `RuleBuilder` (Rule Engine) | [Khả năng mở rộng cấu hình](architecture/extensibility.md), [Cấu hình & Mở rộng](features/configuration-extensibility.md) |
| `/users` | `InviteUserModal`, `PermissionMatrix` | [Quản lý người dùng & phân quyền](features/user-access-management.md) |
| `/about` | User Manual / Release Note | — |

## RBAC sống trong mockup

`mockup/src/data/permissions.ts` là bản triển khai trực tiếp của ma trận quyền tại [Quản lý người dùng & phân quyền](features/user-access-management.md). Khi tài liệu đó thay đổi, hãy cập nhật đồng thời file này để mockup không lệch khỏi thiết kế đã thống nhất.

## Tham khảo: giao diện mẫu EnOS Solar M&C {: #tham-khao-enos }

Repo `sample_platform/Monitoring Web/` (ngoài phạm vi `solar_farm_platform/`, xem gốc `IOT_project/`) chứa 24 ảnh chụp màn hình của **EnOS Solar M&C** — nền tảng Fleet APM thương mại của Envision Digital, đang được TotalEnergies dùng vận hành thực tế (site mẫu "Fu Luh", 1.19 MWp, C&I self-consumption). Ảnh này **không phải mockup của repo này**, chỉ dùng làm tham khảo UI/logic cho một nền tảng cùng nhóm "Fleet Monitoring/APM" đã khảo sát ở [Khảo sát thị trường](survey/platforms.md#enos-solar-mc). Bảng dưới tóm tắt từng màn hình đã xem, đối chiếu với route/tài liệu tương ứng trong repo này.

Các bảng dưới đây đối chiếu giao diện tham khảo với màn hình prototype; không xác nhận tương đương chức năng vận hành. Những khác biệt về bố cục và mô phỏng gồm:

- **Bản đồ Fleetview**: dùng panel trừu tượng đặt pin theo toạ độ thật (`FleetMap`) thay vì tích hợp thư viện GIS/tile server thật — tránh phụ thuộc mạng ngoài, giữ đúng triết lý "mock 100% phía client" của repo.
- **Site View + Site KPI** (2 màn hình riêng ở EnOS) → gộp vào 1 tab **Tổng quan (Site KPI)** trong `/sites/:id`.
- **Leaderboard** (màn riêng ở EnOS) → gộp vào `/reports` làm mục "Xếp hạng", vì `ReportsPage` đã có sẵn bảng benchmark tương tự.
- **Production/Operation/Site/Device Report** (4 trang riêng ở EnOS) → 1 trang `/reports/general` với tab nội bộ.
- **Budget Production/Grid-inject/Insolation** (3 trang gần như giống hệt UI ở EnOS) → 1 component `BudgetPage` dùng chung, gắn ở 3 route khác nhau.
- **Device List/Topology Analysis/Availability** (vào từ Site Monitor sau khi chọn site ở EnOS) → 3 tab mới trong `/sites/:id`, nhất quán với cách `gateways`/`energy`/`diagram` đã là tab thay vì route riêng.
- **Client Application** (app-switcher riêng ở EnOS) → 1 route độc lập `/investor-view`, không dựng thêm 1 shell/sidebar thứ hai.
- **Data Export**: tác vụ mới tạo xong ngay (`status: 'success'`); chưa có worker tạo file hoặc nút tải file thật.

### Nhóm Monitoring & Control (ứng dụng vận hành)

| Màn hình EnOS | Chức năng quan sát được | Đối chiếu trong repo này |
|---|---|---|
| Login | Đăng nhập username/password, chọn ngôn ngữ, link User Agreement/Privacy/Cookie Notice | Tương ứng `/login` — [Quản lý người dùng & phân quyền](features/user-access-management.md) |
| Fleetview | Bản đồ vệ tinh, drill-down theo breadcrumb Tenant → OU → Country → Region → Site; panel bên phải hiện công suất/sản lượng/CO₂ khi chọn 1 node; chọn node lá thì chuyển sang panel chi tiết site (ảnh, trạng thái, biểu đồ Irradiance/Active Power) | `/fleet-map` (`FleetMap`) — bản đồ trừu tượng theo toạ độ thật (không dùng tile server thật, xem lý do ở đầu mục này), lọc theo khu vực, panel chi tiết khi click site |
| Site List | Danh sách site dạng card với tab lọc theo trạng thái (All/Malfunctioned/Underperformed/Connection Interrupted/Normal), mỗi card có mini power-curve, dãy icon trạng thái thiết bị | `/sites` (`SitesPage`) — đã có tab lọc theo `SiteStatus` (Bình thường/Có cảnh báo/Nghiêm trọng/Commissioning) |
| Site View | Tổng quan 1 site: đếm Inverter/String/Alarm theo trạng thái, chọn khoảng Daily/Monthly/Yearly/Total, 2 biểu đồ (Production vs Irradiation dạng cột, Active Power vs Irradiance dạng đường), bảng **Inverter Ranking** theo Yield/Production/Power Ratio | Tương ứng `/sites/:id` tab **Tổng quan (Site KPI)** — đã có `ComboChart` Production/Irradiation + bảng Inverter Ranking, xem [Giám sát & Dashboard](features/monitoring-dashboard.md) |
| Site KPI | Dashboard dạng widget rời (Production & Irradiation, Yield gauge, Site Metrics gồm Revenue, Inverter/Energy Meter Production đối chiếu chênh lệch %, bảng xếp hạng Inverter theo Yield và theo Production) | Hợp nhất vào tab **Tổng quan (Site KPI)** ở trên thay vì tách trang riêng — xem quyết định thiết kế tại đầu file này |
| Device List | 3 tab Inverter/Meter/Weather Station, lọc theo trạng thái (vd. "Night State") và Action Level, bảng nhiều cột (Syst. Diag., State, Meter-read Total Energy, Active Power, Input Power...) | `/sites/:id` tab **Danh sách thiết bị** (`DeviceListPanel`) — bảng theo loại thiết bị, cạnh `AssetTree` (dạng cây) |
| Topology Analysis | Sơ đồ vật lý Transformer/Inverter/String; chọn 1 inverter hiện lưới **20 giá trị dòng điện (Current1–20)** từng string, kèm nhiệt độ nội bộ và độ lệch (deviation) — dùng để khoanh vùng string bám bụi/che bóng/hỏng | `/sites/:id` tab **Chẩn đoán String** (`TopologyPanel`) — chọn Inverter, xem lưới dòng điện từng string, đánh dấu string bất thường |
| Availability | 3 chỉ số Time-based Availability (Operational/Technical/Customized) dạng gauge %, donut chart phân rã *lý do* downtime (Full/Partial Capability, Low Irradiance, Snow Cover, Temperature Range, Requested Shutdown, Equipment/Power System Failure...), biểu đồ xu hướng theo ngày | `/sites/:id` tab **Availability** (`AvailabilityPanel`) — 3 `RingStat`, `DonutChart` phân rã nguyên nhân, xu hướng 30 ngày |
| Charting Tool | Công cụ tự dựng biểu đồ/bảng no-code theo 3 nguồn template (OU Template dùng chung tổ chức / My Template cá nhân / System Template có sẵn), nút **+ New Analysis** | `/charting-tool` — tab My Template/System Template, modal **+ New Analysis** (chọn site/metric/loại biểu đồ/khoảng thời gian) |

### Nhóm Alarm

| Màn hình EnOS | Chức năng quan sát được | Đối chiếu trong repo này |
|---|---|---|
| Active Alarm | Danh sách alarm đang mở, lọc theo site/severity/category, tổng hợp theo (Aggregate By) | Tương ứng `/alarms` — [Cảnh báo & Alarm](features/alarm-management.md) |
| Alarm Log | Lịch sử alarm với bộ lọc đầy đủ: khoảng thời gian, Severity (Info/Warning/Fault), ACK Status (Acknowledged/Unacknowledged), Alarm Status (Active/Recovered), Category | Mở rộng chi tiết của [Cảnh báo & Alarm](features/alarm-management.md) (vòng đời Raised→Acknowledged→Resolved) |
| Alarm Config | Cấu hình theo ma trận **Severity (Info/Warning/Fault) × Category (Device/Performance/Facility Alarm)**: bật popup, yêu cầu acknowledgment, mã màu riêng từng ô | `/alarms/config` — dùng lại `AlarmSeverity` 4 mức sẵn có (critical/major/minor/warning) làm 1 trục thay vì thêm vocabulary Info/Warning/Fault riêng của EnOS, tránh 2 hệ severity song song trong cùng mockup |
| Alarm Snooze | Tạm ẩn (snooze) alarm theo rule, có lý do (Reason), tách 2 tab Valid/Invalid Rules | `/alarms/snooze` — tab Valid/Invalid Rules, `SnoozeRuleModal`; valid/invalid suy ra từ mốc thời gian `to` |
| Alarm Subscription | Đăng ký nhận thông báo theo Site+Device / Alarm Type / Severity, chọn kênh (SMS, Email tóm tắt, Email chi tiết), quản lý danh sách người nhận | Cụ thể hoá mục "Đa kênh thông báo" đã có ở [Cảnh báo & Alarm](features/alarm-management.md) |

### Nhóm General Report / Data Report / Site Management

| Màn hình EnOS | Chức năng quan sát được | Đối chiếu trong repo này |
|---|---|---|
| Production / Operation / Site / Device Report | 4 loại báo cáo dạng bảng, người dùng tự chọn cột metric hiển thị + khoảng thời gian + đối tượng, rồi Search/Export; Operation Report có thêm biểu đồ sản lượng theo giờ | Cụ thể hoá "Báo cáo hiệu suất định kỳ" ở [Phân tích & Báo cáo](features/analytics-reporting.md); **Site Report** minh hoạ rõ khái niệm "Loss analysis" (tách Power System Failure / Requested Shutdown / Power Limitation / Equipment Failure Downtime Loss) |
| Data Export | Trung tâm tác vụ xuất dữ liệu **bất đồng bộ**: chọn phạm vi (Site/Inverter/Weather Station/Energy Meter) + tag/metric + khoảng thời gian, xuất file gộp hoặc tách riêng theo site/device; lịch sử tác vụ có trạng thái Success, số lượt tải, và **hết hạn tải sau một thời gian** | `/data-export` (`ExportTaskModal`) — trong mockup mỗi tác vụ mới tạo xong ngay với status `success` (chưa có worker, file xuất hoặc thao tác tải thật) |
| Budget Production / Budget Grid-inject / Budget Insolation | 3 bảng ngân sách nhập tay theo tháng/năm (có import hàng loạt qua template Excel) cho Sản lượng, Sản lượng phát lên lưới, và Bức xạ lý thuyết; mỗi bảng có biểu đồ Actual vs Budget kèm đường % hoàn thành | `/budget/production`, `/budget/grid-inject`, `/budget/insolation` — dùng chung 1 component `BudgetPage` tham số hoá theo loại; import hàng loạt qua Excel chưa mô phỏng (nhập trực tiếp từng ô) |
| Leaderboard | Xếp hạng site theo tỉ lệ hoàn thành ngân sách sản lượng, và xếp hạng theo Yield/PR (ngày/tháng/năm/tổng) | Hợp nhất vào `/reports` (mục "Xếp hạng") thay vì tách route riêng — xem quyết định thiết kế tại đầu file này |

### Ứng dụng riêng cho nhà đầu tư (Client Application)

Menu góc trên-trái cho phép chuyển hẳn sang app khác trong cùng hệ sinh thái: **Monitoring & Control** (vận hành, các màn hình ở trên) vs. **Client Application** (dashboard rút gọn: % hoàn thành kế hoạch sản lượng, Power Ratio, Real Time Power vs Irradiance, Site Metric Yield/CO₂/Consumption, gauge PR, biểu đồ Production vs Irradiation và PR theo ngày) — rõ ràng nhắm tới nhà đầu tư/chủ site thay vì kỹ thuật viên. Trong mockup, đây là route riêng `/investor-view` (site_owner + admin) thay vì một app-switcher/sidebar riêng biệt — xem quyết định thiết kế tại đầu file này. Đây là minh hoạ cụ thể cho định hướng "Site Owner xem dashboard phân tích riêng, không lẫn với giao diện vận hành chi tiết" đã có trong [User Stories — Site Owner](user-stories/site-owner.md).

**Phạm vi đối chiếu:** prototype đã có các nhóm màn hình tương ứng, nhưng còn thiếu state dùng chung, ingestion, xác thực server, xử lý alarm, report/export và driver thật. Xem [Hiện trạng triển khai](implementation-status.md) trước khi đánh giá mức độ hoàn thành.
