// Kiểm tra Excel bằng parser FE và preview BE; chỉ dùng dữ liệu giả trong RAM, không kết nối database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { readImportWorkbook } = require('./kiem-tra-file-excel.cjs');
const staffRequire = createRequire(path.resolve(__dirname, '../staff-front-end/package.json'));
const backendRequire = createRequire(path.resolve(__dirname, '../back-end/package.json'));
const readExcel = staffRequire('read-excel-file/node');
const source = path.join(__dirname, 'freso-source');
const readJson = name => JSON.parse(fs.readFileSync(path.join(source, name), 'utf8'));

const check = async () => {
    const summary = readJson('summary.json');
    const catalog = await readExcel(path.join(__dirname, 'freso-san-pham.xlsx'));
    const variants = await readExcel(path.join(__dirname, 'freso-san-pham.xlsx'), { sheet: 'Quy cach' });
    const rows = await readImportWorkbook(path.join(__dirname, 'freso-mau-nhap-hang.xlsx'));
    assert.equal(catalog.length - 1, summary.products);
    assert.equal(variants.length - 1, summary.variants);
    assert.equal(rows.length, summary.import_rows);
    assert.equal(new Set(rows.map(row => row.sku)).size, rows.length);
    assert.equal(new Set(rows.map(row => row.code)).size, summary.products);
    const sourcePrices = new Map(variants.slice(1).map(row => [row[8], row[5]]));
    for (const row of rows) {
        assert.equal(row.list_price, Math.round(sourcePrices.get(row.sku)));
        assert.ok(row.list_price > 0);
        assert.ok(row.image_url.startsWith('https://'));
        assert.ok(!/\s|[^\x00-\x7f]/.test(row.image_url), 'URL ảnh phải mã hóa dấu/khoảng trắng');
        assert.ok(row.source_url.startsWith('https://freso.vn/san-pham/'));
        assert.equal(row.unit, row.unit.toLowerCase());
        assert.ok(!row.unit.endsWith('.'));
        for (const field of ['quantity', 'unit_cost', 'batch_code', 'manufactured_date', 'expiry_date']) {
            assert.equal(row[field], '', 'Không tự tạo ' + field);
        }
    }
    const mongoose = backendRequire('mongoose');
    const categories = readJson('categories.json').results.map(category => ({
        _id: new mongoose.Types.ObjectId(), slug: 'freso-' + category.slug,
    }));
    backendRequire('./src/models/category').find = async () => categories;
    backendRequire('./src/models/product').find = async () => [];
    const inventory = backendRequire('./src/services/inventory.services');
    const incomplete = await inventory.previewImport(rows);
    assert.equal(incomplete.error_rows, rows.length, 'Các dòng thiếu số lượng/hạn phải bị chặn');
    // Chỉ bổ sung giả trong RAM để xác minh các trường lấy từ Freso hợp với schema; không xuất các giá trị này.
    const filled = rows.map((row, index) => ({ ...row, quantity: 1, unit_cost: 1,
        batch_code: 'QA-FRS-' + index, expiry_date: '2099-12-31' }));
    const preview = await inventory.previewImport(filled);
    assert.equal(preview.error_rows, 0, JSON.stringify(preview.rows.filter(row => row.errors.length)));
    console.log(JSON.stringify({ products: summary.products, variants: summary.variants, parsedRows: rows.length,
        frontendParser: 'passed', priceMapping: 'passed', missingLotDataBlocked: true,
        backendPreviewAfterInMemoryLotData: 'passed', databaseWrites: 0 }));
};
check().catch(error => { console.error(error.stack); process.exitCode = 1; });
