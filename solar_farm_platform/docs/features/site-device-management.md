# Quản lý Site & Thiết bị

## Mục tiêu

Cho phép người vận hành thiết lập một site mới và toàn bộ cây thiết bị bên trong trong thời gian ngắn, chủ yếu bằng thao tác cấu hình.

## Chức năng chính

- **Đăng ký Site mới**: tên, toạ độ GPS (hiển thị trên bản đồ), công suất lắp đặt, ngày vận hành thương mại (COD), múi giờ, thông tin hợp đồng (PPA, EPC) qua custom field.
- **Sơ đồ đơn tuyến (single-line diagram) tuỳ biến theo từng site**: canvas kéo-thả — Installer kéo khối thiết bị (hoặc ký hiệu tự do như thanh cái, điểm đấu nối lưới) vào sơ đồ, di chuyển vị trí, và tự vẽ đường nối giữa các khối để mô tả đúng cách đấu nối điện thực tế của site (mỗi site có thể khác nhau hoàn toàn về cách bố trí). Đây là lớp trình bày độc lập với cây phân cấp Asset (`parent_asset_id`) và topology Modbus — xem giải thích chi tiết tại [Site Diagram](../architecture/domain-model.md#site-diagram).
- **Bulk import**: nhập hàng loạt Asset/Device qua file CSV/Excel hoặc API, hữu ích khi onboard site có hàng trăm inverter/string cùng lúc.
- **Chọn/Tạo Asset Model**: gán loại thiết bị có sẵn trong thư viện chung, hoặc tạo Asset Model mới nếu là loại thiết bị chưa từng có trong hệ thống (xem [Khả năng mở rộng cấu hình](../architecture/extensibility.md)).
- **Provisioning & Commissioning Gateway**: sinh thông tin xác thực (certificate/token) cho Edge Gateway; sau khi đẩy cấu hình topology, Installer dùng màn hình **Dữ liệu trực tiếp** để xem theo thời gian thực giá trị metric + trạng thái kết nối (đang nhận dữ liệu/gói tin bị rớt/không có dữ liệu) của từng thiết bị, xác nhận đấu nối đúng trước khi site được đánh dấu "Live" (chi tiết tại [Tích hợp thiết bị & giao thức](../architecture/device-integration.md), luồng đầy đủ tại [Detailed Story — Lắp đặt & Commissioning Site](../user-stories/site-installation-detailed.md#step-5b-kiem-tra-du-lieu-truc-tiep)).
- **Quản lý vòng đời thiết bị**: theo dõi trạng thái online/offline/maintenance, lịch sử firmware, lịch bảo trì định kỳ.
- **Bản đồ tổng quan (Fleet Map)**: hiển thị toàn bộ site trên bản đồ, mã màu theo trạng thái (hoạt động tốt/có cảnh báo/offline).

## Vai trò liên quan

| Vai trò | Hành động |
|---|---|
| Admin | Tạo/xoá Site, cấu hình Asset Model & Driver Registry dùng chung toàn tenant |
| Installer | Khởi tạo Site mới, provisioning & commissioning Asset/Device, bàn giao site (mời Site Owner, gán Site Technician) |
| Site Technician | Cập nhật trạng thái bảo trì, thay thế thiết bị lỗi trong site được gán |
| Site Owner | Chỉ xem thông tin site của mình, không chỉnh sửa |

Chi tiết ma trận quyền và quy trình bàn giao: xem [Quản lý người dùng & phân quyền](user-access-management.md).

## Liên kết API tiêu biểu

- `POST /tenants/{tenantId}/sites`
- `POST /sites/{siteId}/assets` (kèm `assetModelId`, `parentAssetId`)
- `POST /asset-models` (tạo Asset Model mới)
- `POST /sites/{siteId}/devices` (provisioning gateway/device)

Chi tiết API tổng thể: xem **[Tích hợp & API](integration-api.md)**.
