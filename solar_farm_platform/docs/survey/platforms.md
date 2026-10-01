# Chi tiết các nền tảng đã khảo sát

| Nền tảng | Nhóm | Mô hình dữ liệu / Kiến trúc | Giao thức hỗ trợ | Điểm mạnh | Hạn chế (đối với bài toán multi-site, multi-tenant, mở rộng cấu hình) |
|---|---|---|---|---|---|
| **SolarEdge Monitoring** | OEM Portal | Portal gắn với 1 hãng, dữ liệu theo panel/optimizer | Giao thức riêng của hãng | Giám sát tới cấp module (module-level), miễn phí, UX tốt cho residential | Vendor lock-in tuyệt đối, không multi-brand, không multi-tenant |
| **Huawei FusionSolar** | OEM Portal | Portal gắn với hãng, cập nhật dữ liệu ~15 phút | Giao thức riêng + hỗ trợ giới hạn 1 số bên thứ 3 | Miễn phí, dễ dùng, tích hợp tối ưu hoá năng lượng & BESS | Không phù hợp fleet đa hãng, tuỳ biến hạn chế |
| **Fronius Solar.web / SMA Sunny Portal** | OEM Portal | Tương tự trên | Giao thức riêng của hãng | Ổn định, phổ biến ở phân khúc C&I | Tương tự trên |
| **AlsoEnergy PowerTrack** | Fleet Monitoring/APM | Unified data model đa hãng, tích hợp SCADA, được xem là "industry standard" cho plant ≥1MW | Đa giao thức qua datalogger riêng của AlsoEnergy | Multi-brand, báo cáo hiệu suất "bankable", workflow O&M doanh nghiệp | SaaS đóng, license theo MW, không mở driver framework cho bên thứ 3 |
| **EnOS Solar M&C**{: #enos-solar-mc } (Envision Digital — triển khai thực tế tại TotalEnergies) | Fleet Monitoring/APM | Phân cấp OU/Tenant → Country → Region → Site → Device trên nền big data, tách riêng ứng dụng vận hành ("Monitoring & Control") khỏi ứng dụng dành cho nhà đầu tư ("Client Application") trong cùng 1 hệ sinh thái (menu chuyển app ở góc trên-trái) | Không công bố công khai; theo tài liệu sản phẩm hỗ trợ đa giao thức inverter/meter/weather station qua gateway riêng | Chẩn đoán tới cấp **string** (topology + dòng điện từng string), **Budget vs Actual** (sản lượng/grid-inject/bức xạ) làm cơ sở xếp hạng site, Availability phân rã theo *lý do* downtime (Low Irradiance/Snow Cover/Requested Shutdown...), trung tâm **Data Export** dạng tác vụ bất đồng bộ, Charting Tool tự dựng biểu đồ (no-code) | Đóng kín (không self-host được), giao diện vận hành khá nặng (nhiều menu con 3 cấp), không thấy công khai workflow CMMS/work order như AlsoEnergy/Power Factors |
| **Power Factors Drive / Unity** | Fleet Monitoring/APM | Nền tảng phân tích + SCADA (Unity SCADA) tách riêng, tích hợp CMMS | Đa giao thức qua adapter riêng | Phân tích vận hành mạnh, benchmark, tích hợp CMMS | Tương tự AlsoEnergy — đóng, khó self-host |
| **Greenbyte** | Fleet Monitoring/APM | Tương tự nhóm APM, mạnh về wind + solar | Đa giao thức qua tích hợp riêng | APM tốt cho fleet hỗn hợp wind/solar | SaaS đóng |
| **Ingeteam INGESYS Smart SCADA** | Cloud SCADA | Tích hợp đa công nghệ (wind/solar/hydro) trong 1 suite, Big Data + IoT | Đa giao thức OT công nghiệp | 30 năm kinh nghiệm, phù hợp utility-scale, kiểm soát thời gian thực | Nặng hạ tầng, hướng tới kỹ sư vận hành hơn là portfolio manager |
| **Emerson Ovation** | Cloud SCADA | DCS/SCADA mở, có thể co giãn từ 1 site đến cả fleet | Đa giao thức OT công nghiệp | Độ tin cậy cao, mở rộng tốt single-site → fleet | Chi phí/độ phức tạp triển khai cao |
| **Inductive Automation Ignition** | Cloud SCADA | SCADA platform tổng quát, có thể tự xây ứng dụng bên trên (case: giám sát 200MW/5 plant) | Module driver đa giao thức (Modbus, OPC UA...) | Kiến trúc module hoá, có thể tự phát triển thêm ứng dụng | Cần đội ngũ tự phát triển/tuỳ biến nhiều |
| **ThingsBoard** (mã nguồn mở) | IoT Platform tổng quát | Tenant → Customer → Device/Asset + Relation, rule engine, dashboard engine | MQTT, HTTP, CoAP, LwM2M; mở rộng qua Transport/Integration | Multi-tenant rõ ràng, mã nguồn mở tự host được, rule engine cấu hình low-code, horizontal scaling | Không có sẵn domain model cho solar (phải tự định nghĩa asset model, driver Modbus/SunSpec) |
| **AWS IoT SiteWise** | IoT Platform tổng quát (managed) | Asset Model + Asset Hierarchy + Component Model, đã có case study renewable (farm → substation → turbine/inverter → trạm khí tượng) | Modbus/OPC UA qua SiteWise Edge Gateway, MQTT/IoT Core | Định nghĩa loại tài sản mới **hoàn toàn bằng cấu hình** (asset model), managed service, tích hợp analytics/data lake sẵn có | Gắn với AWS (vendor lock-in hạ tầng cloud), chi phí theo usage |
| **Azure IoT Hub + Digital Twins** | IoT Platform tổng quát (managed) | Digital Twin Definition Language (DTDL) để mô hình hoá asset, twin graph | MQTT, AMQP, HTTP; Edge module cho Modbus/OPC UA | Mô hình hoá quan hệ phức tạp tốt (twin graph), tích hợp Azure Time Series Insights | Tương tự trên — vendor lock-in Azure |

## Rút gọn thành nguyên tắc thiết kế

Từ bảng trên, 3 "mô hình tham chiếu" đóng góp trực tiếp vào kiến trúc đề xuất:

1. **ThingsBoard** → mô hình multi-tenancy (Tenant/Customer/Device/Asset + Relation) và rule engine cấu hình được.
2. **AWS IoT SiteWise** → khái niệm Asset Model/Component Model để **thêm loại thiết bị mới bằng cấu hình**, đúng trọng tâm "configuration mở rộng dễ dàng" mà bài toán yêu cầu.
3. **AlsoEnergy/Power Factors (APM)** và **SunSpec Modbus** → domain model nghiệp vụ solar cụ thể (KPI hiệu suất, cấu trúc chuỗi inverter/string/combiner, chuẩn hoá dữ liệu inverter đa hãng) và workflow O&M/CMMS.

Xem áp dụng cụ thể tại **[So sánh & bài học thiết kế](comparison.md)** và **[Kiến trúc tổng quan](../architecture/overview.md)**.
