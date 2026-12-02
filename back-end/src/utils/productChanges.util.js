// Chỉ lấy các trường đã sửa để màn hình duyệt không phải hiển thị lại toàn bộ sản phẩm.
const getProductChanges = (before, after) => {
    if (!before || !after) return [];
    const changes = [];
    const add = (key, label, oldValue, newValue, type = 'text', context = {}) => {
        if (JSON.stringify(oldValue ?? null) === JSON.stringify(newValue ?? null)) return;
        changes.push({ key, label, before: oldValue ?? null, after: newValue ?? null, type, ...context });
    };

    for (const [field, label] of [
        ['name', 'Tên sản phẩm'], ['code', 'Mã sản phẩm'],
        ['description', 'Mô tả'], ['status', 'Trạng thái']
    ]) add(field, label, before[field], after[field], field === 'status' ? 'status' : 'text');

    if (before.category_id !== after.category_id) {
        changes.push({ key: 'category', label: 'Danh mục', type: 'text',
            before: before.category_name || before.category_id, after: after.category_name || after.category_id });
    }

    const oldImages = before.images || [], newImages = after.images || [];
    const removed = oldImages.filter((url) => !newImages.includes(url));
    const added = newImages.filter((url) => !oldImages.includes(url));
    if (removed.length || added.length) {
        add('images', 'Hình ảnh', removed, added, 'images');
        if (oldImages[0] !== newImages[0] && !removed.includes(oldImages[0]) && !added.includes(newImages[0]))
            add('thumbnail', 'Ảnh đại diện', oldImages.slice(0, 1), newImages.slice(0, 1), 'images');
    } else {
        add('image_order', 'Thứ tự hình ảnh',
            oldImages.filter((url, index) => url !== newImages[index]),
            newImages.filter((url, index) => url !== oldImages[index]), 'images');
    }

    const oldVariants = before.variants || [], newVariants = after.variants || [];
    const ids = new Set([...oldVariants, ...newVariants].map((variant) => variant.id));
    for (const id of ids) {
        const oldVariant = oldVariants.find((variant) => variant.id === id);
        const newVariant = newVariants.find((variant) => variant.id === id);
        const variant = newVariant || oldVariant;
        const context = { sku: variant.sku, variant_name: variant.name };
        for (const [field, label] of [
            ['sku', 'SKU'], ['name', 'Tên quy cách'], ['unit', 'Đơn vị'],
            ['step_quantity', 'Bước bán'], ['list_price', 'Giá niêm yết mặc định']
        ]) add(id + '.' + field, label, oldVariant?.[field], newVariant?.[field],
            field === 'list_price' ? 'price' : 'text', context);

        // Bản chụp cũ thiếu giá lô không đủ cơ sở để coi mọi lô hiện có là thay đổi mới.
        if (oldVariant && !oldVariant.lot_prices) continue;
        const oldLots = oldVariant?.lot_prices || [], newLots = newVariant?.lot_prices || [];
        const batches = new Set([...oldLots, ...newLots].map((lot) => lot.batch_code));
        for (const batch of batches) {
            const oldLot = oldLots.find((lot) => lot.batch_code === batch);
            const newLot = newLots.find((lot) => lot.batch_code === batch);
            const lotContext = { ...context, batch_code: batch, expiry_date: newLot?.expiry_date || oldLot?.expiry_date };
            add(id + '.' + batch + '.price', 'Giá bán theo lô', oldLot?.list_price, newLot?.list_price, 'price', lotContext);
            if (oldLot && newLot) {
                add(id + '.' + batch + '.expiry', 'Hạn sử dụng',
                    new Date(oldLot.expiry_date).toISOString(), new Date(newLot.expiry_date).toISOString(), 'date', lotContext);
            }
        }
    }
    return changes;
};

module.exports = { getProductChanges };
