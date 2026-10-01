# User Stories — Site Owner

## US-OWN-01 — Xem tổng quan (các) site tôi sở hữu

Là **Site Owner**, tôi muốn đăng nhập và chỉ thấy site tôi sở hữu (không lẫn với site của khách hàng khác của cùng đơn vị O&M), để có cảm giác đây là "cổng thông tin riêng" cho khoản đầu tư của mình.

**Tiêu chí chấp nhận**

- Mục sidebar hiển thị **"Site của tôi"** thay vì "Fleet Dashboard".
- Danh sách site chỉ gồm các site có `ownerIds` chứa Site Owner hiện tại.
- Không hiển thị bảng "phân bố trạng thái toàn fleet" (chỉ Admin/Installer/Technician mới cần góc nhìn tổng thể).

**Xem trong mockup:** đăng nhập persona **Phạm Minh Tuấn** → `/dashboard` (sở hữu 2 site: Đông Nam 1, Mekong Solar Site).

---

## US-OWN-02 — Xem chi tiết hiệu suất của site mình sở hữu

Là **Site Owner**, tôi muốn xem KPI chi tiết (Performance Ratio, Specific Yield, Availability, sản lượng hôm nay) của site mình, để đánh giá hiệu quả vận hành của khoản đầu tư.

**Tiêu chí chấp nhận**

- Trang chi tiết site cho phép Site Owner truy cập tab "Tổng quan" với đầy đủ KPI.
- Site Owner **không** thấy được tab cho phép sửa cấu hình kỹ thuật (Asset Model, Driver, Rule).

**Xem trong mockup:** `/sites/:id` (khi có quyền truy cập site đó) → tab **Tổng quan**. Thử điều hướng trực tiếp tới site không sở hữu (vd. site của khách hàng khác) để xác nhận bị chuyển hướng về Dashboard.

---

## US-OWN-03 — Nhận và xem báo cáo hiệu suất định kỳ

Là **Site Owner**, tôi muốn nhận báo cáo hiệu suất hàng tháng qua email và xem lại trên nền tảng, để theo dõi khoản đầu tư mà không cần tự tổng hợp số liệu.

**Tiêu chí chấp nhận**

- Trang Báo cáo liệt kê báo cáo đã lên lịch cho site mình sở hữu, kèm tần suất và người nhận.
- Site Owner có quyền tự tạo thêm báo cáo/lên lịch cho site của mình (không cần nhờ Admin).

**Xem trong mockup:** `/reports` (đăng nhập Site Owner) → bảng **Báo cáo định kỳ**; nút **+ Tạo báo cáo** vẫn khả dụng.

---

## US-OWN-04 — Xác nhận đã biết cảnh báo, không xử lý kỹ thuật

Là **Site Owner**, tôi muốn xác nhận rằng mình đã biết về một cảnh báo tại site của mình (để đội O&M biết chủ đầu tư đã nắm được tình hình), nhưng tôi hiểu rằng việc xử lý kỹ thuật là trách nhiệm của Site Technician.

**Tiêu chí chấp nhận**

- Alarm detail modal cho Site Owner vẫn hiện nút **Xác nhận (Acknowledge)**.
- Nút **Đánh dấu đã xử lý (resolve)** bị vô hiệu hoá với tooltip giải thích cần vai trò kỹ thuật.

**Xem trong mockup:** đăng nhập Site Owner → `/alarms` → click 1 alarm thuộc site sở hữu → `AlarmDetailModal` (so sánh nút "Đánh dấu đã xử lý" giữa Site Owner và Site Technician).

---

## US-OWN-05 — Không có quyền truy cập cấu hình kỹ thuật hoặc quản lý người dùng

Là **Site Owner**, tôi muốn hệ thống ngăn tôi truy cập nhầm vào các trang cấu hình kỹ thuật (Asset Model, Driver, Rule) hoặc quản lý người dùng toàn tenant, để tránh rủi ro thao tác ngoài phạm vi hiểu biết của mình.

**Tiêu chí chấp nhận**

- Sidebar không hiển thị mục "Cấu hình & Mở rộng" và "Người dùng & Phân quyền".
- Nếu cố truy cập trực tiếp URL `/configuration` hoặc `/users`, hệ thống hiển thị thông báo "Bạn không có quyền truy cập trang này" thay vì lỗi trắng trang hoặc rò rỉ dữ liệu.

**Xem trong mockup:** đăng nhập Site Owner → gõ trực tiếp `/configuration` hoặc `/users` trên thanh địa chỉ → `PermissionNotice`.

---

## US-OWN-06 — Xem dashboard đầu tư rút gọn, tách biệt khỏi giao diện vận hành

Là **Site Owner**, tôi muốn có một dashboard rút gọn chỉ gồm các chỉ số cấp cao mà nhà đầu tư quan tâm (% hoàn thành kế hoạch sản lượng, Power Ratio, PR, Yield, CO₂ giảm phát), thay vì phải lọc thông tin từ giao diện vận hành chi tiết vốn dành cho kỹ thuật viên.

**Tiêu chí chấp nhận**

- Dashboard rút gọn không hiển thị các control mang tính vận hành (cấu hình gateway, sơ đồ topology, danh sách device chi tiết).
- Các chỉ số hiển thị đều có thể chọn khoảng MTD (Month-to-date)/YTD (Year-to-date).
- Site Owner có thể chuyển qua lại giữa dashboard rút gọn và trang **Tổng quan** chi tiết (US-OWN-02) nếu muốn xem sâu hơn.

**Trạng thái:** Chưa có trong mockup — ý tưởng lấy từ tham khảo ứng dụng *Client Application* (tách biệt khỏi *Monitoring & Control*) của EnOS Solar M&C, xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Giám sát & Dashboard](../features/monitoring-dashboard.md).
