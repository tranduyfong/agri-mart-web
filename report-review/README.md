# Bổ sung báo cáo đồ án Agri-Mart

Đối chiếu ngày **12/11/2026** với bản báo cáo `DATN_CNPM_TranDuyPhong_2221050635_2110.docx` và mã nguồn bốn project tại workspace. Không sửa báo cáo gốc hoặc thay đổi website/database.

- `Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026.docx`: tài liệu Word riêng, chỉ bổ sung các nghiệp vụ thiếu/chưa đặc tả đầy đủ.
- Bản PDF cùng tên: bản xem nhanh đã xuất từ Word để kiểm tra bố cục.
- `so-do/Agri-Mart-so-do-bo-sung.drawio`: 34 trang sơ đồ vector có thể chỉnh sửa bằng diagrams.net.
- `so-do/*.png`: 34 ảnh sơ đồ để chèn riêng vào báo cáo.
- `doi-chieu.json`: danh mục 12 nhóm chênh lệch, 19 đặc tả use case, sơ đồ, kiểm thử và tệp căn cứ.
- `unit-tests.txt`: nhật ký chạy `npm.cmd test` tại backend, 28 ca đạt, 0 ca lỗi. Đây là kiểm thử đơn vị, không thay kiểm thử tích hợp/giao diện/dịch vụ ngoài.

Các mã BS/UC/AD/SQ/CL/ST là nhãn độc lập. Khi ghép vào báo cáo chính, đổi Caption và cập nhật các danh mục bằng Word. Nội dung trong Word có thể chỉnh sửa; sơ đồ được chèn dạng ảnh để giữ bố cục, muốn sửa từng hình/chữ/đường nối thì mở tệp `.drawio`.

Các chức năng đã có đầy đủ như đăng nhập, giỏ hàng, nhập Excel cơ bản và duyệt nhập kho không được viết lại. Các mục mở rộng được ghi rõ là bổ sung chi tiết, không coi toàn bộ chức năng cũ là thiếu.

Mã tái tạo tài liệu lưu tại `report-review/content.py`, `diagrams.py`, `build_report.py`. Thư viện Python được cài riêng tại `.deps`, không thay dependencies của bốn project. Dùng `python -X utf8 report-review/build_report.py` để tạo lại DOCX; `render_word.py` xuất PDF bằng Word độc lập (cần pywin32 và Microsoft Word).
