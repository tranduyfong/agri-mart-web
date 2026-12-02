import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
const Logo = () => (
  <Link to={ROUTES.HOME} aria-label="Chợ Gần Nhà · Trang chủ" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
    <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width={44} height={44} className="size-9 sm:size-11" />
    <span className="text-lg font-extrabold tracking-tight text-[#155641] sm:text-xl">Chợ Gần Nhà</span>
  </Link>
);

export default Logo;
