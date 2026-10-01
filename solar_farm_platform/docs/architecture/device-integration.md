# Tích hợp thiết bị & giao thức

## Bài toán

Một solar farm thực tế có thể chứa thiết bị của nhiều hãng khác nhau (inverter Huawei, SMA, Sungrow; datalogger riêng; weather station Vaisala; BESS của một hãng khác; meter đo đếm theo chuẩn của điện lực). Nền tảng phải **tích hợp được thiết bị mới mà không đụng vào core service**.

## Chuẩn giao thức ưu tiên hỗ trợ sẵn

| Giao thức | Dùng cho | Ghi chú |
|---|---|---|
| **SunSpec Modbus** | Inverter, một số DER | Chuẩn mở, tham chiếu trong IEEE 1547-2018, hầu hết inverter hiện đại hỗ trợ → nên là **driver mặc định/ưu tiên số 1** |
| **Modbus TCP/RTU thuần** | Thiết bị cũ/không theo SunSpec | Cần Asset Model khai báo rõ register map |
| **OPC UA** | PLC, SCADA nội bộ site, BESS | Phổ biến trong tự động hoá công nghiệp |
| **DNP3 / IEC 61850** | Trạm biến áp, giao tiếp với đơn vị vận hành lưới | Cần cho các site utility-scale đấu nối trực tiếp lưới truyền tải |
| **MQTT** | Gateway hiện đại, cảm biến IoT thế hệ mới | Giao thức chuẩn cho tầng ingestion của chính nền tảng |
| **REST/HTTP proprietary** | Một số OEM portal cho phép kéo dữ liệu qua API riêng | Cần driver riêng cho từng hãng |

## Kiến trúc Driver (Protocol Adapter) dạng plugin

```mermaid
flowchart TB
    subgraph Registry["Driver Registry (core)"]
        R1[Driver: SunSpecModbus v1.2]
        R2[Driver: OPC-UA Generic v1.0]
        R3[Driver: VendorX-REST v1.0]
    end

    subgraph EdgeGW["Edge Gateway"]
        RUNTIME[Driver Runtime<br/>chạy container/plugin]
        RUNTIME --> R1exec[Instance: SunSpecModbus]
        RUNTIME --> R2exec[Instance: OPC-UA]
    end

    Registry -- "deploy/pull driver image" --> EdgeGW
    R1exec -->|đọc theo Asset Model đã gán| NORM[Normalized telemetry]
    R2exec --> NORM
    NORM -->|MQTT chuẩn nội bộ| ING[Ingestion Layer]
```

- Mỗi **Driver** là một **container/module độc lập**, implement interface chuẩn gồm: `connect()`, `poll()/subscribe()`, `read(metric_key)`, `write(metric_key, value)` (cho lệnh điều khiển), `healthcheck()`.
- Driver được đóng gói và đưa vào **Driver Registry**; Edge Gateway tải và chạy driver cần thiết dựa trên cấu hình Device (Device → Driver + `connection_config`).
- Việc **thêm hỗ trợ 1 giao thức/hãng thiết bị mới** = phát triển 1 Driver mới theo SDK, không sửa core; sau khi đăng ký vào Registry, driver khả dụng cho mọi site/tenant (hoặc giới hạn phạm vi nếu là driver riêng của một khách hàng).

## Cấu hình Topology Modbus & đẩy JSON xuống Gateway {: #modbus-topology-json }

Phần lớn thiết bị hiện trường (inverter, weather station, meter) giao tiếp qua **Modbus** (RTU qua RS485, hoặc TCP qua LAN nội bộ site) — không tự kết nối thẳng lên cloud. **Gateway** là máy tính biên đứng giữa: đọc dữ liệu Modbus cục bộ rồi chuẩn hoá, đẩy lên cloud qua MQTT/HTTPS.

### Mô hình nhiều Gateway trên một Site

- Một Site có thể có **nhiều Gateway** — thường chia theo khu vực vật lý hoặc theo loại thiết bị (vd. 1 Gateway phụ trách các inverter của 1 block, 1 Gateway riêng cho trạm khí tượng + công tơ đo đếm) để giới hạn độ dài dây RS485 và giảm rủi ro 1 điểm lỗi ảnh hưởng toàn site.
- Mỗi Gateway có **1 hoặc nhiều Modbus Interface**: một cổng RS485 chạy **Modbus RTU** (cấu hình `port`, `baudRate`, `parity`, `dataBits`, `stopBits`) hoặc một kết nối **Modbus TCP** qua LAN (`host`, `port`).
- Mỗi Interface phục vụ nhiều thiết bị (Asset), mỗi thiết bị được gán một **Modbus Unit ID** (địa chỉ slave, 1–247) — duy nhất trong phạm vi interface đó. Đây chính là **topology** thực tế của site.

### Cấu hình topology trên cloud

Installer (hoặc Admin) thực hiện toàn bộ việc này trên nền tảng cloud, **không cần thao tác trực tiếp trên Gateway**:

1. Thêm Gateway cho site, khai báo model/serial number và Interface đầu tiên (loại RTU hay TCP + thông số kết nối).
2. Với mỗi thiết bị (Asset) đã tạo ở site (theo Asset Model tương ứng), gán vào 1 Interface cụ thể + nhập Unit ID + chu kỳ đọc dữ liệu (poll interval). Hệ thống **chặn xung đột Unit ID** trùng nhau trên cùng 1 interface ngay khi nhập liệu.
3. Asset Model của thiết bị (qua Driver đã gán, vd. SunSpec Modbus) cho Gateway biết **register map** cần đọc — Installer không phải tự khai báo địa chỉ thanh ghi thủ công cho từng thiết bị.

### Sinh JSON cấu hình & đẩy xuống Gateway

Sau khi topology được định nghĩa, nền tảng **tự sinh một file JSON** mô tả toàn bộ cấu hình của 1 Gateway — không soạn tay:

```json
{
  "schemaVersion": "1.0",
  "generatedAt": "2026-09-12T10:32:00.000Z",
  "tenant": "greenvolt",
  "site": { "id": "s5", "name": "Rooftop Long An C&I" },
  "gateway": { "id": "gw-s5-1", "name": "Gateway Mái nhà", "configVersion": 1 },
  "cloud": {
    "mqttHost": "mqtts://ingest.solarfarm.cloud:8883",
    "topicPrefix": "tenants/greenvolt/sites/s5/gateways/gw-s5-1"
  },
  "modbusInterfaces": [
    {
      "id": "s5-gw1-rs485-1",
      "name": "RS485 Bus 1",
      "type": "modbus_rtu",
      "serial": { "port": "/dev/ttyUSB0", "baudRate": 9600, "parity": "N", "dataBits": 8, "stopBits": 1 },
      "devices": [
        {
          "assetId": "s5-inv1",
          "name": "Inverter R-01",
          "unitId": 1,
          "pollIntervalSec": 10,
          "assetModelId": "am-inv-sungrow",
          "driver": { "id": "dr-sunspec", "protocol": "Modbus (RTU/TCP)", "version": "1.3.0" },
          "metrics": ["ac_power", "dc_voltage", "temperature", "daily_energy"]
        }
      ]
    }
  ]
}
```

Cơ chế đẩy cấu hình:

1. JSON được publish lên topic MQTT cấu hình riêng của Gateway (`.../gateways/{id}/config`, retained message) hoặc gửi kèm khi Gateway heartbeat lên cloud.
2. Gateway nhận, validate checksum/schema, áp dụng cấu hình (khởi động lại vòng lặp polling Modbus theo topology mới) — trạng thái chuyển `applying`.
3. Gateway báo lại kết quả qua topic status: thành công → `in_sync` (kèm `configVersion` đã áp dụng); thất bại (vd. cổng serial không mở được) → `failed` kèm lý do, nền tảng tự sinh alarm.
4. Nếu Gateway đang **offline** khi cấu hình được đẩy, message được giữ lại (retained/queued) và áp dụng ngay khi Gateway kết nối lại — không cần đẩy lại thủ công.

Mỗi lần thay đổi topology (thêm/xoá thiết bị, đổi Unit ID, thêm Interface...) sẽ tăng `configVersion` và tạo một JSON mới — Gateway luôn biết mình đang chạy đúng phiên bản nào, phục vụ audit và rollback (nguyên tắc versioning chung, xem [Khả năng mở rộng cấu hình](extensibility.md)).

## Vòng đời thiết bị (Device Lifecycle)

1. **Provisioning** *(vai trò: Installer)* — tạo Asset cho từng thiết bị (theo Asset Model), thêm Gateway nếu chưa có, cấp thông tin xác thực (credentials/certificate) cho Gateway kết nối cloud.
2. **Commissioning** *(vai trò: Installer)* — gán từng Asset vào 1 Modbus Interface của Gateway kèm Unit ID (xem mục Topology ở trên), sinh JSON cấu hình và đẩy xuống Gateway; xác nhận Gateway báo `in_sync`, sau đó **xem dữ liệu trực tiếp (live data) theo từng thiết bị** để kiểm tra kết nối Modbus thật sự đúng — không chỉ dừng ở việc Gateway nhận được cấu hình — trước khi chuyển sang bước bàn giao.
3. **Bàn giao (Handover)** *(vai trò: Installer → Site Owner/Site Technician)* — mời Site Owner truy cập xem site, gán Site Technician phụ trách vận hành/bảo trì dài hạn.
4. **Vận hành (Operation)** *(vai trò: Site Technician)* — theo dõi trạng thái online/offline, heartbeat, chất lượng dữ liệu (`quality` flag khi giá trị bất thường/mất kết nối); Site Owner chỉ xem.
5. **Cập nhật firmware/driver (OTA)** *(vai trò: Admin khởi tạo, Site Technician xác nhận tại site)* — đẩy phiên bản driver hoặc cấu hình mới xuống gateway theo lô hoặc theo site, có rollback nếu lỗi.
6. **Ngừng hoạt động (Decommission)** *(vai trò: Admin/Installer được uỷ quyền)* — gỡ Device khỏi Site, giữ lại lịch sử telemetry cho mục đích báo cáo/kiểm toán.

Chi tiết ma trận quyền đầy đủ cho từng vai trò: xem [Quản lý người dùng & phân quyền](../features/user-access-management.md).

## Điều khiển từ xa (Remote control) — tuỳ chọn nâng cao

Một số thiết bị (inverter, BESS, tracker) hỗ trợ ghi lệnh (write), phục vụ:

- **Curtailment** (giới hạn công suất phát theo yêu cầu lưới điện).
- **Cấu hình power factor / reactive power**.
- **Điều khiển sạc/xả BESS**.

Yêu cầu: cơ chế **xác thực + phân quyền chặt chẽ** cho lệnh ghi (khác hẳn quyền chỉ đọc telemetry), có audit log đầy đủ, và **rơi về an toàn (fail-safe)** khi mất kết nối điều khiển.
