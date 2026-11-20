// Các kiểu phiên quản trị, tài khoản/quyền và báo cáo doanh thu/nhập tồn do API trả về.
export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  role: 'ADMIN';
}
export interface AdminSession {
  user: AdminUser;
}
export interface Permission {
  code: string;
  name: string;
  description: string;
}
export interface Lookups extends AdminSession {
  permissions: Permission[];
  categories: { id: string; name: string }[];
}
export interface Account {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'ADMIN' | 'STAFF' | 'CUSTOMER';
  status: 'ACTIVE' | 'PENDING' | 'LOCKED';
  permissions: string[];
  updated_at: string;
}
export interface RevenueReport {
  from: string;
  to: string;
  stats: {
    revenue: number;
    refund_amount: number;
    order_count: number;
    cost: number | null;
    known_cost: number;
    gross_profit: number | null;
    net_profit: number | null;
    net_revenue: number;
    import_amount: number;
    receipt_count: number;
    created_order_count: number;
    pending_order_count: number;
    cash_amount: number;
    transfer_amount: number;
    product_discount_amount: number;
    voucher_discount_amount: number;
    shipping_voucher_amount: number;
    voucher_amount: number;
    voucher_count: number;
    shipping_fee: number;
    expired_loss: number;
    return_amount: number;
    return_count: number;
    pending_refund_amount: number;
  };
  quality: { missing_cost_lines: number; legacy_completion_dates: number; missing_expiry_cost_lots: number;
    missing_recovered_cost_orders: number; unknown_voucher_scope_orders: number };
  daily: { date: string; revenue: number; import_amount: number; refund_amount: number; order_count: number; expired_loss: number }[];
  overview: { products: number; customers: number; subscribers: number; suppliers: number; pending_changes: number };
  payments: { method: string; paid_count: number; paid_amount: number; pending_count: number }[];
}
export interface InventoryRow {
  id: string;
  name: string;
  sku: string;
  unit: string;
  imported_quantity: number;
  sold_quantity: number;
  retained_sales_quantity: number;
  returned_quantity: number;
  expired_quantity: number;
  reserved_quantity: number;
  stock_quantity: number;
  available_quantity: number;
}
export interface InventoryMeta {
  from: string;
  to: string;
  as_of: string;
  import_amount: number;
  receipt_count: number;
  legacy_receipt_lines: number;
  units: string[];
  movements: { unit: string; imported_quantity: number; sold_quantity: number; returned_quantity: number; expired_quantity: number }[];
  best_sellers: InventoryRow[];
  expired_loss: number;
}
