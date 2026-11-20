// Dựng dữ liệu wireframe bằng các khối đơn giản; plugin và bản xem trước cùng đọc một nguồn.
const fs = require('node:fs');
const path = require('node:path');
const defs = require('./screens.cjs');
const root = __dirname;
const catalog = JSON.parse(fs.readFileSync(path.join(root,'../current/catalog.json'),'utf8'));
const C = {ink:'#24312a',muted:'#748078',primary:'#194e3b',top:'#202923',page:'#f1f4f0',surface:'#ffffff',sidebar:'#e7ece7',line:'#c3cdc5',placeholder:'#dce3dd',soft:'#e4eee7',bar:'#a8b9ac'};
let serial=0;
const node=(type,name,w,h,rest={})=>({id:'wf'+(++serial),type,name,w,h,...rest});
function txt(text,w,size=16,weight=400,color='ink',align='LEFT'){
 const lines=String(text).split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length*size*.57/w)),0);
 return node('text',text.slice(0,60),w,Math.ceil(lines*size*1.5),{text,size,weight,color,align});
}
const rect=(w,h,fill='placeholder')=>node('rect','Trait / repère',w,h,{fill});
function box(w,children,{gap=16,pad=0,fill=null,border=false,layout='VERTICAL',align='MIN',name='Vùng nội dung',minH=0}={}){
 const inside=layout==='VERTICAL'?children.reduce((n,c)=>n+c.h,0):Math.max(0,...children.map(c=>c.h));
 const height=Math.max(minH,inside+pad*2+(layout==='VERTICAL'?Math.max(0,children.length-1)*gap:0));
 let offset=pad;
 for(const child of children){
  child.x=layout==='VERTICAL'?pad:offset;
  child.y=layout==='VERTICAL'?offset:pad+(align==='CENTER'?(height-pad*2-child.h)/2:align==='MAX'?height-pad*2-child.h:0);
  offset+=(layout==='VERTICAL'?child.h:child.w)+gap;
 }
 return node('frame',name,w,height,{layout,gap,pad,fill,border,align,children});
}
const v=(w,children,opts={})=>box(w,children,opts);
const row=(w,children,gap=16,opts={})=>box(w,children,{...opts,gap,layout:'HORIZONTAL'});
const button=(text,w=160,style='primary')=>node('button',text,w,42,{text,style});
const field=(label,w,value='Nhập thông tin…')=>v(w,[txt(label,w,14,600),node('input',label,w,44,{text:value})],{gap:6,name:'Trường / '+label});
const image=(w,h,label='Vùng ảnh')=>node('placeholder',label,w,h,{text:label,fill:'sidebar',border:true});
const panel=(w,title,children,opts={})=>v(w,[...(title?[txt(title,w-40,19,600)]:[]),...children],{gap:18,pad:20,fill:'surface',border:true,name:title||'Khung nội dung',...opts});
const note=(w,text)=>v(w,[txt(text,w-28,14,400,'primary')],{pad:14,fill:'soft',gap:0,name:'Thông tin chính'});
function actions(w,labels,mobile){
 if(mobile) return v(w,labels.map((s,i)=>button(s,w,i?'secondary':'primary')),{gap:10,name:'Thao tác'});
 return row(w,labels.map((s,i)=>button(s,Math.min(210,Math.max(135,s.length*8+32)),i?'secondary':'primary')),12,{name:'Thao tác'});
}
function fields(w,labels,mobile){
 if(mobile)return v(w,labels.map(s=>field(s,w)),{gap:18,name:'Biểu mẫu'});
 const rows=[];for(let i=0;i<labels.length;i+=2){const fw=(w-24)/2;rows.push(row(w,labels.slice(i,i+2).map(s=>field(s,fw)),24));}
 return v(w,rows,{gap:18,name:'Biểu mẫu'});
}
function filters(w,labels,mobile){
 if(mobile)return v(w,labels.slice(0,2).map(s=>node('input',s,w,42,{text:s+' ▾'})),{gap:10,name:'Bộ lọc'});
 const fw=Math.min(310,(w-(labels.length-1)*12)/labels.length);
 return row(w,labels.map(s=>node('input',s,fw,42,{text:s+' ▾'})),12,{name:'Bộ lọc'});
}
function tabs(w,labels,mobile){return row(w,labels.slice(0,mobile?2:3).map((s,i)=>button(s,Math.min(mobile?(w-10)/2:190,Math.max(130,s.length*8+24)),i?'secondary':'selected')),10,{name:'Tab chức năng'});}
function table(w,columns,rows,mobile,photos=false){
 if(mobile){
  return v(w,rows.slice(0,3).map((cells,i)=>panel(w,null,[
   ...(photos?[image(w-40,76,'Ảnh sản phẩm')]:[]),
   txt(cells[0],w-40,16,600),
   ...cells.slice(1).map((s,j)=>txt(columns[j+1]+': '+s,w-40,14,400,j===cells.length-2?'primary':'muted')),
   txt('Xem chi tiết →',w-40,14,600,'primary')],{gap:10,name:'Dòng dữ liệu '+(i+1)})),{gap:12,name:'Danh sách responsive'});
 }
 const inner=w-32,gap=18,cw=(inner-(columns.length-1)*gap)/columns.length;
 return v(w,[row(inner,columns.map(s=>txt(s,cw,13,600,'muted')),gap),
  ...rows.slice(0,3).flatMap((cells,i)=>[rect(inner,1,'line'),row(inner,cells.map((s,j)=>
   photos&&j===0?row(cw,[image(44,44,'Ảnh'),txt(s,cw-54,14,j===0?600:400)],10,{align:'CENTER'}):txt(s,cw,14,j===0?600:400,j===cells.length-1?'primary':'ink')),gap,{align:'CENTER',name:'Dòng '+(i+1)})]),
  txt('1–'+Math.min(rows.length,3)+' / … kết quả',inner,12,400,'muted')],{gap:16,pad:16,fill:'surface',border:true,name:'Bảng dữ liệu'});
}
function metrics(w,mobile,labels=['Doanh thu','Đơn hoàn tất'],values=['120.000.000đ','248']){
 const cw=mobile?w:(w-20)/2;
 const list=labels.slice(0,2).map((s,i)=>v(cw,[txt(s,cw-32,14,400,'muted'),txt(values[i],cw-32,mobile?26:32,600),rect(Math.min(90,cw-32),5)],{pad:16,gap:8,fill:'surface',border:true,name:'Chỉ số / '+s}));
 return mobile?v(w,list,{gap:12,name:'Chỉ số'}):row(w,list,20,{name:'Chỉ số'});
}
function chart(w,title='Doanh thu theo thời gian'){
 const inner=w-40,bw=(inner-5*18)/6;
 const heights=[52,82,68,112,92,130];
 const bars=heights.map((h,i)=>v(bw,[rect(bw,h,i===5?'primary':'bar'),txt(['T2','T3','T4','T5','T6','T7'][i],bw,12,400,'muted','CENTER')],{gap:9,name:'Cột dữ liệu'}));
 return panel(w,title,[row(inner,bars,18,{align:'MAX',name:'Biểu đồ cột'}),txt('Dữ liệu minh họa · Theo kỳ đã chọn',inner,12,400,'muted')]);
}
function keyValues(w,pairs){return v(w,pairs.map(([label,value])=>row(w,[txt(label,w*.58,14,400,'muted'),txt(value,w*.42-12,14,600,'ink','RIGHT')],12)),{gap:14,name:'Thông tin tóm tắt'});}
function products(w,mobile,count=3){
 const cw=mobile?(w-12)/2:(w-20*(count-1))/count;
 const cards=Array.from({length:count},(_,i)=>v(cw,[image(cw-24,mobile?94:125,'Ảnh sản phẩm'),txt(['Rau xanh mẫu','Trái cây mẫu','Thực phẩm mẫu'][i%3],cw-24,15,600),txt('00.000đ',cw-24,16,600,'primary')],{pad:12,gap:12,fill:'surface',border:true,name:'Thẻ sản phẩm'}));
 return mobile?v(w,Array.from({length:Math.ceil(count/2)},(_,i)=>row(w,cards.slice(i*2,i*2+2),12)),{gap:12,name:'Sản phẩm'}):row(w,cards,20,{name:'Sản phẩm'});
}
function orderBody(w,mobile,d,customer){
 const status=d.returned?'Đã nhận hoàn · Chờ hoàn tiền':d.confirmed?'Đã xác nhận · Chờ thanh toán':d.pending?'Chờ nhân viên xác nhận':'Đã xác nhận · Chuẩn bị hàng';
 return [note(w,status),panel(w,'Thông tin giao hàng',[keyValues(w-40,[['Người nhận','Khách hàng mẫu'],['Điện thoại','09xx xxx xxx']]),txt('Địa chỉ nhận hàng đã lưu',w-40,14,400,'muted')]),
 table(w,['Sản phẩm','Số lượng','Thành tiền'],[['Rau xanh mẫu','1 kg','32.000đ'],['Trái cây mẫu','2 túi','100.000đ']],mobile),
 panel(w,'Tóm tắt đơn',[keyValues(w-40,[['Tiền hàng','132.000đ'],['Giao hàng / Giảm giá','15.000đ / −5.000đ'],['Tổng thanh toán','142.000đ']])]),
 actions(w,d.returned?[customer?'Tiếp tục mua sắm':'Xác nhận đã hoàn tiền']:d.confirmed?['Thanh toán VNPay']:d.pending?['Theo dõi đơn hàng']:customer?['Tiếp tục mua sắm']:['Xác nhận đơn','Cập nhật giao hàng'],mobile)];
}

function content(w,mobile,entry,d){
 const inner=w-40;
 switch(d.kind){
 case 'dashboard':return [filters(w,['Hôm nay'],mobile),metrics(w,mobile,entry.role==='ADMIN'?['Doanh thu hôm nay','Đơn hàng hôm nay']:['Đơn cần xác nhận','Hội thoại cần hỗ trợ'],entry.role==='ADMIN'?['12.000.000đ','24']:['12','05']),
  ...(entry.role==='ADMIN'?[chart(w)]:[note(w,'Ưu tiên đơn chờ xác nhận và lô sắp hết hạn.')]),
  table(w,['Nội dung cần xử lý','Trạng thái'],entry.role==='ADMIN'?[['Thay đổi sản phẩm','Chờ duyệt'],['Nhập hàng mới','Chờ duyệt']]:[['DH001 · Khách hàng A','Chờ xác nhận'],['DH002 · Khách hàng B','Đang chuẩn bị']],mobile)];
 case 'list':return [filters(w,d.filters||['Tìm kiếm'],mobile),...(d.tabs?[tabs(w,d.tabs,mobile)]:[]),table(w,d.columns,d.rows,mobile,d.images),...(d.action?[actions(w,[d.action],mobile)]:[])];
 case 'permissions':return [field('Chọn nhân viên',w,'Nguyễn Minh Anh ▾'),panel(w,'Quyền chức năng',[
  ...['Quản lý sản phẩm','Nhập hàng & tồn kho','Xử lý đơn hàng','Chăm sóc khách hàng'].map(s=>txt('☑  '+s,inner,16))]),actions(w,['Lưu phân quyền','Hủy'],mobile)];
 case 'revenue':return [filters(w,['Hôm nay','Khoảng ngày'],mobile),metrics(w,mobile,['Doanh thu ròng','Lợi nhuận ghi nhận'],['12.000.000đ','3.200.000đ']),chart(w),
  panel(w,'Đối chiếu khoản mục',[keyValues(inner,[['Tiền nhập / Giá vốn bán','8.000.000đ / 7.000.000đ'],['Tiền mặt / Điện tử','5.000.000đ / 7.000.000đ'],['Voucher / Phí giao','500.000đ / 700.000đ'],['Hết hạn / Nhận hoàn','300.000đ / 1.000.000đ']])])];
 case 'inventoryReport':case 'bestsellers':return [filters(w,['Hôm nay','Đơn vị: kg'],mobile),tabs(w,['Nhập – bán – tồn','Sản phẩm bán chạy'],mobile),chart(w,d.kind==='bestsellers'?'Sản phẩm bán chạy':'Nhập / Bán / Hết hạn'),
  ...(d.kind==='bestsellers'?[field('Thứ tự',w,'Bán nhiều đến ít ▾')]:[]),
  table(w,['Sản phẩm / SKU','Nhập / Bán','Tồn hiện tại'],[['Rau xanh / RAU01','100 / 64 kg','36 kg'],['Trái cây / TC01','80 / 50 kg','30 kg']],mobile)];
 case 'suppliers':return [filters(w,['Tìm nhà cung cấp','Hôm nay'],mobile),chart(w,'Giá trị nhập theo nhà cung cấp'),table(w,['Nhà cung cấp','Số phiếu','Giá trị nhập'],[['Nông trại mẫu A','12','8.000.000đ'],['Nông trại mẫu B','08','5.000.000đ']],mobile),actions(w,['Thêm nhà cung cấp'],mobile)];
 case 'supplierDetail':return [keyValues(w,[['Nhà cung cấp','Nông trại mẫu'],['Số phiếu / Giá trị','12 / 8.000.000đ']]),table(w,['Sản phẩm / SKU','Đã nhập','Giá trị'],[['Rau xanh / RAU01','100 kg','2.000.000đ'],['Trái cây / TC01','60 túi','3.000.000đ']],mobile),actions(w,['Chỉnh sửa'],mobile)];
 case 'form':return [fields(w,d.fields,mobile),actions(w,[d.action,'Hủy'],mobile)];
 case 'review':return [note(w,'Yêu cầu đang chờ xét duyệt'),panel(w,'Nội dung thay đổi',[txt('Sản phẩm: Rau xanh mẫu',inner,16,600),keyValues(inner,[['Trước thay đổi','Thông tin hiện tại'],['Sau thay đổi','Nội dung đề xuất']]),rect(inner*.55,6)]),field('Ghi chú / Lý do',w),actions(w,d.readonly?['Quay lại yêu cầu']:['Duyệt thay đổi','Từ chối'],mobile)];
 case 'productForm':return [panel(w,'Thông tin sản phẩm',[fields(inner,['Tên sản phẩm','Mã sản phẩm','Danh mục','Trạng thái'],mobile),image(inner,90,'Ảnh sản phẩm')]),
  panel(w,'Quy cách và lô hàng',[fields(inner,['SKU / Quy cách bán','Đơn vị / Bước bán','Giá vốn','Giá niêm yết','Mã lô / Số lượng','Hạn sử dụng'],mobile)]),
  note(w,'Thay đổi được gửi quản trị viên duyệt trước khi áp dụng.'),actions(w,['Gửi duyệt sản phẩm','Hủy'],mobile)];
 case 'categories':return [table(w,['Danh mục','Hình ảnh'],[['Rau củ','Ảnh danh mục'],['Trái cây','Ảnh danh mục']],mobile),panel(w,'Thêm / Sửa danh mục',[field('Tên danh mục',inner),image(inner,76,'Chọn ảnh danh mục'),button('Lưu danh mục',Math.min(inner,180))])];
 case 'import':return [panel(w,'Thông tin nhập hàng',[field('Nhà cung cấp *',inner,'Chọn nhà cung cấp ▾'),field('Ghi chú',inner)]),panel(w,'Tải file Excel / CSV',[image(inner,140,'Kéo thả hoặc chọn file'),txt('SKU · Lượng · Giá vốn · Giá niêm yết · Lô · HSD',inner,14,400,'muted')]),actions(w,['Kiểm tra dữ liệu','Tải file mẫu'],mobile)];
 case 'importPreview':return [note(w,'Bước 2 / 3 · Kiểm tra trước khi gửi duyệt'),field('Nhà cung cấp',w,'Nông trại mẫu ▾'),
  table(w,['SKU / Lượng','Giá vốn','Giá niêm yết','HSD / Kết quả'],[['RAU01 · 20 kg','20.000đ','32.000đ','20/11 · Hợp lệ'],['TC01 · 30 túi','35.000đ','50.000đ','25/11 · Chỉnh sửa']],mobile),
  actions(w,['Gửi yêu cầu nhập kho','Chỉnh sửa dòng'],mobile)];
 case 'importRow':return [fields(w,['SKU / Số lượng','Mã lô','Giá vốn','Giá niêm yết','Hạn sử dụng','Link ảnh (tùy chọn)'],mobile),actions(w,['Lưu và kiểm tra lại','Hủy'],mobile)];
 case 'order':return orderBody(w,mobile,d,entry.role==='CUSTOMER');
 case 'promotions':return [actions(w,['Tạo khuyến mãi'],mobile),...['Rau tươi cuối tuần','Ưu đãi thực phẩm'].map(s=>panel(w,s,[image(inner,105,'Ảnh chương trình'),txt('Thời gian áp dụng · Giảm giá',inner,14,400,'muted'),txt('Chỉnh sửa →',inner,14,600,'primary')]))];
 case 'promotionForm':return [fields(w,['Tên chương trình','Bắt đầu / Kết thúc','Loại giảm giá','Giá trị giảm'],mobile),image(w,120,'Chọn ảnh khuyến mãi'),field('Sản phẩm áp dụng',w,'Chọn hoặc nhập SKU…'),actions(w,['Lưu chương trình','Hủy'],mobile)];
 case 'coupons':return [table(w,['Mã ưu đãi','Mức giảm','Hiệu lực'],[['SHIP10K','10.000đ','Đang áp dụng'],['SHIP15K','15.000đ','Đang áp dụng']],mobile),panel(w,'Tạo / Chỉnh sửa mã',[fields(inner,['Mã','Số tiền giảm','Đơn tối thiểu','Thời gian / Giới hạn'],mobile)]),actions(w,['Lưu mã'],mobile)];
 case 'bannerForm':return [fields(w,['Tên banner','Vị trí / Trạng thái','Liên kết khi bấm','Thời gian hiển thị'],mobile),image(w,160,'Ảnh banner'),actions(w,['Lưu banner','Hủy'],mobile)];
 case 'newsletter':return [field('Tiêu đề email',w),panel(w,'Nội dung bản tin',[txt('B  I  U   Liên kết',inner,14,600,'muted'),image(inner,115,'Vùng soạn nội dung')]),panel(w,'Khách hàng đang đăng ký',[field('Tìm email',inner),txt('khachhang1@example.com\nkhachhang2@example.com',inner,14,400,'muted')]),actions(w,['Gửi bản tin','Lưu nháp'],mobile)];
 case 'chat':return chat(w,mobile,false);
 case 'returnForm':return [note(w,'Đơn đã giao hoàn tất · Hoàn toàn bộ đơn'),field('Lý do hoàn đơn',w),txt('☐  Nhập lại kho sau kiểm tra chất lượng',w,15),keyValues(w,[['Số tiền cần hoàn','142.000đ']]),actions(w,['Xác nhận nhận hoàn','Hủy'],mobile)];
 case 'refundForm':return [note(w,'Xác nhận sau khi đã thực trả tiền.'),fields(w,['Phương thức hoàn tiền','Mã giao dịch / Tham chiếu'],mobile),txt('☐  Tôi xác nhận đã hoàn tiền',w,15),actions(w,['Xác nhận đã hoàn tiền','Hủy'],mobile)];
 case 'home':return [panel(w,'Tươi ngon mỗi ngày',[image(inner,mobile?125:170,'Vùng banner'),button('Mua sắm ngay',Math.min(inner,180))]),
  txt('Danh mục sản phẩm',w,22,600),row(w,['Rau củ','Trái cây','Thực phẩm'].map(s=>button(s,(w-24)/3,'secondary')),12),
  txt('Khuyến mãi đang diễn ra',w,22,600),image(w,100,'Ảnh khuyến mãi · Nội dung phủ ảnh'),
  txt('Mã ưu đãi',w,22,600),note(w,'SHIP10K   ⧉     Giảm phí giao hàng'),
  txt('Sản phẩm nổi bật',w,22,600),products(w,mobile,mobile?2:3),txt('Xem thêm →',w,15,600,'primary')];
 case 'shop':return [filters(w,['Tìm sản phẩm','Danh mục','Sắp xếp'],mobile),...(mobile?[]:[note(w,'Bộ lọc danh mục / khoảng giá')]),products(w,mobile,mobile?4:3),txt('‹   1   2   3   ›',w,15,600,'primary','CENTER')];
 case 'wishlist':return [products(w,mobile,mobile?2:3),actions(w,['Tiếp tục mua sắm'],mobile)];
 case 'product':return [mobile?v(w,[image(w,220,'Ảnh sản phẩm'),productInfo(w,mobile)],{gap:24}):row(w,[image(w*.46,330,'Ảnh sản phẩm'),productInfo(w*.54-28,mobile)],28),panel(w,'Mô tả / Bảo quản',[rect(inner*.8,7),rect(inner*.6,7)]),txt('Sản phẩm tương tự',w,21,600),products(w,mobile,mobile?2:3)];
 case 'cart':return [table(w,['Sản phẩm / Quy cách','Số lượng','Thành tiền'],[['Rau xanh · 1 kg','1','32.000đ'],['Trái cây · Túi','2','100.000đ']],mobile,true),panel(w,'Tóm tắt giỏ hàng',[keyValues(inner,[['Tạm tính','132.000đ']]),button('Tiến hành thanh toán',Math.min(inner,260))])];
 case 'checkout':return [panel(w,'Địa chỉ nhận hàng',[field('Chọn địa chỉ đã lưu',inner,'Địa chỉ mặc định ▾'),txt('Người nhận · Điện thoại\nĐịa chỉ chi tiết',inner,15,400,'muted')]),panel(w,'Phương thức thanh toán',[txt('◉  Thanh toán khi nhận hàng\n○  VNPay — sau khi nhân viên xác nhận',inner,15)]),panel(w,'Đơn hàng và ưu đãi',[keyValues(inner,[['Sản phẩm đã chọn','2 mặt hàng'],['Tổng thanh toán','142.000đ']]),field('Mã giảm giá',inner,'Nhập mã…')]),actions(w,['Đặt hàng'],mobile)];
 case 'tracking':return [filters(w,['Tìm mã đơn','Trạng thái'],mobile),table(w,['Đơn hàng','Thanh toán','Trạng thái'],[['DH001 · 142.000đ','Chưa thanh toán','Chờ xác nhận'],['DH002 · 260.000đ','Đã thanh toán','Đang giao']],mobile)];
 case 'account':return [tabs(w,['Thông tin cá nhân','Sổ địa chỉ','Đổi mật khẩu'],mobile),panel(w,null,[fields(inner,d.fields,mobile)]),actions(w,['Lưu thay đổi'],mobile)];
 case 'addresses':return [actions(w,['Thêm địa chỉ'],mobile),...['Địa chỉ mặc định','Địa chỉ khác'].map((s,i)=>panel(w,s,[txt('Người nhận · 09xx xxx xxx',inner,15,600),txt('Thôn / Đường · Xã / Phường · Tỉnh / Thành',inner,14,400,'muted'),txt(i?'Đặt mặc định   Chỉnh sửa':'Chỉnh sửa   Xóa',inner,14,600,'primary')]))];
 case 'addressForm':return [fields(w,['Người nhận','Số điện thoại','Tỉnh / Thành phố','Xã / Phường','Thôn / Xóm','Số nhà / Đường'],mobile),txt('☐  Đặt làm địa chỉ mặc định',w,15),actions(w,['Lưu địa chỉ','Hủy'],mobile)];
 case 'customerChat':return [note(w,'Cửa hàng / Danh sách sản phẩm'),products(w,mobile,2),...chat(w,mobile,true)];
 case 'popup':return [image(w,mobile?350:350,'Ảnh popup có liên kết · Nút × góc trái')];
 default:throw new Error('Chưa có bố cục cho '+entry.key);
 }
}
function productInfo(w,mobile){return v(w,[txt('Rau xanh mẫu',w,28,600),txt('32.000đ / kg',w,24,600,'primary'),field('Quy cách bán',w,'Theo kg ▾'),field('Số lượng',w,'−    1    +'),actions(w,['Mua ngay','Thêm giỏ hàng'],mobile)],{gap:18,name:'Thông tin mua sản phẩm'});}
function chat(w,mobile,customer){
 const tw=mobile?w:Math.round(w*.68),lw=w-tw-20;
 const thread=panel(tw,customer?'Trợ lý / Nhân viên Agri-Mart':'Khách hàng mẫu',[
  note(tw-40,'Xin chào, mình cần tìm sản phẩm.'),
  v(tw-40,[txt('Mình có thể hỗ trợ bạn.',tw-68,15),rect(Math.min(120,tw-68),6)],{pad:14,fill:'sidebar',gap:10,name:'Tin nhắn'}),
  image(tw-40,85,customer?'Thẻ gợi ý / Ảnh đính kèm':'Ảnh đính kèm'),
  node('input','Soạn tin nhắn',tw-40,44,{text:'Nhập tin nhắn…'}),
  actions(tw-40,customer?['Gửi tin nhắn']:['Tiếp nhận / Gửi','Kết thúc hỗ trợ'],mobile)
 ]);
 if(mobile)return [field('Hội thoại',w,customer?'Agri-Mart ▾':'Chọn khách hàng ▾'),thread];
 return [row(w,[panel(lw,'Hội thoại',[txt(customer?'Agri-Mart':'Khách hàng A\nKhách hàng B\nKhách hàng C',lw-40,15,400,'muted')]),thread],20,{name:'Không gian nhắn tin'})];
}

const ADMIN_MENU=['Tổng quan','Duyệt sản phẩm','Tài khoản','Nhà cung cấp','Phân quyền','Báo cáo doanh thu','Báo cáo nhập – tồn'];
const STAFF_MENU=['Công việc hôm nay','Sản phẩm','Danh mục','Nhập hàng','Tồn kho & hạn dùng','Đơn hàng','Chăm sóc khách hàng'];
function screen(entry,device){
 const mobile=device==='mobile',W=mobile?390:1440,d=defs[entry.key];
 if(!d)throw new Error('Thiếu màn '+entry.key);
 const roleName={ADMIN:'Quản trị viên',STAFF:'Nhân viên',CUSTOMER:'Khách hàng'}[entry.role];
 const pad=mobile?20:40,mainW=mobile?W:entry.role==='CUSTOMER'?W:1176,bodyW=mainW-pad*2;
 const header=v(W,[row(W-2*pad,[txt('AGRI-MART',mobile?180:260,mobile?20:25,600,'surface'),txt(mobile?'PHÁC THẢO':roleName.toUpperCase()+'  /  PHÁC THẢO',mobile?W-pad*2-190:W-pad*2-280,12,600,'placeholder','RIGHT')],mobile?10:20,{align:'CENTER'})],{pad,gap:0,fill:'top',name:'Thanh nhận diện'});
 if(mobile&&entry.role!=='CUSTOMER')header.children=[row(350,[txt('AGRI-MART',150,20,600,'surface'),txt('PHÁC THẢO',100,11,600,'placeholder'),button('Menu',76,'secondary')],12,{align:'CENTER'})];
 // Giữ thanh nhận diện gọn; padding ngang khác padding dọc.
 header.h=mobile?60:72;header.pad=0;
 header.children[0].x=pad;header.children[0].y=(header.h-header.children[0].h)/2;
 header.layout=null;
 let pageContent;
 const title=txt(entry.name,bodyW,mobile?25:32,600);
 const heading=v(bodyW,[txt(entry.key+' / '+roleName,bodyW,12,400,'muted'),title],{gap:8,name:'Tiêu đề màn hình'});
 if(d.kind==='auth'){
  const fw=mobile?bodyW:430;
  const form=panel(fw,entry.name,[...(d.hint?[txt(d.hint,fw-40,14,400,'muted')]:[]),fields(fw-40,d.fields,true),button(d.action,fw-40),txt('Quay lại / Hỗ trợ',fw-40,14,400,'muted')]);
  pageContent=mobile?v(mainW,[heading,form],{pad,gap:28,minH:700,name:'Nội dung xác thực'}):v(mainW,[heading,row(bodyW,[image(bodyW-470,430,'Vùng minh họa thương hiệu'),form],40,{align:'CENTER'})],{pad,gap:32,minH:850,name:'Nội dung xác thực'});
 }else{
  const regions=content(bodyW,mobile,entry,d);
  pageContent=v(mainW,[heading,...regions,txt(entry.key+' · '+roleName+' / '+entry.name,bodyW,11,400,'muted')],{pad,gap:mobile?24:28,minH:mobile?740:850,name:'Nội dung chính'});
 }
 if(d.overlay){
  const mw=mobile?bodyW:Math.min(700,bodyW-80),inside=mw-40;
  const close=button('×',36,'secondary');
  const popupImage=image(mw,mobile?300:340,'Ảnh popup có liên kết');popupImage.x=0;popupImage.y=0;close.x=12;close.y=12;
  let dialog=d.kind==='popup'?node('frame','Popup ảnh / Nút đóng góc trái',mw,popupImage.h,{layout:null,children:[popupImage,close]}):
   panel(mw,null,[row(inside,[txt(entry.name,inside-48,mobile?20:24,600),close],12,{align:'CENTER'}),...content(inside,mobile,entry,d)],{name:'Hộp thoại / '+entry.name});
  dialog.x=(mainW-mw)/2;dialog.y=mobile?90:110;
  const height=Math.max(mobile?800:880,dialog.y+dialog.h+48);
  const background=v(mainW,[txt(d.active||'Trang chủ',bodyW,28,600),rect(bodyW,90,'sidebar'),rect(bodyW,150,'sidebar')],{pad,gap:28,name:'Bối cảnh phía dưới'});
  background.x=0;background.y=0;
  const dim=node('rect','Lớp phủ nền',mainW,height,{fill:'ink',opacity:.12,x:0,y:0});
  pageContent=node('frame','Nội dung / Hộp thoại',mainW,height,{layout:null,children:[background,dim,dialog]});
 }
 let body;
 if(entry.role==='CUSTOMER'||d.kind==='auth'||mobile){
  const nav=entry.role==='CUSTOMER'?v(W,[mobile?txt('Trang chủ   Cửa hàng   Giỏ hàng   Tài khoản',W-40,13,600,'primary'):row(W-80,[txt('AGRI-MART',300,26,600,'primary'),txt('Trang chủ      Cửa hàng      Liên hệ',660,16,600),txt('Tài khoản   Giỏ hàng',W-80-1000,14,400,'muted')],20)],{pad:mobile?20:40,gap:0,fill:'surface',name:'Điều hướng khách hàng'}):null;
  body=v(W,[...(nav?[nav]:[]),pageContent],{gap:0,name:'Thân trang'});
 }else{
  let menu=entry.role==='ADMIN'?ADMIN_MENU:[...STAFF_MENU];
  if(d.active&&!menu.includes(d.active))menu=[...menu.slice(0,5),d.active,'···'];
  const sidebar=v(264,[txt('KHÔNG GIAN LÀM VIỆC',224,11,600,'muted'),...menu.map(s=>button(s,224,s===d.active?'selected':'nav')),rect(224,1,'line'),txt(roleName,224,15,600)],{pad:20,gap:14,minH:pageContent.h,fill:'sidebar',name:'Thanh điều hướng'});
  body=row(W,[sidebar,pageContent],0,{name:'Bố cục quản lý'});
 }
 const tree=v(W,[header,body],{gap:0,fill:'page',name:entry.key+' · '+entry.name+' · '+(mobile?'Điện thoại':'Máy tính')+' · Phác thảo'});
 tree.kind=d.kind;
 return {key:entry.key,role:entry.role,name:entry.name,device,width:W,height:tree.h,tree,overlay:!!d.overlay};
}
const screens=catalog.flatMap(entry=>['desktop','mobile'].map(device=>screen(entry,device)));
const data={version:1,fileKey:'AVHxdgKfgepM7o7kBjah5d',pageName:'Agri-Mart / Phác thảo đơn giản / 12-11-2026',font:'Be Vietnam Pro',colors:C,screens};
fs.mkdirSync(path.join(root,'previews'),{recursive:true});
fs.writeFileSync(path.join(root,'wireframes.json'),JSON.stringify(data));
fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({name:'Agri-Mart · Phác thảo đơn giản',id:'agri-mart-simple-wireframes-20261112',api:'1.0.0',main:'code.js',ui:'ui.html',editorType:['figma'],documentAccess:'dynamic-page',networkAccess:{allowedDomains:['none']}},null,2));
if(fs.existsSync(path.join(root,'ui.template.html')))fs.writeFileSync(path.join(root,'ui.html'),fs.readFileSync(path.join(root,'ui.template.html'),'utf8').replace('/*DATA*/',JSON.stringify(data).replace(/</g,'\\u003c')));
console.log(JSON.stringify({pairs:catalog.length,screens:screens.length,nodes:serial,kinds:[...new Set(screens.map(s=>s.tree.kind))].length,maxHeight:Math.max(...screens.map(s=>s.height))}));
module.exports={data,screen};
