import MainLayout from '../containers/layout/MainLayout';
import InformationLayout from '../components/InformationLayout';
import FaqSection from '../containers/information/FaqSection';

const FaqPage = () => (
  <MainLayout>
    <InformationLayout
      title="Câu hỏi thường gặp"
      description="Tìm câu trả lời nhanh về mua hàng, tài khoản, thanh toán và những tình huống thường gặp."
    >
      <FaqSection />
    </InformationLayout>
  </MainLayout>
);

export default FaqPage;
