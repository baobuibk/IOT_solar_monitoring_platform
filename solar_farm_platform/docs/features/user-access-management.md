# Quản lý người dùng & phân quyền

## Mục tiêu

Cho phép một tổ chức (tenant — thường là công ty lắp đặt/EPC hoặc đơn vị O&M) tự quản lý người dùng nội bộ (Admin, Installer, Site Technician) và cấp quyền giới hạn, đúng phạm vi cho khách hàng sở hữu site (Site Owner), đồng thời đảm bảo cách ly hoàn toàn dữ liệu giữa các tenant khác nhau. Cơ chế cách ly dữ liệu ở tầng hạ tầng xem tại [Multi-tenancy & Bảo mật](../architecture/multi-tenancy-security.md).

## Bốn vai trò chuẩn

| Vai trò | Thuộc về | Mô tả |
|---|---|---|
| **Admin** | Nhân sự tenant | Quản trị viên tổ chức. Toàn quyền trong phạm vi tenant: quản lý user, site, Asset Model, Driver Registry, rule mặc định, gói dịch vụ/billing, tích hợp bên thứ 3. |
| **Installer** | Nhân sự tenant (hoặc đối tác lắp đặt được cấp quyền) | Chịu trách nhiệm khởi tạo site mới và **provisioning/commissioning** thiết bị tại hiện trường. Thao tác trên các site được phân công triển khai, thực hiện bàn giao (mời Site Owner, gán Site Technician) khi site đi vào vận hành chính thức. |
| **Site Technician** | Nhân sự tenant | Kỹ thuật viên bảo trì hiện trường, được **gán vào 1 hoặc nhiều site cụ thể** để xử lý alarm, work order, thay thế/bảo trì thiết bị theo Asset Model có sẵn. |
| **Site Owner** | Khách hàng của tenant (dạng "Customer", xem [Multi-tenancy & Bảo mật](../architecture/multi-tenancy-security.md)) | Chủ đầu tư/khách hàng sở hữu 1 hoặc vài site cụ thể. Phạm vi truy cập giới hạn đúng site họ sở hữu: xem dashboard/báo cáo, nhận cảnh báo, duyệt một số yêu cầu liên quan tới site của mình. Không truy cập cấu hình kỹ thuật hay site của khách hàng khác. |

Quan hệ giữa 4 vai trò trong một site, theo thời gian:

```mermaid
flowchart LR
    A[Installer<br/>khởi tạo Site + Device] --> B[Admin<br/>duyệt/QA lần cuối]
    B --> C[Bàn giao:<br/>mời Site Owner + gán Site Technician]
    C --> D[Vận hành:<br/>Site Technician xử lý alarm/bảo trì]
    C --> E[Vận hành:<br/>Site Owner xem dashboard/báo cáo]
    D -. đề xuất thay đổi cấu hình lớn .-> A
```

## Ma trận quyền chi tiết

Ký hiệu: ✅ toàn quyền · ⚠️ giới hạn/theo phạm vi được gán · ❌ không có quyền

### Quản trị nền tảng & tổ chức

| Hành động | Admin | Installer | Site Technician | Site Owner |
|---|---|---|---|---|
| Quản lý user (mời/xoá/đổi vai trò) trong tenant | ✅ | ❌ | ❌ | ❌ |
| Mời Site Owner cho site mình vừa bàn giao | ✅ | ✅ | ❌ | ❌ |
| Cấu hình gói dịch vụ/billing | ✅ | ❌ | ❌ | ❌ |
| Quản lý Driver Registry (thêm/duyệt driver) | ✅ | ❌ | ❌ | ❌ |
| Tạo/sửa Asset Model (loại thiết bị) | ✅ | ⚠️ chỉ được **đề xuất**, cần Admin duyệt | ❌ | ❌ |
| Xem audit log toàn tenant | ✅ | ⚠️ chỉ log liên quan site mình phụ trách | ⚠️ chỉ log liên quan site được gán | ❌ |

### Quản lý Site & Thiết bị

| Hành động | Admin | Installer | Site Technician | Site Owner |
|---|---|---|---|---|
| Tạo Site mới | ✅ | ✅ | ❌ | ❌ |
| Xoá Site | ✅ | ❌ | ❌ | ❌ |
| Provisioning/commissioning Device, Gateway | ✅ | ✅ | ⚠️ chỉ thay thế thiết bị cùng Asset Model trong site được gán | ❌ |
| Sửa `connection_config` của Device đang chạy | ✅ | ✅ | ⚠️ site được gán | ❌ |
| Gán Site Technician phụ trách 1 site | ✅ | ✅ (trong bước bàn giao) | ❌ | ❌ |
| Xem sơ đồ Asset/thiết bị của site | ✅ (mọi site) | ⚠️ site được phân công | ⚠️ site được gán | ⚠️ chỉ site sở hữu |

### Vận hành, Alarm & Điều khiển

| Hành động | Admin | Installer | Site Technician | Site Owner |
|---|---|---|---|---|
| Cấu hình Alarm Rule mặc định theo Asset Model (toàn tenant) | ✅ | ❌ | ❌ | ❌ |
| Cấu hình Alarm Rule riêng cho 1 site | ✅ | ⚠️ trong giai đoạn commissioning | ⚠️ đề xuất điều chỉnh ngưỡng | ❌ |
| Xác nhận (acknowledge)/xử lý Alarm | ✅ | ⚠️ site phụ trách | ✅ site được gán | ⚠️ chỉ xác nhận đã biết, không xử lý kỹ thuật |
| Tạo/đóng Work Order | ✅ | ⚠️ | ✅ site được gán | ⚠️ chỉ tạo yêu cầu |
| Gửi lệnh điều khiển thiết bị (setpoint/curtailment) | ✅ | ⚠️ chỉ trong test/commissioning | ⚠️ cần được cấp quyền riêng + audit chặt | ⚠️ chỉ duyệt yêu cầu (nếu chính sách yêu cầu) |
| Cấu hình mức độ nghiêm trọng & popup cảnh báo (Alarm Config) | ✅ | ❌ | ❌ | ❌ |
| Tạm ẩn (snooze) cảnh báo có kiểm soát | ✅ | ⚠️ trong giai đoạn commissioning | ⚠️ site được gán | ❌ |

### Dashboard, Báo cáo & Thông báo

| Hành động | Admin | Installer | Site Technician | Site Owner |
|---|---|---|---|---|
| Xem dashboard tổng hợp nhiều site (fleet view) | ✅ | ⚠️ site được phân công | ⚠️ site được gán | ❌ |
| Xem dashboard/báo cáo của 1 site cụ thể | ✅ | ⚠️ site được phân công | ⚠️ site được gán | ✅ site sở hữu |
| Cấu hình kênh nhận thông báo cho chính mình | ✅ | ✅ | ✅ | ✅ |
| Xuất/lên lịch báo cáo định kỳ | ✅ | ❌ | ⚠️ báo cáo bảo trì | ✅ báo cáo site sở hữu |
| Quản lý Custom Field | ✅ | ❌ | ❌ | ❌ |
| Đăng ký nhận cảnh báo theo nhu cầu riêng (Alarm Subscription) | ✅ | ✅ | ✅ | ✅ |
| Thiết lập ngân sách sản lượng/phát lưới/bức xạ (Budget) | ✅ | ❌ | ❌ | ❌ |
| Xuất dữ liệu thô hàng loạt (Data Export) theo site/thiết bị | ✅ | ⚠️ site được phân công | ⚠️ site được gán | ⚠️ site sở hữu |
| Xem dashboard rút gọn dành cho nhà đầu tư (Client Application) | ✅ (QA) | ❌ | ❌ | ✅ |

> Ma trận trên là **mặc định đề xuất**; Admin có thể tinh chỉnh theo chính sách riêng của tenant (RBAC cấu hình được, xem [Multi-tenancy & Bảo mật](../architecture/multi-tenancy-security.md)).

## Cách quản lý User

1. **Admin mời nhân sự nội bộ** (Installer, Site Technician) qua email, gán vai trò và phạm vi truy cập (Installer: danh sách site đang triển khai; Site Technician: danh sách site được phân công bảo trì).
2. **Installer mời Site Owner** ngay trong bước bàn giao site: gửi lời mời qua email kèm quyền truy cập **giới hạn đúng site vừa lắp đặt** — Site Owner tự đặt mật khẩu qua link mời, không cần Admin thao tác thủ công cho từng khách hàng.
3. **Gán/điều chỉnh Site Technician phụ trách site**: có thể do Admin thực hiện tập trung (khi có đội O&M nội bộ theo vùng), hoặc do Installer thực hiện ngay khi bàn giao (khi Installer kiêm luôn vai trò điều phối O&M ban đầu).
4. **Hạ quyền sau bàn giao (tuỳ chọn theo policy)**: khi site chuyển sang trạng thái "Live", quyền ghi của Installer trên site đó có thể tự động hạ xuống **chỉ đọc** (giữ lại để tra cứu hồ sơ lắp đặt trong thời gian bảo hành), Site Technician trở thành người có quyền ghi chính.
5. **Site Owner tự mời thêm người xem giới hạn** cho site của họ (vd. đồng sở hữu, kế toán xem báo cáo) — tuỳ chọn bật/tắt theo chính sách tenant, những tài khoản này chỉ có quyền xem, không thuộc 1 trong 4 vai trò chính.
6. **Vô hiệu hoá tài khoản**: khi nhân sự nghỉ việc hoặc site được chuyển nhượng cho chủ mới, Admin (hoặc Installer với site mình phụ trách) thu hồi quyền truy cập; toàn bộ thao tác cấp/thu hồi quyền được ghi vào audit log.

## Cách quản lý Thiết bị theo vai trò

Vòng đời thiết bị đầy đủ (Provisioning → Commissioning → Vận hành → OTA → Decommission) được mô tả kỹ thuật tại [Tích hợp thiết bị & giao thức](../architecture/device-integration.md). Theo vai trò:

| Giai đoạn | Vai trò chính | Ghi chú |
|---|---|---|
| Provisioning (tạo Device, gán Driver, cấp credentials) | **Installer** (hoặc Admin cho site quan trọng) | Chọn Asset Model có sẵn; nếu cần loại thiết bị mới, đề xuất Asset Model để Admin duyệt trước |
| Commissioning (xác nhận kết nối, map data point) | **Installer** tại hiện trường | Admin có thể yêu cầu bước QA/duyệt lần cuối trước khi site chuyển "Live" |
| Bàn giao (handover) | **Installer** mời Site Owner + đề xuất Site Technician phụ trách | Site Owner nhận quyền xem, Site Technician nhận quyền vận hành/bảo trì |
| Vận hành hàng ngày (theo dõi trạng thái, xử lý alarm) | **Site Technician** | Site Owner chỉ xem, không thao tác |
| Thay thế thiết bị lỗi (cùng Asset Model) | **Site Technician** | Không cần tạo Asset Model mới, chỉ thay Device tương ứng |
| Thay đổi Asset Model/driver (nâng cấp công nghệ) | **Installer** hoặc **Admin** | Coi như một đợt "commissioning lại một phần" |
| Cập nhật firmware/driver (OTA) | **Admin** khởi tạo chiến dịch, **Site Technician** xác nhận kết quả tại site | Rollback nếu lỗi, theo staged rollout |
| Ngừng hoạt động (decommission) | **Admin** hoặc **Installer** được uỷ quyền | Giữ lại lịch sử telemetry phục vụ báo cáo/kiểm toán |

## Liên kết API tiêu biểu

- `POST /tenants/{tenantId}/users` (mời Admin/Installer/Site Technician)
- `POST /sites/{siteId}/owners` (mời Site Owner, giới hạn scope = site đó)
- `POST /sites/{siteId}/technicians` (gán Site Technician phụ trách)
- `PATCH /sites/{siteId}/access/{userId}` (hạ quyền Installer → read-only sau bàn giao)
- `POST /tenants/{tenantId}/roles` (tuỳ chỉnh ma trận quyền nếu cần khác mặc định)
- `GET /audit-log?siteId=...&userId=...`
