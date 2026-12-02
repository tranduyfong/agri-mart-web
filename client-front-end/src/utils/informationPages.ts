import { ROUTES } from './constants';

export interface InformationSection {
  id: string;
  title: string;
  paragraphs?: string[];
  points?: string[];
  link?: { label: string; path: string };
}

export interface InformationContent {
  path: string;
  title: string;
  description: string;
  highlights: string[];
  sections: InformationSection[];
}

// Nội dung chỉ mô tả quy trình đang có; phí, giá và ưu đãi lấy từ đơn hàng thực tế.
export const INFORMATION_PAGES: InformationContent[] = [
  {
    path: ROUTES.SHOPPING_GUIDE,
    title: 'Hướng dẫn mua hàng',
    description: 'Từ chọn món đến nhận hàng, cùng Chợ Gần Nhà chuẩn bị một giỏ thực phẩm phù hợp với bạn.',
    highlights: ['Chọn đúng quy cách', 'Xác nhận trước thanh toán', 'Theo dõi đơn trực tuyến'],
    sections: [
      { id: 'choose', title: '1. Tìm và chọn sản phẩm', paragraphs: ['Vào Cửa hàng, tìm theo tên sản phẩm hoặc lọc theo danh mục. Bạn có thể sắp xếp theo giá, sản phẩm mới nhất hoặc bán chạy để lựa chọn dễ hơn.'], points: ['Mở chi tiết để xem hình ảnh, mô tả, quy cách bán và tình trạng còn hàng.', 'Chọn đúng quy cách như kg, bó, khay hoặc túi; điều chỉnh số lượng theo bước bán hiển thị.'], link: { label: 'Khám phá cửa hàng', path: ROUTES.SHOP } },
      { id: 'basket', title: '2. Thêm vào giỏ hoặc mua ngay', paragraphs: ['Chọn Thêm vào giỏ nếu muốn tiếp tục mua sắm. Khi sẵn sàng, mở giỏ hàng và chọn những sản phẩm cần thanh toán.', 'Chọn Mua ngay để đi thẳng tới màn hình thanh toán với sản phẩm và số lượng đã chọn. Những món đang có trong giỏ vẫn được giữ lại.'] },
      { id: 'delivery', title: '3. Kiểm tra thông tin nhận hàng', paragraphs: ['Đăng nhập để đặt hàng. Địa chỉ mặc định sẽ được điền sẵn; bạn có thể chọn một địa chỉ khác đã lưu hoặc bổ sung thông tin nhận hàng.'], points: ['Kiểm tra tên người nhận, số điện thoại, tỉnh/thành phố, phường/xã và địa chỉ chi tiết.', 'Nhập mã giảm giá nếu có, sau đó kiểm tra tiền hàng, phí giao, số tiền giảm và tổng thanh toán.', 'Chọn COD hoặc VNPay, đọc lại thông tin rồi xác nhận đặt hàng.'], link: { label: 'Quản lý sổ địa chỉ', path: ROUTES.ACCOUNT_ADDRESSES } },
      { id: 'confirm', title: '4. Chờ cửa hàng xác nhận', paragraphs: ['Đơn mới được ghi nhận ở trạng thái Chờ xác nhận. Nhân viên kiểm tra hàng và gọi điện xác nhận thông tin với bạn.', 'Với VNPay, bạn chỉ tiếp tục thanh toán sau khi nhân viên xác nhận đơn. Mở chi tiết đơn để thực hiện thanh toán trong thời hạn được hiển thị.'] },
      { id: 'receive', title: '5. Theo dõi và nhận hàng', paragraphs: ['Mở Theo dõi đơn hàng để xem trạng thái xử lý, thông tin thanh toán và chi tiết sản phẩm. Khi nhận hàng, kiểm tra số lượng, bao bì và tình trạng thực phẩm.', 'Nếu cần hỗ trợ, mở bong bóng trò chuyện ở góc màn hình và cung cấp mã đơn hàng.'], link: { label: 'Theo dõi đơn hàng', path: ROUTES.ORDERS } },
    ],
  },
  {
    path: ROUTES.SALES_POLICY,
    title: 'Chính sách bán hàng',
    description: 'Thông tin rõ ràng về sản phẩm, giá bán và cách đơn hàng của bạn được tiếp nhận tại Chợ Gần Nhà.',
    highlights: ['Giá theo quy cách bán', 'Kiểm tra hàng trước xác nhận', 'Tổng tiền rõ ràng'],
    sections: [
      { id: 'products', title: 'Thông tin sản phẩm', paragraphs: ['Mỗi sản phẩm có tên, hình ảnh, mô tả và các quy cách bán để bạn tham khảo trước khi mua. Hình ảnh mang tính minh họa; kích thước, màu sắc thực phẩm tự nhiên có thể khác nhau giữa các đợt hàng.', 'Hãy kiểm tra đơn vị bán và số lượng đã chọn. Sản phẩm hết hàng hoặc ngừng bán có thể không còn đặt mua được.'] },
      { id: 'prices', title: 'Giá bán và hàng theo lô', paragraphs: ['Giá được hiển thị theo quy cách bạn chọn. Một quy cách có thể có nhiều lô với hạn sử dụng và giá bán khác nhau; cửa hàng ưu tiên xuất lô còn hạn gần hết trước.', 'Nếu đơn lấy từ nhiều lô khác giá, tiền hàng được tính theo số lượng thực tế của từng lô. Bạn có thể kiểm tra chi tiết giá trước khi xác nhận đặt. Giá và tồn kho được kiểm tra lại ở bước thanh toán.'] },
      { id: 'order', title: 'Tiếp nhận và xác nhận đơn', paragraphs: ['Gửi đơn hàng là bước đề nghị mua hàng. Nhân viên sẽ kiểm tra tình trạng hàng và xác nhận với bạn trước khi tiếp tục xử lý.', 'Nếu sản phẩm không còn đủ hoặc thông tin giao hàng chưa phù hợp, cửa hàng trao đổi với bạn về phương án xử lý. Bạn có thể xem kết quả xác nhận và trạng thái đơn trong tài khoản.'], link: { label: 'Xem hướng dẫn đặt hàng', path: ROUTES.SHOPPING_GUIDE } },
      { id: 'offers', title: 'Khuyến mãi và mã giảm giá', paragraphs: ['Mỗi chương trình có thời gian và điều kiện áp dụng riêng. Mã giảm tiền hàng và mã giảm phí giao hàng được thể hiện theo đúng phạm vi ưu đãi.', 'Nhập mã tại bước thanh toán và bấm áp dụng để biết kết quả. Tổng tiền sau khi áp dụng là số tiền bạn cần kiểm tra trước khi đặt; không mặc định mọi chương trình được cộng dồn.'], link: { label: 'Xem ưu đãi đang diễn ra', path: ROUTES.OFFERS } },
      { id: 'changes', title: 'Thay đổi thông tin hoặc cần hỗ trợ', paragraphs: ['Nếu phát hiện sai địa chỉ, số điện thoại hoặc lựa chọn sản phẩm, hãy nhắn cho nhân viên sớm kèm mã đơn. Khả năng điều chỉnh phụ thuộc vào tiến độ xử lý đơn.', 'Đối với hàng đã giao có vấn đề, bạn có thể gửi ảnh và nội dung phản ánh trong hội thoại để cửa hàng kiểm tra.'], link: { label: 'Tìm hiểu đổi trả và hoàn tiền', path: ROUTES.RETURN_POLICY } },
    ],
  },
  {
    path: ROUTES.PAYMENT_POLICY,
    title: 'Chính sách thanh toán',
    description: 'Chọn cách thanh toán phù hợp, kiểm tra tổng tiền và theo dõi kết quả ngay trong đơn hàng của bạn.',
    highlights: ['COD khi nhận hàng', 'Thanh toán qua VNPay', 'Theo dõi trạng thái tiền'],
    sections: [
      { id: 'total', title: 'Kiểm tra số tiền cần thanh toán', paragraphs: ['Màn hình thanh toán hiển thị tiền hàng, ưu đãi, mã giảm giá và phí giao hàng. Kiểm tra tổng cuối cùng cùng thông tin nhận hàng trước khi xác nhận đặt.'] },
      { id: 'cod', title: 'Thanh toán khi nhận hàng — COD', paragraphs: ['Sau khi cửa hàng xác nhận và giao đơn, bạn thanh toán số tiền cần thu khi nhận hàng. Đối chiếu số tiền với thông tin đơn đã đặt.', 'Trạng thái đã thanh toán được cập nhật khi nhân viên xác nhận giao hàng và thu tiền.'] },
      { id: 'vnpay', title: 'Thanh toán trực tuyến qua VNPay', points: ['Đặt đơn với phương thức VNPay và chờ nhân viên xác nhận.', 'Khi đơn đã được xác nhận, mở chi tiết đơn và chọn tiếp tục thanh toán.', 'Website chuyển bạn tới trang thanh toán VNPay để thực hiện các bước được hướng dẫn.', 'Sau khi quay lại Chợ Gần Nhà, kiểm tra kết quả thanh toán và trạng thái đơn.'], paragraphs: ['Thời hạn thanh toán được hiển thị tại đơn hàng. Nếu hết thời hạn hoặc đơn đã hủy, không tiếp tục dùng liên kết thanh toán cũ.'], link: { label: 'Mở danh sách đơn hàng', path: ROUTES.ORDERS } },
      { id: 'pending', title: 'Giao dịch chưa có kết quả rõ ràng', paragraphs: ['Nếu tài khoản đã bị trừ tiền nhưng đơn chưa cập nhật, mở lại chi tiết đơn để kiểm tra thanh toán. Hạn chế thanh toán lại ngay khi chưa xác định kết quả giao dịch trước.', 'Gửi nhân viên mã đơn, thời điểm giao dịch và ảnh kết quả thanh toán đã che thông tin nhạy cảm để hỗ trợ đối chiếu.'] },
      { id: 'safety', title: 'Bảo vệ thông tin thanh toán', points: ['Chỉ nhập thông tin ngân hàng trên trang thanh toán của cổng VNPay sau khi kiểm tra địa chỉ trang.', 'Không gửi mật khẩu ngân hàng, mã OTP hoặc thông tin thẻ đầy đủ trong hội thoại.', 'Chợ Gần Nhà không yêu cầu bạn cung cấp OTP ngân hàng cho nhân viên để xác nhận đơn.'], link: { label: 'Xem chính sách bảo mật', path: ROUTES.PRIVACY_POLICY } },
    ],
  },
  {
    path: ROUTES.SHIPPING_POLICY,
    title: 'Chính sách giao nhận',
    description: 'Cùng kiểm tra địa chỉ, phí giao và tình trạng thực phẩm để mỗi lần nhận hàng thuận tiện hơn.',
    highlights: ['Địa chỉ rõ ràng', 'Phí hiển thị trước khi đặt', 'Kiểm tra khi nhận'],
    sections: [
      { id: 'address', title: 'Địa chỉ và phạm vi giao hàng', paragraphs: ['Bạn cần cung cấp địa chỉ cụ thể gồm tỉnh/thành phố, phường/xã và số nhà, đường hoặc thôn/ấp. Địa chỉ mặc định có thể được lưu trong sổ địa chỉ để dùng cho lần mua sau.', 'Khả năng giao đến địa chỉ của bạn được nhân viên kiểm tra khi xác nhận đơn. Việc chọn được tỉnh/xã trên website không tự đồng nghĩa khu vực đó đã được hỗ trợ giao hàng.'], link: { label: 'Kiểm tra địa chỉ đã lưu', path: ROUTES.ACCOUNT_ADDRESSES } },
      { id: 'fee', title: 'Phí giao hàng', paragraphs: ['Phí giao và phần ưu đãi vận chuyển được thể hiện ở bước thanh toán trước khi bạn đặt hàng. Mã giảm phí giao chỉ áp dụng khi đơn đáp ứng điều kiện của chương trình.', 'Nếu địa chỉ hoặc phương án giao cần thay đổi, nhân viên sẽ trao đổi lại với bạn. Không mặc định mọi đơn đều được miễn phí vận chuyển.'] },
      { id: 'time', title: 'Thời gian giao dự kiến', paragraphs: ['Nhân viên trao đổi thời gian dự kiến khi xác nhận đơn, dựa trên địa chỉ, thời điểm đặt và tình trạng hàng. Website hiện không cung cấp một thời gian giao cố định cho mọi đơn.', 'Thời tiết, giao thông hoặc việc chưa liên lạc được với người nhận có thể ảnh hưởng tới lịch giao. Vui lòng giữ số điện thoại có thể liên hệ.'] },
      { id: 'tracking', title: 'Theo dõi tiến độ', paragraphs: ['Bạn có thể xem đơn đang chờ xác nhận, đã xác nhận/chuẩn bị, đang giao, hoàn tất hoặc đã hủy trong mục Theo dõi đơn hàng.', 'Thông tin thể hiện các bước xử lý của cửa hàng, không phải vị trí GPS trực tiếp của người giao hàng.'], link: { label: 'Theo dõi đơn của tôi', path: ROUTES.ORDERS } },
      { id: 'inspection', title: 'Kiểm tra lúc nhận hàng', points: ['Đối chiếu sản phẩm, quy cách và số lượng với đơn hàng.', 'Kiểm tra bao bì, nhãn, hạn sử dụng và tình trạng thực phẩm.', 'Nếu phát hiện giao thiếu, sai hàng hoặc hư hỏng, chụp ảnh và phản ánh sớm với cửa hàng.', 'Sau khi nhận, bảo quản theo hướng dẫn trên sản phẩm, đặc biệt với thực phẩm cần giữ lạnh.'], link: { label: 'Quy trình đổi trả', path: ROUTES.RETURN_POLICY } },
    ],
  },
  {
    path: ROUTES.RETURN_POLICY,
    title: 'Đổi trả & hoàn tiền',
    description: 'Có vấn đề với hàng đã nhận? Chợ Gần Nhà sẽ cùng bạn kiểm tra thông tin và thống nhất cách xử lý.',
    highlights: ['Gửi mã đơn và hình ảnh', 'Kiểm tra tình trạng hàng', 'Theo dõi việc hoàn tiền'],
    sections: [
      { id: 'cases', title: 'Những trường hợp cần phản ánh', points: ['Nhận sai sản phẩm, sai quy cách hoặc thiếu số lượng so với đơn.', 'Bao bì bị rách, có dấu hiệu hư hỏng hoặc thực phẩm có tình trạng bất thường khi nhận.', 'Sản phẩm có thông tin hoặc hạn sử dụng không phù hợp với hàng được giao.'], paragraphs: ['Vui lòng kiểm tra khi nhận và thông báo sớm ngay khi phát hiện, đặc biệt với thực phẩm tươi sống. Nếu có vấn đề an toàn thực phẩm, tạm ngừng sử dụng sản phẩm và giữ lại thông tin để cửa hàng kiểm tra.'] },
      { id: 'request', title: 'Cách gửi yêu cầu hỗ trợ', points: ['Mở hội thoại ở góc màn hình, chọn Gặp nhân viên nếu cần trao đổi trực tiếp.', 'Cung cấp mã đơn, tên sản phẩm và mô tả vấn đề.', 'Gửi ảnh sản phẩm, bao bì, nhãn hoặc kết quả giao nhận có liên quan.', 'Giữ lại sản phẩm và bao bì nếu có thể, theo điều kiện bảo quản phù hợp, trong lúc chờ hướng dẫn.'], paragraphs: ['Ảnh giúp việc đối chiếu rõ hơn; nếu không có ảnh, bạn vẫn có thể trình bày thông tin để nhân viên tiếp nhận.'], link: { label: 'Tìm mã đơn hàng', path: ROUTES.ORDERS } },
      { id: 'review', title: 'Kiểm tra và thống nhất phương án', paragraphs: ['Nhân viên đối chiếu đơn, thời điểm giao và tình trạng hàng để trao đổi phương án phù hợp. Điều kiện tiếp nhận, cách thu hồi hoặc đổi hàng và chi phí liên quan được làm rõ với bạn trước khi thực hiện.', 'Với thực phẩm tươi sống, hàng đã mở hoặc có yêu cầu bảo quản riêng, cách xử lý phụ thuộc vào tình trạng thực tế và nguyên nhân phát sinh.'] },
      { id: 'refund', title: 'Ghi nhận hoàn đơn và hoàn tiền', paragraphs: ['Nhận hoàn hàng và xác nhận hoàn tiền là hai bước riêng. Đơn đã chuyển sang trạng thái Hoàn đơn không có nghĩa tiền đã được trả về ngay.', 'Nhân viên thống nhất số tiền và phương thức hoàn phù hợp, sau đó cập nhật kết quả khi đã thực hiện. Hệ thống hiện ghi nhận hoàn bằng tiền mặt hoặc chuyển khoản; không mặc định VNPay tự động hoàn ngay.', 'Thời gian thực nhận được trao đổi theo trường hợp và phương thức hoàn. Bạn có thể kiểm tra thông tin hoàn tiền ở chi tiết đơn.'] },
      { id: 'change', title: 'Muốn thay đổi đơn trước khi nhận?', paragraphs: ['Nếu cần sửa hoặc dừng đơn trước khi giao, nhắn nhân viên sớm kèm mã đơn để kiểm tra tiến độ. Với đơn đã thanh toán, cửa hàng cần đối chiếu giao dịch và thống nhất cách xử lý tiền.'], link: { label: 'Câu hỏi về đơn hàng', path: ROUTES.FAQ } },
    ],
  },
  {
    path: ROUTES.PRIVACY_POLICY,
    title: 'Chính sách bảo mật',
    description: 'Tìm hiểu những thông tin được sử dụng khi bạn mua sắm, thanh toán và trò chuyện tại Chợ Gần Nhà.',
    highlights: ['Dữ liệu phục vụ mua hàng', 'Chủ động quản lý tài khoản', 'Lưu ý khi dùng trò chuyện AI'],
    sections: [
      { id: 'data', title: 'Thông tin được sử dụng', points: ['Thông tin tài khoản như họ tên, email, số điện thoại và ảnh đại diện nếu bạn cung cấp.', 'Địa chỉ nhận hàng, giỏ hàng, danh sách yêu thích và thông tin các đơn đã đặt.', 'Nội dung, ảnh bạn gửi trong hội thoại và trạng thái đọc tin phục vụ hỗ trợ.', 'Email đăng ký bản tin và trạng thái nhận bản tin của bạn.'] },
      { id: 'purpose', title: 'Mục đích xử lý', paragraphs: ['Thông tin được dùng để xác thực tài khoản, tiếp nhận đơn, liên lạc xác nhận, giao hàng, hỗ trợ sau bán và gửi bản tin khi bạn đăng ký.', 'Nhân viên được truy cập các chức năng theo quyền được cấp. Lịch sử đơn, giao dịch và trao đổi hỗ trợ được lưu để phục vụ đối chiếu, xử lý yêu cầu và vận hành cửa hàng.'] },
      { id: 'services', title: 'Các dịch vụ hỗ trợ vận hành', paragraphs: ['Thanh toán VNPay được thực hiện trên cổng thanh toán. Hệ thống email dùng địa chỉ bạn cung cấp để gửi mã xác minh, khôi phục mật khẩu hoặc bản tin.', 'Khi bạn dùng trợ lý AI, nội dung trao đổi bằng chữ và thông tin sản phẩm liên quan có thể được gửi tới dịch vụ Gemini để tạo câu trả lời. Vì nội dung chat do bạn nhập, vui lòng không đưa mật khẩu, OTP hoặc thông tin tài chính nhạy cảm vào tin nhắn.', 'Bạn có thể chọn Gặp nhân viên trong khung chat để yêu cầu người thật hỗ trợ.'] },
      { id: 'browser', title: 'Thông tin lưu trên trình duyệt', paragraphs: ['Website sử dụng bộ nhớ trình duyệt để duy trì phiên đăng nhập và một số tiện ích như sản phẩm đã xem. Đăng xuất khi dùng thiết bị chung; bạn cũng có thể xóa dữ liệu website trong phần cài đặt trình duyệt.', 'Xóa dữ liệu trình duyệt không tự xóa tài khoản hoặc lịch sử đơn đã lưu tại cửa hàng.'] },
      { id: 'manage', title: 'Quản lý thông tin của bạn', paragraphs: ['Bạn có thể cập nhật họ tên, số điện thoại, đổi mật khẩu và quản lý địa chỉ trong tài khoản. Với thông tin chưa có nút tự chỉnh sửa hoặc yêu cầu khác về dữ liệu, hãy trao đổi với nhân viên qua hội thoại.', 'Bạn có thể hủy nhận bản tin qua liên kết ở cuối email. Những yêu cầu liên quan tới dữ liệu giao dịch cần được đối chiếu trước khi xử lý.'], link: { label: 'Mở thông tin cá nhân', path: ROUTES.ACCOUNT } },
    ],
  },
  {
    path: ROUTES.TERMS,
    title: 'Điều khoản sử dụng',
    description: 'Những nguyên tắc chung giúp bạn sử dụng tài khoản, mua hàng và nhận hỗ trợ tại Chợ Gần Nhà.',
    highlights: ['Thông tin trung thực', 'Giữ an toàn tài khoản', 'Kiểm tra trước khi đặt'],
    sections: [
      { id: 'account', title: 'Tài khoản và trách nhiệm sử dụng', paragraphs: ['Cung cấp thông tin chính xác để cửa hàng xác thực tài khoản và liên hệ khi xử lý đơn. Bạn có trách nhiệm giữ mật khẩu an toàn và đăng xuất trên thiết bị dùng chung.', 'Không sử dụng tài khoản của người khác, giả mạo thông tin, gửi nội dung gây hại hoặc thực hiện hành vi làm gián đoạn hoạt động website.'] },
      { id: 'shopping', title: 'Sử dụng chức năng mua hàng', paragraphs: ['Trước khi gửi đơn, kiểm tra sản phẩm, quy cách, số lượng, địa chỉ, phương thức thanh toán và tổng tiền. Đơn cần nhân viên xác nhận trước khi tiếp tục xử lý.', 'Giá và tồn kho có thể thay đổi trước khi đơn được tạo. Kết quả kiểm tra và tổng tiền tại bước đặt hàng là thông tin cần đối chiếu khi xác nhận mua.'], link: { label: 'Đọc chính sách bán hàng', path: ROUTES.SALES_POLICY } },
      { id: 'messages', title: 'Trò chuyện và sử dụng trợ lý AI', paragraphs: ['Cung cấp nội dung và hình ảnh liên quan tới nhu cầu mua sắm hoặc đơn hàng. Không gửi dữ liệu nhạy cảm, nội dung trái phép hay thông tin của người khác khi chưa được phép.', 'Gợi ý AI hỗ trợ lựa chọn sản phẩm và có thể cần kiểm tra lại. Nội dung về thực phẩm và chế độ ăn chỉ mang tính tham khảo, không thay thế việc tư vấn của chuyên gia y tế. Bạn có thể chuyển sang nhân viên để được hỗ trợ.'] },
      { id: 'images', title: 'Nội dung và hình ảnh trên website', paragraphs: ['Thông tin, hình ảnh được dùng để giới thiệu hàng hóa và hướng dẫn sử dụng dịch vụ. Không sao chép hoặc sử dụng lại nội dung theo cách xâm phạm quyền của chủ thể liên quan.', 'Màu sắc và hình dáng thực phẩm có thể thay đổi theo lô hàng; hãy đối chiếu mô tả, quy cách và thông tin thực tế khi nhận.'] },
      { id: 'support', title: 'Gián đoạn dịch vụ và xử lý phản ánh', paragraphs: ['Website có thể gián đoạn do bảo trì, kết nối mạng hoặc dịch vụ thanh toán/email bên ngoài. Nếu thao tác chưa có kết quả rõ ràng, kiểm tra lịch sử đơn hoặc trao đổi với nhân viên trước khi thực hiện lại.', 'Khi có phản ánh, cung cấp mã đơn, nội dung và chứng từ liên quan để cửa hàng kiểm tra. Các vấn đề về giao nhận, hàng hóa và hoàn tiền được xử lý theo chính sách tương ứng.'], link: { label: 'Đổi trả & hoàn tiền', path: ROUTES.RETURN_POLICY } },
    ],
  },
];

export const FAQ_ITEMS = [
  { id: 'confirm', category: 'Đơn hàng', question: 'Vì sao đặt VNPay rồi mà tôi chưa thanh toán được?', answer: 'Đơn cần nhân viên gọi điện xác nhận trước. Khi đơn đã được duyệt, mở chi tiết đơn và chọn tiếp tục thanh toán trong thời hạn hiển thị.', link: { label: 'Kiểm tra đơn hàng', path: ROUTES.ORDERS } },
  { id: 'buy-now', category: 'Mua hàng', question: 'Mua ngay có làm thay đổi giỏ hàng của tôi không?', answer: 'Không. Mua ngay đưa sản phẩm và số lượng đã chọn tới thanh toán; những món đang trong giỏ vẫn được giữ lại.', link: { label: 'Xem hướng dẫn mua hàng', path: ROUTES.SHOPPING_GUIDE } },
  { id: 'account', category: 'Tài khoản', question: 'Tôi cần tài khoản để đặt hàng không?', answer: 'Bạn có thể xem sản phẩm trước khi đăng nhập. Để đặt hàng, lưu địa chỉ, theo dõi đơn và nhắn tin hỗ trợ, hãy đăng nhập tài khoản khách hàng.', link: { label: 'Đăng nhập', path: ROUTES.LOGIN } },
  { id: 'address', category: 'Tài khoản', question: 'Làm sao để tự điền địa chỉ khi mua lần sau?', answer: 'Vào Sổ địa chỉ, thêm thông tin nhận hàng và đặt một địa chỉ làm mặc định. Khi thanh toán, địa chỉ này được chọn sẵn; bạn vẫn có thể đổi sang địa chỉ khác đã lưu.', link: { label: 'Mở sổ địa chỉ', path: ROUTES.ACCOUNT_ADDRESSES } },
  { id: 'otp', category: 'Tài khoản', question: 'Chưa nhận được mã xác minh email thì làm thế nào?', answer: 'Kiểm tra địa chỉ email và thư mục thư rác. Tại màn hình xác minh, đợi bộ đếm kết thúc rồi chọn gửi lại mã. Nếu vẫn chưa nhận được, trao đổi với cửa hàng để được kiểm tra.' },
  { id: 'lots', category: 'Mua hàng', question: 'Tại sao cùng một quy cách lại có nhiều mức giá?', answer: 'Một quy cách có thể có nhiều lô khác hạn và giá bán. Cửa hàng ưu tiên lô còn hạn gần hết trước; nếu lấy từ nhiều lô, tổng tiền được cộng theo lượng thực tế của từng lô. Bạn có thể xem chi tiết trước khi đặt.', link: { label: 'Tìm hiểu chính sách bán hàng', path: ROUTES.SALES_POLICY } },
  { id: 'coupon', category: 'Ưu đãi', question: 'Tôi sử dụng mã giảm giá như thế nào?', answer: 'Sao chép mã ở trang Ưu đãi, dán vào ô mã giảm giá khi thanh toán rồi bấm áp dụng. Hãy kiểm tra thời gian, giá trị đơn tối thiểu và phạm vi giảm tiền hàng hay phí giao.', link: { label: 'Xem các mã đang có', path: ROUTES.OFFERS } },
  { id: 'fee', category: 'Giao hàng', question: 'Tôi xem phí giao hàng ở đâu?', answer: 'Phí giao và ưu đãi phí giao được hiển thị trong tổng đơn trước khi xác nhận. Không mặc định mọi đơn đều miễn phí; nhân viên sẽ trao đổi nếu cần điều chỉnh phương án giao.', link: { label: 'Chính sách giao nhận', path: ROUTES.SHIPPING_POLICY } },
  { id: 'payment-pending', category: 'Thanh toán', question: 'Đã bị trừ tiền nhưng đơn vẫn chưa báo thanh toán thành công?', answer: 'Mở chi tiết đơn để kiểm tra lại kết quả, hạn chế thanh toán tiếp khi giao dịch trước chưa rõ trạng thái. Gửi nhân viên mã đơn, thời điểm và ảnh kết quả đã che thông tin nhạy cảm để đối chiếu.', link: { label: 'Hướng dẫn thanh toán', path: ROUTES.PAYMENT_POLICY } },
  { id: 'edit-order', category: 'Đơn hàng', question: 'Tôi có thể sửa địa chỉ hoặc hủy đơn đã đặt không?', answer: 'Hãy nhắn nhân viên sớm kèm mã đơn. Nhân viên kiểm tra tiến độ xử lý trước khi thống nhất phương án; thay đổi địa chỉ trong sổ địa chỉ không tự làm thay đổi đơn đã đặt.', link: { label: 'Xem đơn đã đặt', path: ROUTES.ORDERS } },
  { id: 'return', category: 'Đổi trả', question: 'Nhận sai hàng hoặc thực phẩm có vấn đề thì làm gì?', answer: 'Kiểm tra khi nhận và phản ánh sớm với cửa hàng. Cung cấp mã đơn, tên sản phẩm, mô tả và ảnh nếu có. Giữ thông tin bao bì và bảo quản hàng phù hợp trong lúc chờ hướng dẫn.', link: { label: 'Quy trình đổi trả & hoàn tiền', path: ROUTES.RETURN_POLICY } },
  { id: 'refund', category: 'Đổi trả', question: 'Đơn đã hoàn có nghĩa là tôi đã được hoàn tiền chưa?', answer: 'Chưa chắc. Nhận hoàn hàng và xác nhận đã hoàn tiền là hai bước riêng. Kiểm tra phần hoàn tiền trong chi tiết đơn hoặc hỏi nhân viên về số tiền, phương thức và kết quả thực hiện.', link: { label: 'Kiểm tra đơn hàng', path: ROUTES.ORDERS } },
  { id: 'human', category: 'Hỗ trợ', question: 'Làm sao để nói chuyện với nhân viên thay vì AI?', answer: 'Mở bong bóng trò chuyện ở góc dưới bên phải và chọn Gặp nhân viên. Bạn có thể gửi nội dung cùng hình ảnh liên quan trong lúc chờ. Khi nhân viên tiếp nhận, AI sẽ dừng phản hồi.' },
  { id: 'newsletter', category: 'Tài khoản', question: 'Tôi muốn ngừng nhận bản tin email?', answer: 'Bấm liên kết hủy đăng ký ở cuối email bản tin đã nhận. Việc này không xóa tài khoản hoặc các đơn hàng của bạn.', link: { label: 'Chính sách bảo mật', path: ROUTES.PRIVACY_POLICY } },
];
