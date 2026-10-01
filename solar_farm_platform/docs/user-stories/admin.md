# User Stories — Admin

## US-ADM-01 — Mời & phân quyền nhân sự nội bộ

Là **Admin**, tôi muốn mời và gán vai trò (Installer, Site Technician) cho nhân sự nội bộ, để đội ngũ vận hành truy cập đúng phạm vi công việc mà không cần thao tác thủ công cho từng người.

**Tiêu chí chấp nhận**

- Có form mời user gồm: họ tên, email, vai trò, phạm vi site (nếu không phải Admin).
- User mới xuất hiện trong danh sách với trạng thái "Đã mời — chờ kích hoạt".
- Chỉ Admin (không phải Installer) mới thấy được toàn bộ danh sách người dùng và có thể mời mọi vai trò.

**Xem trong mockup:** `/users` → nút **+ Mời người dùng** → `InviteUserModal` (chọn vai trò không bị giới hạn khi đăng nhập bằng Admin).

---

## US-ADM-02 — Xem Fleet Dashboard toàn danh mục

Là **Admin**, tôi muốn xem dashboard tổng hợp toàn bộ site (bất kể ai phụ trách), để nắm tình hình vận hành toàn danh mục và phát hiện site cần chú ý.

**Tiêu chí chấp nhận**

- Dashboard hiển thị KPI tổng: số site, tổng công suất, công suất hiện tại, PR trung bình, số cảnh báo đang mở.
- Có bảng phân bố trạng thái site (healthy/warning/critical/commissioning).
- Danh sách site không bị lọc theo phạm vi — Admin luôn thấy 100% site trong tenant.

**Xem trong mockup:** `/dashboard` (đăng nhập Admin) → so sánh với `/dashboard` khi đăng nhập Site Owner/Site Technician để thấy sự khác biệt về phạm vi.

---

## US-ADM-03 — Tạo, kiểm thử và publish Asset Model mới cho loại thiết bị chưa từng có

Là **Admin**, tôi muốn định nghĩa loại thiết bị mới (Asset Model) bằng cấu hình trong **Model Registry** — không cần đội kỹ thuật viết code hay deploy lại hệ thống — nhưng vẫn phải qua Sandbox Test trước khi model được phép chạm vào dữ liệu của các site đang vận hành thật.

**Tiêu chí chấp nhận**

- Form tạo Asset Model gồm: tên, hãng, loại asset, Driver, danh sách metric (key/nhãn/đơn vị) có thể thêm/xoá động.
- Sau khi submit, Asset Model luôn ở trạng thái **Draft** — kể cả khi Admin tạo, không có đường tắt publish ngay lập tức.
- Chỉ khi bấm **Chạy Sandbox Test** và kết quả **PASS**, nút **Publish** mới khả dụng.
- Sau khi Publish, Asset Model mới xuất hiện ngay trong danh sách và có thể chọn khi tạo Asset mới tại bất kỳ site nào; trước đó, các trang thuộc Core Platform (Site & Thiết bị, wizard tạo Site) **không hề thấy** model này.

**Xem trong mockup:** `/model-registry` → tab **Asset Models** → **+ Tạo Asset Model** → `AssetModelForm` → **🧪 Chạy Sandbox Test** → `SandboxTestModal` → **🚀 Publish**.

---

## US-ADM-04 — Cấu hình Alarm Rule mặc định theo Asset Model

Là **Admin**, tôi muốn cấu hình rule cảnh báo mặc định áp dụng cho toàn tenant theo từng loại Asset Model, để chuẩn hoá cách phát hiện sự cố across toàn bộ site mà không phải lặp lại cấu hình từng nơi.

**Tiêu chí chấp nhận**

- Rule Builder dạng IF (metric/operator/threshold/thời gian) → THEN (severity + kênh thông báo).
- Có lựa chọn phạm vi: "Mặc định toàn tenant" hoặc "Riêng cho 1 site" (site override).
- Rule mới xuất hiện trong danh sách kèm điều kiện dạng văn bản dễ đọc.

**Xem trong mockup:** `/configuration` (trang Rule Engine) → **+ Tạo Rule** → `RuleBuilder`.

---

## US-ADM-05 — Kiểm tra ma trận quyền của từng vai trò

Là **Admin**, tôi muốn xem trực quan ma trận quyền của cả 4 vai trò tại một nơi, để kiểm tra chính sách phân quyền hiện tại có đúng ý đồ thiết kế hay không trước khi bàn giao cho khách hàng.

**Tiêu chí chấp nhận**

- Bảng liệt kê toàn bộ hành động theo 4 nhóm (Quản trị, Site & Thiết bị, Vận hành/Alarm, Dashboard/Báo cáo).
- Mỗi ô hiển thị ✅/⚠️/❌ tương ứng toàn quyền/giới hạn/không có quyền, có ghi chú khi giới hạn.
- Cột của vai trò đang đăng nhập được tô sáng để dễ đối chiếu.

**Xem trong mockup:** `/users` → tab **Ma trận quyền** → `PermissionMatrix` (dữ liệu lấy từ `src/data/permissions.ts`, đồng bộ với [Quản lý người dùng & phân quyền](../features/user-access-management.md)).

---

## US-ADM-06 — Thiết lập ngân sách sản lượng theo năm và theo dõi tỉ lệ hoàn thành toàn danh mục

Là **Admin**, tôi muốn nhập ngân sách sản lượng (Production Budget) theo từng tháng cho mỗi site, để hệ thống tự tính tỉ lệ hoàn thành và xếp hạng các site theo đúng/chưa đạt kế hoạch, phục vụ báo cáo cho ban lãnh đạo/nhà đầu tư.

**Tiêu chí chấp nhận**

- Bảng nhập ngân sách theo năm × 12 tháng, hỗ trợ import hàng loạt qua file Excel theo template tải sẵn.
- Sau khi lưu, Leaderboard/benchmark hiển thị ngay tỉ lệ hoàn thành (Actual Production ÷ Budget Production) theo từng site, kèm biểu đồ so sánh Actual vs Budget theo tháng.
- Chỉ Admin có quyền sửa ngân sách cấp tenant; Site Technician/Site Owner chỉ xem (không sửa).

**Trạng thái:** Chưa có trong mockup — ý tưởng lấy từ tham khảo màn hình *Budget Production* + *Leaderboard* của EnOS Solar M&C, xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Phân tích & Báo cáo](../features/analytics-reporting.md).
