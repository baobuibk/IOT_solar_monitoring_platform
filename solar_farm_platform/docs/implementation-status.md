# Hiện trạng triển khai & phần còn thiếu

Đối chiếu với mã nguồn `mockup/src/` và `backend/` ngày **2026-10-01**. Các chương kiến trúc/chức năng là thiết kế mục tiêu; bảng dưới mô tả phần đã có trong repository.

## Phạm vi đang chạy

React 19, TypeScript, Vite 8, React Router 7 và Tailwind CSS tạo một prototype chạy hoàn toàn trong trình duyệt. Backend thử nghiệm Python/SQLite tại `backend/` đã có HTTP ingestion, token scope, config ACK và edge buffer; xem [Giám sát cục bộ](local-monitoring.md). Chưa có dịch vụ cloud hoặc MQTT broker. UI prototype và API dùng hai nguồn cấu hình riêng. Dữ liệu lấy từ fixture, chuỗi tổng hợp và dao động mô phỏng; không phải số đo thiết bị thực.

| Module | Đã có trong prototype | Còn thiếu để vận hành thật |
|---|---|---|
| Fleet/site monitoring | Dashboard, site list, pin theo toạ độ, investor view, biểu đồ | API AC power local đã có tại `/connected-monitoring`; còn nối dashboard fleet, lịch sử dài hạn và GIS |
| Site & Asset | Wizard, cây asset, sơ đồ kéo-thả, giao diện bàn giao | Lưu trữ dùng chung, đồng bộ site/asset và phân công người dùng |
| Gateway & commissioning | Interface/binding Modbus, tạo/copy JSON, trạng thái push mô phỏng, live/stale/no-data | API config/ACK, edge buffer và reader TCP đã có riêng; còn nối UI commissioning vào API và kiểm chứng thiết bị thực |
| Năng lượng & PR | Gán Meter/Weather Station theo Zone; PR zone và site trong `prCalculation.ts` | Dữ liệu đo cùng kỳ, xử lý thiếu/sai số liệu, kiểm thử công thức và đối soát |
| Alarm | Filter, ACK/resolve, log, config, snooze, subscription forms | Rule engine chạy trên telemetry, trạng thái dùng chung, email/SMS và audit bền vững |
| Report/budget/chart | Bảng, biểu đồ tổng hợp, nhập budget, tạo template và lịch báo cáo trong state | Truy vấn lịch sử, scheduler, file CSV/PDF, Excel import và worker export |
| Model Registry | Draft/test/publish/deprecate, kiểm tra metric key/unit và driver type | Sandbox đọc thiết bị thật, versioning/lưu trữ, chia sẻ model đã publish; đăng ký driver hiện là `alert` demo |
| Identity/RBAC | Bốn persona, site scoping, sidebar và `GuardedButton` | API local kiểm tra token tenant/site; còn user login production, OIDC/session, cấp/thu hồi token và đồng bộ identity |

## State và xác thực hiện tại

- `AuthContext.tsx` lưu **persona ID** trong localStorage; tải lại vẫn giữ persona. Đây không phải session xác thực.
- Login chấp nhận email mẫu và mật khẩu bất kỳ không rỗng. Signup/reset/forgot-password chỉ mô phỏng giao diện.
- Site/asset/model/gateway/alarm/user/budget và các collection cấu hình dùng store chung (`src/state/`), khởi tạo từ fixture và lưu localStorage có version. Thay đổi tồn tại qua navigation/reload; lỗi lưu trữ được thông báo. Template biểu đồ cá nhân vẫn là state riêng tại page.
- Site mới hiện trong trang chi tiết và được gán cho persona tạo site; phân công owner/technician dùng chung cho site scoping. Model publish xuất hiện trong form tạo/bind asset; ACK/resolve alarm đồng bộ dashboard/site/log. Đây là state demo trong trình duyệt, chưa đồng bộ vào database API.
- Report schedule và export task là bản ghi trong state. Badge Success, số lượt tải và expired chưa chứng minh có file hoặc tác vụ server thật.

## Quy tắc PR đang được mô phỏng

PR zone = năng lượng Meter / (công suất lắp đặt × reference yield từ Weather Station). PR site = tổng năng lượng thực / tổng năng lượng lý thuyết của các zone đủ cấu hình; không lấy trung bình cộng phần trăm PR. Kết quả hiện dùng metric fixture; cần kiểm thử thiếu dữ liệu, meter trùng và kỳ đo trước khi áp dụng cho telemetry thật.

## Khoảng trống giữa thiết kế và hệ thống chạy thật

| Khoảng trống | Việc cần hoàn thiện |
|---|---|
| State và lưu trữ | Store prototype và database API đã lưu riêng; còn nối UI CRUD vào API và thống nhất model/user data. |
| Thiết bị → dashboard | Đường local và reader TCP đã có; còn xác minh trên thiết bị thật, SunSpec discovery và ingestion cloud. |
| Alarm processing | Rule evaluation trên số đo, vòng đời alarm dùng chung, notification có retry và audit. |
| Background jobs | Scheduler/worker report/export, trạng thái tác vụ, file tải được và thời hạn tải. |
| Data-quality rules | Thiếu/stale/trễ/trùng, reset công tơ, timezone, kỳ đo và đầu vào PR. |
| Service contracts | Schema/version API và message, lỗi, idempotency, config ACK, timeout và replay. |
| Verification | Test store/API/edge đã có; còn browser regression, live PR, commissioning thiết bị thực và CI. |

[Sơ đồ kiến trúc](architecture/overview.md) đã bổ sung Gateway Management, Job Scheduler & Workers và Platform Operations. Observability, backup/restore, audit và lifecycle gateway đã được nhắc trong thiết kế trước đó; cần kế hoạch triển khai cụ thể, không xem là năng lực đang chạy.

## Ưu tiên hoàn thiện

1. State dùng chung của prototype đã có; tiếp theo nối cấu hình UI vào API để có một nguồn dữ liệu bền vững.
2. API local đã lưu config/telemetry và kiểm tra token tenant/site; tiếp theo IAM, quản lý token và deployment production.
3. Đường edge → HTTP → SQLite → dashboard đã kiểm thử bằng simulator; reader Modbus TCP đã kiểm thử bằng server cục bộ. Tiếp theo xác minh register map và chạy thiết bị thật; PR cần Meter/Weather Station hoặc bộ dữ liệu kiểm chứng tương ứng.
4. Rule engine/notification và worker report/export.
5. Kiểm thử tự động, CI và kiểm tra giao diện trên thiết bị thực.

Xem [Lộ trình](roadmap.md) cho các giai đoạn mục tiêu và [Build & Chạy thử](build-and-run.md) cho lệnh kiểm tra. Đã có test store bằng Node test runner và test API/edge bằng Python unittest. Chưa có coverage threshold hoặc CI; build/lint không thay thế kiểm thử hành vi.
