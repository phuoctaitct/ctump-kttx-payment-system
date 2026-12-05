# CTUMP – KTTX Payment Management System

Hệ thống web quản lý kê khai, kiểm tra, xác nhận và kết xuất hồ sơ thanh toán tiền chấm kiểm tra thường xuyên (KTTX) cho giảng viên **Trường Đại học Y Dược Cần Thơ**.

## Trạng thái hiện tại: Giai đoạn 1 – Kiến trúc & Giao diện mẫu (Vercel-ready)

- Giao diện hoàn chỉnh 100% tiếng Việt cho 4 vai trò:
  - `/login` — Màn hình đăng nhập Google (`@ctump.edu.vn`)
  - `/dashboard` — Cổng Giảng viên (Tổng quan, 5 thẻ trạng thái, thông tin ngân hàng)
  - `/requests/new` — Biểu mẫu kê khai 5 phần (React Hook Form + Zod + tự động tính tiền & chuyển số thành chữ tiếng Việt)
  - `/requests` — Quản lý hồ sơ của tôi (lọc, tìm kiếm, xem chi tiết & tiến độ duyệt)
  - `/profile` — Thông tin giảng viên & tài khoản ngân hàng
  - `/approvals/head` — Cổng Trưởng Bộ môn (kiểm soát phạm vi bộ môn, duyệt/trả có lý do/từ chối)
  - `/approvals/training` — Cổng Phòng Đào tạo (chỉ hiển thị hồ sơ Trưởng BM đã duyệt, trả về GV hoặc Trưởng BM)
  - `/admin` — Cổng Quản trị hệ thống (Giảng viên, Định mức `PAYMENT_RATES`, 3 Biểu mẫu & Drive, Nhật ký `AUDIT_LOGS`)
  - `/api/health` — Kiểm tra trạng thái sẵn sàng các biến môi trường tích hợp.

> **Lưu ý:** Ở Giai đoạn 1, hệ thống **chưa kết nối Google OAuth, Google Sheets và Google Drive thật**. Không sử dụng `localStorage`/`sessionStorage`.

## Triển khai lên Vercel để có tên miền `*.vercel.app`

### Cách 1: Triển khai qua Vercel CLI (Nhanh nhất)
```bash
npm install
npx vercel login
npx vercel --prod
```
Sau khi hoàn tất, Vercel sẽ cấp URL trực tiếp dạng `https://ctump-kttx-payment-system.vercel.app`.

### Cách 2: Triển khai qua GitHub + Vercel Dashboard
1. Đẩy mã nguồn dự án lên kho lưu trữ GitHub (đảm bảo không commit file `.env`).
2. Truy cập [vercel.com/new](https://vercel.com/new) và chọn Import từ GitHub repository.
3. Giữ nguyên cấu hình Framework **Next.js** và nhấn **Deploy**.
4. Ở Giai đoạn 2–3, bổ sung các biến môi trường trong `.env.example` vào **Project Settings → Environment Variables** trên Vercel.
