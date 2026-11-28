import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Collapse, Empty, Input } from 'antd';
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons';
import { FAQ_ITEMS } from '../../utils/informationPages';

const CATEGORIES = ['Tất cả', ...new Set(FAQ_ITEMS.map((item) => item.category))];
const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const FaqSection = () => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const query = normalize(keyword.trim());
  const questions = FAQ_ITEMS.filter((item) => (category === 'Tất cả' || item.category === category) && normalize(`${item.question} ${item.answer}`).includes(query));
  const items = questions.map((item) => ({
    key: item.id,
    label: <span className="pr-3 text-base leading-7 font-medium text-gray-900">{item.question}</span>,
    children: (
      <div className="pb-3 text-base leading-8 text-gray-600">
        <p>{item.answer}</p>
        {item.link && (
          <Link to={item.link.path} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline">
            {item.link.label}<ArrowRightOutlined />
          </Link>
        )}
      </div>
    ),
  }));

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8">
      <label htmlFor="faq-search" className="mb-3 block font-semibold text-gray-900">Bạn đang muốn tìm hiểu điều gì?</label>
      <Input id="faq-search" type="search" size="large" allowClear prefix={<SearchOutlined className="text-gray-400" />} placeholder="Tìm câu hỏi, ví dụ: thanh toán, đổi địa chỉ..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Nhóm câu hỏi">
        {CATEGORIES.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${category === item ? 'border-primary-dark bg-primary-dark text-white' : 'border-gray-200 text-gray-600 hover:border-green-300 hover:bg-green-50'}`}>{item}</button>)}
      </div>
      <p className="mt-6 mb-3 text-sm text-gray-500" role="status">{questions.length} câu hỏi phù hợp</p>
      {questions.length ? <Collapse
        ghost
        expandIconPlacement="end"
        className="[&_.ant-collapse-header]:px-0! [&_.ant-collapse-header]:py-5! [&_.ant-collapse-item]:border-b! [&_.ant-collapse-item]:border-gray-100! [&_.ant-collapse-body]:px-0!"
        items={items}
      /> : <div className="py-10"><Empty description="Chưa tìm thấy câu hỏi phù hợp" /><button type="button" onClick={() => { setKeyword(''); setCategory('Tất cả'); }} className="mx-auto mt-5 block cursor-pointer font-semibold text-primary-dark hover:underline">Xem tất cả câu hỏi</button></div>}
      <p className="mt-8 rounded-xl bg-green-50 p-4 text-sm leading-7 text-gray-600">Chưa có câu trả lời bạn cần? Mở bong bóng chat ở góc dưới bên phải để trao đổi thêm với cửa hàng.</p>
    </section>
  );
};

export default FaqSection;
