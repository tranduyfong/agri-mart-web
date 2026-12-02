// Đường dẫn các trang, dùng chung cho router và các link trong giao diện
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  SHOP: '/shop',
  PRODUCT_DETAIL: '/product/:slug',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDERS: '/orders',
  ORDER_RESULT: '/orders/:code',
  VNPAY_RETURN: '/vnpay-return',
  WISHLIST: '/wishlist',
  ACCOUNT: '/account',
  ACCOUNT_ADDRESSES: '/account/addresses',
  ACCOUNT_PASSWORD: '/account/change-password',
  ABOUT: '/about',
  SHOPPING_GUIDE: '/shopping-guide',
  SALES_POLICY: '/sales-policy',
  PAYMENT_POLICY: '/payment-policy',
  SHIPPING_POLICY: '/shipping-policy',
  RETURN_POLICY: '/return-policy',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS: '/terms',
  FAQ: '/faq',
  OFFERS: '/offers',
  CONTACT: '/contact',
};

// Dùng chung cho các link từ thẻ sản phẩm và danh sách đã xem
export const getProductDetailPath = (slug: string) => ROUTES.PRODUCT_DETAIL.replace(':slug', encodeURIComponent(slug));
// Tạo liên kết kết quả từ mã lần đặt hàng.
export const getOrderResultPath = (code: string) => ROUTES.ORDER_RESULT.replace(':code', encodeURIComponent(code));

// Thông tin cửa hàng hiển thị trên thanh trên cùng
export const STORE_INFO = {
  name: 'Chợ Gần Nhà',
  address: 'Hà Nội, Việt Nam',
  openingHours: 'Mở cửa 07:00 - 21:00 mỗi ngày',
  phone: '0123 456 789',
};

// Menu chính trên thanh điều hướng
export const NAV_LINKS = [
  { label: 'Trang chủ', path: ROUTES.HOME },
  { label: 'Cửa hàng', path: ROUTES.SHOP },
  { label: 'Liên hệ', path: ROUTES.CONTACT },
];

// Các cột link ở chân trang
export const FOOTER_LINK_GROUPS = [
  {
    title: 'Tài khoản',
    links: [
      { label: 'Yêu thích', path: ROUTES.WISHLIST },
      { label: 'Giỏ hàng', path: ROUTES.CART },
      { label: 'Theo dõi đơn hàng', path: ROUTES.ORDERS },
      { label: 'Thông tin giao hàng', path: ROUTES.ACCOUNT_ADDRESSES },
    ],
  },
  {
    title: 'Liên kết',
    links: [
      { label: 'Về chúng tôi', path: ROUTES.ABOUT },
      { label: 'Liên hệ', path: ROUTES.CONTACT },
      { label: 'Chính sách bán hàng', path: ROUTES.SALES_POLICY },
      { label: 'Ưu đãi & mã giảm giá', path: ROUTES.OFFERS },
      { label: 'Sản phẩm khuyến mãi', path: `${ROUTES.SHOP}?on_sale=true` },
      { label: 'Sản phẩm mới', path: `${ROUTES.SHOP}?sort=newest` },
    ],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { label: 'Hướng dẫn mua hàng', path: ROUTES.SHOPPING_GUIDE },
      { label: 'Thanh toán', path: ROUTES.PAYMENT_POLICY },
      { label: 'Giao nhận hàng', path: ROUTES.SHIPPING_POLICY },
      { label: 'Đổi trả & hoàn tiền', path: ROUTES.RETURN_POLICY },
      { label: 'Chính sách bảo mật', path: ROUTES.PRIVACY_POLICY },
      { label: 'Điều khoản sử dụng', path: ROUTES.TERMS },
      { label: 'Câu hỏi thường gặp', path: ROUTES.FAQ },
    ],
  },
];

// Dùng chung cho thanh điều hướng trong các trang thông tin.
export const INFORMATION_LINKS = [
  { label: 'Về Chợ Gần Nhà', path: ROUTES.ABOUT },
  { label: 'Ưu đãi & mã giảm giá', path: ROUTES.OFFERS },
  { label: 'Hướng dẫn mua hàng', path: ROUTES.SHOPPING_GUIDE },
  { label: 'Chính sách bán hàng', path: ROUTES.SALES_POLICY },
  { label: 'Thanh toán', path: ROUTES.PAYMENT_POLICY },
  { label: 'Giao nhận hàng', path: ROUTES.SHIPPING_POLICY },
  { label: 'Đổi trả & hoàn tiền', path: ROUTES.RETURN_POLICY },
  { label: 'Chính sách bảo mật', path: ROUTES.PRIVACY_POLICY },
  { label: 'Điều khoản sử dụng', path: ROUTES.TERMS },
  { label: 'Câu hỏi thường gặp', path: ROUTES.FAQ },
];

// Độ dài mã OTP (khớp với back-end: mã 6 số)
export const OTP_LENGTH = 6;

// Số giây phải chờ trước khi được bấm "Gửi lại mã"
export const RESEND_OTP_SECONDS = 60;
