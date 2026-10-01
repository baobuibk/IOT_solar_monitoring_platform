# User Stories — Tổng quan

Trang này tổng hợp user story theo 4 vai trò đã định nghĩa tại **[Quản lý người dùng & phân quyền](../features/user-access-management.md)**: **Admin, Installer, Site Technician, Site Owner**. Mỗi story theo định dạng:

> Là **\<vai trò\>**, tôi muốn **\<mục tiêu\>**, để **\<lợi ích\>**.

kèm **Tiêu chí chấp nhận (Acceptance Criteria)** — mô tả cụ thể hành vi UI/hệ thống cần có để coi story là hoàn thành.

## Liên kết trực tiếp với mockup

Toàn bộ user story ở đây đã được **hiện thực hoá thành giao diện chạy được** trong thư mục `mockup/` (React + TypeScript + Vite, dữ liệu mock phía client). Xem hướng dẫn chạy tại **[Mockup / Prototype](../mockup.md)**.

Mỗi story có dòng **"Xem trong mockup"** trỏ tới route + component cụ thể, để đối chiếu tài liệu ↔ giao diện thực tế.

## Danh sách theo vai trò

- **[Admin](admin.md)** — quản trị tổ chức, Asset Model, Driver, Rule mặc định, người dùng.
- **[Installer](installer.md)** — khởi tạo site, commissioning thiết bị, bàn giao.
- **[Site Technician](site-technician.md)** — vận hành, xử lý alarm, bảo trì thiết bị.
- **[Site Owner](site-owner.md)** — theo dõi site sở hữu, nhận báo cáo, xác nhận cảnh báo.

## Persona demo dùng để minh hoạ

| Vai trò | Persona trong mockup | Phạm vi site |
|---|---|---|
| Admin | Đỗ Anh Khoa | Toàn bộ tenant |
| Installer | Trần Văn Long | Tây Nguyên Solar Park, Rooftop Long An C&I |
| Site Technician | Nguyễn Thị Hoa | Đông Nam 1, Đông Nam 2, Tây Nguyên Solar Park |
| Site Owner | Phạm Minh Tuấn | Đông Nam 1 Solar Farm, Mekong Solar Site |

Có thể chuyển đổi qua lại giữa 4 persona này trực tiếp trong mockup (nút đổi vai trò ở góc trên bên phải), không cần đăng nhập lại.
