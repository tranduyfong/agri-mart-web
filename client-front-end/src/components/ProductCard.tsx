// Thẻ sản phẩm hiển thị ảnh/giá/ưu đãi/tồn và dùng các thao tác giỏ hàng, yêu thích chung.
import { App } from 'antd';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircleFilled, HeartFilled, HeartOutlined, LoadingOutlined, ShoppingCartOutlined, ShoppingOutlined } from '@ant-design/icons';
import type { ProductCardItem, ProductDetail } from '../types/product';
import AddToCartModal from './AddToCartModal';
import useShoppingActions from '../hooks/useShoppingActions';
import { useAppSelector } from '../hooks/useRedux';
import productService from '../services/productService';
import { getErrorMessage } from '../utils/errorMessage';
import { getMaxQuantity, normalizeQuantity } from '../utils/productQuantity';
import { getFileUrl } from '../utils/fileUrl';
import { formatPrice, formatStock } from '../utils/format';
import { getProductDetailPath } from '../utils/constants';

interface ProductCardProps {
  product: ProductCardItem;
}

// Thẻ sản phẩm: ảnh, nút yêu thích, % giảm giá, tồn kho, tên, giá / đơn vị, nút thêm vào giỏ
const ProductCard = ({ product }: ProductCardProps) => {
  const { message } = App.useApp();
  const { requireLogin, runMutation, isBusy } = useShoppingActions();
  const isFavorite = useAppSelector((state) => state.shopping.wishlist.some((item) => item.id === product.id));
  const [isAdding, setIsAdding] = useState(false);
  const addingRef = useRef(false);
  const [quickProduct, setQuickProduct] = useState<ProductDetail | null>(null);
  const imageUrl = getFileUrl(product.thumbnail_url);
  const isOutOfStock = product.total_stock <= 0;
  const detailPath = getProductDetailPath(product.slug);

  // Giá sau khi giảm (nếu sản phẩm đang có khuyến mãi theo %)
  const originalPrice = product.min_price || 0;
  const salePrice = product.discount_percent ? originalPrice * (1 - product.discount_percent / 100) : originalPrice;

  // Chọn thêm hoặc bỏ yêu thích dựa trên trạng thái đã lưu trong Redux.
  const toggleFavorite = (source: HTMLElement) => {
    runMutation({ kind: isFavorite ? 'removeWishlist' : 'addWishlist', productId: product.id }, source);
  };

  // Dùng quy cách phù hợp hoặc mở hộp chọn khi sản phẩm cần người dùng chọn thêm.
  const addToCart = async (source: HTMLElement) => {
    if (addingRef.current || !requireLogin()) return;
    addingRef.current = true;
    setIsAdding(true);
    try {
      const response = await productService.getProductDetail(product.slug);
      if (response.data.variants.length > 1) {
        setQuickProduct(response.data);
      } else {
        const variant = response.data.variants[0];
        if (!variant || getMaxQuantity(variant) === 0) { message.warning('Sản phẩm hiện đã hết hàng'); return; }
        await runMutation({ kind: 'addCart', variantId: variant.id, quantity: normalizeQuantity(1, variant) }, source, imageUrl);
      }
    } catch (error) { message.error(getErrorMessage(error)); }
    finally { setIsAdding(false); addingRef.current = false; }
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-100 bg-white p-3 transition hover:shadow-md">
      {/* Ảnh sản phẩm */}
      <div className="relative flex aspect-square sm:aspect-auto sm:h-32 items-center justify-center rounded-lg">
        <Link
          to={detailPath}
          aria-label={`Xem ${product.name}`}
          className="flex h-full w-full items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
        >
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-contain sm:p-2" />
          ) : (
            <ShoppingOutlined className="text-4xl text-gray-300" />
          )}
        </Link>

        {product.discount_percent && (
          <span className="absolute top-2 left-2 rounded-md bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{product.discount_percent}%
          </span>
        )}

        <button
          type="button"
          aria-label={isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          aria-pressed={isFavorite}
          disabled={isBusy}
          onClick={(event) => toggleFavorite(event.currentTarget)}
          className={`absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white shadow-sm hover:text-red-500 disabled:cursor-wait ${isFavorite ? 'text-red-500' : 'text-gray-600'}`}
        >
          <span key={String(isFavorite)} className={isFavorite ? 'shopping-bump inline-flex' : 'inline-flex'}>{isFavorite ? <HeartFilled /> : <HeartOutlined />}</span>
        </button>
      </div>

      {/* Tồn kho */}
      <div className={`mt-3 flex items-center gap-1 text-xs ${isOutOfStock ? 'text-gray-400' : 'text-primary'}`}>
        <CheckCircleFilled />
        <span>{formatStock(product.total_stock)}</span>
      </div>

      {/* Tên + giá */}
      <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold text-gray-900">
        <Link to={detailPath} className="text-gray-900 hover:text-primary">{product.name}</Link>
      </h3>

      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
        <div>
          <p className="text-base font-bold text-primary">
            {formatPrice(salePrice)}
            {product.unit && <span className="text-xs font-medium text-gray-500"> / {product.unit}</span>}
          </p>
          {product.discount_percent && (
            <p className="text-xs text-gray-400 line-through">{formatPrice(originalPrice)}</p>
          )}
        </div>

        <button
          type="button"
          aria-label="Thêm vào giỏ hàng"
          disabled={isOutOfStock || isAdding || isBusy}
          onClick={(event) => addToCart(event.currentTarget)}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isAdding ? <LoadingOutlined /> : <ShoppingCartOutlined />}
        </button>
      </div>
      {quickProduct && <AddToCartModal key={quickProduct.id} product={quickProduct} onClose={() => setQuickProduct(null)} />}
    </div>
  );
};

export default ProductCard;
