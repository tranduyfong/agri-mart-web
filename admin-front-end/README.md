# Agri-Mart · Quản trị hệ thống

Project độc lập, cùng công nghệ/cấu trúc với nhân viên: React, TypeScript, Vite, Ant Design, Tailwind CSS, Axios, React Router, AOS, Be Vietnam Pro. Đăng nhập dùng Context/hooks, **không dùng Redux**.

## Chạy

Cần Node.js 22+. Trong `admin-front-end`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Mở **http://localhost:5177**. Backend chạy cổng 8000, `VITE_API_URL` đặt trong `.env`. Tài khoản sau seed: **admin.demo@agrimart.local / Demo@123** nếu chưa đổi. Token quản trị có khóa riêng `admin.accessToken`; STAFF/CUSTOMER không truy cập được API quản trị.
