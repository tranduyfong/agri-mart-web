# Hoàn đơn và báo cáo

Nhân viên mở chi tiết đơn **Hoàn tất** rồi chọn **Hoàn đơn hàng**. Phải ghi lý do; tùy chọn nhập lại kho chỉ dùng sau kiểm tra chất lượng và khi tất cả lô còn hạn. Khi nhập lại, hệ thống cộng về đúng lô/quy cách đã xuất, giữ giá riêng của lô. Gửi trùng không cộng tồn lần nữa.

Hoàn đơn chuyển trạng thái sang `RETURNED`, lưu `return_info` trong Order, chưa đánh dấu đã trả tiền. Sau khi cửa hàng thực trả tiền mặt hoặc chuyển khoản, chọn **Xác nhận đã hoàn tiền**. Chuyển khoản cần ghi mã giao dịch. Đây là ghi nhận đối soát, không tự gọi API chuyển tiền hoặc hoàn tiền VNPay.

Khách hàng xem được trạng thái hoàn đơn/chờ hoàn tiền/đã hoàn tiền. Thông tin giá vốn nhập lại và tài khoản nhân viên chỉ dùng ở nghiệp vụ nội bộ.

## Bộ lọc

Tổng quan, doanh thu, nhập–bán–tồn và thống kê nhà cung cấp mặc định **hôm nay**, theo giờ Việt Nam. Có 3 ngày, 7 ngày, 1 tháng, 1 quý (3 tháng), 1 năm gần nhất và khoảng ngày tùy chọn. Cả ngày đầu và cuối đều được tính. Biểu đồ kỳ dài cộng theo tuần/tháng để dễ đọc.

## Các khoản tiền

- **Tổng tiền nhập:** các phiếu nhập đã ghi nhận trong kỳ. Yêu cầu nhân viên đang chờ admin duyệt chưa được tính.
- **Doanh thu hoàn tất:** tiền sau khuyến mãi/voucher và có phí giao thu của khách, theo ngày giao xong. Đơn được hoàn sau này vẫn giữ doanh thu tại ngày giao ban đầu.
- **Giá trị nhận hoàn:** ghi giảm doanh thu tại ngày nhận hoàn đơn, kể cả khi còn chờ trả tiền.
- **Đã hoàn tiền:** ghi nhận theo ngày nhân viên xác nhận thực trả tiền. Không trừ doanh thu thêm lần thứ hai khi chuyển từ chờ hoàn sang đã hoàn.
- **Giá vốn ròng:** vốn của các lô đã xuất cho đơn hoàn tất trong kỳ, trừ vốn hàng hoàn đã nhập lại trong kỳ. Hoàn nhưng không nhập lại vẫn mất vốn hàng đã xuất.
- **Voucher:** lưu nhóm PRODUCT/SHIPPING trong đơn mới. Đơn cũ dùng nhóm chương trình còn tra được; nếu không xác định được nhóm thì vẫn giữ tổng tiền mã và báo thiếu phân loại. Voucher đã trừ trong doanh thu, không trừ thêm lần nữa.
- **Hết hạn:** phần số lượng hiện còn trong kho của lô chuyển hết hạn trong kỳ, tính theo giá vốn đúng lô. Ngày chuyển hết hạn là ngày kế tiếp HSD, vì vẫn bán được trong ngày HSD. Đây là giá trị phần tồn hiện tại của lô, chưa có sổ tiêu hủy kho theo thời gian.
- **Lợi nhuận ghi nhận:** doanh thu ròng − giá vốn ròng − giá trị tồn hết hạn. Thiếu giá vốn lịch sử sẽ để trống lợi nhuận và cảnh báo, không tự coi vốn bằng 0.

Theo lựa chọn hiện tại, hệ thống chỉ thống kê **phí giao thu của khách**, không có chi phí thực trả cho vận chuyển/vận hành. Con số lợi nhuận được ghi rõ là lợi nhuận theo các khoản đã lưu. Không trừ toàn bộ tiền nhập kho vào lợi nhuận vì phần hàng chưa bán vẫn là tồn kho.

Báo cáo lượng hàng tách riêng kg, túi, gói, bó… Biểu đồ/danh sách bán chạy chọn cùng đơn vị, hỗ trợ cao → thấp/thấp → cao và loại đơn đã hoàn. Lượng xuất bán, lượng nhận hoàn, tồn hiện tại là các cột riêng.

## API bổ sung

- `PATCH /api/staff/orders/:id/status`: từ COMPLETED sang RETURNED, gửi `expected_status`, `note`, `restock`.
- `POST /api/staff/orders/:id/refund`: gửi `confirmed: true`, `method: CASH|BANK_TRANSFER`, `reference`.
- `GET /api/staff/subscribers`: danh sách đang đăng ký, tìm theo email/phân trang; không trả token hủy nhận tin.
- `GET /api/admin/reports/suppliers`: tiền nhập theo nhà cung cấp trong kỳ.
- Các báo cáo nhận `from`, `to` hoặc `period=today|3days|7days|month|quarter|year`.
