module.exports = ({ test, assert, api, Product, Order, GoodsReceipt, User, Subscriber, getActors, getBaseUrl }) => {
    let number = 0;
    const fixture = async (expiry = '2099-12-31', method = 'COD') => {
        const suffix = ++number;
        const [sample, customer, staff] = await Promise.all([Product.findOne(), User.findOne({ role: 'CUSTOMER' }), User.findOne({ role: 'STAFF' })]);
        const product = await Product.create({ category_id: sample.category_id, code: 'QA-RET-' + suffix,
            slug: 'qa-ret-' + suffix, name: 'Hàng hoàn ' + suffix, status: 'PUBLISHED', images: [],
            variants: [{ sku: 'QA-RET-' + suffix, name: 'Túi', unit: 'túi', step_quantity: 1, list_price: 100,
                stocks: [{ batch_code: 'LOT', quantity: 3, expiry_date: expiry }] }] });
        const variant = product.variants[0];
        const order = await Order.create({ code: 'QA-RET-ORDER-' + suffix, checkout_code: 'QA-RET-ORDER-' + suffix,
            user_id: customer.id, total_amount: 200, discount_amount: 0, shipping_fee: 15, final_amount: 215,
            status: 'COMPLETED', payment_method: method, payment_status: 'PAID', paid_at: new Date(),
            shipping_address: { recipient_name: customer.full_name, phone: '0900000001', address_line: 'Địa chỉ thử' },
            status_history: [{ status: 'COMPLETED', changed_at: new Date() }],
            items: [{ product_id: product.id, variant_id: variant._id, variant_sku: variant.sku, name: product.name,
                variant_name: variant.name, unit: variant.unit, quantity: 2, list_price: 100, price: 100, line_total: 200,
                stock_allocations: [{ batch_code: 'LOT', quantity: 2, unit_cost: 60, expiry_date: expiry }] }] });
        const supplier = await require('../src/models/supplier').findOne();
        await GoodsReceipt.create({ created_by: staff.id, supplier_id: supplier.id, total_amount: 300,
            items: [{ product_id: product.id, variant_sku: variant.sku, name: product.name, unit: 'túi',
                batch_code: 'LOT', quantity: 5, unit_cost: 60, expiry_date: expiry }] });
        return { product, order, customer };
    };

    test('Hoàn đơn kiểm tra quyền/trạng thái/lý do và chỉ nhập lại đúng lô một lần khi gửi đồng thời', async () => {
        const { token, customerToken, limitedToken } = getActors();
        const { product, order } = await fixture();
        const url = '/staff/orders/' + order.id + '/status';
        const body = { expected_status: 'COMPLETED', status: 'RETURNED', note: 'Khách trả hàng còn tốt', restock: true };
        await api(url, 'PATCH', body, customerToken, 403);
        await api(url, 'PATCH', body, limitedToken, 403);
        await api(url, 'PATCH', { ...body, note: '' }, token, 400);
        await api(url, 'PATCH', { ...body, restock: 'true' }, token, 400);
        await api(url, 'PATCH', { ...body, expected_status: 'SHIPPING' }, token, 409);
        const results = await Promise.all([1, 2].map(() => fetch(getBaseUrl() + url, {
            method: 'PATCH', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        }).then(async (response) => ({ status: response.status, data: await response.json() }))));
        assert.deepEqual(results.map((row) => row.status).sort(), [200, 409]);
        const saved = await Order.findById(order.id);
        assert.equal(saved.status, 'RETURNED');
        assert.equal(saved.payment_status, 'PAID');
        assert.equal(saved.return_info.refund_status, 'PENDING');
        assert.equal(saved.return_info.recovered_cost, 120);
        assert.equal(saved.status_history.filter((row) => row.status === 'RETURNED').length, 1);
        assert.equal((await Product.findById(product.id)).variants[0].stocks[0].quantity, 5);
        const customerView = (await api('/order/' + order.checkout_code, 'GET', undefined, customerToken)).data;
        assert.equal(customerView.status, 'RETURNED');
        assert.equal(customerView.can_pay, false);
        assert.equal(customerView.return_info.refund_status, 'PENDING');
        assert.ok(!('recovered_cost' in customerView.return_info));
    });

    test('Hàng hết hạn được hoàn nhưng không được nhập lại để bán; xác nhận tiền và callback lặp không mở lại đơn', async () => {
        const { token, customerToken } = getActors();
        const { product, order } = await fixture('2020-01-01', 'VNPAY');
        const url = '/staff/orders/' + order.id;
        await api(url + '/status', 'PATCH', { expected_status: 'COMPLETED', status: 'RETURNED', note: 'Hàng không đạt', restock: true }, token, 409);
        assert.equal((await Order.findById(order.id)).status, 'COMPLETED');
        await api(url + '/status', 'PATCH', { expected_status: 'COMPLETED', status: 'RETURNED', note: 'Hàng không đạt', restock: false });
        assert.equal((await Product.findById(product.id)).variants[0].stocks[0].quantity, 3);
        const body = { confirmed: true, method: 'BANK_TRANSFER', reference: 'QA-TRANSFER-001' };
        await api(url + '/refund', 'POST', body, customerToken, 403);
        await api(url + '/refund', 'POST', { ...body, confirmed: false }, token, 400);
        await api(url + '/refund', 'POST', { ...body, reference: '' }, token, 400);
        await api(url + '/refund', 'POST', body);
        await api(url + '/refund', 'POST', body, token, 409);
        const saved = await Order.findById(order.id);
        assert.equal(saved.payment_status, 'REFUNDED');
        assert.equal(saved.return_info.refund_amount, 215);
        assert.equal(saved.return_info.recovered_cost, 0);
        assert.equal(saved.return_info.refund_reference, body.reference);
        await require('../src/services/order.services').updatePayment({ vnp_TxnRef: order.checkout_code, vnp_Amount: 215,
            vnp_ResponseCode: '00', vnp_TransactionStatus: '00', vnp_TransactionNo: 'LATE' });
        assert.equal((await Order.findById(order.id)).payment_status, 'REFUNDED');
        assert.equal((await Product.findById(product.id)).variants[0].stocks[0].quantity, 3);
    });

    test('Báo cáo mới có bộ lọc ngày, thống kê hoàn/nhập/hết hạn và nhà cung cấp; SKU bán chạy không cộng lẫn đơn vị', async () => {
        const { adminToken, token } = getActors();
        const revenue = (await api('/admin/reports/revenue?period=today', 'GET', undefined, adminToken)).data;
        assert.equal(revenue.from, revenue.to);
        for (const key of ['import_amount', 'cash_amount', 'transfer_amount', 'voucher_amount', 'shipping_fee', 'expired_loss', 'return_amount', 'net_profit'])
            assert.ok(key in revenue.stats);
        assert.ok(revenue.stats.return_count >= 2);
        assert.ok(revenue.stats.refund_amount >= 215);
        await api('/admin/reports/revenue?period=invalid', 'GET', undefined, adminToken, 400);
        const inventory = await api('/admin/reports/inventory?period=7days&sort=sold_asc&unit=t%C3%BAi', 'GET', undefined, adminToken);
        assert.ok(inventory.data.every((row) => row.unit === 'túi'));
        assert.ok(inventory.data.every((row) => 'expired_quantity' in row && 'returned_quantity' in row));
        const report = (await api('/admin/reports/suppliers?period=today', 'GET', undefined, adminToken)).data;
        assert.ok(report.items.some((item) => item.amount > 0));
        await api('/admin/reports/suppliers', 'GET', undefined, token, 403);
    });

    test('Danh sách nhận email chỉ gồm người đang đăng ký, tìm kiếm/phân trang và không lộ token hủy đăng ký', async () => {
        const { token, customerToken } = getActors();
        await Subscriber.create([{ email: 'qa-visible@example.invalid', is_active: true, unsubscribe_token: 'a'.repeat(64) },
            { email: 'qa-hidden@example.invalid', is_active: false, unsubscribe_token: 'b'.repeat(64) }]);
        const list = await api('/staff/subscribers?keyword=qa-visible&pageSize=1', 'GET', undefined, token);
        assert.equal(list.totalElements, 1);
        assert.equal(list.data[0].email, 'qa-visible@example.invalid');
        assert.ok(!JSON.stringify(list).includes('unsubscribe_token'));
        assert.ok(!(await api('/staff/subscribers?keyword=qa-hidden')).data.length);
        await api('/staff/subscribers', 'GET', undefined, customerToken, 403);
    });
};
