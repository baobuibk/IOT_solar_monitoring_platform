# Cảnh báo & Alarm

## Mục tiêu

Phát hiện sớm sự cố/suy giảm hiệu suất và chuyển thành hành động vận hành cụ thể (work order), thay vì chỉ hiển thị số liệu thụ động.

## Chức năng chính

- **Alarm Rule Engine** (chi tiết cơ chế ở [Khả năng mở rộng cấu hình](../architecture/extensibility.md)):
    - Rule dạng threshold đơn giản (vd. nhiệt độ inverter > ngưỡng).
    - Rule so sánh tương đối (vd. 1 string thấp hơn X% so với trung bình các string cùng combiner box).
    - Rule kết hợp điều kiện thời tiết (vd. công suất thấp bất thường **trong khi** bức xạ vẫn cao → nghi ngờ lỗi thiết bị, không phải do thời tiết).
    - Phát hiện bất thường bằng thống kê/ML (anomaly detection) cho các mẫu lỗi khó đặt ngưỡng cố định (tuỳ chọn nâng cao).
- **Phân loại mức độ nghiêm trọng** (severity): Critical / Major / Minor / Warning, có thể cấu hình theo tenant.
- **Vòng đời Alarm**: Raised → Acknowledged → In Progress → Resolved/Closed, có SLA thời gian phản hồi theo mức độ.
- **Escalation**: tự động nâng cấp mức độ hoặc chuyển người phụ trách nếu alarm không được xử lý trong thời gian quy định.
- **Đa kênh thông báo**: email, SMS, push notification (mobile app), webhook, tích hợp Slack/MS Teams.
- **Tích hợp Work Order/CMMS**: một alarm quan trọng có thể tự động (hoặc thủ công) sinh Work Order giao cho kỹ thuật viên, theo dõi tiến độ xử lý đến khi đóng.
- **Alarm history & phân tích nguyên nhân gốc (RCA)**: lưu lại toàn bộ lịch sử alarm theo asset để tìm mẫu lặp lại (thiết bị nào hay lỗi nhất, loại lỗi nào phổ biến nhất).
- **Alarm Snooze (tạm ẩn có kiểm soát)**: cho phép tạo rule tạm ẩn một alarm/nhóm alarm trong thời gian bảo trì đã biết trước (vd. đang thay inverter, cắt điện có kế hoạch), bắt buộc ghi lý do (Reason) và tách riêng rule đang hiệu lực (Valid) khỏi rule đã hết hạn (Invalid) — tránh nhiễu alarm giả trong lúc bảo trì mà vẫn giữ được lịch sử vì sao alarm bị ẩn.
- **Alarm Subscription (đăng ký nhận riêng theo nhu cầu)**: khác với cấu hình kênh thông báo mặc định toàn tenant ở trên, đây là nơi từng người dùng (hoặc Admin thay mặt) tự đăng ký nhận alarm theo tổ hợp Site+Device / loại alarm / mức độ nghiêm trọng, chọn kênh cụ thể (SMS, Email dạng tóm tắt, Email dạng chi tiết) và quản lý danh sách người nhận — cho phép nhiều "hồ sơ nhận tin" khác nhau cùng tồn tại thay vì 1 cấu hình chung.
- **Alarm Config theo ma trận Severity × Category**: cấu hình riêng từng ô của **Severity** (Info/Warning/Fault) nhân **Category** (Device Alarm/Performance Alarm/Facility Alarm) — bật/tắt popup khi có alarm mới, có bắt buộc acknowledgment hay không, mã màu hiển thị riêng từng ô — cụ thể hoá cách "Phân loại mức độ nghiêm trọng" ở trên được cấu hình trên UI.

*(3 mục trên được cụ thể hoá từ tham khảo giao diện thực tế EnOS Solar M&C — xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Khảo sát thị trường](../survey/platforms.md#enos-solar-mc); hiện **chưa** có trong `mockup/` chạy được của repo này.)*

## Ví dụ Alarm Rule (mô tả logic)

```text
Rule: "Inverter underperformance vs irradiance"
Scope: Asset Model = Inverter
Condition:
  ac_power < 0.3 * rated_power
  AND poa_irradiance > 400 W/m²
  FOR 15 minutes
Severity: High
Action:
  - Raise alarm
  - Notify: Site Technician (push + email)
  - Auto-create Work Order (nếu chưa có work order mở cho asset này)
```

## Vai trò liên quan

| Vai trò | Hành động |
|---|---|
| Site Technician | Nhận, xác nhận (acknowledge), xử lý và đóng alarm/work order cho site được gán |
| Installer | Cấu hình rule riêng cho site trong giai đoạn commissioning |
| Admin | Cấu hình rule mặc định theo Asset Model, cấu hình kênh thông báo toàn tenant |
| Site Owner | Xem alarm, nhận thông báo, xác nhận đã biết (không xử lý kỹ thuật) |

## Liên kết API tiêu biểu

- `POST /alarm-rules`
- `GET /sites/{siteId}/alarms?status=active`
- `POST /alarms/{alarmId}/acknowledge`
- `POST /alarms/{alarmId}/work-orders`
