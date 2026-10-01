# Phân tích & Báo cáo

## Mục tiêu

Biến dữ liệu telemetry thô thành thông tin phục vụ ra quyết định vận hành và báo cáo cho nhà đầu tư/ngân hàng (tài liệu "bankable" — chuẩn mực mà nhóm nền tảng Fleet APM như AlsoEnergy/Power Factors đã thiết lập).

## Chức năng chính

- **Báo cáo hiệu suất định kỳ** (ngày/tuần/tháng/năm): sản lượng, PR, availability, doanh thu ước tính, so sánh với dự báo/hợp đồng PPA.
- **Benchmark giữa các site trong fleet**: xếp hạng theo PR/specific yield, chuẩn hoá theo điều kiện thời tiết từng vùng để so sánh công bằng.
- **Dự báo sản lượng (Forecasting)**: dựa trên dữ liệu thời tiết (bức xạ dự báo) kết hợp mô hình hiệu suất lịch sử của từng site — phục vụ lập kế hoạch giao dịch điện/dự báo doanh thu.
- **Phát hiện suy giảm hiệu suất dài hạn (degradation analysis)**: theo dõi xu hướng specific yield theo năm để phát hiện suy giảm bất thường so với đường cong suy giảm thiết kế (thường ~0.5–0.8%/năm).
- **Phân tích tổn thất (Loss analysis)**: phân tách nguyên nhân chênh lệch giữa sản lượng lý thuyết và thực tế — soiling (bám bụi), shading (che bóng), clipping (giới hạn inverter), downtime, curtailment.
- **Xuất báo cáo**: PDF/Excel theo template tuỳ biến (xem [Khả năng mở rộng cấu hình](../architecture/extensibility.md)), lịch xuất tự động gửi email định kỳ cho nhà đầu tư.
- **Phân tích tài chính cơ bản**: ước tính doanh thu theo giá điện/PPA, so sánh thực tế và kế hoạch tài chính.
- **Ngân sách (Budget) vs Thực tế — 3 loại độc lập**: người dùng nhập tay (hoặc import hàng loạt qua template Excel) ngân sách theo từng tháng/năm cho **Sản lượng (Production)**, **Sản lượng phát lên lưới (Grid-inject)**, và **Bức xạ lý thuyết (Insolation)**; mỗi loại có biểu đồ Actual vs Budget kèm đường % hoàn thành. Đây là nguồn dữ liệu nuôi bảng xếp hạng benchmark (site nào đạt/không đạt kế hoạch sản lượng đề ra).
- **Charting Tool tự dựng (no-code)**: cho phép người dùng tự tạo biểu đồ/bảng phân tích riêng từ 3 nguồn template — *OU Template* (dùng chung cho cả tổ chức), *My Template* (cá nhân), *System Template* (mẫu dựng sẵn) — khác với dashboard cố định, đây là công cụ phân tích ad-hoc không gắn cứng vào 1 trang.
- **Báo cáo dạng bảng tự chọn cột (Production/Operation/Site/Device Report)**: người dùng tự chọn các cột metric muốn xem (vd. Weather, Irradiation, Daily Production, Monthly/Yearly Budget Completion Rate) trước khi Search/Export, thay vì báo cáo có bố cục cố định — **Site Report** minh hoạ rõ "Phân tích tổn thất" ở trên bằng các cột tách riêng nguyên nhân mất sản lượng: *Power System Failure / Requested Shutdown / Power Limitation / Equipment Failure Downtime Loss*.
- **Trung tâm Data Export bất đồng bộ**: tạo tác vụ xuất dữ liệu thô (chọn phạm vi Site/Inverter/Weather Station/Energy Meter, chọn tag/metric, khoảng thời gian, xuất gộp hoặc tách riêng theo site/device) chạy nền và thông báo khi xong, khác với export đồng bộ của báo cáo; lịch sử tác vụ lưu lại kèm số lượt tải và **liên kết tải hết hạn sau một khoảng thời gian** (cần cân nhắc tương tự cho object storage/data lake ở tầng lưu trữ dài hạn).

*(Các mục trên được cụ thể hoá từ tham khảo giao diện thực tế EnOS Solar M&C — xem [Mockup / Prototype § Tham khảo](../mockup.md#tham-khao-enos) và [Khảo sát thị trường](../survey/platforms.md#enos-solar-mc); hiện **chưa** có trong `mockup/` chạy được của repo này.)*

## Cấu hình tổng hợp năng lượng đa Power Meter & PR theo Zone {: #zone-energy-pr }

Với site utility-scale chia thành nhiều **Zone** (Inverter Group/Block), mỗi Zone thường có **Power Meter riêng** (đôi khi nhiều hơn 1 feeder/meter cho cùng 1 Zone) và có thể dùng **Weather Station riêng** (bức xạ có thể khác nhau đáng kể giữa các khu vực của một site lớn) — nếu tính PR chung cho toàn site bằng 1 con số bức xạ duy nhất sẽ sai lệch. Nền tảng cho phép cấu hình việc này ngay trên UI, không cần code:

- Với mỗi Zone, Admin/Installer/Site Technician (phạm vi giới hạn) chọn: **1 hoặc nhiều Power Meter** đóng góp vào sản lượng thực tế của Zone đó (cộng dồn), và **1 Weather Station** làm nguồn bức xạ tham chiếu để tính PR cho riêng Zone đó.
- **Công thức PR theo Zone** (phương pháp Reference Yield — chuẩn ngành):
  `PR_zone = Năng lượng thực tế (kWh) ÷ [Công suất lắp đặt Zone (kWp) × Reference Yield (giờ)]`, trong đó *Reference Yield* = bức xạ tích luỹ trong ngày (kWh/m²) của Weather Station được gán — về mặt số học tương đương "số giờ nắng chuẩn hoá".
- **PR toàn site** = tổng năng lượng thực tế của mọi Zone ÷ tổng năng lượng lý thuyết của mọi Zone (weighted theo năng lượng) — **không phải** trung bình cộng PR từng Zone, vì các Zone có công suất và điều kiện bức xạ khác nhau.
- **Tổng sản lượng site** (KPI riêng, không phụ thuộc việc đã cấu hình Zone hay chưa) = cộng dồn `active_energy` từ **tất cả** Power Meter tại site.

## Nguồn dữ liệu

| Loại phân tích | Nguồn dữ liệu |
|---|---|
| Báo cáo hiệu suất, benchmark | Time-series DB (hot + warm/cold tier) |
| Dự báo sản lượng | Time-series DB + nguồn dữ liệu thời tiết bên ngoài (weather API) |
| Degradation analysis, loss analysis | Object storage/Data lake (dữ liệu lịch sử dài hạn, batch processing) |

## Vai trò liên quan

| Vai trò | Hành động |
|---|---|
| Admin | Xem benchmark toàn danh mục, cấu hình template báo cáo, lịch gửi tự động |
| Installer | Xem báo cáo hiệu suất của các site mình đã triển khai (giai đoạn bảo hành) |
| Site Technician | Xem báo cáo hiệu suất/bảo trì của site được gán |
| Site Owner | Nhận báo cáo định kỳ qua email, xem dashboard phân tích cho site sở hữu |

## Liên kết API tiêu biểu

- `GET /sites/{siteId}/reports/performance?period=monthly`
- `GET /tenants/{tenantId}/benchmark?metric=specific_yield`
- `POST /reports/schedule`
- `GET /sites/{siteId}/forecast?horizon=7d`
- `PUT /assets/{zoneAssetId}/zone-config` (gán meterIds[], weatherStationId, ratedCapacityKw)
- `GET /sites/{siteId}/pr?groupBy=zone`
