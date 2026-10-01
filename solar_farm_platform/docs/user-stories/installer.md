# User Stories — Installer

> Muốn xem toàn bộ quy trình lắp đặt 1 site từ đầu đến cuối theo từng bước (bao gồm thêm Gateway, cấu hình topology Modbus và sinh JSON đẩy xuống Gateway)? Xem **[Detailed Story — Lắp đặt & Commissioning một Site mới](site-installation-detailed.md)**, đây là bản mở rộng chi tiết của US-INS-01, US-INS-02 và US-INS-03 bên dưới.

## US-INS-01 — Khởi tạo Site mới {: #us-ins-01 }

Là **Installer**, tôi muốn tạo một site mới trong hệ thống trước khi ra hiện trường lắp đặt, để có nơi gắn thiết bị và theo dõi tiến độ commissioning ngay từ đầu.

**Tiêu chí chấp nhận**

- Wizard 2 bước: (1) thông tin site — tên, khu vực, **địa chỉ + toạ độ**, **công suất lắp đặt tối đa**, **ngày lắp đặt**; (2) chọn Asset Model sẽ dùng để commissioning.
- Site mới tạo có trạng thái **"Đang commissioning"**, không phải "Hoạt động tốt".
- Site xuất hiện ngay trong danh sách `/sites` sau khi hoàn tất wizard.

**Xem trong mockup:** `/sites` → nút **+ Thêm Site** → `AddSiteWizard`. Chi tiết từng trường xem [Bước 1 của Detailed Story](site-installation-detailed.md#step-1-tao-site).

---

## US-INS-02 — Commissioning thiết bị tại site {: #us-ins-02 }

Là **Installer**, tôi muốn thêm Asset/Device vào site theo đúng Asset Model tương ứng và gắn vào đúng vị trí trong cây phân cấp (vd. String vào đúng Combiner Box), để dữ liệu thu thập được ánh xạ chính xác ngay từ đầu.

**Tiêu chí chấp nhận**

- Form thêm Asset cho phép chọn Asset Model, Asset cha (parent), tên hiển thị.
- Driver được tự động hiển thị theo Asset Model đã chọn (không cần chọn thủ công).
- Asset mới xuất hiện đúng vị trí trong cây phân cấp (thu gọn/mở rộng được).

**Xem trong mockup:** `/sites/:id` → tab **Sơ đồ thiết bị** → **+ Thêm Asset/Device** → `AddAssetModal` + `AssetTree`.

---

## US-INS-03 — Bàn giao site cho Site Owner và Site Technician {: #us-ins-03 }

Là **Installer**, tôi muốn mời Site Owner và gán Site Technician phụ trách ngay sau khi hoàn tất lắp đặt, để site chuyển sang giai đoạn vận hành chính thức mà không cần Admin can thiệp thủ công.

**Tiêu chí chấp nhận**

- Tab "Người dùng của site" có 2 hành động riêng: **Mời** (Site Owner) và **Gán** (Site Technician).
- Có thể mời Site Owner bằng tài khoản có sẵn hoặc bằng email mới (tự đặt mật khẩu qua link mời).
- Sau khi bàn giao, cả Site Owner và Site Technician đều xuất hiện trong danh sách kèm badge vai trò tương ứng.

**Xem trong mockup:** `/sites/:id` → tab **Người dùng của site** → `AssignPersonModal` (role="site_owner" / role="site_technician").

---

## US-INS-04 — Tạo & tự kiểm thử Asset Model mới trong Model Registry khi gặp thiết bị chưa hỗ trợ {: #us-ins-04 }

Là **Installer**, tôi muốn tự tạo và chạy Sandbox Test cho một Asset Model mới ngay khi gặp thiết bị chưa có trong hệ thống, để không bị chặn tiến độ lắp đặt chờ Admin — nhưng tôi hiểu rằng mình **không có quyền publish** model đó sang production dù test có PASS hay không.

**Tiêu chí chấp nhận**

- Installer mở được `/model-registry`, tạo Asset Model (trạng thái luôn là **Draft**) và chạy Sandbox Test bao nhiêu lần tuỳ ý — không ảnh hưởng site đang chạy vì Core Platform chưa thấy model này.
- Nút **Publish** trên model do Installer tạo bị vô hiệu hoá (permission `assetmodel.publish` chỉ Admin có) — dù Sandbox Test đã PASS, Installer vẫn phải nhờ Admin bấm publish.
- Model vẫn hiển thị trạng thái Draft + kết quả test gần nhất cho Admin xem xét trước khi quyết định publish.

**Xem trong mockup:** `/model-registry` → tab **Asset Models** → **+ Tạo Asset Model** (đăng nhập vai trò Installer) → `AssetModelForm` → **🧪 Chạy Sandbox Test**. So sánh nút Publish giữa vai trò Installer và Admin trên cùng 1 model.

---

## US-INS-05 — Chỉ thấy site mình được phân công

Là **Installer**, tôi muốn chỉ nhìn thấy các site mình đang triển khai, để không bị nhiễu bởi dữ liệu của site đã bàn giao cho đội khác.

**Tiêu chí chấp nhận**

- `/sites` và `/dashboard` chỉ liệt kê site có `installerId` trùng với Installer đang đăng nhập.
- Không có mục "Người dùng & Phân quyền" đầy đủ trong sidebar (Installer chỉ thấy được phần liên quan mời Site Owner).

**Xem trong mockup:** đăng nhập persona **Trần Văn Long** (Installer) → so sánh danh sách site với khi đăng nhập Admin.

---

## US-INS-06 — Cấu hình tổng hợp năng lượng & PR khi site có nhiều Zone

Là **Installer**, tôi muốn gán Power Meter (một hoặc nhiều) và Weather Station cho từng Zone (Block) khi commissioning một site nhiều phân khu, để hệ thống tính đúng sản lượng và PR cho từng khu vực thay vì gộp chung một con số sai lệch.

**Tiêu chí chấp nhận**

- Với mỗi Zone (Asset kiểu Inverter Group), có thể chọn **nhiều** Power Meter (được cộng dồn) và **đúng 1** Weather Station tham chiếu.
- Site có nhiều Zone thì mỗi Zone hiển thị PR riêng; site cũng hiển thị PR tổng hợp (weighted theo năng lượng, không phải trung bình cộng).
- Zone chưa được gán đủ Meter + Weather Station hiển thị rõ trạng thái "Chưa cấu hình" thay vì một con số PR sai/gây hiểu nhầm.
- Tổng sản lượng site (cộng dồn từ toàn bộ Power Meter) luôn hiển thị được, kể cả với Zone chưa cấu hình PR.

**Xem trong mockup:** `/sites/:id` → tab **Năng lượng & PR** → `ZonePrPanel` → nút **⚙️ Cấu hình** → `ZoneConfigModal`. So sánh site **Đông Nam 1** (2 Zone, Block A có 2 Power Meter) với **Đông Nam 2**/**Tây Nguyên** (đã có Meter/Weather Station nhưng chưa gán vào Zone — thử tự cấu hình).
