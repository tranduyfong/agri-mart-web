# Làm sạch để nhập dữ liệu mới

Từ thư mục gốc `agri-mart-web`, xem trước database và số bản ghi:

```powershell
npm.cmd --prefix back-end run reset:data
```

Lệnh mặc định chỉ đọc. Kiểm tra đúng database, dừng backend bằng `Ctrl+C`, rồi chạy:

```powershell
npm.cmd --prefix back-end run reset:data -- --apply --database TEN_DATABASE
```

Thay `TEN_DATABASE` bằng đúng tên được in ở bước xem trước. Lệnh sử dụng `MONGODB_URL` trong `back-end/.env`; nếu URI không ghi tên database thì kết nối có thể dùng database `test`. Không suy ra tên database từ tên project.

Lệnh áp dụng sẽ:

1. Từ chối nếu cổng backend vẫn đang lắng nghe hoặc database không khớp.
2. Sao lưu toàn bộ bản ghi và định nghĩa index vào `back-end/backups/reset-data-*.json`, dùng Extended JSON để giữ ObjectId và Date. Không ghi được backup thì không xóa.
3. Trong một transaction, xóa mọi bản ghi của các collection dữ liệu, kể cả users, rồi tạo một ADMIN mới đã kích hoạt. Lỗi giữa chừng sẽ hủy transaction.
4. In email `admin@agrimart.local` và mật khẩu ngẫu nhiên mới một lần. Lưu mật khẩu trước khi đóng terminal.

Các collection/index, thư mục uploads, file Excel, mã nguồn và `.env` được giữ. Backend cần được dừng trong suốt quá trình để không phát sinh bản ghi mới giữa xem trước, sao lưu và xóa. Backup có đầy đủ dữ liệu tài khoản cũ và đã được bỏ qua trong Git qua thư mục `backups/`.

Sau khi xóa, khởi động lại backend và đăng nhập quản trị viên mới. Phiên đăng nhập của tài khoản cũ không còn dùng được. Không chạy `seed` nếu không muốn nạp lại sản phẩm/tài khoản demo.

## Nhập file Freso đã có

- `../test-data/freso-san-pham.xlsx`: danh sách tham khảo, nguồn giá, quy cách và các danh mục.
- `../test-data/freso-mau-nhap-hang.xlsx`: 689 dòng theo cấu trúc nhập hàng của hệ thống.
- Tạo nhân viên và cấp quyền Sản phẩm/Nhập kho; tạo nhà cung cấp thực tế trong trang quản trị.
- Tạo các danh mục theo sheet Danh muc hoặc sửa `category_slug` trong file cho đúng danh mục vừa tạo.
- Điền `quantity`, `unit_cost`, `batch_code`, `expiry_date` theo lô thực tế. Không tự coi giá bán công khai là giá vốn hoặc tự suy ra tồn/hạn dùng.
- Nhân viên chọn nhà cung cấp, tải file và kiểm tra/sửa lỗi rồi gửi duyệt. Quản trị viên duyệt để ghi phiếu và cộng kho. Sản phẩm mới vẫn là bản nháp, cần kiểm tra và gửi duyệt trạng thái đăng bán.

## Kiểm tra lệnh làm sạch

```powershell
npm.cmd --prefix back-end run test:reset
```

Kiểm thử dùng MongoDB replica set tạm; không đọc `.env` và không dùng database thật.
