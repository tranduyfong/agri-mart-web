// Đồng bộ tìm kiếm/bộ lọc/sắp xếp/phân trang với URL và hiển thị từ khóa sửa lỗi nếu backend có gợi ý.
import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Button, Checkbox, Drawer, Empty, Pagination, Select } from 'antd';
import { FilterOutlined, SearchOutlined } from '@ant-design/icons';
import ProductSearchBox from '../../components/ProductSearchBox';
import ProductCard from '../../components/ProductCard';
import ProductCardSkeleton from '../../components/ProductCardSkeleton';
import useCategories from '../../hooks/useCategories';
import useProducts from '../../hooks/useProducts';
import type { ProductSort } from '../../types/product';

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'best_selling', label: 'Bán chạy nhất' },
  { value: 'trending', label: 'Xu hướng' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'name_asc', label: 'Tên A - Z' },
];

const PAGE_SIZE = 20;

type Filters = { categoryId?: string; sort: ProductSort; isOnSale: boolean };

function ShopSearch({ keyword, filters, onSearch }: { keyword: string; filters: Filters; onSearch: (value: string) => void }) {
  const [value, setValue] = useState(keyword);
  const submit = () => onSearch(value.trim());
  return <div className="market-search-band relative z-20 mb-6 flex max-w-2xl gap-2 rounded-2xl p-3">
    <div className="min-w-0 flex-1"><ProductSearchBox id="shop-search" value={value} onChange={setValue}
      onSearch={submit} categoryId={filters.categoryId} onSale={filters.isOnSale || undefined} sort={filters.sort} /></div>
    <Button type="primary" size="large" onClick={submit}>Tìm kiếm</Button>
  </div>;
}

// Danh sách sản phẩm của trang cửa hàng: tìm kiếm, lọc danh mục, sắp xếp, phân trang
// Điều kiện lọc lưu trên đường dẫn, VD: /shop?keyword=cà chua&category_id=2&sort=price_asc&pageNumber=0
// -> F5 hoặc gửi link cho người khác vẫn giữ nguyên kết quả
const ProductSearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();

  // 1. Đọc điều kiện từ đường dẫn
  const keyword = searchParams.get('keyword') || '';
  const categoryId = searchParams.get('category_id') || undefined;
  const isOnSale = searchParams.get('on_sale') === 'true';
  const sort = (searchParams.get('sort') as ProductSort) || 'best_selling';
  const pageNumber = Number(searchParams.get('pageNumber')) || 0;
  const filters = { categoryId, sort, isOnSale };
  const [draft, setDraft] = useState<Filters | null>(null);

  // 2. Gọi API theo điều kiện
  const { products, totalElements, isLoading, suggestedKeyword } = useProducts({
    keyword: keyword || undefined,
    category_id: categoryId,
    on_sale: isOnSale || undefined,
    sort,
    pageNumber,
    pageSize: PAGE_SIZE,
  });

  // Đổi 1 điều kiện trên đường dẫn. Đổi bộ lọc thì quay về trang đầu tiên
  const updateParam = (name: string, value?: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(name, value);
    } else {
      nextParams.delete(name);
    }
    if (name !== 'pageNumber') {
      nextParams.delete('pageNumber');
    }
    setSearchParams(nextParams);
  };

  // Tiêu đề theo điều kiện đang lọc
  const categoryName = categories.find((category) => category.id === categoryId)?.name;
  const applyFilters = (next: Filters) => {
    const params = new URLSearchParams(searchParams);
    params.delete('pageNumber');
    if (next.categoryId) params.set('category_id', next.categoryId); else params.delete('category_id');
    if (next.isOnSale) params.set('on_sale', 'true'); else params.delete('on_sale');
    params.set('sort', next.sort);
    setSearchParams(params);
  };
  const filterControls = (values: Filters, change: (next: Filters) => void) => <>
    <Checkbox checked={values.isOnSale} onChange={(e) => change({ ...values, isOnSale: e.target.checked })}>Đang giảm giá</Checkbox>
    <Select aria-label="Danh mục" allowClear className="w-full md:w-48" placeholder="Tất cả danh mục" value={values.categoryId}
      onChange={(categoryId) => change({ ...values, categoryId })} options={categories.map(c => ({ value: c.id, label: c.name }))} />
    <Select aria-label="Sắp xếp" className="w-full md:w-48" value={values.sort}
      onChange={(sort) => change({ ...values, sort })} options={SORT_OPTIONS} />
  </>;
  let title = 'Tất cả sản phẩm';
  if (keyword) title = `Kết quả tìm kiếm cho "${keyword}"`;
  else if (categoryName) title = categoryName;
  else if (isOnSale) title = 'Sản phẩm đang giảm giá';

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8">
      {/* Tiêu đề + bộ lọc */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-1 text-sm text-gray-500">{isLoading ? 'Đang tải...' : `${totalElements} sản phẩm`}</p>
        </div>

        <div className="hidden flex-wrap items-center gap-3 md:flex">{filterControls(filters, applyFilters)}</div>
      </div>
      <ShopSearch key={keyword} keyword={keyword} filters={filters} onSearch={value => updateParam('keyword', value)} />
      <button type="button" aria-haspopup="dialog" aria-expanded={!!draft} onClick={() => setDraft(filters)}
        className="fixed top-1/3 right-0 z-30 flex items-center gap-1 rounded-l-full bg-linear-to-r from-primary to-primary-dark px-3 py-2 text-sm font-semibold text-white shadow-md md:hidden">
        <FilterOutlined /> Bộ lọc
      </button>
      <Drawer title="Bộ lọc sản phẩm" placement="right" open={!!draft} onClose={() => setDraft(null)}
        size="min(85vw, 360px)" footer={<Button type="primary" block size="large" onClick={() => {
          if (draft) applyFilters(draft);
          setDraft(null);
        }}>Áp dụng</Button>}>
        {draft && <div className="grid gap-5">{filterControls(draft, setDraft)}</div>}
      </Drawer>

      {suggestedKeyword && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-gray-700"
        >
          <SearchOutlined className="mt-1 shrink-0 text-primary" />
          <p>
            Đang hiển thị sản phẩm gần đúng với “{keyword}”. Bạn có muốn tìm{' '}
            <button
              type="button"
              className="cursor-pointer break-words font-semibold text-primary underline underline-offset-4 hover:text-primary-dark"
              onClick={() => updateParam('keyword', suggestedKeyword)}
            >
              {suggestedKeyword}
            </button>
            ?
          </p>
        </div>
      )}

      {/* Danh sách sản phẩm */}
      {!isLoading && products.length === 0 ? (
        <Empty className="py-16" description="Không tìm thấy sản phẩm phù hợp" />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {isLoading
            ? Array.from({ length: 10 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}

      {/* Phân trang (antd đếm trang từ 1, back-end đếm từ 0) */}
      {totalElements > PAGE_SIZE && (
        <div className="mt-8 flex justify-center">
          <Pagination
            current={pageNumber + 1}
            pageSize={PAGE_SIZE}
            total={totalElements}
            showSizeChanger={false}
            onChange={(page) => updateParam('pageNumber', String(page - 1))}
          />
        </div>
      )}
    </section>
  );
};

export default ProductSearchResults;
