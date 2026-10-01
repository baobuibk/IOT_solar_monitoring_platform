# Tích hợp & API

## Mục tiêu

Nền tảng phải là một **hệ thống mở** để tích hợp hai chiều với hệ sinh thái sẵn có của khách hàng (ERP, CMMS, hệ thống giao dịch điện, dữ liệu thời tiết bên thứ 3) — tránh trở thành một "silo" dữ liệu đóng như phần lớn OEM portal đã khảo sát.

## Các hình thức tích hợp

| Hình thức | Dùng cho |
|---|---|
| **REST API** | Thao tác CRUD: Tenant, Site, Asset, Asset Model, User, Alarm Rule, Work Order... |
| **GraphQL API** (tuỳ chọn) | Truy vấn linh hoạt dữ liệu lồng nhau (site → asset → telemetry) cho ứng dụng frontend/BI |
| **WebSocket / streaming API** | Cập nhật realtime cho dashboard, tránh polling liên tục |
| **Webhook** | Đẩy sự kiện (alarm mới, work order cập nhật, asset offline) tới hệ thống bên ngoài (CMMS, Slack, ERP) |
| **Batch export API / Data lake access** | Truy vấn khối lượng dữ liệu lớn cho phân tích ngoài nền tảng (BI tools, notebook khoa học dữ liệu) |
| **Driver SDK** | Cho đội tích hợp/đối tác phát triển driver kết nối thiết bị mới (xem [Tích hợp thiết bị & giao thức](../architecture/device-integration.md)) |

## Nhóm tích hợp bên thứ 3 tiêu biểu

- **Weather API** (dữ liệu bức xạ/dự báo thời tiết) — phục vụ tính PR chuẩn hoá và forecasting.
- **CMMS/ERP** — đồng bộ Work Order, quản lý phụ tùng thay thế, chi phí bảo trì.
- **Hệ thống giao dịch điện/DR signal** — nhận tín hiệu curtailment từ đơn vị vận hành lưới, chuyển thành lệnh điều khiển (xem [Tích hợp thiết bị & giao thức](../architecture/device-integration.md), mục điều khiển từ xa).
- **Billing/Tài chính nội bộ khách hàng** — xuất dữ liệu sản lượng phục vụ tính hoá đơn PPA.

## Nguyên tắc thiết kế API

- **API-first**: mọi tính năng trên UI đều expose qua API tương ứng — UI chỉ là một client trong số nhiều client.
- **Versioning rõ ràng** (`/v1/...`), không phá vỡ tương thích ngược khi thêm trường mới.
- **Phân trang & giới hạn tốc độ (rate limit)** theo API key/tenant để bảo vệ hệ thống dùng chung.
- **Idempotency key** cho các API ghi quan trọng (tạo Work Order, gửi lệnh điều khiển) để tránh trùng lặp khi retry.
- **Tài liệu API tự sinh** (OpenAPI/Swagger) và sandbox thử nghiệm cho đối tác tích hợp.

## Ví dụ endpoint tổng hợp

```text
GET    /v1/tenants/{tenantId}/sites
POST   /v1/sites/{siteId}/assets
GET    /v1/sites/{siteId}/telemetry
POST   /v1/asset-models
POST   /v1/alarm-rules
GET    /v1/sites/{siteId}/alarms
POST   /v1/work-orders
POST   /v1/webhooks/subscriptions
GET    /v1/reports/{reportId}/export
```

## Hợp đồng cần chốt trước khi code backend {#hop-dong-can-chot-truoc-khi-code-backend}

Các endpoint phía trên là ví dụ thiết kế, chưa có API server hoặc OpenAPI được triển khai trong repository. Cần xác định:

- Schema request/response và event có version; cấu trúc lỗi gồm mã lỗi ổn định, thông báo và correlation ID.
- Quyền tenant/site được kiểm tra tại server cho CRUD, telemetry, streaming, job và download; không tin tenant ID do client gửi mà không đối chiếu danh tính.
- Idempotency key cho tạo job, push cấu hình và thao tác ghi; quy định thời hạn lưu key và kết quả khi gửi lại request.
- Push cấu hình trả operation ID/version; trạng thái đã nhận, đang áp dụng, đã ACK hoặc thất bại phải truy vấn được. Timeout và retry không được ghi nhận là thành công.
- Report/export trả job ID; cung cấp trạng thái, lỗi và quyền tải file có thời hạn sau khi worker hoàn tất. Scheduler lưu timezone và tránh tạo job trùng khi restart.
- Telemetry/WebSocket quy định timestamp, quality, thứ tự/reconnect và replay theo [Data pipeline](../architecture/data-pipeline.md#chat-luong-du-lieu-va-hop-dong-telemetry).

OpenAPI và schema message cần đi cùng contract tests, kiểm tra tương thích khi nâng version. GraphQL và tích hợp bên thứ ba có thể triển khai sau đường REST/telemetry tối thiểu của MVP.
