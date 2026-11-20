File `thu-nghiem-mot-sku-nhieu-lo.xlsx` dùng để thử giá bán theo lô và thống kê nhà cung cấp:

- 12 dòng, 6 sản phẩm/SKU; mỗi SKU có hai lô cùng quy cách **Túi 500g**.
- Lô A: 2 túi, giá bán 50.000đ, hạn 30/11/2026; lô B: 5 túi, giá 60.000đ, hạn 03/12/2026.
- Chọn nhà cung cấp khi nhập file, kiểm tra dữ liệu rồi gửi admin duyệt. Sản phẩm mới vẫn ở bản nháp; thêm ảnh và đăng bán để thử phía khách.
- Mua 3 túi của một SKU phải ra **160.000đ tiền hàng**, chưa ưu đãi/phí giao. Cả file nhập **42 túi**, giá trị nhập **1.410.000đ**; thống kê nhà cung cấp chỉ tăng sau duyệt.
- Cột ảnh để trống và vẫn hợp lệ. Nếu danh mục `demo-trai-cay` không có, thay bằng slug danh mục của bạn.
- Tránh nhập lại cùng file nếu không muốn cộng thêm tồn.

Tạo lại file với mã mới và ngày tương đối theo ngày chạy (backend mở sẽ lấy slug danh mục thực tế):

```powershell
python test-data/tao_excel_nhieu_lo.py
```

Kiểm tra bằng parser FE và quy tắc preview backend, không ghi database:

```powershell
node test-data/kiem-tra-file-nhieu-lo.cjs
```

## Dữ liệu công khai từ Freso

Lấy ngày **06/11/2026** từ `https://freso.vn/`, không đăng nhập:

- `freso-san-pham.xlsx`: **589 sản phẩm**, **689 dòng quy cách**; tên, SKU nguồn, nhóm hàng, đơn vị, giá gốc/giá điều chỉnh công khai, link ảnh, link nguồn. Có các sheet `San pham`, `Quy cach`, `Danh muc`, `Huong dan`, `Can kiem tra`.
- `freso-mau-nhap-hang.xlsx`: **689 dòng** đã đổi sang cấu trúc nhập hàng Agri-Mart. SKU/code bắt đầu `FRS-` là mã nội bộ được tạo cho hệ thống, không phải mã gốc Freso.
- Giá là tham khảo của Freso, không phải giá vốn hoặc giá bán đã xác nhận của Agri-Mart. Xem ghi chú giá/VAT trong file.
- **Chưa nhập trực tiếp được:** phải điền `quantity`, `unit_cost`, `batch_code`, `expiry_date` theo lô thực tế. `manufactured_date` không bắt buộc. Không tự tạo tồn kho, giá vốn hoặc hạn sử dụng.
- Backend không chạy khi xuất nên danh mục chưa đối chiếu với DB. Tạo các danh mục theo slug gợi ý `freso-...` ở sheet `Danh muc`, hoặc sửa `category_slug` sang danh mục đã có. Khi nhập phải chọn nhà cung cấp thực tế.
- Mọi link ảnh là URL, không phải ảnh nhúng trong workbook. Link có dấu/khoảng trắng đã mã hóa để mở được. Mỗi dòng có link nguồn bấm để đối chiếu.
- Dữ liệu JSON công khai được lưu ở `freso-source/` để kiểm tra và tạo lại file. Không thay đổi database.

Tạo lại Excel từ JSON đã lấy (không gọi mạng):

```powershell
python test-data/xuat_san_pham_freso.py --offline
node test-data/kiem-tra-file-freso.cjs
```

Lấy một đợt mới vào thư mục khác, sau đó xuất lại Excel:

```powershell
python test-data/xuat_san_pham_freso.py --source-dir test-data/freso-source-moi
```

Thống kê nhóm công khai lúc lấy: rau củ quả **95**, thực phẩm tươi sống **38**, thủy hải sản **46**, đông lạnh **150**, thực phẩm khô **177**, tiện ích bếp **83**. Nhóm Trái cây trả về **0** ở API công khai lúc lấy, không suy diễn từ sitemap cũ.
