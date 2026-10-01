# Tổng quan kiến trúc

Kiến trúc dưới đây là **thiết kế mục tiêu**. Hiện có prototype web và API giám sát local (SQLite/HTTP); xem [Hiện trạng triển khai](../implementation-status.md) để biết phần đã có và phần chưa triển khai.

## Nguyên tắc thiết kế

1. **API-first & config-as-data** — mọi hành vi mở rộng (site mới, loại thiết bị mới, KPI mới, rule cảnh báo mới) là **dữ liệu cấu hình** lưu trong hệ thống, không phải code cần build/deploy lại.
2. **Tách rời theo lớp (layered) & hướng sự kiện (event-driven)** — Ingestion, Processing, Storage, Serving là các lớp độc lập, giao tiếp qua message broker, có thể mở rộng ngang (scale-out) riêng từng lớp.
3. **Protocol-agnostic qua Driver/Adapter** — lõi hệ thống không biết Modbus hay OPC UA là gì; driver là plugin implement một interface chuẩn và tự đăng ký.
4. **Multi-tenant từ gốc** — mọi entity (site, asset, user, rule, dashboard...) đều gắn `tenant_id`, cách ly ở tầng dữ liệu, cache, hàng đợi và tầng ứng dụng.
5. **Chịu lỗi ở biên (edge-resilient)** — gateway tại hiện trường phải hoạt động độc lập khi mất kết nối internet, đệm dữ liệu và đồng bộ lại khi có mạng.
6. **Vận hành & bảo mật theo chuẩn OT/IT** — phân vùng mạng rõ ràng giữa vùng vận hành thiết bị (OT) và vùng ứng dụng cloud (IT).

## Sơ đồ kiến trúc tổng thể

```mermaid
flowchart TB
    subgraph Site["Site solar farm (hiện trường)"]
        D1[Inverter / SunSpec Modbus]
        D2[Weather Station]
        D3[Meter / Transformer]
        D4[BESS / Tracker]
        GW["Edge Gateway<br/>(Protocol Adapters + buffering)"]
        D1 & D2 & D3 & D4 --> GW
    end

    GW -- "MQTT/HTTPS (TLS)" --> ING[Ingestion Layer<br/>Broker: MQTT/Kafka]

    subgraph Registry["Model Registry (tách biệt, DB riêng)"]
        MODELSVC["Asset Model Service<br/>Draft → Sandbox Test → Published"]
        DRIVERREG[Driver Registry<br/>Plugin marketplace]
        MODELDB[(Model Registry DB)]
        MODELSVC <--> MODELDB
        DRIVERREG <--> MODELDB
    end

    subgraph Core["Core Platform Services (multi-tenant)"]
        NORM[Normalization &<br/>Device Registry]
        RULE[Rule Engine<br/>Alarm / KPI derivation]
        ASSETSVC[Asset & Site Service]
        USERSVC[Identity & Access<br/>Tenant / RBAC]
        GWMGMT[Gateway Management<br/>Config version / ACK / rollout]
    end

    ING --> NORM --> RULE
    MODELSVC -. "API nội bộ — chỉ đọc model<br/>đã Published (read-only)" .-> ASSETSVC
    ASSETSVC <--> NORM
    ASSETSVC --> GWMGMT
    GWMGMT -- "Config qua broker / kết nối outbound" --> ING
    ING -- "Heartbeat / config ACK" --> GWMGMT
    GWMGMT --> RDB

    subgraph Data["Data Layer"]
        TSDB[(Time-series DB<br/>telemetry)]
        RDB[(Relational DB<br/>metadata, config)]
        OBJ[(Object storage / Data lake<br/>dữ liệu lịch sử, báo cáo, file)]
    end

    RULE --> TSDB
    NORM --> TSDB
    ASSETSVC --> RDB
    USERSVC --> RDB
    TSDB -. cold tier .-> OBJ

    subgraph Serving["Application / API Layer"]
        API[REST/GraphQL API]
        WS[WebSocket / Streaming API]
        NOTIF[Notification Service<br/>email/SMS/webhook]
        ANALYTICS[Analytics & Forecasting]
        JOBS[Job Scheduler & Workers<br/>Report / Export / Retry]
    end

    TSDB --> API
    RDB --> API
    RULE --> NOTIF
    TSDB --> ANALYTICS
    API --> GWMGMT
    API --> JOBS
    JOBS --> TSDB & RDB
    JOBS --> OBJ
    JOBS --> NOTIF
    NORM --> WS
    RULE --> RDB
    API -. "Auth / tenant-site scope" .-> USERSVC

    subgraph Operations["Platform Operations (xuyên suốt)"]
        OBS[Metrics / Logs / Traces]
        AUDIT[Audit Trail]
        RECOVERY[Backup / Restore / Recovery]
    end
    Core -. "Telemetry vận hành" .-> OBS
    Serving -. "Telemetry vận hành" .-> OBS
    GWMGMT & API & USERSVC -. "Thay đổi cấu hình / quyền" .-> AUDIT
    AUDIT --> RDB
    RDB & TSDB -. "Backup" .-> RECOVERY
    RECOVERY --> OBJ

    subgraph Presentation["Presentation"]
        WEB[Web App<br/>Dashboard, Asset config]
        MOBILE[Mobile App]
        THIRD[Tích hợp bên thứ 3<br/>ERP/CMMS/DR signal]
    end

    API --> WEB & MOBILE & THIRD
    WS --> WEB & MOBILE
```

## Các lớp kiến trúc

| Lớp | Vai trò | Chi tiết |
|---|---|---|
| **Edge / Site** | Thu thập dữ liệu tại hiện trường, điều khiển cục bộ khi cần | Xem [Tích hợp thiết bị & giao thức](device-integration.md) |
| **Ingestion** | Nhận dữ liệu từ hàng ngàn gateway đồng thời, hàng đợi message chịu tải cao | Kafka/MQTT broker (VerneMQ, EMQX, hoặc managed IoT Core) |
| **Model Registry** | Tạo/kiểm thử (Sandbox Test)/publish Asset Model & Driver — **tách biệt schema/DB với Core Platform**, chỉ expose model đã publish qua API chỉ-đọc | Xem [Model Registry](model-registry.md) |
| **Core Platform Services** | Chuẩn hoá dữ liệu, rule engine, quản lý asset/site/tenant và Gateway Management | Module/service có ranh giới trách nhiệm rõ; xem [Tích hợp thiết bị](device-integration.md) |
| **Data Layer** | Lưu trữ time-series (hot), quan hệ (metadata/config), object storage (cold/báo cáo) | Xem [Domain Model](domain-model.md) |
| **Application/API** | Expose nghiệp vụ qua REST/GraphQL, WebSocket cho realtime, dịch vụ thông báo, phân tích/dự báo, scheduler và worker report/export | Xem [Tích hợp & API](../features/integration-api.md) |
| **Presentation** | Web app (quản trị + dashboard), mobile app, tích hợp bên thứ 3 | Xem các trang trong mục **Chức năng hệ thống** |

## Các trách nhiệm cần làm rõ trước khi triển khai

Các khối sau cụ thể hoá trách nhiệm trong các lớp hiện có; không bắt buộc mỗi khối phải là một microservice riêng ngay ở MVP.

| Khối | Trách nhiệm và ranh giới |
|---|---|
| **Gateway Management** | Lưu phiên bản cấu hình mong muốn/đã áp dụng, gửi cấu hình qua kết nối gateway khởi tạo, nhận ACK/heartbeat, theo dõi timeout/failure, rollback. Push được chấp nhận chưa đồng nghĩa thiết bị đã có telemetry. Lệnh điều khiển nâng cao cần quyền riêng và audit. |
| **Job Scheduler & Workers** | Nhận lịch report/export, lưu trạng thái queued/running/success/failed, retry có giới hạn, tạo file trong object storage; API kiểm tra tenant/site scope khi cấp quyền tải và thời hạn tải. |
| **Platform Operations** | Metrics/log/trace xuyên gateway–API, audit thay đổi, backup và kiểm thử restore. Các yêu cầu này đã có trong [Triển khai & vận hành](deployment.md) và [Bảo mật](multi-tenancy-security.md); chưa có hạ tầng triển khai trong repository. |

Ngoài tên các khối, cần chốt hợp đồng dữ liệu, xử lý lỗi và tiêu chí nghiệm thu:

- **API/message contracts**: schema và version, định danh tenant/site/asset, lỗi chuẩn, idempotency, ACK và replay. Xem [Tích hợp & API](../features/integration-api.md#hop-dong-can-chot-truoc-khi-code-backend).
- **Chất lượng dữ liệu/KPI**: timestamp, timezone, dữ liệu thiếu/trễ/trùng, reset công tơ và kỳ đo đồng nhất. Xem [Data pipeline](data-pipeline.md#chat-luong-du-lieu-va-hop-dong-telemetry).
- **Kiểm thử**: quyền truy cập server, PR, commissioning và hành vi khi mất mạng. Xem [Tiêu chí MVP](../roadmap.md#tieu-chi-nghiem-thu-mvp).

## Vì sao kiến trúc này đáp ứng "cấu hình mở rộng dễ dàng"

- **Thêm site mới** = tạo bản ghi Site + gán Asset Model có sẵn cho các thiết bị → không cần code.
- **Thêm loại thiết bị mới (vd. hãng inverter mới, hoặc BESS thế hệ mới)** = định nghĩa **Asset Model** mới trong [Model Registry](model-registry.md) (thuộc tính, data point, đơn vị, ngưỡng cảnh báo mặc định), chạy Sandbox Test, rồi Admin publish — đồng thời chọn/viết **Driver** tương ứng nếu giao thức chưa được hỗ trợ (driver đóng gói dạng container, tuân theo interface chuẩn, có thể phát triển và triển khai độc lập với core). Toàn bộ quá trình này **không chạm vào dữ liệu production đang chạy**.
- **Thêm KPI/report mới** = định nghĩa công thức tính (derived metric) trong Rule Engine, không sửa service lõi.
- **Thêm rule cảnh báo mới** = cấu hình rule (threshold, so sánh chuỗi, anomaly detection) qua UI/API.

Chi tiết cơ chế này ở trang **[Khả năng mở rộng cấu hình](extensibility.md)**.
