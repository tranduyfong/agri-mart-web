// Kiểm tra đăng bán khi duyệt trên DB/server tạm của bộ nhân viên.
module.exports = ({ test, assert, api, Product, ProductChange, GoodsReceipt, getActors }) => {
    const makeProduct = async (code, status = 'DRAFT') => {
        const category = (await api('/staff/lookups')).data.categories[0];
        return Product.create({
            category_id: category.id, code, name: code, slug: code.toLowerCase(), status,
            images: ['https://example.invalid/product.png'],
            variants: [{ sku: code, name: 'Túi 500g', unit: 'túi', step_quantity: 1, list_price: 30000 }]
        });
    };
    const newRow = async (code, image = 'https://example.invalid/import.png') => ({
        code, sku: code, name: code, variant_name: 'Túi 500g', unit: 'túi', step_quantity: 1,
        category_slug: (await api('/staff/lookups')).data.categories[0].slug,
        quantity: 2, unit_cost: 18000, list_price: 30000, batch_code: code + '-LOT',
        expiry_date: '2099-12-31', image_url: image
    });
    const submit = async (rows, key, extra = {}) => {
        const supplier_id = (await api('/staff/lookups')).data.suppliers[0].id;
        return (await api('/staff/imports', 'POST', {
            rows, supplier_id, import_key: key, source_file: key + '.xlsx', ...extra
        }, getActors().token, 202)).data;
    };

    test('Admin tick Hiển thị đang bán: gộp nhiều SKU, đăng bản nháp đủ ảnh và giữ sản phẩm ngừng bán', async () => {
        const { adminToken } = getActors();
        const draft = await makeProduct('QA-PUBLISH-DRAFT');
        const archived = await makeProduct('QA-PUBLISH-ARCHIVED', 'ARCHIVED');
        const unrelated = await makeProduct('QA-PUBLISH-UNRELATED');
        const first = await newRow('QA-PUBLISH-NEW', '');
        const second = { ...first, sku: first.sku + '-SECOND', variant_name: 'Túi 1kg', image_url: 'https://example.invalid/second.png' };
        const missingImage = await newRow('QA-PUBLISH-NOIMAGE', '');
        const rows = [first, second, missingImage,
            { sku: draft.variants[0].sku, quantity: 2, unit_cost: 18000, batch_code: 'DRAFT-LOT', expiry_date: '2099-12-31' },
            { sku: archived.variants[0].sku, quantity: 2, unit_cost: 18000, batch_code: 'ARCHIVE-LOT', expiry_date: '2099-12-31' }];
        const pending = await submit(rows, 'qa-publish-import-checkbox');
        assert.equal(await Product.countDocuments({ code: first.code }), 0);
        const reviewed = (await api('/admin/product-changes/' + pending.request_id + '/review', 'PATCH',
            { status: 'APPROVED', note: '', publish_products: true }, adminToken)).data;
        assert.equal(reviewed.result.publish_products, true);
        assert.equal(reviewed.result.published_products, 2, 'Đếm sản phẩm, không đếm số SKU/dòng');
        assert.equal(reviewed.result.unpublished_products.length, 1);
        assert.equal(reviewed.result.unpublished_products[0].code, missingImage.code);
        const published = await Product.findOne({ code: first.code });
        assert.equal(published.status, 'PUBLISHED');
        assert.equal(published.variants.length, 2);
        assert.equal((await Product.findById(draft.id)).status, 'PUBLISHED');
        assert.equal((await Product.findById(archived.id)).status, 'ARCHIVED');
        assert.equal((await Product.findById(unrelated.id)).status, 'DRAFT');
        assert.equal((await Product.findOne({ code: missingImage.code })).status, 'DRAFT');
        await api('/product/' + published.slug);
        await api('/admin/product-changes/' + pending.request_id + '/review', 'PATCH',
            { status: 'APPROVED', note: '', publish_products: true }, adminToken, 409);
        assert.equal(await GoodsReceipt.countDocuments({ import_key: 'qa-publish-import-checkbox' }), 1);
        assert.equal((await Product.findOne({ code: first.code })).variants[0].stocks[0].quantity, 2);
        const history = (await api('/staff/product-changes/' + pending.request_id)).data;
        assert.equal(history.result.published_products, 2);
    });

    test('Nhân viên không tự đăng bán qua payload; bỏ tick giữ nháp và kiểm tra boolean ở API duyệt', async () => {
        const { token, adminToken } = getActors();
        const row = await newRow('QA-PUBLISH-UNCHECKED');
        const pending = await submit([row], 'qa-publish-unchecked-import', { publish_products: true });
        const url = '/admin/product-changes/' + pending.request_id + '/review';
        await api(url, 'PATCH', { status: 'APPROVED', note: '', publish_products: true }, token, 403);
        await api(url, 'PATCH', { status: 'APPROVED', note: '', publish_products: 'true' }, adminToken, 400);
        assert.equal((await ProductChange.findById(pending.request_id)).status, 'PENDING');
        assert.equal(await Product.countDocuments({ code: row.code }), 0);
        // Kể cả payload cũ có cờ này, quyết định bỏ tick của ADMIN vẫn được ưu tiên.
        await ProductChange.updateOne({ _id: pending.request_id }, { $set: { 'data.publish_products': true } });
        await api(url, 'PATCH', { status: 'APPROVED', note: '' }, adminToken);
        assert.equal((await Product.findOne({ code: row.code })).status, 'DRAFT');
    });

    test('Từ chối phiếu không được đăng bán; tùy chọn chỉ áp dụng cho duyệt nhập hàng', async () => {
        const { adminToken } = getActors();
        const row = await newRow('QA-PUBLISH-REJECT');
        const pending = await submit([row], 'qa-publish-rejected-import');
        const url = '/admin/product-changes/' + pending.request_id + '/review';
        await api(url, 'PATCH', { status: 'REJECTED', note: 'Không nhập', publish_products: true }, adminToken, 400);
        await api(url, 'PATCH', { status: 'REJECTED', note: 'Không nhập', publish_products: false }, adminToken);
        assert.equal(await Product.countDocuments({ code: row.code }), 0);
        assert.equal(await GoodsReceipt.countDocuments({ import_key: 'qa-publish-rejected-import' }), 0);
    });

    test('Nhập lỗi khi đã ghi dòng đầu: hủy cả phiếu, sản phẩm và quyết định đăng bán', async () => {
        const { adminToken } = getActors();
        const existing = await makeProduct('QA-PUBLISH-ROLLBACK-OLD');
        existing.variants[0].stocks.push({ batch_code: 'ROLLBACK-LOT', quantity: 3,
            list_price: 30000, expiry_date: new Date('2099-12-31') });
        await existing.save();
        const fresh = await newRow('QA-PUBLISH-ROLLBACK-NEW');
        const pending = await submit([fresh, { sku: existing.variants[0].sku, quantity: 2,
            unit_cost: 18000, list_price: 30000, batch_code: 'ROLLBACK-LOT', expiry_date: '2099-12-31' }],
        'qa-publish-rollback-import');
        existing.variants[0].stocks[0].manufactured_date = new Date('2026-01-01');
        await existing.save();
        await api('/admin/product-changes/' + pending.request_id + '/review', 'PATCH',
            { status: 'APPROVED', note: '', publish_products: true }, adminToken, 400);
        assert.equal(await Product.countDocuments({ code: fresh.code }), 0);
        assert.equal((await Product.findById(existing.id)).status, 'DRAFT');
        assert.equal((await Product.findById(existing.id)).variants[0].stocks[0].quantity, 3);
        assert.equal((await ProductChange.findById(pending.request_id)).status, 'PENDING');
        assert.equal(await GoodsReceipt.countDocuments({ import_key: 'qa-publish-rollback-import' }), 0);
    });
};
