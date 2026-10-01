# Mô hình dữ liệu (Domain Model)

## Cây phân cấp thực thể chính

```mermaid
flowchart TD
    T[Tenant / Organization] --> S1[Site: Nhà máy ĐMT A]
    T --> S2[Site: Nhà máy ĐMT B]

    S1 --> SUB[Substation / Trạm biến áp]
    S1 --> INVGRP[Inverter Group / Block]
    S1 --> WS[Weather Station]

    INVGRP --> INV1[Inverter #1]
    INVGRP --> INV2[Inverter #2]

    INV1 --> CB1[Combiner Box #1]
    CB1 --> STR1[String #1]
    CB1 --> STR2[String #2]

    S1 --> BESS[BESS Unit]
    S1 --> METER[Revenue Meter]

    S1 --> GW1[Gateway 1]
    S1 --> GW2[Gateway 2]

    GW1 --> IF1["Interface: RS485 Bus 1<br/>(Modbus RTU)"]
    IF1 -. "unitId 1" .-> INV1
    IF1 -. "unitId 2" .-> INV2

    GW2 --> IF2["Interface: Modbus TCP LAN"]
    IF2 -. "unitId 1" .-> WS
    IF2 -. "unitId 2" .-> METER
```

Lưu ý: **Asset** (Site, Substation, Inverter, Combiner Box, String, BESS, Meter, Weather Station...) là thực thể **logic/vật lý mô tả tài sản điện**, còn **Gateway** là thực thể **hạ tầng kết nối** đặt tại site để đọc dữ liệu cục bộ và đẩy lên cloud. Điểm quan trọng:

- **Một Site có thể có nhiều Gateway** (thường chia theo khu vực vật lý, vd. mỗi block inverter một Gateway, hoặc 1 Gateway riêng cho trạm khí tượng/đo đếm).
- **Một Gateway có 1 hoặc nhiều Modbus Interface** (cổng RS485 chạy Modbus RTU, hoặc kết nối Modbus TCP qua LAN).
- **Một Interface phục vụ nhiều Asset**, mỗi Asset được định danh bằng **Modbus Unit ID** (địa chỉ slave, 1–247) duy nhất trong phạm vi interface đó.

Toàn bộ quan hệ Gateway ↔ Interface ↔ Asset (kèm Unit ID) tạo thành **topology** của site — được cấu hình trên cloud rồi sinh ra file JSON đẩy xuống Gateway (chi tiết tại [Tích hợp thiết bị & giao thức](device-integration.md#modbus-topology-json)).

### Zone Config — tổng hợp năng lượng đa Meter & tham chiếu PR

Đây là một quan hệ **khác** với Modbus topology ở trên — topology trả lời "dữ liệu thô lấy từ đâu", còn Zone Config trả lời "dùng dữ liệu nào để tính KPI phân tích (PR)". Một Asset kiểu `inverter_group` (Zone/Block) có thể mang thêm `zone_config`:

- `meter_ids[]` — một hoặc nhiều Meter mà sản lượng của chúng được **cộng dồn** thành sản lượng thực tế của Zone (cần thiết khi 1 Zone có nhiều feeder/meter).
- `weather_station_id` — Weather Station cung cấp bức xạ **tham chiếu riêng** cho Zone đó (bắt buộc phải khai báo tường minh khi site có nhiều Weather Station, vì bức xạ có thể khác nhau giữa các khu vực của cùng 1 site lớn).
- `rated_capacity_kw` — công suất lắp đặt của Zone, dùng làm mẫu số khi tính năng lượng lý thuyết.

Xem công thức tính PR theo Zone Config này tại [Phân tích & Báo cáo](../features/analytics-reporting.md#zone-energy-pr).

### Site Diagram — sơ đồ đơn tuyến tự do, khác với cây Asset và topology Modbus {: #site-diagram }

Đây là quan hệ thứ **ba** cần phân biệt rõ, bên cạnh Modbus topology ("dữ liệu thô lấy từ đâu") và Zone Config ("dùng dữ liệu nào để tính PR"): **Site Diagram** trả lời "sơ đồ điện một sợi (single-line diagram) của site trông như thế nào ngoài thực tế". Đây là một lớp **trình bày trực quan, hoàn toàn tự do**, không suy ra tự động từ `parent_asset_id` hay từ Modbus Binding:

- Mỗi Site có **1 Site Diagram** gồm `nodes[]` (khối trên sơ đồ, mỗi khối tham chiếu tới 1 Asset đã tồn tại qua `asset_id`, hoặc là ký hiệu tự do như thanh cái/điểm đấu nối lưới/ghi chú khi `asset_id = null`) và `edges[]` (đường nối giữa 2 khối, do Installer tự vẽ).
- Lý do tách riêng khỏi cây Asset: cây Asset (`parent_asset_id`) mô tả quan hệ **logic/sở hữu** ("String này thuộc Combiner Box nào"), còn sơ đồ đơn tuyến thực tế của từng site có thể khác nhau tuỳ cách đấu nối điện thật ngoài công trường (thứ tự thanh cái, điểm hoà lưới, máy biến áp trung gian...) — ép hai thứ này dùng chung 1 mô hình dữ liệu sẽ không đủ linh hoạt cho mọi kiểu lắp đặt.
- Installer **kéo-thả** khối thiết bị (hoặc ký hiệu tự do) vào canvas và **vẽ đường nối** giữa 2 khối để mô tả đúng sơ đồ hiện trường — mỗi site tuỳ biến độc lập, không có "sơ đồ chuẩn" áp chung cho mọi site.
- Vì chỉ là lớp trình bày, sửa/xoá Site Diagram không ảnh hưởng tới dữ liệu vận hành thật (telemetry, alarm, Modbus topology) — an toàn để Installer chỉnh sửa tự do trong lúc commissioning.

## Các thực thể cốt lõi

| Thực thể | Mô tả | Thuộc tính chính |
|---|---|---|
| **Tenant / Organization** | Khách hàng thuê nền tảng | `id`, `name`, `plan`, `settings`, `branding` (white-label) |
| **User** | Người dùng, thuộc 1 hoặc nhiều Tenant qua vai trò | `id`, `tenant_id`, `roles[]`, `auth_provider` |
| **Site** | Một solar farm vật lý | `id`, `tenant_id`, `name`, `address`, `geo_location` (lat/lng), `installed_capacity_kwp`, `install_date`, `commissioning_date`, `timezone` |
| **Asset Model** (Device Template) | "Bản thiết kế" cho một loại tài sản/thiết bị — sống trong [Model Registry](model-registry.md), tách schema/DB khỏi phần còn lại của bảng này | `id`, `type` (Inverter/Meter/WeatherStation/BESS/...), `properties_schema` (JSON Schema), `metrics[]` (danh sách data point + đơn vị), `default_alarm_rules[]`, `status` (draft/published/deprecated), `test_report` |
| **Asset** | Thực thể cụ thể hoá từ Asset Model, gắn vào 1 Site, có thể lồng cây (`parent_asset_id`) | `id`, `site_id`, `asset_model_id`, `parent_asset_id`, `name`, `attributes` (theo schema của model) |
| **Gateway** | Thiết bị biên (edge) đặt tại site, kết nối cloud qua MQTT/HTTPS và đọc dữ liệu cục bộ qua 1+ Modbus Interface | `id`, `site_id`, `name`, `model`, `serial_number`, `status` (online/offline/pending), `config_version`, `config_status` (in_sync/pending_push/applying/failed) |
| **Modbus Interface** | Một cổng giao tiếp Modbus của Gateway | `id`, `gateway_id`, `type` (modbus_rtu/modbus_tcp), `rtu_settings` (port/baud/parity) hoặc `tcp_settings` (host/port) |
| **Modbus Binding** | Ánh xạ 1 Asset vào 1 Modbus Interface với 1 Unit ID — chính là "topology" | `id`, `gateway_id`, `interface_id`, `asset_id`, `unit_id` (1–247, duy nhất trong 1 interface), `poll_interval_sec` |
| **Driver / Protocol Adapter** | Plugin biết giao tiếp với 1 giao thức/dòng thiết bị, gắn với Asset Model để biết cách diễn giải dữ liệu đọc được qua Modbus Binding — cũng sống trong [Model Registry](model-registry.md) | `id`, `name`, `protocol` (SunSpecModbus/OPC-UA/MQTT/REST...), `version`, `container_image` |
| **DataPoint / Metric definition** | Định nghĩa 1 điểm dữ liệu trong Asset Model | `key` (vd. `ac_power`), `unit` (kW), `data_type`, `aggregation` (avg/sum/last) |
| **Telemetry** | Giá trị đo theo thời gian của 1 Metric trên 1 Asset | `asset_id`, `metric_key`, `timestamp`, `value`, `quality` |
| **Alarm Rule** | Điều kiện sinh cảnh báo, cấu hình được | `id`, `tenant_id`, `scope` (site/asset/asset_model), `condition`, `severity`, `notification_channels[]` |
| **Alarm Instance** | Một lần cảnh báo được kích hoạt | `id`, `rule_id`, `asset_id`, `raised_at`, `status` (active/ack/resolved) |
| **Work Order** | Phiếu công việc O&M sinh ra từ alarm hoặc thủ công | `id`, `site_id`, `asset_id`, `alarm_id`, `assignee`, `status` |
| **Dashboard / Report Template** | Cấu hình hiển thị, tái sử dụng theo tenant | `id`, `tenant_id`, `widgets[]`, `filters` |
| **Site Diagram** | Sơ đồ đơn tuyến (single-line diagram) tự do của 1 Site — xem giải thích bên dưới | `id`, `site_id`, `nodes[]` (`id`, `asset_id` hoặc `null`, `label`, `x`, `y`), `edges[]` (`id`, `from_node_id`, `to_node_id`) |

## Vì sao tách riêng "Asset Model" và "Asset"

Đây là điểm mấu chốt cho yêu cầu **"cấu hình mở rộng dễ dàng"**, tham chiếu trực tiếp từ khái niệm *Asset Model* của AWS IoT SiteWise:

- **Asset Model** định nghĩa **một lần** cho mỗi *loại* thiết bị (vd. "Inverter Huawei SUN2000", "Weather Station Vaisala WXT536"): gồm những thuộc tính tĩnh nào (công suất định mức, số MPPT...), những metric telemetry nào (AC power, DC voltage, temperature...), đơn vị đo, và bộ alarm rule mặc định.
- **Asset** là **thực thể** cụ thể được tạo ra từ Asset Model khi lắp đặt thiết bị thật tại site — chỉ cần chọn Asset Model và nhập thông tin cụ thể (serial number, vị trí trong site, cấu hình kết nối), **không cần viết code**.
- Khi có **hãng/loại thiết bị mới**, đội vận hành nền tảng (hoặc chính khách hàng, nếu được cấp quyền) thao tác trong **Model Registry** (module tách biệt khỏi Core Platform, xem [Model Registry](model-registry.md)):
    1. Tạo Asset Model mới (qua UI hoặc import JSON Schema) — luôn ở trạng thái **Draft**.
    2. Chọn Driver có sẵn (nếu giao thức đã hỗ trợ, vd. SunSpec Modbus dùng chung cho hầu hết inverter) hoặc phát triển Driver mới theo SDK chuẩn.
    3. Chạy **Sandbox Test** để xác nhận driver tương thích và metric khai báo hợp lệ.
    4. Admin **publish** — chỉ từ lúc này Asset Model mới khả dụng để tạo Asset ở bất kỳ Site nào trong toàn hệ thống (hoặc giới hạn theo tenant nếu là custom riêng). Trước khi publish, model không hề ảnh hưởng tới site đang chạy thật.

## Quan hệ dữ liệu & nơi lưu trữ

| Loại dữ liệu | Đặc điểm | Nơi lưu trữ đề xuất |
|---|---|---|
| Metadata: Tenant, Site, Asset, Asset Model, User, Rule config | Có cấu trúc quan hệ rõ, ít thay đổi, cần transaction | Relational DB (PostgreSQL) |
| Telemetry (Time-series) | Ghi liên tục tần suất cao, đọc theo khoảng thời gian, cần downsampling | Time-series DB (TimescaleDB/InfluxDB) |
| File lớn: báo cáo PDF, ảnh site, log dài hạn, dữ liệu cold-tier | Dung lượng lớn, ít truy vấn ngẫu nhiên | Object storage (S3-compatible) |
| Quan hệ đồ thị phức tạp (tuỳ chọn, giai đoạn sau) | Khi cây asset quá sâu/nhiều quan hệ chéo | Graph DB hoặc entity-relation table riêng (theo mô hình ThingsBoard `relation`) |

Chi tiết luồng dữ liệu từ thiết bị đến các kho lưu trữ này: xem **[Data pipeline & tích hợp thiết bị](data-pipeline.md)**.
