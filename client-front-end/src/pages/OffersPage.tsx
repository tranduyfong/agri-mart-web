import MainLayout from '../containers/layout/MainLayout';
import InformationLayout from '../components/InformationLayout';
import OffersSection from '../containers/information/OffersSection';

const OffersPage = () => (
  <MainLayout>
    <InformationLayout
      title="Ưu đãi & mã giảm giá"
      description="Các chương trình đang diễn ra, mã giảm tiền hàng và hỗ trợ phí giao cho giỏ thực phẩm của bạn."
    >
      <OffersSection />
    </InformationLayout>
  </MainLayout>
);

export default OffersPage;
