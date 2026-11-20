const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getReportRange } = require('../src/utils/report.util');
const { buildRevenueReport } = require('../src/utils/revenueReport.util');

const range = getReportRange({ from: '2026-01-02', to: '2026-01-02' });
const order = (values = {}) => ({ code: 'A', status: 'COMPLETED', payment_method: 'COD', payment_status: 'PAID',
    created_at: new Date('2026-01-01T02:00Z'), final_amount: 175000, shipping_fee: 15000,
    discount_amount: 40000, coupon_discount_amount: 10000, coupon_scope: 'SHIPPING',
    status_history: [{ status: 'COMPLETED', changed_at: new Date('2026-01-02T02:00Z') }],
    items: [{ quantity: 2, stock_allocations: [{ quantity: 2, unit_cost: 50000 }] }], ...values });
const report = (orders, extra = {}) => buildRevenueReport({ orders, receipts: [], products: [], range, ...extra });

test('Voucher không bị trừ lần hai; tiền nhập chưa bán không bị trừ vào lợi nhuận', () => {
    const data = report([order()], { receipts: [{ created_at: new Date('2026-01-02T02:00Z'), total_amount: 9000000, items: [] }] });
    assert.equal(data.stats.revenue, 175000);
    assert.equal(data.stats.product_discount_amount, 30000);
    assert.equal(data.stats.voucher_amount, 10000);
    assert.equal(data.stats.shipping_voucher_amount, 10000);
    assert.equal(data.stats.shipping_fee, 5000);
    assert.equal(data.stats.import_amount, 9000000);
    assert.equal(data.stats.net_profit, 75000);
    assert.equal(data.stats.cash_amount, 175000);
    assert.equal(data.daily.reduce((sum, row) => sum + row.revenue, 0), 175000);
});

test('Hoàn khác kỳ: nhận hoàn đảo doanh thu/giá vốn, trả tiền được ghi vào ngày thực trả', () => {
    const returned = order({ status: 'RETURNED', payment_status: 'REFUNDED',
        status_history: [{ status: 'COMPLETED', changed_at: new Date('2026-01-01T02:00Z') }],
        return_info: { returned_at: new Date('2026-01-02T03:00Z'), restocked: true, recovered_cost: 100000,
            refund_amount: 175000, refund_status: 'COMPLETED', refunded_at: new Date('2026-01-03T03:00Z') } });
    const data = report([returned]);
    assert.equal(data.stats.revenue, 0);
    assert.equal(data.stats.return_amount, 175000);
    assert.equal(data.stats.refund_amount, 0);
    assert.equal(data.stats.net_profit, -75000);
    const nextDay = report([returned], { range: getReportRange({ from: '2026-01-03', to: '2026-01-03' }) });
    assert.equal(nextDay.stats.refund_amount, 175000);
    assert.equal(nextDay.stats.net_profit, 0);
});

test('Hoàn không nhập lại kho vẫn mất giá vốn; chưa thực trả vẫn có nghĩa vụ hoàn tiền', () => {
    const data = report([order({ status: 'RETURNED', return_info: { returned_at: new Date('2026-01-02T03:00Z'),
        restocked: false, recovered_cost: 0, refund_amount: 175000, refund_status: 'PENDING' } })]);
    assert.equal(data.stats.pending_refund_amount, 175000);
    assert.equal(data.stats.refund_amount, 0);
    assert.equal(data.stats.net_profit, -100000);
});

test('Tồn hết hạn tính phần còn trong lô, đúng giá vốn lô và không tính ngày vẫn còn hạn', () => {
    const stock = { batch_code: 'EXPIRED', quantity: 3, expiry_date: new Date('2026-01-01'), manufactured_date: null };
    const products = [{ _id: 'p', name: 'Rau', variants: [{ sku: 'RAU', unit: 'kg', stocks: [stock] }] }];
    const receipts = [{ created_at: new Date('2025-12-25'), total_amount: 100000,
        items: [{ ...stock, product_id: 'p', variant_sku: 'RAU', quantity: 10, unit_cost: 10000 }] }];
    const data = report([], { products, receipts });
    assert.equal(data.stats.expired_loss, 30000);
    assert.equal(data.stats.net_profit, -30000);
    assert.equal(data.expired_lots[0].quantity, 3);
    assert.equal(report([], { products, receipts, range: getReportRange({ from: '2026-01-01', to: '2026-01-01' }) }).stats.expired_loss, 0);
    const missing = report([], { products });
    assert.equal(missing.stats.net_profit, null);
    assert.equal(missing.quality.missing_expiry_cost_lots, 1);
});

test('Bộ lọc 3/7 ngày, tháng, quý, năm giữ đủ hai đầu kỳ; mặc định hôm nay', () => {
    assert.equal(getReportRange({ period: '3days', to: '2026-11-06' }).from, '2026-11-04');
    assert.equal(getReportRange({ period: '7days', to: '2026-11-06' }).from, '2026-10-31');
    assert.equal(getReportRange({ period: 'month', to: '2026-11-06' }).from, '2026-10-07');
    assert.equal(getReportRange({ period: 'quarter', to: '2026-11-06' }).from, '2026-08-07');
    assert.equal(getReportRange({ period: 'year', to: '2026-11-06' }).from, '2025-11-07');
    assert.equal(getReportRange({ period: 'month', to: '2026-03-31' }).from, '2026-03-01');
    assert.equal(getReportRange({}).from, getReportRange({}).to);
    assert.throws(() => getReportRange({ period: 'invalid' }));
});
