// Làm sạch dữ liệu và tạo lại ADMIN. Mặc định chỉ xem trước, không xóa.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/user');

const getPlan = async (db) => {
    const collections = await db.listCollections({}, { nameOnly: false }).toArray();
    const rows = [];
    for (const collection of collections) {
        if (collection.name.startsWith('system.') || collection.type !== 'collection') continue;
        rows.push({ name: collection.name, count: await db.collection(collection.name).countDocuments({}) });
    }
    return { database: db.databaseName, collections: rows.sort((a, b) => a.name.localeCompare(b.name)) };
};

// Dùng collection gốc để sao lưu đủ cả password_hash, token, ObjectId và Date.
const saveBackup = async (db, plan, directory) => {
    const backup = { database: plan.database, created_at: new Date(), collections: {} };
    for (const row of plan.collections) {
        backup.collections[row.name] = {
            indexes: await db.collection(row.name).indexes(),
            documents: await db.collection(row.name).find({}).toArray()
        };
        if (backup.collections[row.name].documents.length !== row.count) {
            throw new Error('Dữ liệu đang thay đổi. Dừng backend rồi xem trước lại.');
        }
    }
    fs.mkdirSync(directory, { recursive: true });
    const filename = path.join(directory, 'reset-data-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex') + '.json');
    fs.writeFileSync(filename, mongoose.mongo.BSON.EJSON.stringify(backup, null, 2), { flag: 'wx', mode: 0o600 });
    return filename;
};

// Xóa và tạo ADMIN trong cùng transaction; nếu tạo tài khoản lỗi thì không xóa dở dang.
const resetDatabase = async (db, plan, admin) => {
    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            for (const row of plan.collections) {
                const collection = db.collection(row.name);
                if (await collection.countDocuments({}, { session }) !== row.count) {
                    throw new Error('Dữ liệu đã đổi sau khi sao lưu. Chưa áp dụng xóa.');
                }
                await collection.deleteMany({}, { session });
            }
            await db.collection('users').insertOne(admin, { session });
        });
    } finally {
        await session.endSession();
    }
};

const backendIsRunning = (port) => new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    const done = (running) => { socket.destroy(); resolve(running); };
    socket.setTimeout(1000);
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.once('timeout', () => done(true));
});

const main = async () => {
    require('dotenv').config({ path: path.join(__dirname, '.env') });
    require('node:dns').setServers(['8.8.8.8', '8.8.4.4']);
    const args = process.argv.slice(2);
    const apply = args.includes('--apply');
    const databaseAt = args.indexOf('--database');
    const expectedDatabase = databaseAt >= 0 ? args[databaseAt + 1] : null;
    if (apply && (!expectedDatabase || expectedDatabase.startsWith('--'))) {
        throw new Error('Cần xem trước và chỉ rõ database: npm run reset:data -- --apply --database TEN_DATABASE');
    }
    if (!process.env.MONGODB_URL) throw new Error('Chưa có MONGODB_URL trong back-end/.env.');
    if (apply && await backendIsRunning(Number(process.env.PORT || 8000))) {
        throw new Error('Cổng backend còn chạy. Dừng backend bằng Ctrl+C trước khi xóa.');
    }

    await mongoose.connect(process.env.MONGODB_URL, {
        autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 10000
    });
    const db = mongoose.connection.db;
    const plan = await getPlan(db);
    console.log('Máy chủ:', mongoose.connection.host);
    console.log('Database:', plan.database);
    console.table(plan.collections);
    console.log('Phạm vi: xóa toàn bộ dữ liệu, kể cả tài khoản; tạo lại một ADMIN. Giữ index, uploads và cấu hình.');
    if (!apply) return console.log('CHỈ XEM TRƯỚC. Chưa sao lưu hoặc thay đổi dữ liệu.');
    if (plan.database !== expectedDatabase || ['admin', 'local', 'config'].includes(plan.database)) {
        throw new Error('Database không khớp hoặc là database hệ thống. Chưa xóa dữ liệu.');
    }
    const hello = await db.command({ hello: 1 });
    if (!hello.setName || !hello.isWritablePrimary) throw new Error('Cần kết nối primary của MongoDB replica set.');

    const password = 'Agri@22-' + crypto.randomBytes(15).toString('base64url');
    const now = new Date();
    const admin = new User({
        email: 'admin@agrimart.local',
        password_hash: await bcrypt.hash(password, 10),
        full_name: 'Quản trị viên Agri-Mart',
        role: 'ADMIN', status: 'ACTIVE', email_verified_at: now,
        created_at: now, updated_at: now
    });
    await admin.validate();
    const filename = await saveBackup(db, plan, path.join(__dirname, 'backups'));
    console.log('Đã sao lưu:', filename);
    await resetDatabase(db, plan, admin.toObject());
    console.log('Đã làm sạch dữ liệu và tạo lại quản trị viên.');
    console.log('Email:', admin.email);
    console.log('Mật khẩu mới (lưu lại, chỉ hiện lần này):', password);
    console.log('Không chạy seed nếu muốn nhập dữ liệu Freso thay cho dữ liệu demo cũ.');
};

if (require.main === module) {
    // Giới hạn cả thời gian DNS/kết nối để lệnh không chờ vô hạn.
    const timer = setTimeout(() => {
        console.error('Quá thời gian kết nối/xử lý. Kiểm tra mạng hoặc Atlas; xem thông báo sao lưu/kết quả trước khi chạy lại.');
        process.exit(1);
    }, 90000);
    main().catch((error) => {
        // Không in URI chứa thông tin đăng nhập trong lỗi kết nối.
        console.error(error.name === 'MongooseServerSelectionError' ? 'Không kết nối được MongoDB. Kiểm tra mạng và quyền kết nối Atlas.' : error.message);
        process.exitCode = 1;
    }).finally(async () => {
        await mongoose.disconnect();
        clearTimeout(timer);
    });
}

module.exports = { getPlan, saveBackup, resetDatabase };
