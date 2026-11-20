# Agri-Mart · Bộ phác thảo đơn giản — 12/11/2026

**Đây là plugin khác với plugin cập nhật giao diện trước.** Nó chỉ tạo một page mới chứa bộ phác thảo, không cập nhật/ghi đè/di chuyển các thiết kế chi tiết cũ.

File đích: [Agri-Mart](https://www.figma.com/design/AVHxdgKfgepM7o7kBjah5d).

## Nội dung

- **59 cặp màn**: 14 quản trị viên, 25 nhân viên, 20 khách hàng.
- Giữ mã A01–A14, S01–S25, C01–C20 tương ứng bộ chi tiết.
- Desktop **1440px ở hàng trên**, điện thoại **390px ở hàng dưới**, mỗi cặp cùng tâm cột. Ba nhóm vai trò tách riêng.
- Tone xanh rêu đậm, nền xám xanh nhạt, trắng; không gradient, không ảnh thật, không đổ bóng trang trí.
- Chỉ giữ tên vùng, nhãn quan trọng, 2 chỉ số chính, 2–3 dòng minh họa, vị trí ảnh/banner và thao tác chính. Biểu mẫu, bảng, popup, chat có bố cục riêng.
- Chữ là Text; khối/biểu đồ/ảnh phác thảo là vector; nút và ô nhập dùng component instance. Có Auto Layout, biến màu/khoảng cách và text style riêng cho bộ phác thảo.
- Nút popup nằm đè trên góc trái vùng ảnh; biểu mẫu email, giá vốn/niêm yết và HSD vẫn có vị trí để phân biệt đúng chức năng.

## Nhập vào Figma

1. Giải nén gói **agri-mart-phac-thao-don-gian-2026-11-12.zip** vào một thư mục mới.
2. Mở file Agri-Mart cũ trong Figma Desktop, với quyền chỉnh sửa.
3. Chọn **Plugins → Development → Import plugin from manifest**, chọn `manifest.json` của gói này.
4. Chạy **Agri-Mart · Phác thảo đơn giản** rồi bấm **Tạo bộ phác thảo mới**.
5. Plugin tạo page **Agri-Mart / Phác thảo đơn giản / 12-11-2026**. Giữ cửa sổ mở đến khi báo hoàn tất.
6. Chọn **Tải kết quả kiểm tra** để lưu ID page/frame và số layer. Xem các màn mới ở tỷ lệ bình thường để xác nhận font/chữ trước khi dùng trong báo cáo.

Không cần bật npm, backend hay website. Font cần có: **Be Vietnam Pro Regular / SemiBold**. Plugin dò tên style thực tế, kể cả cách viết `Semi Bold`; nếu thiếu font sẽ dừng trước khi tạo page.

Nếu đã có page cùng tên, plugin sẽ dừng để tránh ghi đè; đổi tên page mới trong cửa sổ nếu muốn tạo thêm một bản khác. Nếu lỗi trong lúc dựng, plugin gỡ page và tài nguyên vừa tạo của lần chạy đó; không gỡ tài nguyên cũ.

## Xem trước

Mở **xem-truoc.html** bằng trình duyệt, chọn vai trò/màn hình để xem desktop ở trên và mobile bên dưới. Bản xem trước hoạt động độc lập và có font nhúng. Thư mục `previews` chứa các ảnh mẫu.

Các ảnh này được render từ dữ liệu phác thảo trong trình duyệt, **không phải ảnh xác nhận render sau khi nhập Figma**. Không có ảnh chụp toàn UI được đặt vào layer thiết kế.

## Kiểm tra và giới hạn

- Đã kiểm tra hình học/viewport và chữ của 118 màn trong trình duyệt; không có lỗi tràn chữ.
- 7 kiểm thử mô phỏng Figma API kiểm tra: page mới, giữ thiết kế cũ, đủ cặp, tái sử dụng component, font, rollback và kiểm tra dữ liệu.
- **Chưa ghi trực tiếp lên Figma:** Figma MCP báo hết hạn mức Starter. Cần chạy plugin và kiểm tra page mới trong Figma; chưa khẳng định render native đã được xác nhận.
- Đây là wireframe tĩnh để mô tả bố cục, chưa phải prototype tương tác hoặc các màn đã tích hợp API. Desktop/mobile là hai frame riêng, không tự đổi viewport khi kéo khung.
- Dữ liệu là minh họa, không phải tài khoản hay số liệu kinh doanh thật.

## Tệp chính

`manifest.json`, `code.js`, `ui.html`: plugin chạy offline. `xem-truoc.html`: bản xem trước độc lập. `wireframes.json`: dữ liệu khối gốc. `validation.json` / `source-checks.json`: phạm vi và kết quả kiểm tra nguồn.

Mã dựng gói lưu tại `figma-export/wireframes`: `screens.cjs` khai báo từng màn, `build.cjs` dựng các khối, `code.js` chuyển thành layer Figma. Có thể chạy lại `node build.cjs`, `node capture.cjs`, `node --test code.test.cjs`, `node package.cjs` khi cần chỉnh bộ phác thảo.
