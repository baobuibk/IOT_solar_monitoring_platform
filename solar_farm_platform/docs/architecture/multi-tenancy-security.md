# Multi-tenancy & Bảo mật

## Mô hình phân cấp (tham chiếu ThingsBoard)

```mermaid
flowchart TD
    SA[System Admin<br/>vận hành nền tảng] --> T1[Tenant<br/>Công ty Installer/O&M]
    T1 --> ADM[Admin<br/>nhân sự tenant]
    T1 --> INS[Installer<br/>nhân sự tenant]
    T1 --> TECH[Site Technician<br/>nhân sự tenant]
    T1 --> Site1[Site 1]
    T1 --> Site2[Site 2]
    OWN["Site Owner<br/>(Customer-level)"] -.quyền giới hạn chỉ Site 1.-> Site1
    TECH -.gán phụ trách.-> Site1
```

- **System Admin**: vận hành hạ tầng nền tảng, quản lý tenant, driver registry dùng chung, không truy cập dữ liệu vận hành của tenant trừ khi được cấp quyền hỗ trợ (support access có audit).
- **Tenant**: đơn vị thuê nền tảng (công ty lắp đặt/EPC hoặc đơn vị O&M), sở hữu Site, Asset, User, Rule, Dashboard riêng. Nhân sự nội bộ tenant mang 1 trong 3 vai trò **Admin / Installer / Site Technician** (chi tiết quyền hạn tại [Quản lý người dùng & phân quyền](../features/user-access-management.md)).
- **Site Owner** (Customer-level, tương đương khái niệm Sub-org/Customer): tài khoản khách hàng của tenant, phạm vi truy cập giới hạn **đúng site họ sở hữu**, không có quyền quản trị hay xem site của khách hàng khác — cho phép Tenant chia sẻ dữ liệu giới hạn cho chủ đầu tư/nhà đầu tư mà không cấp toàn quyền quản trị.

## Cách ly dữ liệu (isolation) ở từng tầng

| Tầng | Cơ chế cách ly |
|---|---|
| Relational DB | `tenant_id` là cột bắt buộc + row-level security, hoặc schema-per-tenant với tenant lớn/yêu cầu compliance cao |
| Time-series DB | Partition/measurement theo `tenant_id`, retention policy cấu hình riêng theo tenant |
| Message broker | Topic namespace theo `tenant_id`, giới hạn quota để một tenant không làm nghẽn tenant khác |
| Cache | Key namespace theo `tenant_id` |
| Object storage | Prefix/bucket riêng theo tenant |

## Quản lý danh tính & phân quyền (IAM)

- **Xác thực**: hỗ trợ SSO/OIDC/SAML cho khách hàng doanh nghiệp, kèm xác thực cục bộ (email/password + MFA) cho tenant nhỏ.
- **Phân quyền (RBAC/ABAC)**: 4 vai trò chuẩn — `Admin`, `Installer`, `Site Technician`, `Site Owner` — kết hợp phân quyền theo phạm vi (scope theo Site cụ thể, không chỉ theo tenant). Ma trận quyền chi tiết và quy trình quản lý user/thiết bị theo vai trò: xem [Quản lý người dùng & phân quyền](../features/user-access-management.md).
- **API Key/Service Account** riêng cho tích hợp máy-với-máy (M2M), có thể giới hạn theo scope + IP allowlist.
- **Audit log** đầy đủ cho hành động ghi/cấu hình (ai, khi nào, thay đổi gì) — bắt buộc cho lệnh điều khiển thiết bị (setpoint, curtailment).

## Bảo mật hạ tầng OT/IT

| Vấn đề | Giải pháp |
|---|---|
| Gateway hiện trường bị xâm nhập | Xác thực bằng chứng chỉ (mTLS) giữa Gateway và Ingestion Layer, không dùng thông tin đăng nhập tĩnh dùng chung |
| Phân vùng mạng OT/IT | Gateway chỉ mở kết nối ra ngoài (outbound-only) tới cloud, không chấp nhận kết nối inbound từ Internet vào mạng site |
| Lệnh điều khiển bị giả mạo | Ký số lệnh điều khiển (command signing), xác nhận hai bước cho lệnh có ảnh hưởng lớn (curtailment toàn site) |
| Chuẩn ngành cho bảo mật hệ thống điều khiển công nghiệp | Tuân theo khuyến nghị **IEC 62443** cho phần kết nối OT |
| Dữ liệu truyền tải | TLS 1.2+ bắt buộc cho mọi kết nối Gateway ↔ Cloud và Client ↔ API |
| Dữ liệu lưu trữ | Mã hoá at-rest cho Relational DB, Time-series DB, Object storage |
| Data residency (yêu cầu địa phương hoá dữ liệu) | Hỗ trợ triển khai theo vùng (multi-region), cấu hình theo tenant nếu cần lưu dữ liệu trong nước |

## Compliance & vận hành

- Audit trail đầy đủ cho thay đổi cấu hình (Asset Model, Rule, quyền truy cập) — xem thêm [Khả năng mở rộng cấu hình](extensibility.md).
- Chính sách backup/retention cấu hình theo tenant, kiểm thử khôi phục định kỳ (xem [Triển khai & vận hành](deployment.md)).
