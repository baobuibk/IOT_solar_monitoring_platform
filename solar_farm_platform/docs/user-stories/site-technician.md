# User Stories — Site Technician

## US-TECH-01 — Xem cảnh báo tại các site được gán

Là **Site Technician**, tôi muốn xem danh sách cảnh báo đang mở tại các site mình phụ trách, để ưu tiên xử lý theo mức độ nghiêm trọng.

**Tiêu chí chấp nhận**

- Trang Cảnh báo chỉ liệt kê alarm của site trong phạm vi được gán (`technicianIds` chứa user hiện tại).
- Có thể lọc theo mức độ (Critical/Major/Minor/Warning) và trạng thái (Đang mở/Đã xác nhận/Đã xử lý).
- Danh sách sắp xếp theo thời gian phát sinh gần nhất trước.

**Xem trong mockup:** `/alarms` (đăng nhập persona **Nguyễn Thị Hoa**).

---

## US-TECH-02 — Xác nhận và xử lý cảnh báo

Là **Site Technician**, tôi muốn xác nhận (acknowledge) rồi đánh dấu đã xử lý kỹ thuật (resolve) một cảnh báo, để phản ánh đúng tiến trình can thiệp hiện trường.

**Tiêu chí chấp nhận**

- Khi alarm ở trạng thái "Đang mở": có nút **Xác nhận (Acknowledge)**.
- Sau khi xác nhận, alarm chuyển "Đã xác nhận" và hiện nút **Đánh dấu đã xử lý**.
- Cả hai hành động chỉ khả dụng cho site trong phạm vi được gán.

**Xem trong mockup:** `/alarms` → click 1 dòng → `AlarmDetailModal`.

---

## US-TECH-03 — Tạo Work Order khi cần can thiệp hiện trường

Là **Site Technician**, tôi muốn tạo Work Order gắn với 1 cảnh báo cụ thể, để theo dõi tiến độ xử lý và có bằng chứng công việc đã thực hiện.

**Tiêu chí chấp nhận**

- Nút **Tạo Work Order** chỉ hiện khi alarm chưa có Work Order liên kết và chưa "Đã xử lý".
- Sau khi tạo, alarm hiển thị thông tin Work Order liên kết trong phần chi tiết.

**Xem trong mockup:** `AlarmDetailModal` → nút **🛠️ Tạo Work Order**.

---

## US-TECH-04 — Xem sơ đồ thiết bị để xác định chính xác asset gặp sự cố

Là **Site Technician**, tôi muốn xem cây phân cấp thiết bị (Site → Inverter Group → Inverter → Combiner Box → String) với trạng thái online/offline/fault, để xác định đúng vị trí vật lý cần kiểm tra trước khi ra hiện trường.

**Tiêu chí chấp nhận**

- Mỗi asset có chấm màu thể hiện trạng thái (xanh = online, xám = offline, đỏ = fault).
- Cây có thể thu gọn/mở rộng theo từng nhánh.
- Metric hiện tại (nếu có) hiển thị ngay cạnh tên asset.

**Xem trong mockup:** `/sites/:id` → tab **Sơ đồ thiết bị** → `AssetTree`.

---

## US-TECH-05 — Thay thế thiết bị lỗi cùng loại

Là **Site Technician**, tôi muốn thêm/thay thế một Device cùng Asset Model trong site mình phụ trách khi thiết bị cũ hỏng, để nhanh chóng khôi phục thu thập dữ liệu mà không cần chờ Installer.

**Tiêu chí chấp nhận**

- Có quyền thêm Asset trong site được gán (mức "giới hạn" — chỉ áp dụng Asset Model đã có sẵn, không tạo Asset Model mới).
- Không thấy được nút tạo Site mới hoặc tạo Asset Model mới trong sidebar/trang cấu hình.

**Xem trong mockup:** đăng nhập persona **Nguyễn Thị Hoa** → `/sites/:id` → tab **Sơ đồ thiết bị** → nút thêm Asset vẫn khả dụng (mức giới hạn); mục **Cấu hình & Mở rộng** không xuất hiện trong sidebar.

---

## US-TECH-06 — Khoanh vùng string kém hiệu suất trước khi ra hiện trường

Là **Site Technician**, tôi muốn xem sơ đồ topology của 1 inverter (danh sách string kèm dòng điện từng string và độ lệch so với các string cùng combiner box), để xác định đúng string nghi vấn (bám bụi/che bóng/hỏng) trước khi tới hiện trường, thay vì phải kiểm tra thủ công từng string.

**Tiêu chí chấp nhận**

- Chọn 1 Inverter hiển thị lưới giá trị dòng điện (Current1..N) của từng string thuộc inverter đó.
- String có độ lệch dòng điện vượt ngưỡng so với trung bình các string cùng combiner box được đánh dấu trực quan (khác màu/icon).
- Chỉ xem được topology của site trong phạm vi được gán.

**Trạng thái:** Chưa có trong mockup — ý tưởng lấy từ tham khảo màn hình *Topology Analysis* của EnOS Solar M&C, xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Giám sát & Dashboard](../features/monitoring-dashboard.md).

---

## US-TECH-07 — Tạm ẩn cảnh báo trong lúc bảo trì có kế hoạch

Là **Site Technician**, tôi muốn tạm ẩn (snooze) alarm của 1 thiết bị trong lúc đang bảo trì đã lên lịch trước, kèm lý do, để không bị làm phiền bởi các alarm giả sinh ra chính bởi thao tác bảo trì, nhưng vẫn lưu lại vì sao alarm từng bị ẩn.

**Tiêu chí chấp nhận**

- Rule snooze gồm: thiết bị/alarm áp dụng, thời gian hiệu lực, lý do (bắt buộc nhập).
- Rule hết hạn tự động chuyển từ "Valid" sang "Invalid", không cần thao tác thủ công để huỷ.
- Alarm bị snooze không hiển thị trong Active Alarm nhưng vẫn có trong Alarm Log kèm ghi chú đã bị snooze.

**Trạng thái:** Chưa có trong mockup — ý tưởng lấy từ tham khảo màn hình *Alarm Snooze* của EnOS Solar M&C, xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Cảnh báo & Alarm](../features/alarm-management.md).
