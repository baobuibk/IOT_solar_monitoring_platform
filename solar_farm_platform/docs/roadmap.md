# Lộ trình triển khai đề xuất

## Điểm xuất phát hiện tại

Repository đã có prototype React cho giám sát fleet/site, topology, commissioning mô phỏng, PR theo zone, alarm, báo cáo và Model Registry. **MVP chưa hoàn tất**: đã có API local, SQLite, token scope, ACK/edge buffer và reader TCP; xem [Giám sát cục bộ](local-monitoring.md). độ phủ màn hình không đồng nghĩa với luồng vận hành end-to-end.

Trước khi nối thiết bị thật, ưu tiên:

1. Store prototype dùng chung đã có; nối UI CRUD vào API để thống nhất cấu hình giữa browser và server.
2. Backend local đã lưu Site/Asset/Gateway và kiểm tra token scope; bổ sung Model/user persistence và IAM production.
3. Luồng edge → HTTP → SQLite → dashboard đã có; xác minh thiết bị thật và thêm dữ liệu Meter/Weather Station cho PR.
4. Rule evaluation, gửi notification và worker tạo báo cáo/file export.
5. Test store/API/edge đã có; bổ sung browser regression, PR và commissioning thực, đưa vào CI.

Chi tiết trạng thái từng module: [Hiện trạng triển khai](implementation-status.md).

## Giai đoạn 1 — MVP (nền tảng lõi + 1 giao thức chuẩn)

**Mục tiêu:** chứng minh mô hình multi-tenant + Asset Model + 1 loại thiết bị thực tế hoạt động end-to-end.

- Core services: Identity (tenant/user/RBAC cơ bản), Asset Service (Site/Asset/Asset Model), Ingestion (MQTT) + Time-series DB.
- 1 Driver: **SunSpec Modbus** cho inverter (bao phủ phần lớn thiết bị thực tế nhất).
- Dashboard cơ bản: xem realtime + lịch sử theo site, KPI PR/specific yield.
- Alarm cơ bản: threshold rule + email notification.
- Quản lý Site/Asset qua UI (không cần Asset Model Designer nâng cao — có thể seed sẵn vài model phổ biến).

## Tiêu chí nghiệm thu MVP {#tieu-chi-nghiem-thu-mvp}

Mốc đầu tiên là **một inverter → gateway → ingestion → database → dashboard**, với cấu hình site lưu bền vững và quyền truy cập kiểm tra tại server. Các tiêu chí sau là mục tiêu nghiệm thu, chưa được đáp ứng bởi prototype hiện tại:

- Tạo site/asset/gateway, mở trang chi tiết và restart dịch vụ vẫn thấy cấu hình đã lưu; model đã publish dùng được khi tạo asset.
- Gateway áp dụng cấu hình đúng version và báo ACK; mất mạng/timeout hiển thị đúng trạng thái. Commissioning chỉ hoàn tất khi quan sát được telemetry hợp lệ.
- Dashboard hiển thị số đo thật với timestamp/quality. Buffer được replay sau mất mạng mà không ghi trùng số đo hoặc tăng sản lượng sai.
- API từ chối đọc/ghi site ngoài scope và tenant khác; đổi quyền có hiệu lực phía server, không phụ thuộc sidebar hoặc nút UI.
- PR có test với số liệu biết trước kết quả và đầu vào cùng kỳ (Meter/Weather Station hoặc bộ dữ liệu kiểm chứng); thiếu/sai dữ liệu không bị hiển thị như PR hợp lệ.
- Threshold alarm được tạo từ telemetry, ACK/resolve đồng bộ giữa dashboard/log, email được gửi và lỗi gửi được retry.
- Report/export job có trạng thái thật; file tải được đúng phạm vi quyền. Không gắn Success trước khi worker tạo file thành công.
- CI chạy test/contract checks; có metrics/log truy vết gateway → API, audit thay đổi cấu hình/quyền và ít nhất một bài kiểm thử backup/restore.

Gateway Management và worker report/export là trách nhiệm cần có; có thể bắt đầu bằng module trong backend chung. Forecasting, mobile, OTA theo chiến dịch và điều khiển từ xa vẫn theo các giai đoạn sau.

## Giai đoạn 2 — Mở rộng đa thiết bị & đa tenant

- Driver Registry hoàn chỉnh + thêm driver: OPC UA, Modbus thuần, weather station, meter, BESS.
- Tách **Model Registry** thành module riêng (schema/DB tách biệt Core Platform) khi số site production đủ lớn để việc thêm/sửa Asset Model trực tiếp trở thành rủi ro thật — kèm Sandbox Test bắt buộc trước khi publish (xem [Model Registry](architecture/model-registry.md)). Ở giai đoạn đầu (site còn ít) có thể tạm dùng cơ chế draft/published đơn giản trong cùng schema.
- Chuẩn hoá quy trình bàn giao site: Installer → Site Owner/Site Technician (xem [Quản lý người dùng & phân quyền](features/user-access-management.md)).
- Rule Builder nâng cao (KPI dẫn xuất tuỳ chỉnh, so sánh chuỗi/string).
- Multi-tenant đầy đủ: cách ly dữ liệu chặt, SSO/OIDC, phân quyền theo scope site.
- Work Order/CMMS tích hợp cơ bản.
- Mobile app (xem dashboard + nhận cảnh báo đẩy).

## Giai đoạn 3 — Phân tích nâng cao & hệ sinh thái mở

- Forecasting (dự báo sản lượng theo thời tiết), degradation/loss analysis.
- Driver Marketplace mở cho đối tác thứ 3 phát triển driver riêng.
- Webhook/API mở rộng cho tích hợp ERP/CMMS/DR signal bên ngoài.
- White-label cho mô hình đơn vị O&M bán lại dịch vụ.
- Điều khiển từ xa (curtailment, setpoint) với đầy đủ audit + fail-safe.
- Multi-region deployment / data residency cho khách hàng doanh nghiệp lớn.

## Ghi chú

Lộ trình trên ưu tiên **kiến trúc đúng ngay từ Giai đoạn 1** (multi-tenant, Asset Model, driver plugin) dù phạm vi tính năng còn hẹp — tránh tình trạng phải viết lại lõi khi mở rộng sang Giai đoạn 2–3, vốn là hạn chế phổ biến quan sát được ở các nền tảng OEM portal đóng kín (xem [Khảo sát thị trường](survey/index.md)).
