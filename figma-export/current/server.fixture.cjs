const path = require('node:path');
const backend = path.resolve(__dirname, '../../back-end');
// Chỉ dùng dữ liệu địa chỉ cố định và SMTP giả trong môi trường dựng hình.
require(path.join(backend, 'src/configs/mailer.config')).sendMail = async ({ to }) => ({ accepted: [to], rejected: [] });
const originalFetch = global.fetch;
global.fetch = async (url, options) => {
  if (String(url) === 'https://provinces.open-api.vn/api/v2/p/') return Response.json([{ code: 1, name: 'Thành phố Hà Nội' }]);
  if (String(url).startsWith('https://provinces.open-api.vn/api/v2/p/1')) return Response.json({ code: 1, name: 'Thành phố Hà Nội', wards: [{ code: 4, name: 'Phường Ba Đình' }, { code: 8, name: 'Phường Ngọc Hà' }] });
  return originalFetch(url, options);
};
// Các ảnh này là nội dung website, không phải ảnh chụp giao diện.
const express = require(path.join(backend, 'node_modules/express'));
const originalUse = express.application.use;
express.application.use = function (...args) {
  if (args[0] === '/api') {
    originalUse.call(this, '/figma-assets/hero.jpg', (req,res) => res.sendFile(path.resolve(__dirname, '../../client-front-end/src/assets/images/home-hero.jpg')));
    originalUse.call(this, '/figma-assets/store.jpg', (req,res) => res.sendFile(path.resolve(__dirname, '../../client-front-end/src/assets/images/why-store.jpg')));
  }
  return originalUse.apply(this,args);
};
require(path.join(backend, 'src/index'));
