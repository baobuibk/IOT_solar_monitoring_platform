# Khả năng mở rộng cấu hình

Đây là yêu cầu cốt lõi của bài toán ("cấu hình mở rộng dễ dàng"). Nền tảng cung cấp **5 trục mở rộng**, tất cả đều là dữ liệu cấu hình chứ không phải code:

## 1. Asset Model — mở rộng loại thiết bị

Được quản lý trong **[Model Registry](model-registry.md)** — module tách biệt khỏi Core Platform để bảo vệ dữ liệu production khi hệ thống đã có site chạy thật. Tóm tắt luồng thao tác:

```mermaid
flowchart LR
    A[Định nghĩa Asset Model mới<br/>trong Model Registry — trạng thái Draft] --> B[Chạy Sandbox Test<br/>thiết bị giả lập]
    B -- FAIL --> A
    B -- PASS --> C[Admin publish<br/>sang Core Platform]
    C --> D[Tạo Asset cụ thể tại 1 Site<br/>chọn Asset Model đã Published]
    D --> E[Asset hoạt động,<br/>nhận telemetry, áp dụng alarm rule mặc định]
```

Asset Model hỗ trợ **kế thừa** (một model "Inverter" chung, các model con "Inverter - Huawei SUN2000", "Inverter - Sungrow SG..." kế thừa thuộc tính/metric chung và override phần khác biệt). Chi tiết cơ chế cô lập draft/published và Sandbox Test: xem [Model Registry](model-registry.md).

## 2. Driver Marketplace — mở rộng giao thức/hãng thiết bị

- Driver là plugin đóng gói độc lập (xem [Tích hợp thiết bị & giao thức](device-integration.md)), cũng được quản lý trong **Model Registry** cùng với Asset Model.
- Nền tảng duy trì **Driver Registry** dùng chung toàn hệ thống, cộng thêm khả năng mỗi tenant tự đăng ký **driver riêng** (private driver) cho thiết bị đặc thù mà không ảnh hưởng tenant khác.
- Driver SDK cung cấp interface chuẩn + bộ test harness để nhà phát triển thứ 3 hoặc đội tích hợp nội bộ viết driver mới nhanh chóng.

## 3. Rule Engine — mở rộng logic alarm & KPI tính toán

- Rule cấu hình dạng: **điều kiện → hành động** (vd. `IF ac_power < 0.05 * rated_power AND irradiance > 200 W/m² FOR 15min THEN raise_alarm(severity=high)`).
- Hỗ trợ 2 mức: rule **theo Asset Model** (áp dụng mặc định cho mọi asset cùng loại) và rule **theo Asset/Site cụ thể** (override khi cần điều kiện đặc thù).
- KPI dẫn xuất (derived metric) cũng được định nghĩa qua rule (công thức tính từ các metric khác), cho phép thêm KPI mới mà không sửa service.

## 4. Dashboard & Report Builder — mở rộng hiển thị

- Widget dạng cấu hình (biểu đồ, bảng, bản đồ site, KPI card...) kéo-thả, lưu theo template dùng lại được giữa các site/tenant.
- Report template (PDF/Excel định kỳ) cấu hình nguồn dữ liệu + layout, không cần code riêng cho từng khách hàng.

## 5. Custom fields & Tenant settings — mở rộng theo nhu cầu riêng từng khách hàng

- Mỗi Tenant có thể thêm **custom field** (metadata bổ sung) vào Site/Asset (vd. mã hợp đồng PPA, đơn vị EPC thi công) mà không ảnh hưởng schema chung.
- **Feature flag theo gói dịch vụ (plan)**: bật/tắt module (vd. tenant gói cơ bản không có Analytics nâng cao) — cấu hình, không phải nhánh code riêng.
- **White-label**: logo, màu thương hiệu, domain riêng theo tenant — cấu hình tại tầng Tenant settings.

## Nguyên tắc chung đảm bảo mở rộng "an toàn"

| Nguyên tắc | Lý do |
|---|---|
| Mọi thay đổi cấu hình đi qua **versioning** (Asset Model version, Rule version) | Cho phép rollback, không phá vỡ asset đang chạy khi model được cập nhật |
| Validate cấu hình bằng JSON Schema trước khi áp dụng | Tránh cấu hình sai làm hỏng pipeline dữ liệu |
| Cấu hình mới áp dụng dần (staged rollout: 1 site → nhóm site → toàn tenant) | Giảm rủi ro khi mở rộng ở quy mô lớn |
| Toàn bộ thay đổi cấu hình có audit log (ai, khi nào, thay đổi gì) | Truy vết khi có sự cố, đáp ứng yêu cầu compliance |
