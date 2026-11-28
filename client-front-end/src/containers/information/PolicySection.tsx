import { Link } from 'react-router-dom';
import { ArrowRightOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { InformationContent } from '../../utils/informationPages';
import { ROUTES } from '../../utils/constants';

const PolicySection = ({ page }: { page: InformationContent }) => (
  <>
    <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3 rounded-2xl border border-green-100 bg-green-50/60 p-5">
      {page.highlights.map((text) => <span key={text} className="inline-flex items-center gap-2 text-sm text-primary-dark"><CheckCircleOutlined className="shrink-0" />{text}</span>)}
    </div>
    <article className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8">
      <nav aria-label="Mục lục" className="mb-8 border-b border-gray-100 pb-7">
        <p className="mb-3 text-sm font-semibold text-gray-900">Nội dung trong trang</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {page.sections.map((section) => <a key={section.id} href={`#${section.id}`} className="text-sm leading-6 text-gray-600 hover:text-primary-dark hover:underline">{section.title}</a>)}
        </div>
      </nav>
      <div className="space-y-9">
        {page.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="text-xl leading-8 font-semibold text-gray-900">{section.title}</h2>
            <div className="mt-3 space-y-3 text-base leading-8 text-gray-600">
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.points && <ul className="list-disc space-y-2 pl-5 marker:text-primary-dark">{section.points.map((point) => <li key={point} className="pl-1">{point}</li>)}</ul>}
            </div>
            {section.link && <Link to={section.link.path} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline">{section.link.label}<ArrowRightOutlined /></Link>}
          </section>
        ))}
      </div>
    </article>
    <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="font-semibold text-gray-900">Mua sắm theo cách của bạn</p><p className="mt-1 text-sm text-gray-600">Đọc thêm hướng dẫn hoặc chọn thực phẩm cho bữa ăn tiếp theo.</p></div>
      <Link to={ROUTES.SHOP} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-dark px-5 py-3 text-sm font-semibold text-white hover:bg-green-900">Đến cửa hàng<ArrowRightOutlined /></Link>
    </div>
  </>
);

export default PolicySection;
