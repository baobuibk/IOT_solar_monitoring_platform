# Build & Chạy thử (Docs + Mockup)

Trang này hướng dẫn cách build/chạy **hai phần độc lập** của repo: site tài liệu (mkdocs) và mockup giao diện (`mockup/`), kể cả cách mở cho máy khác trong cùng mạng LAN truy cập.

## 1. Site tài liệu (mkdocs)

Yêu cầu Python ≥ 3.9.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install mkdocs mkdocs-material pymdown-extensions
```

Chạy từ thư mục gốc repo (nơi có `mkdocs.yml`):

```bash
mkdocs serve
```

Mặc định chỉ lắng nghe trên `127.0.0.1:8000` (chỉ máy hiện tại truy cập được).

### Cho máy khác trong LAN truy cập

```bash
mkdocs serve -a 0.0.0.0:8000
```

`-a`/`--dev-addr` đổi địa chỉ bind sang `0.0.0.0` (tất cả interface mạng) thay vì chỉ `localhost`. Lấy IP LAN của máy đang chạy bằng `hostname -I` (Linux) hoặc `ipconfig` (Windows), sau đó máy khác truy cập `http://<ip-lan-cua-may-nay>:8000`. Nếu có firewall (ufw, Windows Defender Firewall...), cần mở cổng 8000 cho traffic LAN.

### Build tĩnh (production)

```bash
mkdocs build --strict # kiểm tra cấu hình/liên kết và sinh site/; warning làm build thất bại
python3 -m http.server 8000 --directory site
```

`python -m http.server` mặc định đã bind trên mọi interface, không cần thêm cờ gì — máy khác trong LAN truy cập `http://<ip-lan>:8000` là được.

## 2. Mockup giao diện (`mockup/`)

Yêu cầu Node.js 20.19+ (nhánh 20.x) hoặc ≥ 22.12, theo `engines` của Vite 8 và `@vitejs/plugin-react` hiện tại.

```bash
cd mockup
npm install
npm run dev
```

Mặc định Vite dev server chỉ bind `localhost:5173`.

### Cho máy khác trong LAN truy cập

```bash
npm run dev -- --host
# hoặc chỉ định rõ:
npm run dev -- --host 0.0.0.0
```

Vite sẽ in thêm dòng `Network: http://<ip-lan>:5173/` — dùng địa chỉ đó từ máy khác trong LAN. Tương tự với bản build production:

```bash
npm run build
npm run preview -- --host
```

Nếu máy chạy có firewall, cần mở cổng 5173 (dev) hoặc 4173 (preview, cổng mặc định của `vite preview`) cho traffic LAN.

## Tóm tắt lệnh

| Việc cần làm | Chỉ localhost | Mở cho LAN |
|---|---|---|
| Chạy thử docs (mkdocs) | `mkdocs serve` | `mkdocs serve -a 0.0.0.0:8000` |
| Build + serve tĩnh docs | `mkdocs build` rồi tự chọn server | `python3 -m http.server 8000 --directory site` |
| Chạy thử mockup (dev) | `npm run dev` | `npm run dev -- --host` |
| Build + preview mockup | `npm run build && npm run preview` | `npm run build && npm run preview -- --host` |

## Kiểm tra trước khi gửi thay đổi

Từ `solar_farm_platform/mockup/`:

```bash
npm test          # Node 22.12+; test persistence của store
npm run build
npm run lint
```

Build gồm kiểm tra TypeScript và đóng gói giao diện. Lint dùng oxlint; warning cần được xem xét ngay cả khi lệnh trả về thành công. Đã có `npm test` bằng Node test runner và test backend bằng Python unittest; chưa có CI. Kiểm tra thủ công cả bốn persona, phạm vi site, commissioning, PR và vòng đời alarm.

Từ `solar_farm_platform/` với môi trường Python đã kích hoạt:

```bash
mkdocs build --strict
```

`npm run preview` chỉ dùng xem thử bundle, không triển khai backend. Xem [Hiện trạng triển khai](implementation-status.md) để phân biệt chức năng mô phỏng với chức năng vận hành thật.

## Backend và edge client cục bộ

Xem [Giám sát cục bộ](local-monitoring.md) để chạy API Python/SQLite, edge simulator hoặc reader Modbus TCP và mở `/connected-monitoring`. Backend chỉ phục vụ local; persona demo và token API là hai cơ chế riêng.
