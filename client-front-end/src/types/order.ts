// Kiểu dòng hàng, preview, đơn đã đặt và payload checkout; mua ngay có thể là một món hoặc mảng món.
import type { UserAddress } from './account';
import type { LotPricePart } from '../utils/lotPricing';

export interface CheckoutItem {
  price_breakdown?: LotPricePart[];
  product_id: string;
  variant_id: string;
  name: string;
  variant_name: string;
  category_name: string;
  unit: string;
  thumbnail_url: string | null;
  quantity: number;
  list_price: number;
  price: number;
  line_total: number;
}

export interface CheckoutSummary {
  items: CheckoutItem[];
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total: number;
  coupon: { code: string; name: string; discount_amount: number } | null;
}

export interface CheckoutPreview extends CheckoutSummary {
  vnpay_available: boolean;
}

export interface CheckoutOrder extends CheckoutSummary {
  cancelled_amount: number;
  amount_due: number;
  checkout_code: string;
  order_codes: string[];
  payment_method: 'COD' | 'VNPAY' | 'MOMO';
  payment_status: 'UNPAID' | 'PAID' | 'REFUNDED';
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED' | 'RETURNED';
  return_info?: { refund_status: 'PENDING' | 'COMPLETED'; refund_amount: number; reason: string; refunded_at: string | null } | null;
  created_at: string;
  updated_at: string;
  orders: {
    code: string;
    status: CheckoutOrder['status'];
    payment_status: CheckoutOrder['payment_status'];
    updated_at: string;
  }[];
  paid_at: string | null;
  transaction_code: string | null;
  payment_expires_at: string | null;
  confirmed_at: string | null;
  payment_ready_at: string | null;
  can_pay: boolean;
  shipping_address: Omit<UserAddress, 'id' | 'is_default'> & { email: string };
  note: string;
}

export interface CheckoutFormValues {
  recipient_name: string;
  phone: string;
  email: string;
  payment_method: 'COD' | 'VNPAY';
  note: string;
}

export interface CheckoutRequest extends CheckoutFormValues {
  buy_now?: BuyNowPurchase;
  address_id: string;
  cart_item_ids: string[];
  checkout_key: string;
  expected_total: number;
  coupon_code?: string;
}

export interface BuyNowSelection {
  variant_id: string;
  quantity: number;
}

export type BuyNowPurchase = BuyNowSelection | BuyNowSelection[];
