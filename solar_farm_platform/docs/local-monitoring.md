# Giám sát cục bộ — đường dữ liệu đầu tiên

Repository hiện có đường thử nghiệm **edge client → HTTP API → SQLite → dashboard web** tại `backend/`. Đây là bước triển khai đầu tiên, chưa phải nền tảng cloud hoàn chỉnh. Prototype cấu hình vẫn dùng store riêng trong trình duyệt; dữ liệu của API được xem tại `/connected-monitoring`.

## Chạy với dữ liệu mô phỏng

Yêu cầu Python ≥ 3.11 cho backend; dùng Node ≥ 22.12 để chạy cả UI và test store.

Từ `solar_farm_platform/backend/`:

```bash
python3 init.py
python3 server.py
```

Trong terminal khác, cùng thư mục:

```bash
python3 gateway.py --mode simulated
```

Từ `solar_farm_platform/mockup/`:

```bash
npm install
npm run dev
```

Đăng nhập persona demo, chọn **Giám sát kết nối**, nhập token operator của bạn từ `backend/runtime/credentials.json`. Token gateway chỉ dùng cho edge client; không dùng để xem dashboard. Token API nằm trong bộ nhớ của trang và mất khi reload/ngắt kết nối. Không đưa file credentials vào Git.

`init.py` không ghi đè runtime đã tồn tại. SQLite lưu site/asset/gateway config và telemetry qua restart. API nghe tại `127.0.0.1:8081`; Vite proxy `/api` tới API này.

## Hành vi đã triển khai

- Server kiểm tra tenant, site scope và vai trò admin/installer/technician/owner; credential gateway chỉ áp dụng cho đúng gateway và asset đã bind.
- Gateway đọc cấu hình, gửi ACK cho version hiện tại, rồi ingest `ac_power` với đơn vị `kW`. Thay đổi config yêu cầu tăng version và ACK lại.
- Edge buffer dùng SQLite, giữ số đo khi API không kết nối được và replay khi kết nối lại. Message trùng không tạo thêm row; message ID trùng nhưng nội dung khác bị từ chối.
- Dashboard hiển thị thời điểm đo, quality và nguồn **MÔ PHỎNG/THIẾT BỊ**. Số đo quá 30 giây là stale; stale/invalid không hiển thị như công suất hiện tại hợp lệ.
- UI cấu hình prototype dùng store chung trong localStorage: site mới mở được trang chi tiết; model publish dùng được khi tạo asset; ACK alarm đồng bộ giữa các trang.

## Kết nối thiết bị thực

Edge client có chế độ `modbus-tcp`, đọc AC power qua function 03. Cần biết host/port, unit ID, register zero-based, kiểu dữ liệu big-endian và scale sang kW theo tài liệu thiết bị. Xem `backend/README.md` trong repository để dùng runtime `--source device` và các tham số kết nối.

Reader đã được kiểm thử với server Modbus cục bộ. **Chưa kiểm chứng trên inverter/gateway vật lý**; không tự đoán register map, không sinh số đo giả khi thiết bị lỗi.

## Kiểm tra và giới hạn

```bash
# từ backend/
python3 -m unittest discover -s tests -v

# từ mockup/; test store cần Node 22.12+
npm test
npm run build
npm run lint
```

Hiện backend chỉ phục vụ thử nghiệm local, token cấu hình qua file, ingest AC power và truy vấn tối đa 120 số đo gần nhất. Chưa có IAM/OIDC production, MQTT broker, automatic SunSpec discovery, live PR từ meter/weather station, notification/report workers, audit/CI/deployment hoặc retention/dead-letter cho edge buffer. Browser store và database API chưa đồng bộ cấu hình với nhau.

Xem [Hiện trạng](implementation-status.md) và [Lộ trình](roadmap.md) cho phần cần tiếp tục.
