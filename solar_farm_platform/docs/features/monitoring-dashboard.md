# Giám sát & Dashboard

## Mục tiêu

Cho phép người dùng (từ kỹ thuật viên vận hành đến nhà đầu tư) theo dõi tình trạng sản xuất điện theo thời gian thực và lịch sử, ở cả cấp độ 1 site lẫn toàn bộ danh mục (fleet).

## Chức năng chính

- **Dashboard realtime theo Site**: công suất phát hiện tại (AC/DC), sản lượng trong ngày, bức xạ mặt trời, nhiệt độ môi trường/tấm pin, trạng thái từng inverter/string.
- **Dashboard tổng hợp Fleet** (nhiều site): so sánh hiệu suất giữa các site, xếp hạng site hoạt động tốt/kém, tổng công suất & sản lượng toàn danh mục.
- **KPI chuẩn ngành**:
    - **Performance Ratio (PR)** — tỉ lệ sản lượng thực tế so với sản lượng lý thuyết theo bức xạ.
    - **Specific Yield** (kWh/kWp) — so sánh công bằng giữa các site khác quy mô.
    - **Availability** — tỉ lệ thời gian thiết bị sẵn sàng hoạt động.
    - **Energy loss breakdown** — phân tách nguyên nhân hao hụt (soiling, shading, clipping, downtime...).
- **Widget tuỳ biến** (kéo-thả): biểu đồ đường/cột, bảng dữ liệu, bản đồ, KPI card, gauge — lưu thành dashboard template dùng lại được (xem [Khả năng mở rộng cấu hình](../architecture/extensibility.md)).
- **So sánh chuỗi/inverter (string-level analytics)**: phát hiện chuỗi hoạt động kém hơn các chuỗi cùng combiner box (dấu hiệu bám bụi, che bóng, hư hỏng).
- **Chế độ xem theo thời gian**: realtime, theo ngày/tuần/tháng/năm, so sánh cùng kỳ năm trước.
- **Mobile app**: xem dashboard rút gọn, nhận cảnh báo đẩy (push notification), dùng cho kỹ thuật viên hiện trường.
- **Bản đồ fleet phân cấp**: xem toàn danh mục trên bản đồ vệ tinh, drill-down theo breadcrumb Tenant/OU → Country → Region → Site; chọn 1 site trên bản đồ hiện ngay panel tóm tắt (công suất/sản lượng/CO₂ giảm phát, trạng thái, biểu đồ bức xạ/công suất trong ngày) mà không cần rời trang.
- **Danh sách site có bộ lọc theo trạng thái vận hành**: tách nhanh site đang *Bình thường / Lỗi thiết bị (Malfunctioned) / Giảm hiệu suất (Underperformed) / Mất kết nối (Connection Interrupted)* — hữu ích khi danh mục có hàng chục site và cần biết ngay cần xử lý bao nhiêu site.
- **Chẩn đoán tới cấp string (topology analysis)**: sơ đồ vật lý Transformer → Inverter → String; chọn 1 inverter hiển thị lưới giá trị dòng điện (current) của từng string kèm độ lệch (deviation) so với các string cùng combiner box và nhiệt độ nội bộ — cụ thể hoá mục "so sánh chuỗi/inverter" ở trên thành một màn hình chẩn đoán riêng, dùng để khoanh vùng bám bụi/che bóng/hư hỏng trước khi cử kỹ thuật viên ra hiện trường.
- **Ứng dụng riêng cho nhà đầu tư/Site Owner**: tách một ứng dụng rút gọn (khác hẳn dashboard vận hành chi tiết) chỉ gồm các chỉ số cấp cao — % hoàn thành kế hoạch sản lượng, Power Ratio, PR, Yield, CO₂ giảm phát — phù hợp vai trò Site Owner không cần thao tác kỹ thuật (xem [Quản lý người dùng & phân quyền](user-access-management.md)).

*(Các mục trên được cụ thể hoá từ tham khảo giao diện thực tế EnOS Solar M&C — xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Khảo sát thị trường](../survey/platforms.md#enos-solar-mc); hiện **chưa** có trong `mockup/` chạy được của repo này.)*

## Ví dụ luồng người dùng

1. Nhà quản lý danh mục đăng nhập → xem Fleet Dashboard → phát hiện Site B có PR giảm bất thường trong tuần.
2. Click vào Site B → xem chi tiết theo Inverter Group → xác định 1 combiner box có 2/8 string thấp hơn hẳn.
3. Tạo Work Order giao cho kỹ thuật viên kiểm tra hiện trường (liên kết [Cảnh báo & Alarm](alarm-management.md)).

## Liên kết API tiêu biểu

- `GET /sites/{siteId}/telemetry?metrics=ac_power,poa_irradiance&from=...&to=...`
- `GET /tenants/{tenantId}/kpi/performance-ratio?groupBy=site`
- `GET /dashboards/{dashboardId}`
- WebSocket: `wss://api.example.com/v1/stream?siteId=...` cho cập nhật realtime
