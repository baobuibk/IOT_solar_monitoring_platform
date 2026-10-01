# Data pipeline

## Luồng dữ liệu từ thiết bị đến báo cáo

```mermaid
flowchart LR
    A[Thiết bị hiện trường] -->|Modbus/OPC UA/DNP3| B[Edge Gateway<br/>Protocol Adapter]
    B -->|Chuẩn hoá theo Asset Model<br/>MQTT/HTTPS, buffer khi mất mạng| C[Ingestion Broker<br/>MQTT/Kafka]
    C --> D[Stream Processor<br/>validate, dedupe, unit convert]
    D --> E[Rule Engine<br/>alarm + derived KPI]
    D --> F[(Time-series DB)]
    E --> F
    E --> G[Notification Service]
    F -->|Cold tiering theo policy| H[(Object storage / Data lake)]
    F --> I[API / Analytics]
    H --> J[Batch analytics / ML / Forecasting]
```

## Các giai đoạn

### 1. Thu thập tại biên (Edge)
- Edge Gateway chạy các **Protocol Adapter** tương ứng thiết bị (xem [Tích hợp thiết bị & giao thức](device-integration.md)).
- Chuẩn hoá dữ liệu thô về đúng `metric_key` + đơn vị đã định nghĩa trong **Asset Model** trước khi gửi lên cloud (giảm tải xử lý ở core, đảm bảo nhất quán).
- **Buffer cục bộ** (SQLite/queue nội bộ) khi mất kết nối internet, tự đồng bộ lại theo thứ tự thời gian khi có mạng trở lại — bắt buộc với các site vùng sâu vùng xa/kết nối không ổn định.

### 2. Ingestion
- Message broker (MQTT broker như EMQX/VerneMQ cho kết nối thiết bị, hoặc Kafka cho luồng nội bộ có throughput cao) là điểm vào duy nhất của core platform.
- Mỗi message mang `tenant_id`, `site_id`, `asset_id` để định tuyến và áp dụng cách ly dữ liệu ngay từ bước ingest.

### 3. Xử lý luồng (Stream Processing)
- Validate schema theo Asset Model, loại trùng lặp, quy đổi đơn vị nếu cần.
- Chạy **Rule Engine**: tính toán derived metric (vd. Performance Ratio = năng lượng thực tế / năng lượng lý thuyết theo bức xạ), so khớp alarm rule.
- Ghi telemetry thô + derived metric vào Time-series DB; alarm được ghi vào Relational DB và đẩy qua Notification Service.

### 4. Lưu trữ theo tầng (Tiering)
- **Hot tier** (Time-series DB): dữ liệu độ phân giải cao (giây/phút) trong khoảng thời gian gần (vd. 90 ngày), phục vụ dashboard realtime.
- **Warm/Cold tier** (Object storage): dữ liệu đã downsample (giờ/ngày) lưu dài hạn cho báo cáo lịch sử, phân tích xu hướng, tuân thủ yêu cầu lưu trữ hợp đồng PPA.
- Chính sách tiering cấu hình được theo tenant (retention policy).

### 5. Serving
- API/Analytics đọc từ cả hai tầng tuỳ theo khoảng thời gian truy vấn.
- Batch analytics/ML (dự báo sản lượng, phát hiện suy giảm hiệu suất string) chạy định kỳ trên dữ liệu cold-tier hoặc data lake.

## Yêu cầu phi chức năng cho pipeline

| Yêu cầu | Mục tiêu tham khảo |
|---|---|
| Độ trễ dữ liệu realtime (site → dashboard) | < 30 giây cho cảnh báo quan trọng, < 5 phút cho dashboard tổng quan |
| Khả năng chịu tải khi thêm site mới | Horizontal scale broker + stream processor, không cần thay đổi core service |
| Đảm bảo không mất dữ liệu khi gateway mất mạng | Buffer cục bộ tối thiểu 7 ngày, đồng bộ tự động |
| Cách ly lỗi giữa các tenant | Một tenant gửi dữ liệu lỗi/quá tải không ảnh hưởng tenant khác (partition theo tenant ở broker) |

## Chất lượng dữ liệu và hợp đồng telemetry {#chat-luong-du-lieu-va-hop-dong-telemetry}

Đây là yêu cầu cần cụ thể hoá và kiểm thử khi xây ingestion; prototype chưa thực hiện pipeline này.

| Chủ đề | Quy tắc cần chốt |
|---|---|
| Envelope | Version schema, tenant/site/asset, metric key, đơn vị, thời điểm đo, thời điểm nhận, quality và định danh message/sequence để phát hiện trùng. Xác minh gateway thuộc tenant/site trước khi chấp nhận dữ liệu. |
| Thời gian | Lưu timestamp chuẩn UTC; nhóm báo cáo theo timezone của site. Phân biệt event time và receive time; xác định cửa sổ chấp nhận dữ liệu trễ và chính sách tính lại KPI. |
| Thiếu/stale/invalid | Định nghĩa ngưỡng stale theo chu kỳ lấy mẫu. Phân biệt không có dữ liệu với giá trị 0; đánh dấu chất lượng, không tự thay số thiếu bằng 0 khi tính PR. |
| Dedupe/replay | Đọc lại buffer không làm tăng sản lượng hoặc tạo alarm trùng; thống nhất dedupe key, thời hạn dedupe và thứ tự xử lý. |
| Lỗi xử lý | Retry có giới hạn cho lỗi tạm thời; giữ message không hợp lệ trong hàng đợi cách ly/dead-letter với lý do để điều tra và replay sau khi sửa. |
| Năng lượng/PR | Chốt counter tích luỹ hay năng lượng theo khoảng; xử lý reset/rollover, meter trùng giữa zone, đơn vị bức xạ và kỳ đo tương ứng. Kết quả thiếu dữ liệu cần trạng thái chất lượng/độ phủ, không chỉ một phần trăm. |

Trước khi code, ghi rõ schema và chính sách đã chọn; không xem các trường/quality flag hiện có trong fixture là một hợp đồng ingestion hoàn chỉnh. Kiểm thử dữ liệu out-of-order, mất mạng rồi replay, sai đơn vị và reset công tơ bằng bộ dữ liệu biết trước kết quả.
