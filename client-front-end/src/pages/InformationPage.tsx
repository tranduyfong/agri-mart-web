import { Navigate, useLocation } from 'react-router-dom';
import MainLayout from '../containers/layout/MainLayout';
import InformationLayout from '../components/InformationLayout';
import PolicySection from '../containers/information/PolicySection';
import { INFORMATION_PAGES } from '../utils/informationPages';
import { ROUTES } from '../utils/constants';

const InformationPage = () => {
  const { pathname } = useLocation();
  const page = INFORMATION_PAGES.find((item) => item.path === pathname);
  if (!page) return <Navigate to={ROUTES.FAQ} replace />;

  return (
    <MainLayout>
      <InformationLayout title={page.title} description={page.description}>
        <PolicySection page={page} />
      </InformationLayout>
    </MainLayout>
  );
};

export default InformationPage;
