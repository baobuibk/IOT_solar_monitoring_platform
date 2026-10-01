# Cấu hình & Mở rộng (góc nhìn người dùng)

Trang này mô tả các tính năng **do người dùng nền tảng (Admin, Installer) trực tiếp thao tác** để mở rộng hệ thống. Từ khi tách **Model Registry** thành module riêng (xem [Model Registry (kiến trúc)](../architecture/model-registry.md)), có 2 khu vực UI riêng biệt:

- **Model Registry** (`/model-registry`) — nơi tạo, kiểm thử (Sandbox Test) và publish Asset Model + Driver. Chỉ model đã **Published** ở đây mới dùng được cho site thật.
- **Rule Engine** (`/configuration`) — nơi cấu hình alarm rule/derived KPI, áp dụng ngay cho các Asset Model đã publish, không cần bước sandbox riêng vì rule chỉ tác động logic tính toán, không đổi schema dữ liệu.

## Chức năng chính

- **Model Registry — Asset Model Designer**: giao diện tạo loại thiết bị mới — khai báo thuộc tính tĩnh, danh sách metric (tên, đơn vị, kiểu dữ liệu), gán Driver. Model mới luôn ở trạng thái **Draft**, kể cả khi Admin tạo — không có đường tắt vào production.
- **Model Registry — Sandbox Test**: chạy thử model với thiết bị giả lập (dựa trên Driver đã gán) để xác minh driver tương thích + metric hợp lệ, trước khi được phép publish. Có thể chạy lại nhiều lần sau khi sửa.
- **Model Registry — Publish/Deprecate**: chỉ Admin publish được, và chỉ khi Sandbox Test gần nhất PASS. Publish xong, model xuất hiện ngay ở mọi nơi cần chọn Asset Model (tạo Asset mới, wizard tạo Site). Deprecate để ngừng dùng cho Asset mới mà không ảnh hưởng Asset đang chạy.
- **Driver Marketplace** (trong Model Registry): duyệt danh sách driver có sẵn (theo giao thức/hãng thiết bị), hoặc tải lên driver riêng (private driver) cho thiết bị đặc thù của tenant.
- **Rule Builder**: giao diện dạng "nếu... thì..." (if-this-then-that) để tạo alarm rule/derived KPI mới mà không cần viết code; có chế độ nâng cao cho phép viết biểu thức tính toán tuỳ chỉnh.
- **Dashboard/Widget Builder**: kéo-thả để tạo dashboard riêng, lưu làm template dùng lại cho site/tenant khác.
- **Custom Fields Manager**: thêm trường dữ liệu tuỳ ý vào Site/Asset (không cần thay đổi schema hệ thống) để lưu thông tin nghiệp vụ riêng (hợp đồng, đơn vị thi công, bảo hành...).
- **Cấu hình theo gói dịch vụ (Plan/Feature flags)**: Admin xem được các module đang bật/tắt theo gói dịch vụ đã đăng ký; nâng cấp gói sẽ tự động mở khoá module mới không cần triển khai riêng.
- **White-label / Branding**: tuỳ chỉnh logo, màu sắc, tên miền hiển thị riêng cho tenant (phù hợp mô hình đơn vị O&M bán lại dịch vụ giám sát cho khách hàng của họ).
- **Staged rollout cho Rule**: rule mới có thể áp dụng thử trên 1 site trước khi bật cho toàn tenant.

## Ví dụ: thêm một loại inverter mới, không ảnh hưởng site đang chạy

1. Vào **Model Registry → Driver Marketplace**, kiểm tra driver `SunSpecModbus` đã có sẵn (đa số inverter hỗ trợ chuẩn này) → không cần driver mới.
2. Vào **Model Registry → Asset Models**, tạo model "Inverter — VendorX ABC100" (trạng thái **Draft**), khai báo các metric theo tài liệu SunSpec model của hãng (ac_power, dc_voltage, temperature...), gán driver `SunSpecModbus`.
3. Bấm **Chạy Sandbox Test** — hệ thống xác nhận driver hỗ trợ đúng loại `inverter` và metric khai báo hợp lệ, không trùng key.
4. Nếu PASS, Admin bấm **Publish** — model chuyển sang **Published**, xuất hiện ngay trong danh sách chọn Asset Model ở mọi site.
5. Tại site cần lắp thiết bị, vào **Site & Thiết bị**, tạo Asset mới chọn model "Inverter — VendorX ABC100", rồi gán vào Gateway/Interface với Unit ID Modbus tương ứng (xem [Detailed Story — Lắp đặt & Commissioning Site](../user-stories/site-installation-detailed.md)).
6. Asset bắt đầu nhận dữ liệu, áp dụng alarm rule mặc định — toàn bộ không cần một dòng code nào từ đội phát triển core, và **các site khác đang chạy không hề bị ảnh hưởng** trong suốt bước 1–3.

## Vai trò liên quan

| Vai trò | Quyền |
|---|---|
| System Admin | Quản lý Driver Registry dùng chung, phê duyệt driver mới vào marketplace công khai |
| Admin | Toàn quyền trong Model Registry (tạo/test/**publish**/deprecate Asset Model), Rule/Dashboard/Custom Field trong phạm vi tenant |
| Installer | Tạo Draft Asset Model mới và chạy Sandbox Test trong Model Registry, dùng Rule có sẵn khi commissioning — **không có quyền publish** sang production |
| Site Technician | Dùng Asset Model/Rule đã publish, không tạo mới, không truy cập Model Registry |
