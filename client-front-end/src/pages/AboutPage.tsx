import MainLayout from '../containers/layout/MainLayout';
import InformationLayout from '../components/InformationLayout';
import AboutSection from '../containers/information/AboutSection';

const AboutPage = () => (
  <MainLayout>
    <InformationLayout
      title="Về Chợ Gần Nhà"
      description="Một nơi để chọn thực phẩm, chuẩn bị bữa ăn và mua sắm thuận tiện hơn cho gia đình bạn."
    >
      <AboutSection />
    </InformationLayout>
  </MainLayout>
);

export default AboutPage;
