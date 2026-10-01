# So sánh theo tiêu chí & bài học thiết kế

## Bảng so sánh theo tiêu chí thiết kế nền tảng

| Tiêu chí | OEM Portal | Fleet APM (AlsoEnergy, Power Factors...) | Cloud SCADA | IoT Platform tổng quát (ThingsBoard, AWS IoT SiteWise) |
|---|---|---|---|---|
| Multi-tenant (nhiều khách hàng/tổ chức) | ❌ | ⚠️ có nhưng đóng, không tự triển khai | ⚠️ hiếm khi thiết kế multi-tenant | ✅ có sẵn model rõ ràng |
| Multi-brand device (nhiều hãng thiết bị) | ❌ | ✅ | ✅ | ✅ (phải tự viết driver) |
| Thêm loại thiết bị mới bằng cấu hình (no-code) | ❌ | ⚠️ hạn chế, thường cần hãng hỗ trợ | ⚠️ cần kỹ sư tích hợp | ✅ (Asset Model / DTDL) |
| Điều khiển thời gian thực (setpoint, curtailment) | ❌ | ⚠️ hạn chế | ✅ mạnh | ⚠️ cần tự xây thêm |
| KPI/báo cáo hiệu suất chuẩn ngành (PR, specific yield...) | ⚠️ cơ bản | ✅ mạnh, "bankable" | ⚠️ cơ bản | ❌ phải tự xây |
| Workflow O&M / CMMS / work order | ❌ | ✅ | ⚠️ hạn chế | ❌ phải tự xây |
| Tự triển khai / self-host / mã nguồn mở | ❌ | ❌ | ⚠️ tuỳ hãng | ✅ (ThingsBoard OSS) / ⚠️ managed only (AWS/Azure) |
| Chi phí & tốc độ triển khai ban đầu | Thấp | Trung bình–cao (license theo MW) | Cao | Trung bình (cần tự phát triển domain logic) |

## Kết luận: nền tảng cần xây phải là "lai" (hybrid)

Không nền tảng nào khảo sát được thoả mãn đồng thời cả 3 yêu cầu gốc:

1. Quản lý **nhiều site, nhiều tenant**
2. Quản lý **nhiều loại thiết bị đa hãng**
3. **Cấu hình mở rộng dễ dàng** (thêm site/thiết bị/KPI mới không cần code)

➡️ Cách tiếp cận đề xuất: xây nền tảng trên **kiến trúc IoT platform tổng quát** (lấy cảm hứng từ mô hình multi-tenancy của ThingsBoard và Asset Model của AWS IoT SiteWise), rồi **phủ lên trên lớp domain-specific cho solar** (KPI hiệu suất, chuẩn hoá dữ liệu SunSpec, workflow O&M) lấy cảm hứng từ nhóm Fleet APM.

## Nguyên tắc thiết kế rút ra, áp dụng xuyên suốt kiến trúc

| # | Nguyên tắc | Lấy cảm hứng từ | Áp dụng tại |
|---|---|---|---|
| 1 | Multi-tenant theo phân cấp Tenant → Site → Asset, cách ly dữ liệu ở mọi tầng | ThingsBoard | [Domain Model](../architecture/domain-model.md), [Multi-tenancy & Bảo mật](../architecture/multi-tenancy-security.md) |
| 2 | Asset Model / Device Template định nghĩa **bằng cấu hình** (JSON Schema), không cần deploy code khi thêm loại thiết bị mới | AWS IoT SiteWise | [Khả năng mở rộng cấu hình](../architecture/extensibility.md) |
| 3 | Driver/Protocol Adapter là plugin độc lập, đăng ký vào registry, hỗ trợ chuẩn SunSpec Modbus làm mặc định cho inverter | SunSpec Alliance, Ignition | [Tích hợp thiết bị & giao thức](../architecture/device-integration.md) |
| 4 | Rule Engine cấu hình được cho alarm & tính toán KPI, không hard-code trong service | ThingsBoard | [Cảnh báo & Alarm](../features/alarm-management.md) |
| 5 | KPI ngành chuẩn hoá (PR, specific yield, availability) + báo cáo "bankable" | AlsoEnergy, Power Factors | [Phân tích & Báo cáo](../features/analytics-reporting.md) |
| 6 | Workflow O&M/CMMS tích hợp (work order, ticket từ alarm) | Power Factors Unity | [Cảnh báo & Alarm](../features/alarm-management.md) |
| 7 | Kiến trúc horizontal-scalable, tách rời ingestion / processing / storage / serving | ThingsBoard, Cloud SCADA | [Tổng quan kiến trúc](../architecture/overview.md) |
| 8 | Gateway biên chịu được môi trường khắc nghiệt, buffer dữ liệu khi mất kết nối | Cloud SCADA, industrial gateway | [Tích hợp thiết bị & giao thức](../architecture/device-integration.md) |
