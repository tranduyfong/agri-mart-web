"""Nội dung bổ sung được đối chiếu với báo cáo gốc và mã nguồn ngày 12/11/2026."""

GAPS = [
    ('G01', 'Quản lý và thống kê nhà cung cấp', 'Thiếu đặc tả chức năng', 'Báo cáo đã định nghĩa suppliers/goodsreceipts trong phần CSDL, nhưng chưa có nhóm use case, activity, sequence quản lý nhà cung cấp.', 'BS01–BS04; UC01; AD01; SQ01'),
    ('G02', 'Xét duyệt thay đổi sản phẩm', 'Có một phần', 'Thêm/sửa sản phẩm đã có bước gửi duyệt; Bảng 2.94 chỉ đặc tả duyệt nhập kho. Còn thiếu tra cứu yêu cầu, duyệt CREATE/UPDATE, từ chối và kiểm tra xung đột dữ liệu.', 'BS05–BS07; UC02; AD02; SQ02'),
    ('G03', 'Nhận hoàn đơn và xác nhận hoàn tiền', 'Thiếu đặc tả chức năng', 'Nhóm quản lý đơn mới mô tả duyệt/hủy; chưa có hoàn toàn bộ đơn đã giao, lựa chọn nhập lại kho và ghi nhận hoàn tiền riêng.', 'BS08–BS09; UC03; AD03–04; SQ03–04'),
    ('G04', 'AI tư vấn và đặt hàng từ gợi ý', 'Có một phần', 'Bảng gửi tin nhắn đã nêu AI tự phản hồi, nhưng chưa đặc tả ngữ cảnh, ngân sách, kiểm tra tồn/giá, thẻ gợi ý và đặt một món/cả nhóm.', 'BS10–BS11; UC04; AD05–06; SQ05–06'),
    ('G05', 'Điều phối hỗ trợ AI–nhân viên', 'Có một phần', 'Đã có gửi/xem tin, ảnh; thiếu tiếp nhận độc quyền, kết thúc hỗ trợ và khách quay lại AI khi chưa có nhân viên tiếp nhận.', 'BS12–BS14; UC04; AD07; SQ07'),
    ('G06', 'Áp dụng mã tại thanh toán', 'Có một phần', 'Đã có quản lý mã ở phía nhân viên; chưa có đặc tả riêng việc khách áp dụng/bỏ mã và máy chủ kiểm tra điều kiện, giới hạn sử dụng.', 'BS15; UC05; AD08; SQ08'),
    ('G07', 'Hủy đăng ký bản tin', 'Thiếu đặc tả chức năng', 'Báo cáo có đăng ký và soạn/gửi bản tin, chưa mô tả khách xác nhận hủy bằng liên kết có token.', 'BS16; UC05; AD09; SQ09'),
    ('G08', 'Báo cáo tài chính và bán chạy mở rộng', 'Có một phần', 'Nhóm báo cáo có xem/lọc/xuất, nhưng chưa làm rõ vốn nhập so với giá vốn bán, các loại voucher, hàng hết hạn, hoàn đơn/hoàn tiền, đơn vị và xếp hạng bán chạy.', 'BS17–BS18; UC06; AD10; SQ10'),
    ('G09', 'Thông báo và số chưa đọc theo thời gian thực', 'Có một phần', 'Chưa có đặc tả riêng sự kiện đơn hàng/chat, phân quyền người nhận, đọc lại API và mốc đánh dấu đã đọc.', 'BS19; UC07; AD12; SQ12'),
    ('G10', 'Một SKU, nhiều lô khác hạn và khác giá', 'Có một phần', 'Đã có lô/stock_allocations trong CSDL, nhưng chưa mô tả đủ FEFO, cộng tiền nhiều lô và giá vốn lịch sử theo phiếu nhập.', 'Quy tắc 4.1; AD11; SQ11; CL01'),
    ('G11', 'Tìm gần đúng và gợi ý tương tự', 'Có cơ sở lý thuyết', 'Đã nêu Levenshtein/Cosine ở Chương 1 và use case tìm kiếm chung. Cần bổ sung cách hiện thực, ngưỡng, đầu ra và giới hạn trên dữ liệu lớn; không cần viết lại use case tìm kiếm.', 'Quy tắc 4.2; kiểm thử KT16–KT17'),
    ('G12', 'Kết quả cài đặt/kiểm thử và nội dung mẫu', 'Chưa hoàn thiện báo cáo', 'Chương 3 còn các câu hướng dẫn mẫu; mục lục còn tên chương mẫu và có chênh số bảng so với nội dung chính. Không phải chức năng mới của phần mềm.', 'Phần 5 và 6 của tài liệu này'),
]

# Mỗi đặc tả giữ cấu trúc hai cột tương tự báo cáo gốc, thêm mã để tiện ghép và truy vết.
SPECS = []
def uc(code, name, actor, pre, steps, alternatives, result, rules, refs, group):
    SPECS.append(dict(code=code, name=name, actor=actor, pre=pre, steps=steps,
                      alternatives=alternatives, result=result, rules=rules, refs=refs, group=group))

uc('BS01', 'Tra cứu nhà cung cấp', 'Quản trị viên',
   'Đã đăng nhập bằng tài khoản ADMIN đang hoạt động.',
   ['Mở chức năng Nhà cung cấp.', 'Hệ thống tải danh sách có phân trang, kèm số phiếu và tổng tiền đã nhập.',
    'Nhập từ khóa theo mã, tên hoặc số điện thoại; có thể chọn kỳ thống kê.', 'Hệ thống trả các nhà cung cấp phù hợp; quản trị viên chọn xem chi tiết.'],
   ['A1: Không có kết quả — hiển thị danh sách rỗng, giữ bộ lọc để thay đổi.', 'A2: Phiên hết hạn/không phải ADMIN — từ chối truy cập.'],
   'Xem được thông tin nhà cung cấp và đi tới chi tiết các SKU đã nhập.',
   'Danh sách chỉ tính tiền từ GoodsReceipt đã ghi nhận, không tính yêu cầu IMPORT đang chờ.',
   ['back-end/src/services/supplier.services.js :: getSuppliers, getSupplier, getSupplierItems', 'back-end/src/routes/admin.routes.js'], 'Nhà cung cấp')

uc('BS02', 'Thêm nhà cung cấp', 'Quản trị viên', 'Có phiên ADMIN hợp lệ; mã nhà cung cấp chưa tồn tại.',
   ['Chọn Thêm nhà cung cấp.', 'Nhập mã, tên và số điện thoại nếu có.', 'Bấm Lưu; máy chủ kiểm tra dữ liệu và chuẩn hóa mã.', 'Hệ thống tạo Supplier rồi tải lại danh sách.'],
   ['A1: Thiếu tên/mã, mã sai định dạng — báo lỗi, giữ dữ liệu nhập.', 'A2: Mã đã tồn tại, kể cả hai lần lưu đồng thời — báo trùng mã và không tạo bản sao.'],
   'Nhà cung cấp mới có thể được chọn khi nhập hàng.',
   'Mã được trim và chuyển thành chữ hoa; số điện thoại không bắt buộc. Chức năng hiện tại là CRU, không có xóa nhà cung cấp.',
   ['back-end/src/services/supplier.services.js :: saveSupplier', 'back-end/src/models/supplier.js'], 'Nhà cung cấp')

uc('BS03', 'Chỉnh sửa nhà cung cấp', 'Quản trị viên', 'Có phiên ADMIN hợp lệ; nhà cung cấp tồn tại.',
   ['Chọn Chỉnh sửa tại nhà cung cấp.', 'Hệ thống điền thông tin hiện có.', 'Sửa mã, tên hoặc số điện thoại rồi Lưu.', 'Máy chủ kiểm tra mã không trùng nhà cung cấp khác và cập nhật tài liệu.'],
   ['A1: ID không hợp lệ hoặc không còn tồn tại — báo không tìm thấy.', 'A2: Mã trùng hoặc dữ liệu sai — không ghi thay đổi.'],
   'Thông tin được cập nhật; các phiếu nhập vẫn tham chiếu cùng supplier_id.',
   'Đổi thông tin liên hệ không thay đổi số lượng và giá trị lịch sử của phiếu nhập.',
   ['back-end/src/services/supplier.services.js :: saveSupplier', 'back-end/src/models/goodsReceipt.js'], 'Nhà cung cấp')

uc('BS04', 'Xem thống kê nhập từ nhà cung cấp', 'Quản trị viên', 'Có phiên ADMIN hợp lệ; có thể có hoặc chưa có phiếu nhập.',
   ['Mở Nhà cung cấp và chọn kỳ: hôm nay, 3/7 ngày, 1 tháng, 1 quý, 1 năm hoặc khoảng tùy chọn.',
    'Máy chủ nhóm phiếu nhập theo nhà cung cấp trong kỳ.', 'Xem biểu đồ tiền nhập, số phiếu và tổng tiền.',
    'Mở chi tiết nhà cung cấp để xem lượng và giá trị theo từng SKU/đơn vị.'],
   ['A1: Chưa có nhập trong kỳ — giá trị bằng 0, không tạo dữ liệu giả.', 'A2: Khoảng ngày không hợp lệ — yêu cầu chọn lại.'],
   'Biết giá trị hàng nhập của từng nguồn cung và chi tiết hàng hóa.',
   'Biểu đồ có lọc kỳ; chi tiết getSupplier/getSupplierItems hiện là lũy kế toàn bộ lịch sử. Đây là giá trị phiếu nhập, chưa phải sổ công nợ/chứng từ thanh toán nhà cung cấp.',
   ['back-end/src/services/supplier.services.js :: receiptTotals, getSupplierReport, getSupplierItems', 'back-end/src/utils/report.util.js :: getReportRange'], 'Nhà cung cấp')

uc('BS05', 'Xem danh sách và chi tiết yêu cầu sản phẩm', 'Nhân viên; Quản trị viên',
   'Đã đăng nhập đúng vai trò; yêu cầu được tạo từ thao tác thêm/sửa/nhập hàng.',
   ['Mở Yêu cầu sản phẩm (nhân viên) hoặc Duyệt sản phẩm (quản trị viên).', 'Chọn loại CREATE/UPDATE/IMPORT, trạng thái và trang dữ liệu.',
    'Máy chủ giới hạn phạm vi yêu cầu theo người xem.', 'Chọn chi tiết để xem dữ liệu trước/sau hoặc các dòng nhập, người gửi, kết quả và lý do xét duyệt.'],
   ['A1: Nhân viên mở ID của người khác — trả không tìm thấy, không lộ nội dung.', 'A2: Không có yêu cầu phù hợp — danh sách rỗng.'],
   'Theo dõi được nội dung và tiến độ xử lý yêu cầu.',
   'ADMIN xem toàn bộ; STAFF chỉ xem yêu cầu do chính mình gửi. API chi tiết không trả payload nội bộ data hoặc đường dẫn tệp tạm.',
   ['back-end/src/services/productChange.services.js :: getChanges, getChange'], 'Xét duyệt sản phẩm')

uc('BS06', 'Duyệt yêu cầu tạo hoặc sửa sản phẩm', 'Quản trị viên',
   'Phiên ADMIN hợp lệ; yêu cầu CREATE/UPDATE còn PENDING; người gửi còn hoạt động và còn quyền phù hợp.',
   ['Mở chi tiết yêu cầu và đối chiếu thông tin trước/sau.', 'Chọn Duyệt thay đổi.', 'Trong transaction, kiểm tra lại trạng thái, người gửi và tính hợp lệ của dữ liệu.',
    'Nếu UPDATE, so sánh nội dung hiện tại với bản before để phát hiện yêu cầu lỗi thời.',
    'Áp dụng tạo/sửa Product; lưu APPROVED, người duyệt, thời điểm và kết quả cùng giao dịch.', 'Trả thông tin mới cho giao diện.'],
   ['A1: Đã được xét duyệt — không áp dụng lại.', 'A2: Người gửi bị khóa/thu hồi quyền — từ chối duyệt.',
    'A3: Sản phẩm đã đổi nội dung hoặc mã bị trùng — báo xung đột; transaction hủy toàn bộ thay đổi.'],
   'Sản phẩm được ghi theo quyết định duyệt; sản phẩm PUBLISHED đủ điều kiện mới được khách nhìn thấy.',
   'Không coi APPROVED đồng nghĩa PUBLISHED. So sánh nội dung không so số lượng tồn, để khách vẫn mua trong lúc chờ duyệt. Duyệt IMPORT đã có trong báo cáo, chỉ dùng chung quy tắc transaction này.',
   ['back-end/src/services/productChange.services.js :: reviewChange, productContent', 'back-end/src/services/product.services.js :: createProduct, updateProduct'], 'Xét duyệt sản phẩm')

uc('BS07', 'Từ chối yêu cầu thay đổi sản phẩm', 'Quản trị viên', 'Yêu cầu CREATE/UPDATE/IMPORT còn PENDING.',
   ['Mở chi tiết yêu cầu.', 'Chọn Từ chối và nhập lý do.', 'Máy chủ kiểm tra yêu cầu còn chờ và lý do không rỗng.',
    'Lưu REJECTED, người xét duyệt, thời điểm và ghi chú; không áp dụng payload lên sản phẩm/kho.'],
   ['A1: Thiếu lý do — yêu cầu nhập lại.', 'A2: Yêu cầu đã được xử lý — từ chối ghi đè.'],
   'Nhân viên nhìn thấy yêu cầu bị từ chối và lý do xử lý.',
   'Yêu cầu REJECTED không trực tiếp mở lại để sửa; nhân viên tạo một yêu cầu phù hợp mới.',
   ['back-end/src/services/productChange.services.js :: reviewChange', 'back-end/src/models/productChange.js'], 'Xét duyệt sản phẩm')

uc('BS08', 'Ghi nhận hoàn toàn bộ đơn hàng', 'Nhân viên có ORDER_MANAGE',
   'Đơn COMPLETED và đã thanh toán; nhân viên đã kiểm tra hàng thực nhận.',
   ['Mở chi tiết đơn Hoàn tất, chọn Hoàn đơn hàng.', 'Nhập lý do; quyết định có nhập lại kho sau kiểm tra chất lượng.',
    'Gửi trạng thái dự kiến COMPLETED và quyết định nhập lại.', 'Máy chủ kiểm tra chuyển trạng thái, số phân bổ và hạn từng lô.',
    'Nếu nhập lại, cộng đúng SKU/lô đã xuất trong transaction.', 'Lưu RETURNED và return_info; thông báo thay đổi đơn hàng.'],
   ['A1: Có lô hết hạn — không cho nhập lại; có thể gửi lại với lựa chọn không nhập lại.',
    'A2: Thiếu dữ liệu phân bổ/biến thể — không cộng kho và hủy transaction.', 'A3: Trạng thái đã đổi hoặc bấm lặp — không hoàn lần hai.'],
   'Đơn được nhận hoàn; tồn chỉ tăng khi có lựa chọn hợp lệ. Khoản cần hoàn tiền được ghi riêng.',
   'Hiện hỗ trợ hoàn toàn bộ đơn, không hoàn một phần. refund_amount = final_amount; thông thường chờ hoàn tiền, ngoại lệ số tiền 0 được hoàn tất ngay.',
   ['back-end/src/services/staffOrder.services.js :: updateStatus', 'back-end/src/models/order.js :: return_info'], 'Hoàn đơn và hoàn tiền')

uc('BS09', 'Xác nhận đã hoàn tiền', 'Nhân viên có ORDER_MANAGE',
   'Đơn RETURNED, payment_status = PAID và refund_status = PENDING; tiền đã thực trả bên ngoài hệ thống.',
   ['Mở đơn đang chờ hoàn tiền.', 'Chọn tiền mặt hoặc chuyển khoản; nhập mã tham chiếu nếu chuyển khoản.',
    'Đánh dấu xác nhận đã thực trả và gửi.', 'Máy chủ cập nhật có điều kiện: REFUNDED, refund_status COMPLETED, thời điểm, người trả và lịch sử.',
    'Hiển thị kết quả cho nhân viên và trạng thái hoàn tiền cho khách.'],
   ['A1: Chưa đánh dấu xác nhận hoặc chuyển khoản thiếu mã — báo lỗi.', 'A2: Đã hoàn tiền/đơn không đúng trạng thái — không ghi nhận thêm lần nữa.'],
   'Có bằng chứng ghi nhận nghiệp vụ hoàn tiền; không cộng kho lần nữa.',
   'Chức năng chỉ ghi nhận đối soát; không tự gọi VNPay để chuyển/hoàn tiền. Không trừ doanh thu thêm lần nữa tại bước này.',
   ['back-end/src/services/staffOrder.services.js :: confirmRefund', 'back-end/REPORTS-AND-RETURNS.md'], 'Hoàn đơn và hoàn tiền')

uc('BS10', 'Tư vấn và gợi ý sản phẩm bằng AI', 'Khách hàng; dịch vụ Gemini',
   'Khách đã đăng nhập; Gemini được cấu hình và bật; hội thoại ở AI_ACTIVE, chưa chờ/được nhân viên tiếp nhận.',
   ['Khách gửi nhu cầu về cửa hàng, món ăn, số người hoặc ngân sách.', 'Hệ thống lưu tin, đánh dấu hàng đợi và lấy khóa xử lý hội thoại.',
    'Đọc tối đa 24 tin gần nhất; chọn tối đa 60 lựa chọn đang bán, đủ bước lượng còn hạn và phù hợp các ràng buộc nhận diện được.',
    'Gửi ngữ cảnh cửa hàng, yêu cầu mua sắm và catalog đã lọc tới Gemini.', 'Kiểm tra ID/số lượng trong phản hồi; đọc lại tồn và giá thật; nếu vượt ngân sách cho AI sửa một lần.',
    'Kiểm tra tin mới/người đang phụ trách trước khi lưu câu trả lời và thẻ gợi ý.'],
   ['A1: Ngoài phạm vi — nhắc phạm vi hỗ trợ cửa hàng.', 'A2: Ngân sách/nhóm món chưa đáp ứng — giải thích và hỏi điều chỉnh, không mặc định chuyển nhân viên.',
    'A3: Gửi ảnh, yêu cầu người thật hoặc cần xử lý đơn — chuyển chờ nhân viên theo phân loại.',
    'A4: Gemini lỗi/quá hạn mức — trả lời tạm thời; giữ lịch sử.', 'A5: Có tin mới/nhân viên đã tiếp nhận — bỏ câu trả lời lỗi thời.'],
   'Khách nhận phản hồi có ngữ cảnh và các lựa chọn còn mua được tại thời điểm kiểm tra.',
   'Đây là tư vấn thực phẩm tham khảo, không chẩn đoán/điều trị hay bảo đảm an toàn theo hồ sơ bệnh án. Hiện getCatalog vẫn đọc toàn bộ sản phẩm PUBLISHED rồi mới chọn 60; chưa phải truy hồi vector ở quy mô triệu bản ghi.',
   ['back-end/src/services/chatAi.services.js :: processRoom, getCatalog, getRecommendations', 'back-end/src/configs/gemini.config.js :: generateReply', 'back-end/src/utils/chatShopping.util.js; foodGuidance.util.js'], 'Hỗ trợ thông minh')

uc('BS11', 'Đặt một món hoặc cả nhóm AI gợi ý', 'Khách hàng', 'Có thẻ gợi ý từ hội thoại; đã đăng nhập.',
   ['Bấm Đặt món này hoặc Đặt cả nhóm trên thẻ gợi ý.', 'Giao diện tạo lựa chọn mua trực tiếp bằng variant_id/số lượng và chuyển đến thanh toán.',
    'Máy chủ tính lại giá FEFO, khuyến mãi và tồn kho; hiển thị địa chỉ/đơn dự kiến.',
    'Khách xác nhận thông tin và đặt; hệ thống tạo đơn PENDING để nhân viên gọi xác nhận.'],
   ['A1: Thẻ gợi ý đã hết hàng/ngừng bán hoặc sai bước lượng — vô hiệu hóa khi đọc lại hoặc báo lỗi ở checkout.',
    'A2: Giá/kho thay đổi sau khi tư vấn — dùng dữ liệu hiện tại; không lấy giá do AI tự đưa ra.'],
   'Khách đi tới quy trình đặt hàng bằng dữ liệu sản phẩm thật, không cần thêm trước vào giỏ.',
   'Bấm gợi ý không tự tạo đơn và không tự thanh toán. VNPay chỉ mở sau khi nhân viên duyệt; đây là bổ sung đầu vào cho luồng mua ngay đã có.',
   ['client-front-end/src/components/chat/ChatRecommendations.tsx', 'client-front-end/src/utils/checkoutSelection.ts', 'back-end/src/services/order.services.js :: getPreview, createCheckout'], 'Hỗ trợ thông minh')

uc('BS12', 'Tiếp nhận hội thoại hỗ trợ', 'Nhân viên có SUPPORT_MANAGE',
   'Hội thoại tồn tại, chưa do nhân viên khác phụ trách.',
   ['Mở Chăm sóc khách hàng và chọn hội thoại.', 'Đọc lịch sử rồi chọn Tiếp nhận.', 'Máy chủ giành quyền bằng cập nhật có điều kiện.',
    'Lưu STAFF_ACTIVE, assigned_staff_id, xóa trạng thái chờ/khóa AI.', 'Nhân viên bắt đầu trả lời; hệ thống gửi sự kiện chat thay đổi.'],
   ['A1: Nhân viên khác nhận trước — trả ROOM_TAKEN, tải lại trạng thái.', 'A2: AI đang tạo câu trả lời — không được lưu phản hồi cũ sau khi hội thoại đã chuyển người phụ trách.'],
   'Chỉ nhân viên đang phụ trách có thể gửi trả lời với vai trò STAFF.',
   'Tiếp nhận không xóa lịch sử. Không mô tả thành mọi nhân viên đều có thể gửi vào mọi hội thoại.',
   ['back-end/src/services/support.services.js :: claimRoom, sendMessage', 'back-end/src/services/chatAi.services.js :: processRoom'], 'Hỗ trợ thông minh')

uc('BS13', 'Kết thúc hỗ trợ', 'Nhân viên đang phụ trách, có SUPPORT_MANAGE', 'Phòng STAFF_ACTIVE và assigned_staff_id trùng nhân viên hiện tại.',
   ['Chọn Kết thúc hỗ trợ trong hội thoại.', 'Máy chủ kiểm tra người đang phụ trách.', 'Chuyển phòng CLOSED và phát thông báo chat:changed.'],
   ['A1: Không phải người phụ trách/phòng đã đổi trạng thái — không cho kết thúc.'],
   'Phiên hỗ trợ đóng; lịch sử được giữ.',
   'Khi khách gửi tin sau đó, hệ thống mở lại AI_ACTIVE và bỏ phân công cũ. AI chỉ tự trả lời nếu đang được cấu hình bật.',
   ['back-end/src/services/support.services.js :: closeRoom, sendMessage'], 'Hỗ trợ thông minh')

uc('BS14', 'Quay lại trợ lý AI khi đang chờ nhân viên', 'Khách hàng', 'Phòng của chính khách, AI_ACTIVE, đang chờ và chưa có assigned_staff_id; AI đang bật.',
   ['Khách chọn tiếp tục với AI.', 'Máy chủ kiểm tra quyền sở hữu và người phụ trách.', 'Xóa waiting_for_staff/handoff_reason, giữ lịch sử.',
    'Khách gửi câu hỏi tiếp theo để AI tiếp tục tư vấn.'],
   ['A1: Đã được nhân viên tiếp nhận — không được giành lại phòng.', 'A2: AI chưa được cấu hình/bị tắt — báo không khả dụng.'],
   'Khách thoát trạng thái chờ mà không mất hội thoại.',
   'resumeAi chỉ bỏ trạng thái chờ; bản thân thao tác này không tự sinh câu trả lời cho tin cũ.',
   ['back-end/src/services/support.services.js :: resumeAi', 'back-end/src/routes/chat.routes.js'], 'Hỗ trợ thông minh')

uc('BS15', 'Áp dụng hoặc bỏ mã giảm giá khi đặt hàng', 'Khách hàng', 'Đã đăng nhập; có lựa chọn mua hợp lệ ở checkout.',
   ['Nhập mã hoặc dùng mã đã sao chép từ trang chủ.', 'Chọn Áp dụng; frontend gọi preview với mã.',
    'Máy chủ kiểm tra thời hạn, phạm vi, ngưỡng đơn, sản phẩm và giới hạn lượt dùng.',
    'Hiển thị tiền giảm và tổng mới; nếu Bỏ mã thì tính lại không có mã.',
    'Khi đặt thật, kiểm tra lại và ghi mã/phạm vi/số tiền vào đơn trong transaction.'],
   ['A1: Mã không tồn tại/hết hạn/hết lượt/chưa đủ ngưỡng — báo lý do, không tự trừ tiền.',
    'A2: Mã còn hợp lệ ở preview nhưng hết lượt lúc đặt — không tạo đơn theo giá đã giảm cũ.'],
   'Tổng tiền và lịch sử mã trong đơn được tính bởi máy chủ.',
   'Mã PRODUCT giảm tiền hàng; SHIPPING giảm tối đa phí giao. Mỗi lựa chọn checkout dùng một mã; khuyến mãi tự động là khoản khác. Sao chép chỉ đưa mã vào clipboard và thông báo thành công, chưa sử dụng lượt mã.',
   ['back-end/src/utils/promotion.util.js', 'back-end/src/services/order.services.js :: getPreview, createCheckout', 'client-front-end/src/containers/checkout/CouponInput.tsx'], 'Ưu đãi và bản tin')

uc('BS16', 'Hủy đăng ký nhận bản tin', 'Người nhận email', 'Có liên kết hủy với token hợp lệ từ bản tin đã nhận; không bắt buộc tài khoản đăng nhập.',
   ['Mở liên kết Hủy đăng ký trong email.', 'GET hiển thị trang xác nhận, chưa thay đổi đăng ký.', 'Chọn Xác nhận hủy; trình duyệt gửi POST.',
    'Máy chủ tìm Subscriber theo token, đặt is_active = false và thông báo thành công.'],
   ['A1: Token sai/không tồn tại — báo không tìm thấy.', 'A2: Đã hủy trước đó — giữ is_active = false; không tạo đăng ký khác.'],
   'Email bị loại khỏi các lần gửi tiếp theo.',
   'Không xóa lịch sử bản tin. GET không hủy để tránh trình quét liên kết tự làm mất đăng ký; gửi bản tin kiểm tra lại trạng thái trước từng email.',
   ['back-end/src/controllers/newsletter.controllers.js :: confirmUnsubscribe, unsubscribe', 'back-end/src/services/newsletter.services.js :: unsubscribe, deliverNewsletter'], 'Ưu đãi và bản tin')

uc('BS17', 'Xem sản phẩm bán chạy và lượng hàng hết hạn', 'Quản trị viên', 'Phiên ADMIN hợp lệ.',
   ['Mở Báo cáo nhập–bán–tồn, chọn kỳ/ngành hàng và đơn vị.', 'Chuyển tab Sản phẩm bán chạy.',
    'Chọn thứ tự bán nhiều đến ít hoặc ngược lại.', 'Máy chủ tính lượng bán còn giữ lại, lượng nhập, nhận hoàn và tồn hết hạn; trả bảng/biểu đồ.'],
   ['A1: Không có bán trong kỳ — không có xếp hạng giả.', 'A2: Dữ liệu cũ thiếu đơn vị/giá vốn — hiển thị cảnh báo tương ứng.'],
   'Xem được mức tiêu thụ và hàng hết hạn theo đúng SKU/đơn vị.',
   'Không cộng kg với túi/bó. Bán chạy loại đơn đã RETURNED; chỉ hàng có lượng bán > 0 vào danh sách. Tồn là tại thời điểm xem, không phải tồn cuối kỳ lịch sử.',
   ['back-end/src/services/adminReport.services.js :: getInventoryReport', 'admin-front-end/src/containers/reports/InventoryReportSection.tsx'], 'Báo cáo mở rộng')

uc('BS18', 'Đối chiếu doanh thu, vốn và lợi nhuận ghi nhận', 'Quản trị viên', 'Phiên ADMIN hợp lệ; dữ liệu giao dịch có thể có hoặc rỗng.',
   ['Mở Báo cáo doanh thu; mặc định hôm nay theo ngày Việt Nam.', 'Chọn kỳ hoặc khoảng ngày.',
    'Máy chủ tổng hợp giao hoàn tất, phiếu nhập, nhận hoàn, xác nhận trả tiền, voucher và lô hết hạn theo mốc riêng.',
    'Xem nhóm doanh thu/lợi nhuận, các bảng khoản mục và biểu đồ cột theo thời gian.', 'Kiểm tra cảnh báo chất lượng dữ liệu trước khi diễn giải lợi nhuận.'],
   ['A1: Thiếu giá vốn lịch sử/giá vốn thu hồi/giá vốn hàng hết hạn — lợi nhuận liên quan để null và cảnh báo.',
    'A2: Khoảng ngày sai — yêu cầu chọn lại.'],
   'Có bảng đối chiếu theo các khoản thực sự đã lưu trong hệ thống.',
   'Không lấy toàn bộ tiền nhập làm giá vốn bán; không trừ voucher hai lần; hoàn tiền không trừ doanh thu lại sau nhận hoàn. Chỉ có phí giao thu của khách, chưa có chi phí vận chuyển/vận hành thực trả.',
   ['back-end/src/utils/revenueReport.util.js :: buildRevenueReport', 'back-end/src/utils/report.util.js', 'back-end/REPORTS-AND-RETURNS.md'], 'Báo cáo mở rộng')

uc('BS19', 'Nhận thông báo thay đổi và đánh dấu tin đã đọc', 'Khách hàng; Nhân viên theo quyền',
   'Phiên hợp lệ, tài khoản ACTIVE và kết nối Socket.IO được xác thực.',
   ['Kết nối Socket.IO bằng JWT; máy chủ kiểm tra tài khoản/quyền hiện tại.', 'Sau khi lưu đơn hoặc chat thành công, máy chủ phát sự kiện đúng nhóm người nhận.',
    'Frontend đọc lại summary và dữ liệu bằng REST API có xác thực; cập nhật huy hiệu đỏ.',
    'Khi xem tin, gửi through_id của tin cuối đã hiển thị.', 'Máy chủ thêm người xem vào read_by cho các tin đến không vượt mốc đó; trả số chưa đọc mới.'],
   ['A1: Mất kết nối — dữ liệu vẫn ở DB; khi kết nối/tải lại giao diện đọc lại API.', 'A2: Token/role/quyền bị thu hồi — ngắt hoặc từ chối kết nối.',
    'A3: Có tin mới sau through_id — tin mới vẫn chưa đọc.'],
   'Số đơn PENDING và số tin đến chưa đọc cập nhật đúng phạm vi người dùng.',
   'orders:changed gửi cho người có ORDER_MANAGE; chat:changed cho chủ hội thoại hoặc người có SUPPORT_MANAGE. Không mô tả thông báo đơn hàng của khách là push Socket: trang kết quả khách hiện đọc lại theo polling.',
   ['back-end/src/configs/socket.config.js', 'back-end/src/utils/orderEvents.util.js; chatEvents.util.js', 'back-end/src/services/support.services.js :: markRead, getSummary'], 'Thông báo')

TESTS = [
 ('KT01','Nhà cung cấp: tạo mã abc rồi tạo ABC','Lần hai bị chặn trùng mã; không phát sinh Supplier thứ hai.','supplier.cases.js'),
 ('KT02','STAFF xem yêu cầu của STAFF khác','Không trả dữ liệu yêu cầu; ADMIN vẫn xem được.','staff.integration.js / admin.integration.js'),
 ('KT03','Duyệt CREATE/UPDATE hai lần','Chỉ một lần áp dụng; lần sau báo đã xử lý.','staff.integration.js'),
 ('KT04','UPDATE có before khác nội dung hiện tại','Báo PRODUCT_CHANGE_STALE; Product và ProductChange không bị ghi dở.','staff.integration.js'),
 ('KT05','Từ chối nhưng bỏ trống lý do','Không chuyển REJECTED; nhập lý do hợp lệ mới được xử lý.','staff.integration.js'),
 ('KT06','Đơn COMPLETED hoàn có nhập lại, sau đó gửi lặp','Cộng đúng SKU/lô một lần, RETURNED; không tự ghi đã trả tiền.','returnsAndReports.cases.js'),
 ('KT07','Hàng hoàn có lô hết hạn, chọn nhập lại','Chặn nhập lại; không cập nhật một phần; có thể nhận hoàn không nhập lại.','returnsAndReports.cases.js'),
 ('KT08','Xác nhận chuyển khoản thiếu mã hoặc gửi hoàn tiền lặp','Thiếu mã bị chặn; một đơn chỉ chuyển REFUNDED một lần.','returnsAndReports.cases.js'),
 ('KT09','Một SKU: lô A còn 2 túi giá 50.000đ, lô B 3 túi giá 60.000đ; mua 3 túi','Ưu tiên A trước B theo HSD; thành tiền 160.000đ trước giảm; lưu 2 phân bổ.','lotPricing.test.js / lotPricing.cases.js'),
 ('KT10','AI trả ID không tồn tại, quá kho hoặc sai bước lượng','Không tạo thẻ mua được cho dữ liệu sai; giá/tồn kiểm tra lại.','ai.integration.js / chat.cases.js'),
 ('KT11','Ngân sách không đủ hoặc nhóm món chưa đủ','Hỏi điều chỉnh, không tự chuyển nhân viên chỉ vì khó cân đối.','chatShopping.test.js / ai.integration.js'),
 ('KT12','Hai nhân viên đồng thời tiếp nhận; AI đang trả lời','Chỉ một người giữ phòng; không lưu câu AI sau khi nhân viên đã nhận.','chat.cases.js'),
 ('KT13','Tin mới đến sau mốc through_id','Chỉ đánh dấu đến mốc đã xem; tin mới giữ dot đỏ.','chat.cases.js'),
 ('KT14','Mở GET hủy bản tin rồi mới POST xác nhận','GET không đổi is_active; POST token hợp lệ mới tắt đăng ký.','staff.integration.js; bổ sung ca giao diện nếu cần'),
 ('KT15','Voucher hết lượt ở giữa preview và checkout','Checkout kiểm tra lại, không nhận số tiền frontend tự gửi.','promotion.test.js / staff.integration.js'),
 ('KT16','Gõ sai tên gần đúng và kiểm tra suggestion','Kết quả có từ gợi ý đúng; từ ngắn tuân thủ ngưỡng sửa.','algorithms.test.js'),
 ('KT17','Cosine: sản phẩm gốc, sản phẩm tương tự và văn bản rỗng','Không tự gợi ý chính nó; vector rỗng cho 0; điểm và thứ tự đúng.','algorithms.test.js'),
 ('KT18','Đơn giao kỳ 1, nhận hoàn kỳ 2, trả tiền kỳ 3','Doanh thu ghi ở kỳ 1; nhận hoàn giảm kỳ 2; tiền thực trả ở kỳ 3, không giảm trùng.','revenueSummary.test.js'),
 ('KT19','Thiếu giá vốn lịch sử hoặc tồn hết hạn thiếu vốn','Cảnh báo chất lượng; không tự coi vốn bằng 0 hay khẳng định lợi nhuận.','reports.test.js / revenueSummary.test.js'),
 ('KT20','Bán chạy có kg và gói, có đơn RETURNED','Tách đơn vị; loại đơn hoàn khỏi lượng bán giữ lại; đổi được thứ tự.','admin.integration.js'),
]

SOURCES = [
 ('Nhà cung cấp', 'back-end/src/services/supplier.services.js', 'Tra cứu, CRU, tổng phiếu và giá trị nhập; chi tiết theo SKU/đơn vị.'),
 ('Xét duyệt', 'back-end/src/services/productChange.services.js', 'submitProduct/submitImport; getChanges/getChange; reviewChange.'),
 ('Nhập hàng', 'back-end/src/services/inventory.services.js; product.services.js', 'Preview, kiểm tra từng dòng, link ảnh tùy chọn; tạo phiếu khi duyệt.'),
 ('Lô và giá', 'back-end/src/utils/productStock.util.js; report.util.js', 'FEFO, tổng tiền nhiều lô, nguồn giá vốn từ phiếu nhập.'),
 ('Đơn và thanh toán', 'back-end/src/services/order.services.js; staffOrder.services.js', 'Đặt PENDING, nhân viên duyệt mới mở VNPay; RETURNED và xác nhận hoàn tiền.'),
 ('AI', 'back-end/src/services/chatAi.services.js; configs/gemini.config.js', 'Giới hạn catalog/ngữ cảnh, gọi mô hình, kiểm tra lại kho/giá, điều phối hàng đợi.'),
 ('Hội thoại', 'back-end/src/services/support.services.js; models/chatMessage.js', 'Nhận phòng, gửi tin, trạng thái AI, read_by và recommendations.'),
 ('Socket', 'back-end/src/configs/socket.config.js; utils/orderEvents.util.js; utils/chatEvents.util.js', 'Kiểm tra quyền khi kết nối và trước khi phát sự kiện.'),
 ('Mã ưu đãi', 'back-end/src/utils/promotion.util.js; services/order.services.js', 'Nhóm PRODUCT/SHIPPING, điều kiện dùng mã và lưu trong đơn.'),
 ('Bản tin', 'back-end/src/services/newsletter.services.js; controllers/newsletter.controllers.js', 'Danh sách đang đăng ký, token hủy, gửi tuần tự và lưu kết quả.'),
 ('Báo cáo', 'back-end/src/services/adminReport.services.js; utils/revenueReport.util.js', 'Dữ liệu thu/nhập/hoàn/hết hạn; nhập–bán–tồn, bán chạy, cảnh báo.'),
 ('Thuật toán', 'back-end/src/utils/levenshtein.util.js; utils/recommendation.util.js', 'Khoảng cách chuỗi, từ gợi ý, vector đặc trưng có trọng số và Cosine.'),
]
