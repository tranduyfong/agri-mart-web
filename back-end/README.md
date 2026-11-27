# Backend AgriFood Smart

Node.js 22, Express và Mongoose.

## Chạy dự án

Trong thư mục `back-end`:

```sh
npm install
npm run dev
```

Copy `.env.example` thành `.env` nếu chưa có. Điền `MONGODB_URL` theo cấu hình kết nối hiện tại; tên database nằm trong URI. Cấu hình `JWT_SECRET`, `EMAIL_USER` và `EMAIL_PASS` cho đăng nhập và gửi OTP.

Server chạy tại `http://localhost:8000`, API bắt đầu bằng `/api`. Phiếu nhập kho dùng transaction nên MongoDB cần replica set; MongoDB Atlas hỗ trợ sẵn.

## Dữ liệu mẫu


Trong thư mục `back-end`, chạy:

```sh
npm run seed
```

File `seed.js` dùng lại kết nối MongoDB trong `.env`, không gửi email. Dữ liệu gồm 12 danh mục, 26 sản phẩm (24 đang bán, 1 nháp, 1 ngừng bán), tồn kho chung theo lô, 1 nhà cung cấp, 1 phiếu nhập, 6 khuyến mãi và 3 đơn đã hoàn tất.

| Vai trò | Email | Mật khẩu ban đầu |
| --- | --- | --- |
| Khách hàng | customer.demo@agrimart.local | Demo@123 |
| Nhân viên | staff.demo@agrimart.local | Demo@123 |
| Quản trị viên | admin.demo@agrimart.local | Demo@123 |

Các tài khoản đã kích hoạt. Tài khoản khách hàng có sẵn 2 địa chỉ (1 mặc định), 2 sản phẩm trong giỏ và 2 sản phẩm yêu thích. Nhân viên có quyền quản lý sản phẩm, kho và đơn hàng.

Có sản phẩm hết hàng, sản phẩm nhiều quy cách, lô hàng hết hạn, khuyến mãi đang chạy và đã kết thúc để thử các trạng thái trên giao diện. Ngày của dữ liệu mẫu được tính theo thời điểm tạo.

Chạy lại chỉ thêm bản ghi còn thiếu, không xóa dữ liệu hoặc đặt lại thông tin và mật khẩu đã sửa. Bản ghi mẫu dùng tiền tố `DEMO-`, slug danh mục `demo-` và các email ở bảng trên.

Ảnh nằm trong `seed-images/` và được copy sang `uploads/products/demo/` khi chạy. Ảnh dùng giấy phép MIT, xem `seed-images/LICENSE-fluentui-emoji.txt`. Tên người, địa chỉ giao hàng và số điện thoại là dữ liệu thử.

## Cấu trúc

```text
src/
  configs/       Kết nối MongoDB và email
  controllers/   Nhận request, kiểm tra dữ liệu, trả response
  middlewares/   Xác thực, phân quyền, upload ảnh
  models/        Mỗi file khai báo trực tiếp một model Mongoose
  routes/        Khai báo đường dẫn API
  services/      Xử lý nghiệp vụ, gọi model
  utils/         Response, phân trang và các hàm nhỏ dùng chung
  index.js       Khởi động Express
```

Cách tổ chức controller/service/route và response theo bản DoAnTTDN; cách gọi model Mongoose trực tiếp theo bản BaiTapLon25K2A.

- Model dùng ObjectId và các schema đã thống nhất. Địa chỉ, giỏ hàng, yêu thích nằm trong User. Các lô tồn kho nằm trong từng variant của Product.
- Ảnh lưu trực tiếp dưới dạng URL; không có model File hoặc bảng tồn kho riêng.
- Thành công trả `code, message, requestId, serverTime, data`. Danh sách phân trang thêm `pageNumber, pageSize, totalElements, totalPages` ở ngoài `data`.
- Lỗi dùng `errorResponse` của DoAnTTDN; `debug` chỉ xuất hiện ngoài môi trường production.
