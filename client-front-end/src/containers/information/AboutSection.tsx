import { Link } from 'react-router-dom';
import { ArrowRightOutlined, CheckCircleOutlined, ShoppingOutlined, TruckOutlined } from '@ant-design/icons';
import productsImage from '../../assets/images/why-products.jpg';
import { ROUTES } from '../../utils/constants';

const VALUES = [
  { icon: <ShoppingOutlined />, title: 'Chọn đúng món cần mua', text: 'Xem rõ tên, giá và quy cách bán. Dễ dàng so sánh rồi lựa chọn lượng phù hợp với gia đình.' },
  { icon: <CheckCircleOutlined />, title: 'Thông tin rõ ràng', text: 'Giá và ưu đãi được kiểm tra trước khi đặt. Cửa hàng theo dõi hàng theo lô và hạn sử dụng.' },
  { icon: <TruckOutlined />, title: 'Đồng hành cùng đơn hàng', text: 'Nhân viên xác nhận, chuẩn bị và cập nhật tiến độ. Có khung trò chuyện khi bạn cần hỗ trợ.' },
];

const AboutSection = () => (
  <div className="space-y-7">
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <img src={productsImage} alt="Các loại rau củ được trưng bày tại quầy thực phẩm" className="h-52 w-full object-cover sm:h-72" />
      <div className="p-5 sm:p-8">
        <p className="text-sm font-semibold text-primary-dark">THỰC PHẨM CHO MỖI NGÀY</p>
        <h2 className="mt-3 text-2xl leading-snug font-bold text-gray-900 sm:text-3xl">Bữa ăn ngon bắt đầu từ những lựa chọn nhỏ.</h2>
        <p className="mt-5 text-base leading-8 text-gray-600">Chợ Gần Nhà mang việc chọn mua nông sản và thực phẩm đến gần bạn hơn. Từ rau củ, trái cây đến thực phẩm cho bữa ăn hằng ngày, bạn có thể tìm món cần mua và đặt hàng ngay tại nhà.</p>
        <p className="mt-3 text-base leading-8 text-gray-600">Chúng tôi hướng tới trải nghiệm mua sắm dễ hiểu: thông tin sản phẩm rõ ràng, lựa chọn quy cách phù hợp và theo dõi được đơn hàng. Khi cần trao đổi, bạn có thể gửi tin nhắn cùng hình ảnh cho cửa hàng.</p>
        <Link to={ROUTES.SHOP} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-dark px-5 py-3 text-sm font-semibold text-white hover:bg-green-900">Khám phá cửa hàng<ArrowRightOutlined /></Link>
      </div>
    </section>
    <section aria-label="Điều Chợ Gần Nhà hướng đến" className="grid gap-4 sm:grid-cols-3">
      {VALUES.map((value) => <article key={value.title} className="rounded-2xl border border-green-100 bg-green-50/60 p-5" data-aos="fade-up"><span className="text-2xl text-primary-dark">{value.icon}</span><h2 className="mt-4 text-base font-semibold text-gray-900">{value.title}</h2><p className="mt-3 text-sm leading-7 text-gray-600">{value.text}</p></article>)}
    </section>
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8">
      <h2 className="text-xl font-semibold text-gray-900">Mua sắm nhẹ nhàng, từ lần đầu tiên</h2>
      <ol className="mt-6 space-y-5">
        {[
          ['Chọn thực phẩm', 'Tìm kiếm, lọc danh mục và chọn quy cách, số lượng cần mua.'],
          ['Kiểm tra đơn', 'Chọn địa chỉ, áp dụng mã ưu đãi và xem tổng tiền trước khi đặt.'],
          ['Chờ xác nhận', 'Nhân viên kiểm tra và gọi xác nhận; đơn VNPay được thanh toán sau bước này.'],
          ['Nhận và kiểm tra hàng', 'Theo dõi tiến độ, kiểm tra khi nhận và trao đổi với cửa hàng nếu cần.'],
        ].map(([title, text], index) => <li key={title} className="flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-primary-dark">{index + 1}</span><div><h3 className="font-semibold text-gray-900">{title}</h3><p className="mt-1 text-sm leading-7 text-gray-600">{text}</p></div></li>)}
      </ol>
      <Link to={ROUTES.SHOPPING_GUIDE} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline">Xem hướng dẫn chi tiết<ArrowRightOutlined /></Link>
    </section>
  </div>
);

export default AboutSection;
