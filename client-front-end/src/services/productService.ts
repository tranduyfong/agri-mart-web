// Các lời gọi API cho sản phẩm; tách giao tiếp HTTP khỏi component. response.data là thân response Axios, trường data
// bên trong là dữ liệu nghiệp vụ.
import apiClient from './apiClient';
import type { ApiResponse } from '../types/api';
import type { ProductDetail, ProductListItem, ProductListResponse, ProductQuery } from '../types/product';

// Lấy danh sách sản phẩm đang bán (có tìm kiếm, lọc, sắp xếp, phân trang)
// VD: getProducts({ sort: 'best_selling', pageSize: 10 })
const getProducts = async (query: ProductQuery, signal?: AbortSignal) => {
  const response = await apiClient.get<ProductListResponse>('/product', { params: query, signal });
  return response.data;
};

// Suggestions and the results screen share the same first page, including a request still in flight.
let recentSearch: { key: string; at: number; page: Promise<ProductListResponse> } | undefined;
const searchFirstPage = (query: ProductQuery) => {
  const params = { keyword: query.keyword, category_id: query.category_id, on_sale: query.on_sale,
    sort: query.sort || 'best_selling', pageNumber: 0, pageSize: 20 };
  const key = JSON.stringify(params);
  if (recentSearch?.key === key && Date.now() - recentSearch.at < 10000) return recentSearch.page;
  const page = getProducts(params);
  recentSearch = { key, at: Date.now(), page };
  void page.catch(() => { if (recentSearch?.page === page) recentSearch = undefined; });
  return page;
};

// Khách hàng xem chi tiết sản phẩm theo slug, không cần đăng nhập
const getProductDetail = async (slug: string) => {
  const response = await apiClient.get<ApiResponse<ProductDetail>>(`/product/${encodeURIComponent(slug)}`);
  return response.data;
};

const productService = {
  searchFirstPage,
  getProducts,
  getProductDetail,
  getRelatedProducts: async (id: string) => {
    return (await apiClient.get<ApiResponse<ProductListItem[]>>(`/product/${encodeURIComponent(id)}/related`)).data
      .data;
  },
};

export default productService;
