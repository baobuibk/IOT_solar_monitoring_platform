# Solar Farm Cloud Platform

## Hiện trạng repository

Hiện có **tài liệu thiết kế và prototype giao diện chạy phía client**. Đã có backend thử nghiệm local với SQLite, HTTP ingestion và reader Modbus TCP; xem [Giám sát cục bộ](local-monitoring.md). Chưa triển khai cloud hoặc kiểm chứng thiết bị thực. Các chương kiến trúc/chức năng mô tả nền tảng mục tiêu; màn hình prototype chỉ minh hoạ một phần hành vi của nền tảng đó.

Xem [Hiện trạng triển khai & phần còn thiếu](implementation-status.md), [Mockup / Prototype](mockup.md) và [Build & Chạy thử](build-and-run.md).

## Bài toán

Xây dựng một **nền tảng cloud (SaaS)** cho phép một tổ chức (chủ đầu tư, đơn vị O&M, hoặc nhà cung cấp dịch vụ) quản lý tập trung:

- **Nhiều site solar farm** (từ hệ mái nhà nhỏ đến nhà máy điện mặt trời quy mô utility hàng trăm MW), có thể thuộc nhiều khách hàng/tenant khác nhau.
- **Nhiều loại thiết bị** trong mỗi site: inverter, string/combiner box, tracker, trạm khí tượng (weather station), công tơ đo đếm (meter), máy biến áp, hệ thống lưu trữ (BESS), camera/an ninh, cảm biến môi trường...
- **Cấu hình mở rộng dễ dàng**: thêm site mới, thêm loại thiết bị mới, thêm giao thức truyền thông mới, thêm KPI/report mới **mà không cần sửa code lõi và deploy lại toàn hệ thống**.

Tài liệu này trình bày:

1. Kết quả **khảo sát các nền tảng tương tự** đang có trên thị trường (OEM portal, fleet monitoring/APM, SCADA, IoT platform tổng quát).
2. **Kiến trúc đề xuất** cho nền tảng, rút ra từ các điểm mạnh/hạn chế của các nền tảng đã khảo sát.
3. **Danh sách chức năng** (functional modules) cần có, mô tả theo góc nhìn người dùng và API.

## Thuật ngữ dùng xuyên suốt tài liệu

| Thuật ngữ | Ý nghĩa |
|---|---|
| **Tenant / Organization** | Một khách hàng thuê nền tảng (chủ đầu tư, công ty O&M...), dữ liệu cách ly hoàn toàn với tenant khác |
| **Site** | Một nhà máy/hệ solar farm vật lý tại một địa điểm (có toạ độ GPS, công suất lắp đặt...) |
| **Asset** | Một đối tượng logic/vật lý trong site: Inverter, Combiner Box, String, Transformer, Meter, Weather Station, Tracker, BESS... Asset có thể lồng nhau theo cây phân cấp (hierarchy) |
| **Device / Gateway** | Thiết bị phần cứng thực sự phát dữ liệu (PLC, datalogger, gateway biên - edge gateway), là điểm kết nối giao thức (Modbus, OPC UA, MQTT...) |
| **Asset Model / Device Template** | "Bản thiết kế" định nghĩa các thuộc tính, data point, đơn vị đo, ngưỡng cảnh báo mặc định cho một *loại* asset/device — cho phép tạo asset mới **bằng cấu hình**, không cần code |
| **Data Point / Metric / Telemetry** | Một điểm dữ liệu đo được theo thời gian (công suất AC, điện áp DC, nhiệt độ, bức xạ...) |
| **Driver / Protocol Adapter** | Module cắm-vào (plugin) biết cách nói chuyện với một giao thức/dòng thiết bị cụ thể (SunSpec Modbus, DNP3, IEC 61850, OPC UA, MQTT, REST của hãng X...) |
| **Rule Engine** | Cơ chế cấu hình logic tính toán/cảnh báo (alarm rule, KPI derivation) không cần viết code |

## Cấu trúc tài liệu

- **[Khảo sát thị trường](survey/index.md)** — các nhóm nền tảng hiện có, so sánh và bài học thiết kế.
- **[Kiến trúc hệ thống](architecture/overview.md)** — kiến trúc tổng thể, mô hình dữ liệu, data pipeline, cơ chế mở rộng, multi-tenancy, bảo mật, triển khai.
- **[Chức năng hệ thống](features/site-device-management.md)** — các module chức năng theo góc nhìn người dùng cuối và API.
- **[Lộ trình triển khai](roadmap.md)** — đề xuất các giai đoạn xây dựng MVP → mở rộng.
