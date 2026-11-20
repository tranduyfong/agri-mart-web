const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const WebSocket = require('../../back-end/node_modules/ws');
const directory = __dirname;
const runtime = JSON.parse(fs.readFileSync(path.join(directory,'runtime.json'),'utf8'));
const inventory = JSON.parse(fs.readFileSync(path.join(directory,'inventory.json'),'utf8'));
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
const extract = fs.readFileSync(path.join(directory,'extract-dom.js'),'utf8');
const saved = path.join(directory,'screens'); fs.mkdirSync(saved,{recursive:true});
const assets = path.join(directory,'assets'); fs.mkdirSync(assets,{recursive:true});
const assetMap = fs.existsSync(path.join(directory,'assets.json')) ? JSON.parse(fs.readFileSync(path.join(directory,'assets.json'),'utf8')) : {};
let browser, socket, seq=0, selected, errors=[], responses=[], pending=new Map();
const send = (method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
const evaluate = async expression => {
  const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
  return result.result.value;
};
const clickText = async (text,selector='button') => evaluate(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(selector)})].find(e=>e.textContent.trim().includes(${JSON.stringify(text)})&&e.getBoundingClientRect().width>0);if(!e)throw new Error('Missing action: '+${JSON.stringify(text)});e.click();})()`);
const waitFor = async expression => {for(let i=0;i<100;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error('Timeout: '+expression);};
async function cacheImage(url) {
  if(assetMap[url])return assetMap[url];
  const target=url.replace(/^http:\/\/localhost:8000/,runtime.base);
  const response=await fetch(target);if(!response.ok)throw new Error('Image '+response.status+': '+url);
  const bytes=Buffer.from(await response.arrayBuffer()),mime=response.headers.get('content-type')?.split(';')[0]||'image/png';
  const key=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,20),ext=mime.includes('jpeg')?'jpg':mime.includes('svg')?'svg':mime.includes('webp')?'webp':'png';
  fs.writeFileSync(path.join(assets,key+'.'+ext),bytes);assetMap[url]={key,file:key+'.'+ext,mime};return assetMap[url];
}
async function setup() {
  const product=(await (await fetch(runtime.base+'/api/product/'+runtime.productSlug)).json()).data;
  runtime.variantId=product.variants[0].id;
  runtime.sku=product.variants[0].sku;
  runtime.staffId=JSON.parse(Buffer.from(runtime.tokens.STAFF.split('.')[1],'base64url')).userId;
  const lookups=(await (await fetch(runtime.base+'/api/staff/lookups',{headers:{Authorization:'Bearer '+runtime.tokens.STAFF}})).json()).data;
  runtime.categorySlug=lookups.categories.find(c=>c.id===product.category_id)?.slug||lookups.categories[0].slug;
  browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-sandbox','--disable-gpu-sandbox','--disable-gpu','--disable-software-rasterizer','--no-first-run','--remote-debugging-port=9367','--user-data-dir='+path.join(directory,'edge'),'about:blank'],{windowsHide:true,stdio:'ignore'});
  let targets;for(let i=0;i<100;i++){try{targets=await(await fetch('http://127.0.0.1:9367/json/list')).json();if(targets.some(t=>t.type==='page'))break;}catch{}await sleep(100);}
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(resolve=>socket.once('open',resolve));
  socket.on('message',async raw=>{
    const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(p)m.error?p.reject(m.error):p.resolve(m.result);}
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
    if(m.method==='Fetch.requestPaused'){
      const {requestId,request}=m.params;
      try{
        if(request.method==='OPTIONS'){await send('Fetch.fulfillRequest',{requestId,responseCode:204,responseHeaders:[{name:'Access-Control-Allow-Origin',value:'*'},{name:'Access-Control-Allow-Headers',value:'*'},{name:'Access-Control-Allow-Methods',value:'GET,POST,PATCH,PUT,DELETE,OPTIONS'}]});return;}
        const url=new URL(request.url),target=runtime.base+url.pathname+url.search;
        const headers={};for(const[k,v]of Object.entries(request.headers))if(!['host','origin','referer','content-length','accept-encoding'].includes(k.toLowerCase()))headers[k]=v;
        const response=await fetch(target,{method:request.method,headers,body:request.postData});
        let bytes=Buffer.from(await response.arrayBuffer());
        if(selected?.returned && url.pathname.startsWith('/api/staff/orders/')){
          const payload=JSON.parse(bytes.toString());
          if(payload.data?.status==='COMPLETED'){
            payload.data.status='RETURNED';payload.data.return_info={reason:'Khách đổi kế hoạch, hàng đã kiểm tra còn nguyên và còn hạn.',returned_at:new Date().toISOString(),restocked:true,refund_amount:payload.data.final_amount,refund_status:'PENDING'};
            bytes=Buffer.from(JSON.stringify(payload));
          }
        }
        if(selected?.returned && url.pathname==='/api/order/FIGMA-4'){
          const payload=JSON.parse(bytes.toString());payload.data.status='RETURNED';
          for(const order of payload.data.orders||[]){order.status='RETURNED';order.return_info={reason:'Khách đổi kế hoạch, đã nhận lại hàng.',returned_at:new Date().toISOString(),refund_status:'PENDING',refund_amount:order.final_amount};}
          bytes=Buffer.from(JSON.stringify(payload));
        }
        if(selected?.popup && url.pathname==='/api/banners'){
          const payload=JSON.parse(bytes.toString());payload.data.push({id:'figma-popup',title:'Ưu đãi Agri-Mart',type:'POPUP',image_url:runtime.base+'/figma-assets/hero.jpg',link_url:'/shop'});bytes=Buffer.from(JSON.stringify(payload));
        }
        responses.push({url:url.pathname,status:response.status});
        await send('Fetch.fulfillRequest',{requestId,responseCode:response.status,responseHeaders:[{name:'Content-Type',value:response.headers.get('content-type')||'application/octet-stream'},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Access-Control-Allow-Headers',value:'*'}],body:bytes.toString('base64')});
      }catch(error){errors.push(String(error));await send('Fetch.failRequest',{requestId,errorReason:'Failed'});}
    }
  });
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  await send('Fetch.enable',{patterns:[{urlPattern:'http://localhost:8000/*'},{urlPattern:'http://localhost:5400/*'}]});
}
function catalog(){
  const entries=[];const add=(role,key,name,url,extra={})=>entries.push({role,key,name,url,...extra});
  const staff='/orders/'+runtime.orderId;
  add('ADMIN','A01','Tổng quan','/');add('ADMIN','A02','Tài khoản','/accounts');add('ADMIN','A03','Phân quyền','/permissions');
  add('ADMIN','A04','Báo cáo doanh thu','/reports/revenue');add('ADMIN','A05','Báo cáo nhập tồn','/reports/inventory');add('ADMIN','A06','Duyệt sản phẩm','/product-changes');
  add('ADMIN','A07','Xét duyệt thay đổi','/product-changes',{action:()=>clickText('Xét duyệt')});
  add('ADMIN','A08','Thêm nhân viên','/accounts',{action:()=>clickText('Thêm nhân viên')});add('ADMIN','A09','Sửa tài khoản','/accounts',{action:()=>clickText('Chỉnh sửa')});
  add('ADMIN','A10','Đăng nhập quản trị','/login',{guest:true});
  add('ADMIN','A11','Nhà cung cấp','/suppliers');add('ADMIN','A12','Chi tiết nhà cung cấp','/suppliers',{action:()=>clickText('Chi tiết')});
  add('ADMIN','A13','Thêm nhà cung cấp','/suppliers',{action:()=>clickText('Thêm nhà cung cấp')});
  add('ADMIN','A14','Báo cáo sản phẩm bán chạy','/reports/inventory',{action:()=>clickText('Sản phẩm bán chạy','[role="tab"]')});
  add('STAFF','S01','Công việc hôm nay','/');add('STAFF','S02','Danh sách sản phẩm','/products');add('STAFF','S03','Thêm sản phẩm','/products/new');add('STAFF','S04','Sửa sản phẩm','/products/'+runtime.productId+'/edit');
  add('STAFF','S05','Danh mục','/categories');add('STAFF','S06','Nhập hàng từ Excel','/imports');
  add('STAFF','S07','Kiểm tra file nhập','/imports',{importPreview:true});add('STAFF','S08','Tồn kho và hạn dùng','/inventory');add('STAFF','S09','Đơn hàng','/orders');add('STAFF','S10','Chi tiết đơn hàng',staff);
  add('STAFF','S11','Khuyến mãi','/promotions');add('STAFF','S12','Tạo khuyến mãi','/promotions/new');add('STAFF','S13','Mã giảm phí giao','/shipping-coupons');add('STAFF','S14','Banner','/banners');add('STAFF','S15','Chỉnh sửa banner','/banners/'+runtime.popupId+'/edit');
  add('STAFF','S16','Bản tin email','/newsletters');add('STAFF','S17','Soạn bản tin','/newsletters/'+runtime.newsletterId+'/edit');add('STAFF','S18','Chăm sóc khách hàng','/support');add('STAFF','S19','Yêu cầu sản phẩm','/product-changes');
  add('STAFF','S20','Chi tiết yêu cầu sản phẩm','/product-changes',{action:()=>clickText('Xem chi tiết')});add('STAFF','S21','Đăng nhập nhân viên','/login',{guest:true});
  add('STAFF','S22','Hoàn đơn hàng','/orders/'+runtime.completedOrderId,{action:()=>clickText('Hoàn đơn hàng')});
  add('STAFF','S23','Chỉnh sửa dòng nhập hàng','/imports',{importPreview:true,action:()=>clickText('Chỉnh sửa')});
  add('STAFF','S24','Đơn hoàn chờ hoàn tiền','/orders/'+runtime.completedOrderId,{returned:true});
  add('STAFF','S25','Xác nhận đã hoàn tiền','/orders/'+runtime.completedOrderId,{returned:true,action:()=>clickText('Xác nhận đã hoàn tiền')});
  add('CUSTOMER','C01','Trang chủ','/');add('CUSTOMER','C02','Đăng nhập','/login',{guest:true});add('CUSTOMER','C03','Đăng ký','/register',{guest:true});add('CUSTOMER','C04','Xác minh email','/verify-email?email=minhanh@example.com',{guest:true});add('CUSTOMER','C05','Quên mật khẩu','/forgot-password',{guest:true});
  add('CUSTOMER','C06','Cửa hàng','/shop');add('CUSTOMER','C07','Chi tiết sản phẩm','/product/'+runtime.productSlug);add('CUSTOMER','C08','Giỏ hàng của bạn','/cart');
  add('CUSTOMER','C09','Thanh toán','/checkout?variant='+runtime.variantId+'&quantity=1');add('CUSTOMER','C10','Theo dõi đơn hàng','/orders');add('CUSTOMER','C11','Đơn chờ xác nhận','/orders/FIGMA-1');add('CUSTOMER','C12','Sản phẩm yêu thích','/wishlist');add('CUSTOMER','C13','Thông tin cá nhân','/account');add('CUSTOMER','C14','Sổ địa chỉ','/account/addresses');add('CUSTOMER','C15','Đổi mật khẩu','/account/change-password');
  add('CUSTOMER','C16','Thêm địa chỉ','/account/addresses',{action:()=>clickText('Thêm địa chỉ')});
  add('CUSTOMER','C17','Nhắn tin và gợi ý sản phẩm','/shop',{action:()=>evaluate("document.querySelector('button[aria-label^=\"Mở trò chuyện\"]').click()")});
  add('CUSTOMER','C18','Đơn đã xác nhận chờ thanh toán','/orders/FIGMA-2');
  add('CUSTOMER','C19','Đơn hoàn chờ hoàn tiền','/orders/FIGMA-4',{returned:true});
  add('CUSTOMER','C20','Popup khuyến mãi','/',{popup:true});
  return entries;
}
async function capture(entry,width){
  selected=entry;errors=[];responses=[];
  const port={CUSTOMER:5393,STAFF:5395,ADMIN:5397}[entry.role],device=width===1440?'desktop':'mobile';
  await send('Emulation.setDeviceMetricsOverride',{width,height:width===1440?1000:844,deviceScaleFactor:1,mobile:width!==1440});
  const storage=entry.guest?{}:entry.role==='CUSTOMER'?{accessToken:runtime.tokens.CUSTOMER,user:JSON.stringify(runtime.user)}:{[entry.role.toLowerCase()+'.accessToken']:runtime.tokens[entry.role]};
  const draft={supplierId:runtime.supplierId,fileName:'nhap-hang-figma.csv',importKey:crypto.randomUUID(),note:'Nhập hàng mẫu phục vụ thiết kế',rows:[{sku:runtime.sku,name:'Cà chua Đà Lạt',unit:'kg',quantity:25,unit_cost:18000,list_price:30000,batch_code:'FIGMA-LO01',expiry_date:'2026-12-20',manufactured_date:'2026-11-01',image_url:''}]};
  const source=`const NativeWebSocket=window.WebSocket;window.WebSocket=class extends NativeWebSocket{constructor(url,protocols){super(String(url).replace('ws://localhost:8000','ws://localhost:5400'),protocols)}};localStorage.clear();sessionStorage.clear();for(const[k,v]of Object.entries(${JSON.stringify(storage)}))localStorage.setItem(k,v);${entry.importPreview?`sessionStorage.setItem('staff.import.'+${JSON.stringify(runtime.staffId)},${JSON.stringify(JSON.stringify(draft))});`:''}`;
  const {identifier}=await send('Page.addScriptToEvaluateOnNewDocument',{source});
  await send('Page.navigate',{url:'http://localhost:'+port+entry.url});
  await waitFor("document.readyState==='complete'&&!!document.querySelector('h1,main,form')&&!document.querySelector('.ant-skeleton')");
  await sleep(900);
  if(entry.importPreview){await clickText('Kiểm tra dữ liệu');await waitFor("document.body.innerText.includes('Kết quả kiểm tra')");}
  if(entry.action){await entry.action();await sleep(500);}
  if(entry.role==='STAFF'&&entry.key==='S18'){
    await evaluate("(()=>{const e=document.querySelector('main aside .overflow-y-auto > button');if(e)e.click()})()");await sleep(500);
    await evaluate("(()=>{const e=document.querySelector('[aria-label=\"Lịch sử tin nhắn\"]');if(e)e.scrollTop=0})()");
  }
  if(entry.key==='C17'){await sleep(500);await evaluate("(()=>{const e=document.querySelector('[aria-label=\"Lịch sử tin nhắn\"]');if(e)e.scrollTop=0})()");}
  await evaluate(`(()=>{const style=document.createElement('style');style.textContent='html{scrollbar-width:none!important}body{overflow-x:hidden}*,*::before,*::after{animation-duration:0s!important;transition:none!important;caret-color:transparent!important}[data-aos]{opacity:1!important;transform:none!important}';document.head.appendChild(style);scrollTo(0,0);})()`);
  await evaluate("Promise.race([document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))),new Promise(resolve=>setTimeout(resolve,3000))])");
  const result=await evaluate(extract);
  const walk=async node=>{if(node.image){const asset=await cacheImage(node.image);node.image=asset.key;}for(const child of node.children||[])await walk(child);};
  for(const root of result.tree)await walk(root);
  const group=inventory.groups.find(g=>g.name.includes({ADMIN:'Quản trị viên',STAFF:'Nhân viên',CUSTOMER:'Khách hàng'}[entry.role]));
  const existing=group.frames.find(f=>f.name.startsWith(entry.key+' ')&&f.width===width);
  const file=entry.key+'-'+device;
  const data={key:entry.key,role:entry.role,name:entry.name,device,id:existing?.id||null,sectionId:group.id,source:entry.url,...result,runtimeErrors:errors,failedRequests:responses.filter(r=>r.status>=400)};
  fs.writeFileSync(path.join(saved,file+'.json'),JSON.stringify(data));
  const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:result.height,scale:1}});
  fs.writeFileSync(path.join(saved,file+'.png'),Buffer.from(screenshot.data,'base64'));
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  fs.writeFileSync(path.join(directory,'assets.json'),JSON.stringify(assetMap,null,2));
  console.log(JSON.stringify({screen:file,width,height:result.height,id:data.id,errors:errors.length,failed:data.failedRequests}));
}
setup().then(async()=>{
  const filters=process.argv.slice(2),entries=catalog().filter(e=>!filters.length||filters.includes(e.key)||filters.includes(e.role));
  fs.writeFileSync(path.join(directory,'catalog.json'),JSON.stringify(catalog().map(({action,...entry})=>entry),null,2));
  try{for(const entry of entries)for(const width of[1440,390])await capture(entry,width);}finally{await Promise.race([send('Browser.close'),sleep(500)]).catch(()=>{});socket.close();browser.kill();}
}).catch(error=>{console.error(error);if(socket)socket.close();if(browser)browser.kill();process.exitCode=1;});
