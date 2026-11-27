// Chỉ dùng replica set tạm; không đọc .env hoặc kết nối database thật.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const { getPlan, saveBackup, resetDatabase } = require('../reset-data');
let server, db;

before(async () => {
    server = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(server.getUri('reset-test'), { autoIndex: false, autoCreate: false });
    db = mongoose.connection.db;
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
});
after(async () => { await mongoose.disconnect(); await server.stop(); });

const fixture = async () => {
    for (const row of await db.listCollections().toArray()) await db.collection(row.name).deleteMany({});
    await db.collection('users').insertOne({ email: 'old@example.invalid', role: 'CUSTOMER', password_hash: 'old-hash', created_at: new Date() });
    await db.collection('products').insertOne({ name: 'Hàng cũ', quantity: 3 });
    await db.collection('orders').insertOne({ total: 123 });
    await db.collection('chatmessages').insertOne({ content: 'Tin cũ' });
    return getPlan(db);
};

test('Xem trước không sửa dữ liệu; backup giữ ObjectId, Date và trường mật khẩu', async () => {
    const plan = await fixture();
    assert.equal(plan.database, 'reset-test');
    assert.equal(await db.collection('users').countDocuments(), 1);
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'agri-reset-test-'));
    const file = await saveBackup(db, plan, directory);
    const backup = mongoose.mongo.BSON.EJSON.parse(fs.readFileSync(file, 'utf8'));
    const user = backup.collections.users.documents[0];
    assert.ok(user._id instanceof mongoose.Types.ObjectId);
    assert.ok(user.created_at instanceof Date);
    assert.equal(user.password_hash, 'old-hash');
    assert.equal(backup.collections.products.documents.length, 1);
    assert.equal(await db.collection('products').countDocuments(), 1);
    fs.unlinkSync(file);
    fs.rmdirSync(directory);
});

test('Xóa mọi collection dữ liệu, tạo đúng một admin và giữ index', async () => {
    const plan = await fixture();
    const admin = { _id: new mongoose.Types.ObjectId(), email: 'new@example.invalid', role: 'ADMIN' };
    await resetDatabase(db, plan, admin);
    assert.equal(await db.collection('users').countDocuments(), 1);
    assert.equal((await db.collection('users').findOne()).email, admin.email);
    for (const name of ['products', 'orders', 'chatmessages']) assert.equal(await db.collection(name).countDocuments(), 0);
    assert.ok((await db.collection('users').indexes()).some(index => index.unique && index.key.email === 1));
});

test('Tạo admin lỗi thì transaction khôi phục toàn bộ dữ liệu cũ', async () => {
    const plan = await fixture();
    await assert.rejects(resetDatabase(db, plan, { _id: ['invalid-array-id'], email: 'bad@example.invalid' }));
    assert.equal((await db.collection('users').findOne()).email, 'old@example.invalid');
    assert.equal(await db.collection('products').countDocuments(), 1);
    assert.equal(await db.collection('orders').countDocuments(), 1);
});

test('Dữ liệu thay đổi sau xem trước thì dừng, không xóa dở dang', async () => {
    const plan = await fixture();
    await db.collection('products').insertOne({ name: 'Hàng vừa thêm' });
    await assert.rejects(resetDatabase(db, plan, { email: 'new@example.invalid' }), /Dữ liệu đã đổi/);
    assert.equal(await db.collection('products').countDocuments(), 2);
    assert.equal(await db.collection('orders').countDocuments(), 1);
    assert.equal((await db.collection('users').findOne()).email, 'old@example.invalid');
});
