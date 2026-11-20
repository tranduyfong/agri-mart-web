// Các phép tính dùng chung cho báo cáo: khoảng ngày Việt Nam, ngày hoàn tất và giá vốn theo lô đã xuất.
const { parseDate, getToday } = require('./date.util');

// Đổi khoảng ngày lọc thành mốc đầu/cuối theo Việt Nam; mốc cuối dùng điều kiện nhỏ hơn.
const getReportRange = (query) => {
    const to = query.to || getToday();
    let from = query.from || to;
    if (!query.from && query.period) {
        const date = parseDate(to);
        const days = { today: 1, '3days': 3, '7days': 7 };
        const months = { month: 1, quarter: 3, year: 12 };
        if (!date || (!days[query.period] && !months[query.period])) throw new Error('INVALID_REPORT_RANGE');
        if (days[query.period]) date.setUTCDate(date.getUTCDate() - days[query.period] + 1);
        else {
            const day = date.getUTCDate();
            date.setUTCDate(1);
            date.setUTCMonth(date.getUTCMonth() - months[query.period]);
            const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
            date.setUTCDate(Math.min(day, lastDay) + 1);
        }
        from = date.toISOString().slice(0, 10);
    }
    const start = parseDate(from),
        last = parseDate(to);
    if (!start || !last || start > last || last - start > 366 * 86400000) throw new Error('INVALID_REPORT_RANGE');
    // Mốc lọc theo ngày Việt Nam, khoảng nửa mở [đầu ngày, đầu ngày kế tiếp).
    return { from, to, start: new Date(start.getTime() - 7 * 3600000), end: new Date(last.getTime() + 17 * 3600000) };
};

// Ưu tiên lịch sử hoàn tất; đơn cũ thiếu lịch sử mới dùng mốc dự phòng.
const completedAt = (order) => {
    const event = (order.status_history || []).filter((item) => item.status === 'COMPLETED').at(-1);
    return event?.changed_at || order.created_at;
};

// Bình quân gia quyền trong đúng lô, chỉ lấy các phiếu nhập đã tồn tại khi xuất hàng.
const getAllocationCost = (allocation, item, receipts, asOf) => {
    if (Number.isFinite(allocation.unit_cost) && allocation.unit_cost >= 0) return allocation.unit_cost;
    let quantity = 0,
        amount = 0;
    for (const receipt of receipts) {
        if (receipt.created_at > asOf) continue;
        for (const row of receipt.items) {
            if (
                String(row.product_id) !== String(item.product_id) ||
                row.variant_sku !== item.variant_sku ||
                row.batch_code !== allocation.batch_code
            )
                continue;
            if (new Date(row.expiry_date).getTime() !== new Date(allocation.expiry_date).getTime()) continue;
            if (
                (row.manufactured_date ? new Date(row.manufactured_date).getTime() : null) !==
                (allocation.manufactured_date ? new Date(allocation.manufactured_date).getTime() : null)
            )
                continue;
            quantity += row.quantity;
            amount += row.quantity * row.unit_cost;
        }
    }
    return quantity ? amount / quantity : null;
};

// Cộng giá vốn các lô của đơn; thiếu thông tin phải báo thiếu thay vì tự coi giá vốn bằng 0.
const getOrderCost = (order, receipts) => {
    let amount = 0,
        missing = 0;
    for (const item of order.items) {
        const allocations = item.stock_allocations || [];
        const allocated = allocations.reduce((sum, row) => sum + row.quantity, 0);
        if (!allocations.length || Math.abs(allocated - item.quantity) > 0.00001) {
            missing++;
            continue;
        }
        let lineCost = 0,
            complete = true;
        for (const allocation of allocations) {
            const cost = getAllocationCost(allocation, item, receipts, order.created_at);
            if (cost === null) {
                complete = false;
                break;
            }
            lineCost += cost * allocation.quantity;
        }
        if (complete) amount += lineCost;
        else missing++;
    }
    return { amount: Math.round(amount), missing };
};

// Giá trị phần tồn còn lại đã hết hạn. Ngày ghi nhận là ngày kế tiếp hạn dùng theo Việt Nam.
const getExpiredLots = (products, receipts, range) => {
    const today = getToday();
    const rows = [];
    for (const product of products) for (const variant of product.variants) for (const lot of variant.stocks) {
        const expiry = new Date(lot.expiry_date);
        const lossDate = new Date(expiry.getTime() + 86400000).toISOString().slice(0, 10);
        if (lot.quantity <= 0 || lossDate > today || lossDate < range.from || lossDate > range.to) continue;
        const moment = new Date(parseDate(lossDate).getTime() - 7 * 3600000);
        const cost = getAllocationCost(lot, { product_id: product._id, variant_sku: variant.sku }, receipts, moment);
        rows.push({ product_id: String(product._id), name: product.name, sku: variant.sku, unit: variant.unit,
            batch_code: lot.batch_code, expiry_date: expiry, loss_date: lossDate, quantity: lot.quantity,
            amount: cost === null ? null : Math.round(cost * lot.quantity) });
    }
    return rows;
};

module.exports = { getReportRange, completedAt, getAllocationCost, getOrderCost, getExpiredLots };
