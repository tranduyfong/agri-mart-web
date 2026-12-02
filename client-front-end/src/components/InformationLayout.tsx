import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb, Select } from 'antd';
import { ArrowRightOutlined, QuestionCircleOutlined, ReadOutlined } from '@ant-design/icons';
import { INFORMATION_LINKS, ROUTES } from '../utils/constants';

interface InformationLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

// Các trang hướng dẫn/chính sách dùng chung tiêu đề, menu và khung nội dung.
const InformationLayout = ({ title, description, children }: InformationLayoutProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} · Chợ Gần Nhà`;
    return () => { document.title = previousTitle; };
  }, [title]);

  return (
    <div className="flex-1 bg-page-gray pb-14">
      <div className="border-b border-green-100 bg-linear-to-br from-green-50 via-white to-lime-50">
        <div className="mx-auto max-w-7xl px-4 pt-6 pb-9 sm:pb-12">
          <Breadcrumb items={[{ title: <Link to={ROUTES.HOME}>Trang chủ</Link> }, { title }]} />
          <p className="mt-8 flex items-center gap-2 text-sm font-semibold text-primary-dark"><ReadOutlined /> Cùng bạn mua sắm an tâm</p>
          <h1 className="mt-3 text-3xl leading-tight font-bold text-gray-900 sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">{description}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-7 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 lg:p-3">
              <p className="mb-3 px-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">Thông tin & hỗ trợ</p>
              <Select
                aria-label="Chọn trang thông tin"
                className="w-full lg:hidden!"
                value={pathname}
                onChange={(path) => navigate(path)}
                options={INFORMATION_LINKS.map((item) => ({ label: item.label, value: item.path }))}
              />
              <nav aria-label="Thông tin và chính sách" className="hidden space-y-1 lg:block">
                {INFORMATION_LINKS.map((item) => (
                  <NavLink key={item.path} to={item.path} className={({ isActive }) => `flex items-center justify-between gap-2 rounded-xl px-3 py-3 text-sm transition-colors ${isActive ? 'bg-green-50 font-semibold text-primary-dark' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-dark'}`}>
                    {item.label}<ArrowRightOutlined className="shrink-0 text-xs" />
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="mt-4 hidden rounded-2xl bg-green-50 p-5 lg:block">
              <QuestionCircleOutlined className="text-2xl text-primary-dark" />
              <p className="mt-3 font-semibold text-gray-900">Bạn cần giải đáp thêm?</p>
              <p className="mt-2 text-sm leading-6 text-gray-600">Xem câu hỏi thường gặp hoặc mở khung chat để trao đổi với cửa hàng.</p>
              <Link to={ROUTES.FAQ} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-dark">Tìm câu trả lời <ArrowRightOutlined /></Link>
            </div>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
};

export default InformationLayout;
