// Phần thông báo điều khoản gắn với các thao tác tài khoản.
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
interface TermsNoticeProps {
  action: string; // Hành động người dùng đang làm, VD: "đăng nhập", "đăng ký"
}

// Dòng thông báo về Điều khoản sử dụng và Chính sách bảo mật ở cuối form
const TermsNotice = ({ action }: TermsNoticeProps) => {
  return (
    <p className="mt-4 text-center text-xs leading-5 text-gray-600">
      Bằng việc {action}, bạn đồng ý với{' '}
      <Link to={ROUTES.TERMS} className="font-semibold text-gray-900 hover:text-primary">
        Điều khoản sử dụng
      </Link>
      . Tìm hiểu cách chúng tôi sử dụng dữ liệu của bạn trong{' '}
      <Link to={ROUTES.PRIVACY_POLICY} className="font-semibold text-gray-900 hover:text-primary">
        Chính sách bảo mật
      </Link>
      .
    </p>
  );
};

export default TermsNotice;
