# Cập nhật Figma Agri-Mart — bản v2, 06/11/2026

Bản v2 sửa lỗi `Property "fills" failed validation: Too big ... color.b`: màu OKLCH/OKLab của Tailwind được chuyển sang sRGB bằng trình duyệt; toàn bộ màu chữ, nền, viền, gradient và SVG được kiểm tra trước khi dựng layer. Gói cũ không có bản sửa này.

File đích: [Agri-Mart · Máy tính và điện thoại](https://www.figma.com/design/AVHxdgKfgepM7o7kBjah5d).

Gói này thay nội dung của các frame cũ và bổ sung những màn hiện chưa có. Vẫn chia ba nhóm Quản trị viên, Nhân viên, Khách hàng; máy tính 1440px ở hàng trên, điện thoại 390px ở hàng dưới, cùng một cột cho mỗi cặp.

**Chưa ghi trực tiếp vào Figma:** công cụ Figma MCP đã báo hết hạn mức Starter khi kiểm tra file. Đây là gói đã chuẩn bị để chạy trong Figma Desktop; ảnh `screens/*.png` là ảnh website nguồn, không phải ảnh xác nhận thiết kế sau khi nhập.

## Áp dụng vào file cũ

1. Giải nén `agri-mart-figma-cap-nhat-2026-11-06-v2.zip` vào thư mục mới.
2. Mở file Agri-Mart bằng Figma Desktop, với quyền chỉnh sửa.
3. Chọn **Plugins → Development → Import plugin from manifest** và chọn `manifest.json` trong thư mục vừa giải nén.
4. Chạy **Agri-Mart · Cập nhật giao diện v2**. Cửa sổ phải có chữ **Đồng bộ giao diện v2**. Bấm **Cập nhật các cặp màn hình**, giữ plugin mở đến khi báo hoàn tất.
5. Bấm **Tải kết quả kiểm tra** để lưu ID, kích thước, số lớp và vị trí bản sao lưu.

Không cần chạy npm, backend hoặc website. Font dùng là **Be Vietnam Pro**. Plugin kiểm tra font trước khi thay nội dung; nếu thiếu, hãy cài font và mở lại Figma Desktop.

## Những phần được cập nhật

- Logo, font, màu, menu hiện tại của cả ba ứng dụng.
- Báo cáo doanh thu/tổng quan theo bố cục tổng hợp mới, biểu đồ lớn ở giữa.
- Báo cáo nhập–tồn có bảng theo đơn vị, hai tab và bộ lọc bán chạy.
- Quản lý nhà cung cấp, thêm/sửa tài khoản, email và phân quyền nhân viên.
- Nhập hàng có nhà cung cấp bắt buộc, HSD, giá vốn/giá niêm yết cạnh nhau và chỉnh sửa từng dòng.
- Đơn chờ xác nhận, thanh toán sau xác nhận, hoàn đơn, tùy chọn nhập lại và xác nhận đã hoàn tiền.
- Chat của nhân viên/khách hàng, ảnh và thẻ gợi ý sản phẩm.
- Khuyến mãi, coupon có nút sao chép và popup ảnh có nút đóng.
- Các trang cửa hàng, sản phẩm, giỏ hàng, thanh toán và tài khoản ở đúng bố cục máy tính/điện thoại.

Dữ liệu dùng để dựng hình là dữ liệu mẫu trong MongoDB tạm riêng; không lấy hồ sơ khách thật hoặc dùng Atlas. Một số trạng thái hoàn đơn/popup được đặt bằng dữ liệu mẫu của bộ dựng hình. SMTP và AI thật đều bị tắt.

## Khả năng chỉnh sửa và khôi phục

Chữ là Text; icon/đồ thị là vector, nhãn biểu đồ là Text; ảnh sản phẩm/banner/logo là ảnh nội dung riêng. Không dùng ảnh chụp toàn màn hình làm lớp thiết kế. Các nút, ảnh và icon lặp lại dùng component; màu và kiểu chữ dùng biến/style cục bộ. Các hàng/cột flex phù hợp được chuyển sang Auto Layout. Mỗi viewport vẫn có frame riêng, không có nghĩa thiết kế tự chuyển giữa desktop/mobile bằng cách kéo rộng frame.

Plugin dựng đầy đủ bản mới trước khi thay frame cũ. Nội dung cũ chuyển vào section ẩn **Agri-Mart / Sao lưu trước cập nhật / ...**. ID frame đã có được giữ; chạy lại tìm lại các frame mới theo mã để tránh tạo trùng. Có thể Undo sau khi chạy hoặc mở section sao lưu trong Layers để lấy lại nội dung trước đó.

Gói có `source-checks.json` chứa kiểm tra website nguồn. Kết quả render thực tế trong Figma cần được xem sau khi chạy plugin; không dùng dữ liệu nguồn để khẳng định đã kiểm tra canvas Figma.

## Dựng lại gói

`serve.cjs` chạy MongoDB tạm cùng ba ứng dụng đã build; `capture.cjs` đo layer từ trình duyệt. Hai script này chỉ dành cho việc chuẩn bị nguồn, không cần chạy khi nhập Figma. `runtime.json` chứa token thử nghiệm và được bỏ qua trong Git/gói chia sẻ.

Chạy `node build.cjs` để đóng dữ liệu vào `ui.html`; `node --test code.test.cjs` để kiểm tra cơ chế giữ ID, sao lưu, khôi phục và bố trí cặp màn hình.
