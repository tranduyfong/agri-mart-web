import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const Logo = () => (
  <Link to={ROUTES.HOME} aria-label="Chợ Gần Nhà · Trang chủ" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
    <img src={import.meta.env.BASE_URL + 'co-cho.png'} alt="" width={52} height={52} className="size-11 sm:size-[52px]" />
    <span className="flex flex-col items-start text-[#12412a]">
      <span className="text-[10px] leading-4 font-bold tracking-[0.18em] uppercase text-[#a1351e]">Chợ</span>
      <span className="font-serif text-[22px] leading-none font-bold italic tracking-tight sm:text-[26px]">Gần Nhà</span>
    </span>
  </Link>
);

export default Logo;
