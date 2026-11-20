// Môi trường dựng Figma độc lập: MongoDB tạm, dữ liệu mẫu, không dùng Atlas/email/AI thật.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const backend = path.resolve(__dirname, '../../back-end');
const mongoose = require(path.join(backend, 'node_modules/mongoose'));
const jwt = require(path.join(backend, 'node_modules/jsonwebtoken'));
const { MongoMemoryReplSet } = require(path.join(backend, 'node_modules/mongodb-memory-server'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const model = name => require(path.join(backend, 'src/models', name));
let database, api, previews = [];
async function main() {
  process.env.MONGOMS_SYSTEM_BINARY = path.join(backend, 'node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.2.6.exe');
  database = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const env = { ...process.env, MONGODB_URL: database.getUri('figma-only'), JWT_SECRET: 'figma-local-preview-only',
    GEMINI_ENABLED: 'false', EMAIL_USER: 'figma@example.invalid', EMAIL_PASS: 'unused', VNP_TMN_CODE: '', VNP_HASH_SECRET: '', PORT: '5400', NODE_ENV: 'test' };
  const seed = spawn(process.execPath, ['seed.js'], { cwd: backend, env, windowsHide: true, stdio: 'pipe' });
  let output = ''; seed.stdout.on('data', b => { output += b; }); seed.stderr.on('data', b => { output += b; });
  if (await new Promise(resolve => seed.on('exit', resolve))) throw new Error('Seed failed: ' + output);
  await mongoose.connect(env.MONGODB_URL);
  const User = model('user'), Product = model('product'), Order = model('order'), Banner = model('banner');
  const users = await User.find(), customer = users.find(u => u.role === 'CUSTOMER'), staff = users.find(u => u.role === 'STAFF');
  await User.updateOne({ _id: staff._id }, { $set: { full_name: 'Nguyễn Minh Anh' } });
  const products = await Product.find();
  const product = products.find(p => p.name === 'Cà chua Đà Lạt');
  const first = await Order.findOne();
  for (const [index, status] of ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED'].entries()) {
    const variant = product.variants[0], lot = variant.stocks.find(s => s.quantity > 0), quantity = 2;
    await Order.create({ code: 'DH20261106-' + (index + 1), checkout_code: 'FIGMA-' + (index + 1), user_id: customer._id,
      total_amount: variant.list_price * quantity, final_amount: variant.list_price * quantity + 15000, shipping_fee: 15000,
      payment_method: index === 1 ? 'VNPAY' : 'COD', payment_status: status === 'PENDING' || index === 1 ? 'UNPAID' : 'PAID', status,
      shipping_address: first.shipping_address, status_history: [{ status: 'PENDING', changed_at: new Date() }, ...(status !== 'PENDING' ? [{ status, changed_at: new Date(), changed_by: staff._id }] : [])],
      items: [{ product_id: product._id, variant_id: variant._id, variant_sku: variant.sku, name: product.name, unit: variant.unit,
        variant_name: variant.name, quantity, price: variant.list_price, line_total: variant.list_price * quantity,
        stock_allocations: [{ ...lot.toObject(), quantity, unit_cost: Math.round(variant.list_price * 0.6), list_price: variant.list_price }] }] });
  }
  const Subscriber = model('subscriber');
  await Subscriber.insertMany(Array.from({ length: 12 }, (_, i) => ({ email: 'khach' + (i + 1) + '@example.com', is_active: true, unsubscribe_token: 'figma-subscriber-' + i })));
  await model('supplier').create({ code: 'NCC002', name: 'Hợp tác xã rau sạch Hà Nội', phone: '0900000020' });
  const base = 'http://localhost:5400';
  await Banner.create({ title: 'Rau củ tươi mỗi ngày', image_url: base + '/figma-assets/hero.jpg', link_url: '/shop', type: 'HOME_CAROUSEL' });
  await Banner.create({ title: 'Ưu đãi cuối tuần', image_url: base + '/figma-assets/store.jpg', link_url: '/shop', type: 'HOME_CAROUSEL' });
  const popup = await Banner.create({ title: 'Mua sắm xanh cùng Agri-Mart', image_url: base + '/figma-assets/hero.jpg', link_url: '/shop', type: 'POPUP', is_active: false });
  const promotion = await model('promotion').findOne({ is_flash_sale: true });
  if (promotion) { promotion.image_url = base + '/figma-assets/store.jpg'; await promotion.save(); }
  const room = await model('chatRoom').findOne();
  room.status = 'STAFF_ACTIVE'; room.assigned_staff_id = staff._id; room.waiting_for_staff = false; await room.save();
  await model('chatMessage').insertMany([
    { room_id: room._id, sender_type: 'STAFF', sender_id: staff._id, content: 'Chào bạn! Rau mới về sáng nay, mình có thể giúp bạn chọn nguyên liệu cho bữa tối nhé.' },
    { room_id: room._id, sender_type: 'CUSTOMER', sender_id: customer._id, content: 'Mình muốn mua rau và cà chua cho bữa tối của 3 người.' },
    { room_id: room._id, sender_type: 'AI', content: 'Bạn có thể tham khảo cà chua và bông cải xanh đang còn hàng. Mình đã chuẩn bị gợi ý bên dưới để bạn chọn thuận tiện hơn.',
      recommendations: [{ product_id: product._id, variant_id: product.variants[0]._id, name: product.name, variant_name: product.variants[0].name, unit: product.variants[0].unit, quantity: 1, thumbnail_url: product.images[0] }] },
    { room_id: room._id, sender_type: 'CUSTOMER', sender_id: customer._id, content: 'Cửa hàng xem giúp mình loại này nhé.', attachments: [product.images[0]] },
  ]);
  const change = await model('productChange').create({ type: 'UPDATE', product_id: product._id, title: 'Cập nhật thông tin ' + product.name,
    requested_by: staff._id, data: { name: product.name, description: 'Cà chua tươi chọn lọc, phù hợp cho bữa ăn mỗi ngày.' }, before: product.toObject(), after: { ...product.toObject(), description: 'Cà chua tươi chọn lọc, phù hợp cho bữa ăn mỗi ngày.' } });
  api = spawn(process.execPath, [path.join(__dirname, 'server.fixture.cjs')], { cwd: backend, env, windowsHide: true, stdio: 'pipe' });
  api.stdout.on('data', b => process.stdout.write(b)); api.stderr.on('data', b => process.stderr.write(b));
  const tokens = Object.fromEntries(users.map(user => [user.role, jwt.sign({ userId: user.id, tokenVersion: 0 }, env.JWT_SECRET)]));
  for (let i = 0; i < 200; i++) { try { if ((await fetch(base + '/api/admin/session', { headers: { Authorization: 'Bearer ' + tokens.ADMIN } })).ok) break; } catch {} await sleep(100); }
  const { preview } = await import(pathToFileURL(path.resolve(__dirname, '../../admin-front-end/node_modules/vite/dist/node/index.js')));
  for (const [index, project] of ['client-front-end', 'staff-front-end', 'admin-front-end'].entries()) {
    previews.push(await preview({ root: path.resolve(__dirname, '../..', project), preview: { port: 5393 + index * 2, host: '127.0.0.1', strictPort: true } }));
  }
  const orders = await Order.find();
  const runtime = { base, tokens, user: { id: customer.id, full_name: customer.full_name, email: customer.email, phone: customer.phone, role: 'CUSTOMER', role_code: 'CUSTOMER', status: 'ACTIVE', permissions: [] },
    staffId: staff.id, variantId: product.variants[0].id, cartIds: customer.cart_items.map(item => item.id),
    productId: product.id, productSlug: product.slug, orderId: orders.find(o => o.status === 'PENDING').id,
    completedOrderId: orders.find(o => o.code === 'DH20261106-4').id, checkoutCode: 'FIGMA-1', changeId: change.id,
    supplierId: (await model('supplier').findOne()).id, popupId: popup.id, promotionId: promotion?.id,
    newsletterId: (await model('newsletter').findOne()).id, roomId: room.id };
  fs.writeFileSync(path.join(__dirname, 'runtime.json'), JSON.stringify(runtime, null, 2));
  console.log('FIGMA_PREVIEW_READY');
}
async function close() { if(api) api.kill(); for(const p of previews){p.httpServer.closeAllConnections();p.httpServer.close();} await mongoose.disconnect(); if(database)await database.stop(); }
process.on('SIGINT', () => close().finally(()=>process.exit()));
main().catch(error => { console.error(error); close().finally(()=>process.exit(1)); });
