# Triển khai & vận hành

## Nguyên tắc hạ tầng

- **Containerized microservices trên Kubernetes** — mỗi service trong Core Platform (Normalization, Rule Engine, Asset Service, Identity Service, Driver Registry, API Gateway...) là một deployment độc lập, tự động co giãn (HPA) theo tải.
- **Infrastructure as Code** — toàn bộ hạ tầng (cluster, network, database, broker) định nghĩa qua Terraform/Helm, đảm bảo tái tạo môi trường nhất quán (dev/staging/prod).
- **CI/CD** — pipeline build/test/deploy tự động cho từng service; driver mới cũng qua cùng pipeline kiểm thử trước khi vào Driver Registry.
- **Không phụ thuộc cứng vào 1 nhà cung cấp cloud cụ thể** ở tầng core (dùng Kubernetes + PostgreSQL + Kafka/MQTT + object storage tương thích S3) để tránh vendor lock-in — có thể triển khai trên AWS/Azure/GCP hoặc private cloud tuỳ yêu cầu khách hàng lớn.

## Sơ đồ triển khai tham khảo

```mermaid
flowchart TB
    subgraph Region["1 Region/Cluster"]
        subgraph K8s["Kubernetes Cluster"]
            APIGW[API Gateway / Ingress]
            SVC1[Asset Service]
            SVC2[Rule Engine]
            SVC3[Identity Service]
            SVC4[Driver Registry Service]
            SVC5[Notification Service]
        end
        MQ[(Kafka/MQTT Broker)]
        PG[(PostgreSQL - metadata)]
        TS[(TimescaleDB - telemetry)]
        OBJ[(S3-compatible storage)]
        OBS[Observability:<br/>Prometheus/Grafana/OpenTelemetry]
    end

    Sites((Nhiều Site Gateway)) -->|TLS| MQ
    MQ --> SVC1 & SVC2
    SVC1 --> PG
    SVC2 --> TS
    SVC1 --> APIGW
    APIGW --> Clients[Web/Mobile/3rd-party]
    K8s -.metrics/log/trace.-> OBS
    TS -. backup/cold .-> OBJ
    PG -. backup .-> OBJ
```

## Vận hành & độ tin cậy

| Hạng mục | Đề xuất |
|---|---|
| **Observability** | Metrics (Prometheus), log tập trung, distributed tracing (OpenTelemetry) xuyên suốt từ Gateway đến API — quan trọng để chẩn đoán khi một site "mất dữ liệu" |
| **Horizontal scaling** | Broker và stream processor scale theo số lượng site/thiết bị kết nối, không giới hạn cứng số site tối đa |
| **Multi-region / Disaster Recovery** | Khả năng triển khai nhiều vùng cho khách hàng yêu cầu độ sẵn sàng cao hoặc data residency; backup định kỳ + kiểm thử restore |
| **Zero-downtime deployment** | Rolling update cho core service; driver update theo cơ chế staged rollout ở gateway (không làm gián đoạn thu thập dữ liệu) |
| **Chi phí vận hành** | Cold-tiering dữ liệu cũ sang object storage rẻ hơn; auto-scale down các thành phần theo tải ban đêm/thấp điểm |
| **SLA giám sát alarm** | Notification Service tách riêng, có retry/queue riêng để đảm bảo cảnh báo quan trọng không bị trễ do core service quá tải |

## Môi trường & release

- 3 môi trường tối thiểu: `dev` → `staging` (dùng để khách hàng lớn UAT trước khi bật site mới) → `production`.
- Thay đổi Asset Model/Driver mới nên qua staging trước khi publish vào Registry production (xem nguyên tắc versioning ở [Khả năng mở rộng cấu hình](extensibility.md)).
