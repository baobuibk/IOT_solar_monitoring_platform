# Model Registry — tách biệt khỏi Core Platform

## Bài toán

Khi hệ thống đã có nhiều site đang chạy thật (alarm, dashboard, báo cáo dựa trên Asset Model hiện có), việc Installer/Admin thêm hoặc sửa Asset Model **trực tiếp trên hệ thống production** tiềm ẩn rủi ro thực sự: gán nhầm Driver, thiếu/trùng metric key, sai đơn vị đo... có thể làm hỏng pipeline dữ liệu hoặc sinh cảnh báo sai cho các site đang vận hành ổn định — dù người thao tác không hề đụng đến site đó.

## Giải pháp: Model Registry là một module tách biệt

- Model Registry sở hữu dữ liệu **Asset Model** và **Driver**, có schema/database **riêng** với Core Platform (Site, Asset, Telemetry, Alarm, Gateway...).
- Core Platform chỉ đọc Model Registry qua **một API nội bộ chỉ trả về model ở trạng thái `published`** — không bao giờ truy vấn trực tiếp dữ liệu đang `draft`. Đây chính là ranh giới bảo vệ dữ liệu production.
- Mọi Asset Model mới — **bất kể do Admin hay Installer tạo** — đều bắt đầu ở trạng thái `draft`. Không có đường tắt publish ngay khi tạo, kể cả cho Admin: an toàn theo thiết kế (safety by design), không chỉ dựa vào việc "tin tưởng" người thao tác.

## Vòng đời Asset Model

```mermaid
stateDiagram-v2
    [*] --> Draft: Tạo mới (Admin/Installer)
    Draft --> Draft: Sandbox Test — FAIL
    Draft --> Published: Sandbox Test PASS + Admin publish
    Published --> Deprecated: Admin deprecate
```

| Trạng thái | Ý nghĩa | Core Platform có thấy không? |
|---|---|---|
| **Draft** | Vừa tạo hoặc đã sửa, chưa/chưa qua được Sandbox Test | ❌ Không |
| **Published** | Đã Sandbox Test PASS và được Admin publish | ✅ Có — chọn được khi tạo Asset ở bất kỳ site nào |
| **Deprecated** | Admin ngừng cho phép dùng cho Asset mới | ⚠️ Asset cũ đang dùng model này vẫn chạy bình thường, chỉ ẩn khỏi danh sách tạo mới |

### Sandbox Test — cổng an toàn bắt buộc

Chạy trong môi trường cô lập (thiết bị giả lập hoặc gateway sandbox không nối với site thật), kiểm tra:

1. **Driver có hỗ trợ đúng loại Asset không** (vd. gán nhầm driver chỉ hỗ trợ `weather_station` cho một model `inverter` → fail ngay).
2. **Từng metric có key hợp lệ, không trùng nhau, có đơn vị đo** — bắt lỗi khai báo thiếu sót trước khi ảnh hưởng dữ liệu thật.

Chỉ khi lần test gần nhất **PASS**, nút "Publish" mới được phép bấm — đây là gate độc lập với việc ai có quyền publish (xem bên dưới).

## Phân quyền: 2 lớp gate độc lập

| Hành động | Ai được phép (permission) | Điều kiện kỹ thuật bắt buộc |
|---|---|---|
| Tạo Draft, chạy Sandbox Test | Admin, Installer (`assetmodel.manage`) | Không giới hạn — vì chưa ảnh hưởng production |
| Publish sang Core Platform | **Chỉ Admin** (`assetmodel.publish`) | Sandbox Test gần nhất phải **PASS** |
| Deprecate | **Chỉ Admin** (`assetmodel.publish`) | Model đang ở trạng thái Published |

Installer có thể tự do thử nghiệm, tạo draft, chạy test bao nhiêu lần tuỳ ý mà không cần lo ảnh hưởng đến site đang chạy — vì draft không bao giờ lọt vào Core Platform dù họ có bấm nhầm gì đi nữa.

## Vì sao không tách hẳn thành 2 hệ thống độc lập

| | Module riêng trong cùng nền tảng (đã chọn) | Tách hẳn 2 service/database độc lập |
|---|---|---|
| Mức độ cô lập rủi ro | Đủ dùng — Core Platform không bao giờ đụng trực tiếp model chưa publish | Mạnh hơn, nhưng vượt quá nhu cầu ở quy mô hiện tại |
| Độ phức tạp vận hành | Thấp — 1 hệ thống, 1 pipeline deploy, versioning tận dụng cơ chế đã có | Cao — cần đồng bộ dữ liệu giữa 2 DB, pipeline "promote", vận hành/monitor thêm 1 service |
| Tận dụng thiết kế sẵn có | Có — versioning, staged rollout đã mô tả ở [Khả năng mở rộng cấu hình](extensibility.md) | Phải xây lại cơ chế tương đương từ đầu |

Nếu sau này quy mô đủ lớn (nhiều tenant dùng chung một thư viện model, cần chu kỳ release riêng cho Model Registry, hoặc đội ngũ chứng nhận thiết bị là một bộ phận tách biệt hẳn về tổ chức), có thể tách Model Registry thành service độc lập **mà không phải đổi hợp đồng API với Core Platform** — vì ranh giới "chỉ đọc model published qua API" đã được thiết kế rõ ràng ngay từ đầu, không phải sửa lại kiến trúc.

## Liên kết

- [Domain Model](domain-model.md) — vị trí Asset Model/Driver trong mô hình dữ liệu tổng thể.
- [Khả năng mở rộng cấu hình](extensibility.md) — nguyên tắc versioning/staged rollout dùng chung.
- [Cấu hình & Mở rộng (chức năng)](../features/configuration-extensibility.md) — góc nhìn người dùng, luồng thao tác Admin/Installer.
- Hiện thực trong mockup: trang `/model-registry` — xem [Mockup / Prototype](../mockup.md).
