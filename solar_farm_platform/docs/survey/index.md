# Khảo sát thị trường — Tổng quan

Các nền tảng quản lý/giám sát solar farm hiện có trên thị trường có thể chia thành **4 nhóm** theo mô hình sản phẩm. Việc hiểu rõ từng nhóm giúp xác định nền tảng của mình nên kế thừa ưu điểm nào và tránh hạn chế nào.

## Nhóm 1 — OEM Inverter Portal (cổng giám sát của hãng inverter)

Ví dụ: **SolarEdge Monitoring**, **Huawei FusionSolar**, **Fronius Solar.web**, **SMA Sunny Portal**.

Do chính hãng sản xuất inverter cung cấp miễn phí (hoặc gần miễn phí) cho khách mua thiết bị của họ. Tối ưu cho hệ thống **cùng một hãng thiết bị**, dữ liệu cập nhật khá nhanh (5–15 phút), giao diện thân thiện người dùng cuối (residential/C&I).

**Hạn chế với bài toán đa site/đa hãng:** khoá cứng vào phần cứng của hãng (vendor lock-in), không hỗ trợ thiết bị hãng khác, không có khái niệm multi-tenant cho nhà vận hành quản lý nhiều khách hàng, khó tuỳ biến KPI/report, API giới hạn.

## Nhóm 2 — Fleet Monitoring / Asset Performance Management (APM) đa hãng

Ví dụ: **AlsoEnergy PowerTrack**, **Power Factors Drive/Unity**, **Greenbyte**, **Locus Energy** (đã sáp nhập vào AlsoEnergy).

Đây là nhóm **gần nhất với bài toán đặt ra**: hợp nhất dữ liệu từ nhiều hãng inverter/datalogger vào một dashboard duy nhất, hỗ trợ tích hợp SCADA, có báo cáo hiệu suất "bankable" (dùng cho báo cáo nhà đầu tư/ngân hàng), workflow O&M (work order, CMMS).

**Điểm mạnh cần học hỏi:** unified data model bất kể nguồn thiết bị, benchmark hiệu suất giữa các site trong fleet, tích hợp CMMS cho đội vận hành hiện trường.

**Hạn chế:** là SaaS đóng, khó tự triển khai on-prem/private cloud, chi phí license theo MW, không mở API/driver framework cho bên thứ ba tự thêm thiết bị mới.

## Nhóm 3 — Cloud SCADA / Industrial Automation

Ví dụ: **Ingeteam INGESYS Smart SCADA**, **Emerson Ovation**, **Inductive Automation Ignition**, **Siemens cloud SCADA cho renewables**.

Xuất phát từ nền tảng SCADA công nghiệp truyền thống, mở rộng lên cloud. Mạnh về **điều khiển thời gian thực** (curtailment, power factor control, ride-through), tích hợp nhiều giao thức OT (Modbus, DNP3, IEC 61850), độ tin cậy cao, đáp ứng yêu cầu vận hành lưới điện (grid code compliance).

**Điểm mạnh cần học hỏi:** kiến trúc gateway biên xử lý nhiều giao thức OT khác nhau và chuẩn hoá dữ liệu trước khi đẩy lên cloud; khả năng mở rộng ngang (horizontal scalability) cho việc thêm site mới.

**Hạn chế:** nặng về hạ tầng, chi phí triển khai/tích hợp cao, giao diện dành cho kỹ sư vận hành hơn là nhà quản lý danh mục đầu tư, không thiên về multi-tenant SaaS.

## Nhóm 4 — Nền tảng IoT/Industrial tổng quát (generic, có thể tái sử dụng để xây platform riêng)

Ví dụ: **ThingsBoard** (open-source), **AWS IoT SiteWise / IoT Core**, **Azure IoT Hub + Digital Twins**.

Không chuyên biệt cho solar, nhưng cung cấp sẵn các khối kiến trúc (building blocks) rất phù hợp để **tự xây** một nền tảng domain-specific:

- **ThingsBoard**: mô hình multi-tenant rõ ràng (Tenant → Customer → Device/Asset), entity relation để dựng cây phân cấp asset, rule engine cấu hình được, hỗ trợ MQTT/HTTP/CoAP, có bản mã nguồn mở để tự host.
- **AWS IoT SiteWise**: khái niệm **Asset Model** (định nghĩa loại tài sản qua cấu hình: properties, hierarchy definitions, component model) rất gần với yêu cầu "cấu hình mở rộng dễ dàng" — thêm loại thiết bị mới = tạo asset model mới, không cần code; đã có case study áp dụng cho wind/solar farm (asset hierarchy: farm → substation → turbine/inverter → trạm khí tượng).

**Điểm mạnh cần học hỏi trực tiếp:** đây chính là **mô hình tham chiếu chủ đạo** cho kiến trúc mở rộng của nền tảng (xem [Domain Model](../architecture/domain-model.md) và [Khả năng mở rộng cấu hình](../architecture/extensibility.md)).

## Chuẩn giao thức/dữ liệu ngành cần tuân thủ

- **SunSpec Modbus** — chuẩn mở (tham chiếu trong IEEE 1547-2018) định nghĩa data model chung cho inverter và DER bất kể hãng sản xuất; là lựa chọn mặc định để chuẩn hoá dữ liệu inverter.
- **IEC 61850 / DNP3** — phổ biến trong SCADA trạm biến áp và giao tiếp với đơn vị vận hành lưới.
- **OPC UA, MQTT, REST/HTTP** — giao thức phổ biến ở tầng gateway biên và tích hợp cloud.

➡️ Xem chi tiết so sánh tại **[Chi tiết các nền tảng](platforms.md)** và **[So sánh & bài học thiết kế](comparison.md)**.

## Nguồn tham khảo

- [SunSpec Alliance](https://sunspec.org/) — [SunSpec Modbus](https://sunspec.org/modbus/)
- [ThingsBoard — Architecture Overview](https://thingsboard.io/docs/reference/architecture/), [Multi-Tenancy & Hierarchy](https://thingsboard.io/docs/concepts/multi-tenancy/)
- [AWS IoT SiteWise — Define asset hierarchies](https://docs.aws.amazon.com/iot-sitewise/latest/userguide/define-asset-hierarchies.html), [Real-time operational monitoring of renewable energy assets with AWS IoT](https://aws.amazon.com/blogs/industries/real-time-operational-monitoring-of-renewable-energy-assets-with-aws-iot/)
- [Power Factors — SCADA Monitoring and Control](https://www.powerfactors.com/unity/scada)
- [SurgePV — Solar Asset Management Software Guide 2026](https://www.surgepv.com/blog/solar-asset-management-guide)
- [Ingeteam INGESYS Smart SCADA](https://www.ingeteam.com/us/en-us/sectors/wind-power-energy/p15_23_158_24/ingesys-smart-scada-software.aspx)
- [Emerson Ovation cho solar power plant controls](https://www.emerson.com/en-us/automation/control-and-safety-systems/distributed-control-systems-dcs/ovation-distributed-control-system/solar-power-plant-controls)
