// Tổng hợp doanh thu, giá vốn và nhập/bán/tồn từ đơn hàng, sản phẩm và phiếu nhập của cửa hàng.
const mongoose = require('mongoose');
const Category = require('../models/category');
const User = require('../models/user');
const Product = require('../models/product');
const Order = require('../models/order');
const GoodsReceipt = require('../models/goodsReceipt');
const { STAFF_PERMISSIONS } = require('../utils/permissions.util');
const { getReportRange, completedAt, getExpiredLots } = require('../utils/report.util');
const { getToday, parseDate } = require('../utils/date.util');
const { normalizeSearch } = require('../utils/string.util');

// Chỉ trả hồ sơ phiên quản trị viên đã đăng nhập.
const getSession = async (userId) => {
    const user = await User.findById(userId).select('full_name email role');
    if (!user || user.role !== 'ADMIN') throw new Error('RESOURCE_NOT_FOUND');
    return {
        user: { id: user._id.toString(), full_name: user.full_name, email: user.email, role: user.role }
    };
};

// Chuẩn bị danh mục và các mã quyền cho dropdown/bộ lọc của trang quản trị.
const getLookups = async (userId) => ({
    ...(await getSession(userId)),
    permissions: STAFF_PERMISSIONS,
    categories: (await Category.find().sort({ name: 1 }).lean()).map((item) => ({ id: item._id.toString(), name: item.name }))
});

// Lấy các đơn hoàn tất trong kỳ theo ngày Việt Nam, cộng doanh thu/hoàn tiền và đối chiếu giá vốn.
const getRevenue = async (query) => {
    const range = getReportRange(query);
    const [orders, receipts, products, promotions, subscribers, pendingChanges, customers, suppliers] = await Promise.all([
        Order.find().lean(), GoodsReceipt.find().lean(), Product.find().lean(),
        require('../models/promotion').find().select('code promotion_scope').lean(),
        require('../models/subscriber').countDocuments({ is_active: true }),
        require('../models/productChange').countDocuments({ status: 'PENDING' }),
        User.countDocuments({ role: 'CUSTOMER' }), require('../models/supplier').countDocuments()
    ]);
    const report = require('../utils/revenueReport.util').buildRevenueReport({ orders, receipts, products, promotions, range });
    return { ...report, overview: { products: products.length, customers, subscribers, suppliers, pending_changes: pendingChanges } };
};

// Đối chiếu nhập, bán và tồn theo từng SKU/đơn vị; tồn hiển thị là tồn hiện tại.
const getInventoryReport = async (query, pagination) => {
    const range = getReportRange(query);
    if (query.category_id && (!mongoose.isObjectIdOrHexString(query.category_id) || !(await Category.exists({ _id: query.category_id }))))
        throw new Error('INVALID_DATA');
    if (query.sort && !['name', 'sold_desc', 'sold_asc'].includes(query.sort)) throw new Error('INVALID_DATA');
    const [products, allReceipts, orders] = await Promise.all([
        Product.find(query.category_id ? { category_id: query.category_id } : {}).lean(),
        GoodsReceipt.find().lean(),
        Order.find({ status: { $in: ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'RETURNED'] } }).lean()
    ]);
    const receipts = allReceipts.filter((item) => item.created_at >= range.start && item.created_at < range.end);
    const rows = new Map();
    const rowFor = (productId, sku, unit, name) => {
        const key = String(productId) + '|' + sku + '|' + unit;
        if (!rows.has(key))
            rows.set(key, {
                id: key,
                product_id: String(productId),
                name,
                sku,
                unit,
                imported_quantity: 0,
                sold_quantity: 0,
                retained_sales_quantity: 0,
                returned_quantity: 0,
                expired_quantity: 0,
                reserved_quantity: 0,
                stock_quantity: 0,
                available_quantity: 0
            });
        return rows.get(key);
    };
    const today = parseDate(getToday());
    for (const product of products)
        for (const variant of product.variants) {
            const row = rowFor(product._id, variant.sku, variant.unit, product.name);
            for (const lot of variant.stocks) {
                row.stock_quantity += lot.quantity;
                if (lot.expiry_date >= today) row.available_quantity += lot.quantity;
            }
        }
    let importAmount = 0,
        receiptCount = 0,
        missingMetadata = 0;
    for (const receipt of receipts) {
        let included = false;
        for (const item of receipt.items) {
            const product = products.find((entry) => String(entry._id) === String(item.product_id));
            if (!product && query.category_id) continue;
            const variant = product?.variants.find((entry) => entry.sku === item.variant_sku);
            if (!item.unit) missingMetadata++;
            rowFor(
                item.product_id,
                item.variant_sku,
                item.unit || variant?.unit || 'chưa rõ',
                item.name || product?.name || 'Sản phẩm không còn trong danh mục'
            ).imported_quantity += item.quantity;
            importAmount += item.quantity * item.unit_cost;
            included = true;
        }
        if (included) receiptCount++;
    }
    for (const order of orders)
        for (const item of order.items) {
            const product = products.find((entry) => String(entry._id) === String(item.product_id));
            if (!product && query.category_id) continue;
            const variant = product?.variants.find((entry) => String(entry._id) === String(item.variant_id));
            const row = rowFor(
                item.product_id,
                item.variant_sku || variant?.sku || 'chưa rõ',
                item.unit || variant?.unit || 'chưa rõ',
                item.name || product?.name || 'Sản phẩm không còn trong danh mục'
            );
            if (['COMPLETED', 'RETURNED'].includes(order.status)) {
                if (completedAt(order) >= range.start && completedAt(order) < range.end) {
                    row.sold_quantity += item.quantity;
                    if (order.status === 'COMPLETED') row.retained_sales_quantity += item.quantity;
                }
                if (order.status === 'RETURNED' && order.return_info?.returned_at >= range.start && order.return_info.returned_at < range.end)
                    row.returned_quantity += item.quantity;
            } else row.reserved_quantity += item.quantity;
        }
    const expired = getExpiredLots(products, allReceipts, range);
    for (const lot of expired) rowFor(lot.product_id, lot.sku, lot.unit, lot.name).expired_quantity += lot.quantity;
    const keyword = normalizeSearch(query.keyword || '');
    const matched = [...rows.values()]
        .filter((row) => (!keyword || normalizeSearch(row.name + ' ' + row.sku).includes(keyword)) && (!query.unit || row.unit === query.unit))
        .sort((a, b) => (query.sort === 'sold_desc' ? b.retained_sales_quantity - a.retained_sales_quantity :
            query.sort === 'sold_asc' ? a.retained_sales_quantity - b.retained_sales_quantity : 0) || a.name.localeCompare(b.name, 'vi') || a.sku.localeCompare(b.sku));
    for (const row of matched)
        for (const key of ['imported_quantity', 'sold_quantity', 'retained_sales_quantity', 'returned_quantity', 'expired_quantity', 'reserved_quantity', 'stock_quantity', 'available_quantity'])
            row[key] = Math.round(row[key] * 1000) / 1000;
    const units = [...new Set([...rows.values()].map((row) => row.unit))].sort();
    const movements = [...new Set(matched.map((row) => row.unit))].map((unit) => {
        const items = matched.filter((row) => row.unit === unit);
        return { unit, imported_quantity: items.reduce((sum, row) => sum + row.imported_quantity, 0),
            sold_quantity: items.reduce((sum, row) => sum + row.sold_quantity, 0),
            returned_quantity: items.reduce((sum, row) => sum + row.returned_quantity, 0),
            expired_quantity: items.reduce((sum, row) => sum + row.expired_quantity, 0) };
    });
    const bestSellers = matched.filter((row) => row.retained_sales_quantity > 0).sort((a, b) =>
        (query.sort === 'sold_asc' ? a.retained_sales_quantity - b.retained_sales_quantity : b.retained_sales_quantity - a.retained_sales_quantity) || a.sku.localeCompare(b.sku));
    return {
        items: matched.slice(pagination.offset, pagination.offset + pagination.pageSize),
        totalElements: matched.length,
        meta: {
            from: range.from,
            to: range.to,
            as_of: new Date(),
            import_amount: Math.round(importAmount),
            receipt_count: receiptCount,
            legacy_receipt_lines: missingMetadata,
            units, movements,
            best_sellers: units.flatMap((unit) => bestSellers.filter((row) => row.unit === unit).slice(0, 30)),
            expired_lots: expired,
            expired_loss: expired.reduce((sum, lot) => sum + (lot.amount || 0), 0)
        }
    };
};

module.exports = { getSession, getLookups, getRevenue, getInventoryReport };
