const { completedAt, getOrderCost, getExpiredLots } = require('./report.util');
const { parseDate } = require('./date.util');

const inRange = (date, range) => date && new Date(date) >= range.start && new Date(date) < range.end;
const dayOf = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(date));

// Tính từ dữ liệu chụp trong đơn/phiếu nhập. Khoản đã giảm trong final_amount không bị trừ thêm lần nữa.
const buildRevenueReport = ({ orders, receipts, products, promotions = [], range }) => {
    const completed = orders.filter((order) => ['COMPLETED', 'RETURNED'].includes(order.status) &&
        ['PAID', 'REFUNDED'].includes(order.payment_status) && inRange(completedAt(order), range));
    const returns = orders.filter((order) => order.status === 'RETURNED' && inRange(order.return_info?.returned_at, range));
    const refunds = orders.filter((order) => order.return_info?.refund_status === 'COMPLETED' &&
        inRange(order.return_info?.refunded_at, range));
    const imports = receipts.filter((receipt) => inRange(receipt.created_at, range));
    const expired = getExpiredLots(products, receipts, range);
    const stats = { revenue: 0, refund_amount: 0, return_amount: 0, pending_refund_amount: 0,
        order_count: completed.length, created_order_count: orders.filter((order) => inRange(order.created_at, range)).length,
        pending_order_count: orders.filter((order) => order.status === 'PENDING').length,
        return_count: returns.length, import_amount: imports.reduce((sum, receipt) => sum + receipt.total_amount, 0),
        receipt_count: imports.length, cash_amount: 0, transfer_amount: 0, product_discount_amount: 0,
        voucher_discount_amount: 0, shipping_voucher_amount: 0, voucher_amount: 0, voucher_count: 0,
        shipping_fee: 0, expired_loss: 0, known_cost: 0, recovered_cost: 0 };
    const quality = { missing_cost_lines: 0, legacy_completion_dates: 0,
        missing_expiry_cost_lots: 0, missing_recovered_cost_orders: 0, unknown_voucher_scope_orders: 0 };
    const daily = [];
    for (let date = parseDate(range.from); date <= parseDate(range.to); date = new Date(date.getTime() + 86400000))
        daily.push({ date: date.toISOString().slice(0, 10), revenue: 0, import_amount: 0, refund_amount: 0, order_count: 0, expired_loss: 0 });
    const addDay = (date, field, value) => { const day = daily.find((item) => item.date === dayOf(date)); if (day) day[field] += value; };
    let legacyRefund = 0;
    for (const order of completed) {
        const cost = getOrderCost(order, receipts);
        stats.revenue += order.final_amount;
        stats.known_cost += cost.amount;
        quality.missing_cost_lines += cost.missing;
        if (!(order.status_history || []).some((event) => event.status === 'COMPLETED')) quality.legacy_completion_dates++;
        stats[order.payment_method === 'COD' ? 'cash_amount' : 'transfer_amount'] += order.final_amount;
        const coupon = order.coupon_discount_amount || 0;
        const scope = order.coupon_scope || promotions.find((promotion) => promotion.code === order.coupon_code)?.promotion_scope;
        stats.product_discount_amount += Math.max(0, (order.discount_amount || 0) - coupon);
        stats.voucher_amount += coupon;
        if (coupon) {
            stats.voucher_count++;
            if (scope === 'SHIPPING') stats.shipping_voucher_amount += coupon;
            else if (scope === 'PRODUCT') stats.voucher_discount_amount += coupon;
            else quality.unknown_voucher_scope_orders++;
        }
        stats.shipping_fee += Math.max(0, (order.shipping_fee || 0) - (scope === 'SHIPPING' ? coupon : 0));
        if (order.payment_status === 'REFUNDED' && !order.return_info?.returned_at) legacyRefund += order.final_amount;
        addDay(completedAt(order), 'revenue', order.final_amount);
        addDay(completedAt(order), 'order_count', 1);
    }
    for (const order of returns) {
        stats.return_amount += order.return_info.refund_amount;
        if (order.return_info.refund_status === 'PENDING') stats.pending_refund_amount += order.return_info.refund_amount;
        if (order.return_info.restocked) {
            if (order.return_info.recovered_cost == null) quality.missing_recovered_cost_orders++;
            else stats.recovered_cost += order.return_info.recovered_cost;
        }
    }
    for (const order of refunds) {
        stats.refund_amount += order.return_info.refund_amount;
        addDay(order.return_info.refunded_at, 'refund_amount', order.return_info.refund_amount);
    }
    stats.refund_amount += legacyRefund;
    for (const receipt of imports) addDay(receipt.created_at, 'import_amount', receipt.total_amount);
    for (const lot of expired) {
        if (lot.amount === null) quality.missing_expiry_cost_lots++;
        else { stats.expired_loss += lot.amount; addDay(lot.loss_date + 'T00:00:00+07:00', 'expired_loss', lot.amount); }
    }
    stats.net_revenue = stats.revenue - stats.return_amount - legacyRefund;
    stats.cost = quality.missing_cost_lines || quality.missing_recovered_cost_orders ? null : stats.known_cost - stats.recovered_cost;
    stats.gross_profit = stats.cost === null ? null : stats.net_revenue - stats.cost;
    stats.net_profit = stats.gross_profit === null || quality.missing_expiry_cost_lots
        ? null : stats.gross_profit - stats.expired_loss;
    const payments = ['COD', 'VNPAY', 'MOMO'].map((method) => {
        const paid = completed.filter((order) => order.payment_method === method);
        const pending = orders.filter((order) => order.payment_method === method && order.payment_status === 'UNPAID' &&
            !['CANCELLED', 'RETURNED'].includes(order.status) && inRange(order.created_at, range));
        return { method, paid_count: new Set(paid.map((order) => order.checkout_code || order.code)).size,
            paid_amount: paid.reduce((sum, order) => sum + order.final_amount, 0),
            pending_count: new Set(pending.map((order) => order.checkout_code || order.code)).size };
    }).filter((row) => row.method !== 'MOMO' || row.paid_count || row.pending_count);
    return { from: range.from, to: range.to, stats, quality, daily, payments, expired_lots: expired };
};

module.exports = { buildRevenueReport };
