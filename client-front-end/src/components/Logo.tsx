import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import marketSign from '../assets/images/bang-hieu-cho.svg';

const Logo = () => (
  <Link to={ROUTES.HOME} aria-label="Chợ Gần Nhà · Trang chủ" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
    <img src={import.meta.env.BASE_URL + 'co-cho.png'} alt="" width={52} height={52} className="size-11 sm:size-[52px]" />
    <img src={marketSign} alt="" width={150} height={52} className="h-auto w-[100px] sm:w-[125px]" />
  </Link>
);

export default Logo;
