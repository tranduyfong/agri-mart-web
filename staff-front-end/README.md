# Agri-Mart · Không gian nhân viên

Project độc lập với `client-front-end`, dùng React, TypeScript, Vite, Ant Design, Tailwind CSS, Axios, React Router, AOS và font Be Vietnam Pro như phía khách hàng. Trạng thái đăng nhập dùng Context và hooks, **không dùng Redux**. Hệ thống dùng một kho chung; DB cũ cần chuyển theo [hướng dẫn chuyển dữ liệu](../back-end/SINGLE-STORE.md).

## Chạy project

Cần Node.js 22 trở lên. Trong thư mục `staff-front-end`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Mở **http://localhost:5175**. `VITE_API_URL` mặc định là `http://localhost:8000/api`. Chạy backend riêng bằng `npm run dev` trong `back-end`; cập nhật `MONGODB_URL` trong `.env` backend. Các thao tác nhập kho, đặt hàng và hội thoại dùng transaction nên MongoDB cần replica set; MongoDB Atlas đã hỗ trợ.

Để có dữ liệu mẫu, chạy `npm run seed` trong `back-end`. Tài khoản mẫu:

| Vai trò | Email | Mật khẩu ban đầu |
| --- | --- | --- |
| Nhân viên | staff.demo@agrimart.local | Demo@123 |
| Quản trị viên | admin.demo@agrimart.local | Demo@123 |

Chạy lại seed bổ sung các quyền mới cho riêng nhân viên demo, thêm một bản tin nháp và một hội thoại mẫu. Seed không đặt lại mật khẩu và không tự đăng ký nhận bản tin cho người dùng.
