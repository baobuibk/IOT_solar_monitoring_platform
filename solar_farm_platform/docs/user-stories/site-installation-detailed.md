# Detailed Story — Lắp đặt & Commissioning một Site mới

Đây là phiên bản **chi tiết hoá** của [US-INS-01 và US-INS-02](installer.md) — mô tả đầy đủ luồng thao tác của **Installer** từ lúc khảo sát hiện trường đến khi site bắt đầu gửi dữ liệu thật lên nền tảng, bao gồm cả phần **topology Modbus nhiều Gateway** và **JSON cấu hình đẩy xuống Gateway**.

> Là **Installer**, tôi muốn đi qua toàn bộ quy trình: tạo Site → thêm thiết bị → thêm Gateway → cấu hình topology Modbus → đẩy cấu hình xuống Gateway → kiểm tra dữ liệu trực tiếp từng thiết bị, để site chuyển từ "chưa tồn tại" sang "đang gửi dữ liệu thật, đã xác nhận kết nối OK" mà không cần đội kỹ thuật trung tâm can thiệp thủ công vào từng bước.

**Persona minh hoạ:** Trần Văn Long (Installer), đang lắp đặt site **Rooftop Long An C&I** (`s5` trong mockup) — site này cố ý để ở trạng thái "đang commissioning, chưa có thiết bị nào được kết nối" để bạn có thể tự thao tác lại toàn bộ luồng bên dưới.

## Bước 1 — Tạo Site: vị trí, công suất, ngày lắp đặt {: #step-1-tao-site }

Trước khi ra hiện trường, Installer tạo bản ghi Site trên nền tảng.

**Thông tin cần nhập:**

| Trường | Ví dụ |
|---|---|
| Tên site | Rooftop Long An C&I |
| Khu vực / tỉnh thành | Long An |
| Địa chỉ chi tiết | Lô C12, KCN Đức Hoà 1, huyện Đức Hoà, tỉnh Long An |
| Toạ độ (vĩ độ/kinh độ) | 10.8506, 106.4842 |
| Công suất lắp đặt tối đa (kWp) | 2.000 kWp |
| Ngày lắp đặt (dự kiến) | 2026-09-08 |

**Kết quả:** Site được tạo với trạng thái **"Đang commissioning"** (không phải "Hoạt động tốt" — site chưa có dữ liệu thật). Ngày vận hành thương mại (commissioned date) để trống, sẽ điền khi site chính thức đi vào vận hành ở Bước 6.

**Acceptance criteria**

- [ ] Không thể submit nếu thiếu Tên site hoặc Công suất lắp đặt.
- [ ] Site mới xuất hiện ngay trong danh sách `/sites`, chỉ Installer đang tạo (và Admin) nhìn thấy được (theo phạm vi phân quyền).
- [ ] Địa chỉ + toạ độ được lưu để phục vụ hiển thị trên bản đồ tổng quan sau này (xem [Giám sát & Dashboard](../features/monitoring-dashboard.md)).

**Xem trong mockup:** `/sites` → **+ Thêm Site** → `AddSiteWizard` (Bước 1/2).

---

## Bước 2 — Thêm tất cả thiết bị vật lý tại site {: #step-2-them-thiet-bi }

Installer khảo sát hiện trường và nhập từng thiết bị đã lắp đặt thành một **Asset**, chọn đúng **Asset Model** tương ứng (đã có sẵn hoặc [đề xuất Asset Model mới](installer.md#us-ins-04) nếu là loại thiết bị chưa từng dùng).

Ví dụ cho site Rooftop Long An:

| Thiết bị | Asset Model | Loại |
|---|---|---|
| Inverter R-01 | Inverter — Sungrow SG110CX | `inverter` |
| Inverter R-02 | Inverter — Sungrow SG110CX | `inverter` |
| Trạm khí tượng mái nhà | Weather Station — Vaisala WXT536 | `weather_station` |
| Công tơ đo đếm chính | Meter — Schneider iEM3350 | `meter` |

Với mỗi thiết bị, Installer chỉ cần chọn Asset Model và đặt tên hiển thị — **driver giao thức được tự động suy ra** từ Asset Model (vd. Inverter Sungrow → driver SunSpec Modbus), không cần chọn lại thủ công.

**Acceptance criteria**

- [ ] Mỗi Asset mới có `status = offline` cho tới khi được gán vào Gateway và có dữ liệu thật (Bước 4–5).
- [ ] Asset tự động xuất hiện trong cây phân cấp thiết bị của site (asset gốc nếu không chọn asset cha).
- [ ] Asset vừa tạo lập tức xuất hiện trong danh sách **"thiết bị chưa được kết nối tới Gateway nào"** — nhắc Installer thực hiện Bước 4.

**Xem trong mockup:** `/sites/:id` → tab **Sơ đồ thiết bị** → **+ Thêm Asset/Device** → `AddAssetModal`.

> **Tuỳ chọn:** Installer có thể vẽ **sơ đồ đơn tuyến (single-line diagram)** riêng cho site này ở tab **Sơ đồ đơn tuyến** — kéo-thả các Asset vừa tạo vào canvas và tự vẽ đường nối cho đúng cách đấu điện thực tế ngoài công trường. Đây là bước không bắt buộc để site "lên dữ liệu" (không ảnh hưởng tới topology Modbus hay commissioning ở các bước dưới), nhưng giúp Site Owner/Site Technician sau này hình dung nhanh sơ đồ site mà không cần đọc bản vẽ CAD riêng. Chi tiết tại [Quản lý Site & Thiết bị](../features/site-device-management.md) và [Site Diagram](../architecture/domain-model.md#site-diagram).

---

## Bước 3 — Thêm Gateway (có thể nhiều hơn 1) {: #step-3-them-gateway }

Mỗi Gateway là một máy tính biên đặt tại site, kết nối tới các thiết bị qua Modbus rồi đẩy dữ liệu lên cloud. Một site **có thể có nhiều Gateway** — ví dụ site lớn chia theo từng khu vực lắp đặt để giới hạn chiều dài dây RS485.

Với site nhỏ như Rooftop Long An, 1 Gateway là đủ:

| Trường | Giá trị |
|---|---|
| Tên Gateway | Gateway Mái nhà |
| Model | Advantech ECU-1251 |
| Số serial | ECU-2026-00510 |
| Interface đầu tiên | RS485 Bus 1 — Modbus RTU, `/dev/ttyUSB0`, 9600 baud, N-8-1 |

**Acceptance criteria**

- [ ] Gateway mới có trạng thái **"pending"** (chưa online) và configStatus **"Chưa đẩy cấu hình"** cho tới khi hoàn tất Bước 5.
- [ ] Có thể thêm nhiều Interface cho cùng 1 Gateway (vd. thêm 1 cổng Modbus TCP riêng cho công tơ đo đếm nếu công tơ hỗ trợ Ethernet thay vì RS485).
- [ ] Có thể thêm nhiều Gateway cho cùng 1 site (site lớn hơn trong hệ thống, vd. Đông Nam 1, đã có sẵn 2 Gateway để bạn tham khảo).

**Xem trong mockup:** `/sites/:id` → tab **Gateway & Kết nối** → **+ Thêm Gateway** → `AddGatewayModal`. So sánh với site **Đông Nam 1 Solar Farm** để thấy ví dụ 2 Gateway thật trên 1 site.

---

## Bước 4 — Cấu hình topology: gán thiết bị vào Gateway qua Modbus {: #step-4-cau-hinh-topology }

Đây là bước quan trọng nhất: khai báo **thiết bị nào nối vào interface nào của Gateway nào, với địa chỉ Modbus (Unit ID) bao nhiêu** — đúng như cách kỹ thuật viên đấu dây RS485 thật ngoài hiện trường.

Với site Rooftop Long An, sau khi đấu dây RS485 nối tiếp 2 inverter vào cùng 1 bus:

| Thiết bị | Interface | Unit ID | Chu kỳ đọc |
|---|---|---|---|
| Inverter R-01 | RS485 Bus 1 | 1 | 10 giây |
| Inverter R-02 | RS485 Bus 1 | 2 | 10 giây |

**Acceptance criteria**

- [ ] Chỉ các Asset thuộc loại vật lý có thể đọc Modbus trực tiếp (inverter, weather station, meter, BESS) mới xuất hiện trong danh sách để gán — Inverter Group/Combiner Box/String không cần gán riêng (dữ liệu của chúng đến từ Asset cha).
- [ ] Hệ thống **từ chối** gán 2 thiết bị cùng Unit ID trên cùng 1 interface (báo lỗi ngay khi nhập, không cho submit).
- [ ] Sau khi gán, thiết bị biến mất khỏi danh sách "chưa kết nối" ở đầu tab Gateway.

**Xem trong mockup:** `/sites/:id` → tab **Gateway & Kết nối** → mỗi Interface có nút **+ Gán thiết bị** → `BindDeviceModal` (thử nhập trùng Unit ID để thấy cảnh báo).

---

## Bước 5 — Sinh JSON cấu hình & đẩy xuống Gateway {: #step-5-sinh-json-va-day-xuong-gateway }

Sau khi topology đã đầy đủ, Installer bấm **"Cấu hình JSON"** trên Gateway — hệ thống tự sinh file JSON mô tả toàn bộ interface + thiết bị + Unit ID + Asset Model/Driver tương ứng (Installer **không tự soạn file này**).

```json
{
  "schemaVersion": "1.0",
  "gateway": { "id": "gw-s5-1", "name": "Gateway Mái nhà", "configVersion": 1 },
  "modbusInterfaces": [
    {
      "id": "s5-gw1-rs485-1",
      "type": "modbus_rtu",
      "serial": { "port": "/dev/ttyUSB0", "baudRate": 9600, "parity": "N", "dataBits": 8, "stopBits": 1 },
      "devices": [
        { "assetId": "s5-inv1", "unitId": 1, "assetModelId": "am-inv-sungrow", "pollIntervalSec": 10 },
        { "assetId": "s5-inv2", "unitId": 2, "assetModelId": "am-inv-sungrow", "pollIntervalSec": 10 }
      ]
    }
  ]
}
```

Bấm **"Đẩy cấu hình xuống Gateway"** → JSON được gửi qua kênh MQTT config → Gateway áp dụng → báo lại trạng thái. Xem cơ chế đầy đủ (bao gồm trường hợp Gateway offline khi đẩy cấu hình) tại [Tích hợp thiết bị & giao thức](../architecture/device-integration.md#modbus-topology-json).

**Acceptance criteria**

- [ ] JSON hiển thị đầy đủ, đúng những gì đã cấu hình ở Bước 3–4 — không có bước nhập tay nào ở đây.
- [ ] Sau khi đẩy cấu hình, Gateway chuyển trạng thái từ "pending" → "online" và configStatus từ "Chưa đẩy cấu hình" → "Đã đồng bộ", `configVersion` tăng thêm 1.
- [ ] Có nút Copy JSON để lưu trữ/đối chiếu thủ công nếu cần debug tại hiện trường.

**Xem trong mockup:** `/sites/:id` → tab **Gateway & Kết nối** → nút **⚙️ Cấu hình JSON** trên Gateway → `GatewayConfigModal`.

---

## Bước 5b — Kiểm tra dữ liệu trực tiếp trước khi bàn giao {: #step-5b-kiem-tra-du-lieu-truc-tiep }

Gateway báo `in_sync` chỉ có nghĩa là **cấu hình** đã được áp dụng — nó **không** đảm bảo dây RS485 đấu đúng, Unit ID không bị lẫn, hay thiết bị thật sự đang phát dữ liệu. Installer phải tự xác nhận điều đó trước khi rời hiện trường, thay vì để Site Owner/Site Technician là người đầu tiên phát hiện ra thiết bị "câm" sau khi bàn giao.

Ngay trên Gateway vừa đẩy cấu hình, Installer bấm **"Dữ liệu trực tiếp"** để xem theo thời gian thực:

- **Từng thiết bị** đã gán vào Gateway, cùng Unit ID và Interface tương ứng.
- **Giá trị metric mới nhất** (vd. AC Power, nhiệt độ, bức xạ) và **thời điểm cập nhật lần cuối** — số càng "nhảy" đều theo đúng chu kỳ đọc (poll interval) càng chứng tỏ kết nối ổn định.
- **Trạng thái kết nối** theo từng thiết bị: **Đang nhận dữ liệu** (tốt) / **Gói tin bị rớt** (chập chờn — kiểm tra lại đầu nối, trở kháng đầu cuối bus RS485, nhiễu điện) / **Không có dữ liệu** (mất kết nối — sai Unit ID, dây đứt, thiết bị chưa cấp nguồn, hoặc baud rate/parity không khớp).

Nếu có thiết bị báo "Không có dữ liệu" hoặc "Gói tin bị rớt" kéo dài, Installer quay lại kiểm tra đấu dây/Unit ID ngoài hiện trường rồi lặp lại Bước 4–5 — **không** bàn giao site cho tới khi toàn bộ thiết bị lên "Đang nhận dữ liệu" ổn định.

**Acceptance criteria**

- [ ] Nút "Dữ liệu trực tiếp" chỉ bật được khi Gateway đang ở trạng thái **online** (đã đẩy cấu hình thành công) — Gateway còn `pending`/`failed` thì vô hiệu hoá kèm giải thích lý do.
- [ ] Danh sách hiển thị đúng toàn bộ thiết bị đã gán ở Bước 4, nhóm theo Interface, không cần Installer tự tra cứu chéo.
- [ ] Trạng thái kết nối và giá trị metric cập nhật liên tục khi panel đang mở, không cần bấm refresh thủ công.
- [ ] Thiết bị chưa từng có dữ liệu (vd. mất kết nối) hiển thị rõ gợi ý nguyên nhân thường gặp, không chỉ báo lỗi chung chung.

**Xem trong mockup:** `/sites/:id` → tab **Gateway & Kết nối** → nút **📶 Dữ liệu trực tiếp** trên Gateway → `LiveDataModal`. Thử với site **Rooftop Long An C&I** ngay sau khi tự đẩy cấu hình ở Bước 5 để thấy Inverter chuyển từ "chưa từng có dữ liệu" sang "đang nhận dữ liệu"; so sánh với site **Tây Nguyên Solar Park** (đã có sẵn Inverter C-01 ở trạng thái `fault`) để thấy trạng thái "Gói tin bị rớt".

---

## Bước 6 — Site chuyển sang vận hành chính thức {: #step-6-van-hanh-chinh-thuc }

Sau khi Gateway báo `in_sync` và dữ liệu bắt đầu chảy về đều đặn, Installer thực hiện bước bàn giao (xem [US-INS-03](installer.md#us-ins-03)): mời Site Owner, gán Site Technician phụ trách vận hành dài hạn. Từ thời điểm này, site không còn thuộc phạm vi thao tác chính của Installer nữa (trừ khi cần mở rộng thêm thiết bị sau này).

## Tổng kết luồng

```mermaid
flowchart LR
    A[1. Tạo Site<br/>vị trí, công suất, ngày lắp đặt] --> B[2. Thêm thiết bị<br/>Inverter, Meter, Weather Station]
    B --> C[3. Thêm Gateway<br/>+ Interface Modbus]
    C --> D[4. Gán thiết bị vào Interface<br/>+ Unit ID — topology]
    D --> E[5. Sinh JSON &<br/>đẩy xuống Gateway]
    E --> F{Gateway áp dụng<br/>thành công?}
    F -- "in_sync" --> E5B[5b. Kiểm tra dữ liệu<br/>trực tiếp từng thiết bị]
    F -- "failed" --> D
    E5B --> G2{Mọi thiết bị<br/>"đang nhận dữ liệu"?}
    G2 -- "có" --> G[6. Bàn giao Site Owner<br/>& Site Technician]
    G2 -- "không" --> D
```
