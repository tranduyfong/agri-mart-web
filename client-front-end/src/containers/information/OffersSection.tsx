import { Alert, Empty, Skeleton } from 'antd';
import { Link } from 'react-router-dom';
import CouponCard from '../../components/CouponCard';
import PromotionCard from '../../components/PromotionCard';
import useActivePromotions from '../../hooks/useActivePromotions';
import { isCouponPromotion } from '../../utils/promotion';
import { ROUTES } from '../../utils/constants';

const OffersSection = () => {
  const regular = useActivePromotions(false);
  const flash = useActivePromotions(true);
  const isLoading = regular.isLoading || flash.isLoading;
  const hasError = regular.hasError || flash.hasError;
  const promotions = [...regular.promotions, ...flash.promotions];
  const coupons = promotions.filter(isCouponPromotion);
  const automatic = promotions.filter((item) => !isCouponPromotion(item));

  return (
    <div className="space-y-7">
      <p className="rounded-2xl border border-green-100 bg-green-50 p-5 text-sm leading-7 text-gray-600">Chọn biểu tượng sao chép cạnh mã và áp dụng khi thanh toán. Với chương trình giảm giá tự động, giá ưu đãi được tính khi đơn đáp ứng điều kiện.</p>
      {hasError && <Alert type="warning" showIcon title="Chưa tải được đầy đủ ưu đãi" description="Bạn có thể tải lại trang sau ít phút. Các chương trình đã tải thành công vẫn được hiển thị bên dưới." />}
      {isLoading ? <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((item) => <Skeleton.Node key={item} active className="h-80! w-full!" />)}</div> : <>
        {coupons.length > 0 && <section aria-label="Mã giảm giá và giao hàng"><h2 className="mb-4 text-xl font-semibold text-gray-900">Mã giảm giá & mã giao hàng</h2><div className="grid gap-4 sm:grid-cols-2">{coupons.map((item) => <CouponCard key={item.id} promotion={item} />)}</div></section>}
        {automatic.length > 0 && <section aria-label="Chương trình khuyến mãi"><h2 className="mb-4 text-xl font-semibold text-gray-900">Chương trình đang diễn ra</h2><div className="space-y-5">{automatic.map((item) => <PromotionCard key={item.id} promotion={item} />)}</div></section>}
        {!promotions.length && !hasError && <div className="rounded-2xl border border-gray-200 bg-white px-5 py-12"><Empty description="Hiện chưa có chương trình ưu đãi đang diễn ra" /><Link to={ROUTES.SHOP} className="mx-auto mt-6 block w-fit font-semibold text-primary-dark hover:underline">Tiếp tục khám phá cửa hàng</Link></div>}
      </>}
      <Link to={ROUTES.SALES_POLICY} className="inline-block text-sm font-semibold text-primary-dark hover:underline">Tìm hiểu điều kiện áp dụng ưu đãi →</Link>
    </div>
  );
};

export default OffersSection;
