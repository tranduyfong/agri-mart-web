"""Vẽ UML rõ nét bằng Pillow và lưu cùng nguồn vector diagrams.net (.drawio)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import xml.etree.ElementTree as E
import math

ROOT = Path(__file__).parent
OUT = ROOT / 'so-do'
OUT.mkdir(exist_ok=True)
FONT = 'C:/Windows/Fonts/times.ttf'
BOLD = 'C:/Windows/Fonts/timesbd.ttf'
BLUE = '#b9e3f5'
INK = '#152e3c'
ALL = []

class Diagram:
    def __init__(self, key, title, width, height):
        self.key, self.title, self.width, self.height = key, title, width, height
        self.scale = 2
        self.im = Image.new('RGB', (width*2, height*2), 'white')
        self.d = ImageDraw.Draw(self.im)
        self.model = E.Element('mxGraphModel', dx='1000', dy='1000', grid='1', gridSize='10', page='1', pageWidth=str(width), pageHeight=str(height))
        self.root = E.SubElement(self.model, 'root')
        E.SubElement(self.root, 'mxCell', id='0')
        E.SubElement(self.root, 'mxCell', id='1', parent='0')
        self.ids = 1

    def cell(self, text, x, y, w, h, style):
        self.ids += 1
        c = E.SubElement(self.root, 'mxCell', id=str(self.ids), value=text, style=style+';fontFamily=Times New Roman;fontSize=20;fontColor='+INK+';whiteSpace=wrap;html=0;', vertex='1', parent='1')
        E.SubElement(c, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), **{'as':'geometry'})
        return str(self.ids)

    def lines(self, text, width, font):
        result = []
        for paragraph in text.split('\n'):
            current = ''
            for word in paragraph.split():
                candidate = (current+' '+word).strip()
                if self.d.textlength(candidate, font=font) > width*2 and current:
                    result.append(current); current = word
                else: current = candidate
            result.append(current)
        return result

    def text(self, box, text, size=22, bold=False, align='center', color=INK):
        x,y,w,h = box
        requested_size = size
        while True:
            font = ImageFont.truetype(BOLD if bold else FONT, size*2)
            lines = self.lines(text, w-16, font)
            lineh = size*1.15
            if len(lines)*lineh <= h: break
            size -= 1
            if size < min(16, requested_size):
                raise ValueError(f'Text does not fit {self.key}: {text}')
        yy = y+(h-len(lines)*lineh)/2
        for line in lines:
            xx = x+w/2 if align=='center' else x+8
            self.d.text((xx*2,yy*2),line,font=font,fill=color,anchor='mt' if align=='center' else 'lt')
            yy += lineh

    def box(self, text, x,y,w,h, kind='round', size=22, fill=BLUE):
        coords = [x*2,y*2,(x+w)*2,(y+h)*2]
        style = 'rounded=1;arcSize=15;fillColor='+fill+';strokeColor='+INK
        if kind=='ellipse':
            self.d.ellipse(coords, fill=fill, outline=INK,width=3)
            style='ellipse;fillColor='+fill+';strokeColor='+INK
        elif kind=='diamond':
            self.d.polygon([(int((x+w/2)*2),y*2),((x+w)*2,int((y+h/2)*2)),(int((x+w/2)*2),(y+h)*2),(x*2,int((y+h/2)*2))], fill=fill,outline=INK,width=3)
            style='rhombus;fillColor='+fill+';strokeColor='+INK
        elif kind=='rect':
            self.d.rectangle(coords,fill=fill,outline=INK,width=3)
            style='rounded=0;fillColor='+fill+';strokeColor='+INK
        else: self.d.rounded_rectangle(coords,radius=20,fill=fill,outline=INK,width=3)
        if kind=='diamond': self.text((x+w*.22,y+h*.18,w*.56,h*.64),text,size)
        elif kind=='ellipse': self.text((x+w*.08,y+h*.1,w*.84,h*.8),text,size)
        else: self.text((x,y,w,h),text,size)
        return self.cell(text,x,y,w,h,style)

    def line(self, points, arrow=True, dash=False, label=None, label_box=None, open_arrow=False):
        pp=[(int(x*2),int(y*2)) for x,y in points]
        if dash:
            for a,b in zip(pp,pp[1:]):
                length=math.dist(a,b)
                for start in range(0,int(length),18):
                    end=min(start+10,length)
                    self.d.line([(a[0]+(b[0]-a[0])*start/length,a[1]+(b[1]-a[1])*start/length),(a[0]+(b[0]-a[0])*end/length,a[1]+(b[1]-a[1])*end/length)],fill=INK,width=3)
        else: self.d.line(pp,fill=INK,width=3)
        if arrow:
            a,b=pp[-2],pp[-1]; angle=math.atan2(b[1]-a[1],b[0]-a[0]); length=19
            left=(b[0]-length*math.cos(angle-.42),b[1]-length*math.sin(angle-.42))
            right=(b[0]-length*math.cos(angle+.42),b[1]-length*math.sin(angle+.42))
            if open_arrow: self.d.line([left,b,right],fill=INK,width=3)
            else: self.d.polygon([b,left,right],fill=INK)
        if label and label_box:
            x,y,w,h=label_box
            self.d.rectangle([x*2,y*2,(x+w)*2,(y+h)*2],fill='white')
            self.text(label_box,label,size=19)
        self.ids += 1
        cell=E.SubElement(self.root,'mxCell',id=str(self.ids),value=label or '',edge='1',parent='1',style='edgeStyle=none;html=0;endArrow='+('open' if open_arrow else 'block' if arrow else 'none')+';dashed='+str(int(dash))+';strokeColor='+INK+';fontFamily=Times New Roman;fontSize=18;')
        g=E.SubElement(cell,'mxGeometry',relative='1',**{'as':'geometry'})
        for at,p in [('sourcePoint',points[0]),('targetPoint',points[-1])]: E.SubElement(g,'mxPoint',x=str(p[0]),y=str(p[1]),**{'as':at})
        if len(points)>2:
            arr=E.SubElement(g,'Array',**{'as':'points'})
            for p in points[1:-1]: E.SubElement(arr,'mxPoint',x=str(p[0]),y=str(p[1]))

    def actor(self,text,x,y):
        self.d.ellipse([(x+32)*2,y*2,(x+68)*2,(y+36)*2],outline=INK,width=3,fill=BLUE)
        self.d.line([((x+50)*2,(y+36)*2),((x+50)*2,(y+90)*2)],fill=INK,width=3)
        for a,b in [((x+12,y+57),(x+88,y+57)),((x+50,y+90),(x+18,y+126)),((x+50,y+90),(x+82,y+126))]:
            self.d.line([(a[0]*2,a[1]*2),(b[0]*2,b[1]*2)],fill=INK,width=3)
        self.text((x-35,y+135,170,95),text,22)
        return self.cell(text,x,y,100,160,'shape=umlActor;fillColor='+BLUE+';strokeColor='+INK)

    def terminal(self,x,y,final=False):
        self.d.ellipse([(x-12)*2,(y-12)*2,(x+12)*2,(y+12)*2],fill=INK)
        if final: self.d.ellipse([(x-18)*2,(y-18)*2,(x+18)*2,(y+18)*2],outline=INK,width=3)
        return self.cell('',x-15,y-15,30,30,'ellipse;fillColor='+INK+';strokeColor='+INK+(';double=1' if final else ''))

    def finish(self, note):
        self.im.save(OUT/(self.key+'.png'),dpi=(300,300))
        ALL.append(dict(key=self.key,title=self.title,path=str(OUT/(self.key+'.png')),note=note,model=self.model))


def usecase(key,title, actors, cases, associations, relations=()):
    rows=(len(cases)+1)//2
    side_count=max(sum(a[2]=='L' for a in actors),sum(a[2]=='R' for a in actors))
    height=max(560,190+rows*145,140+side_count*220)
    d=Diagram(key,title,1200,height)
    d.box('',220,15,770,height-30,'rect',size=22,fill='#ffffff')
    # Phần tên hệ thống đặt ở đầu, các use case bên trong không dùng kế thừa/extend để thay cho phân rã chức năng.
    d.text((225,18,760,55),'Agri-Mart / '+title,size=24,bold=True)
    d.cell('Agri-Mart / '+title,225,18,760,55,'text;strokeColor=none;fillColor=none;')
    positions={}
    for i,(code,label) in enumerate(cases):
        x=250+(i%2)*380; y=100+(i//2)*145
        positions[code]=(x,y,330,110)
    actorpos={}
    side_index={'L':0,'R':0}
    for i,(code,label,side) in enumerate(actors):
        y=125+side_index[side]*220; side_index[side]+=1
        x=50 if side=='L' else 1050
        actorpos[code]=(x+50,y+70)
    for ac,case in associations:
        ax,ay=actorpos[ac]; x,y,w,h=positions[case]
        if ax<x and x<500: route=[(ax+45,ay),(x,y+h/2)]
        elif ax>x and x>500: route=[(ax-45,ay),(x+w,y+h/2)]
        else:
            channel=234 if ax<x else 978
            route=[(ax+(45 if ax<x else -45),ay),(channel,ay),(channel,y-15),(x+w/2,y-15),(x+w/2,y)]
        d.line(route,arrow=False)
    for source,target,label in relations:
        x,y,w,h=positions[source]; xx,yy,ww,hh=positions[target]
        d.line([(x,y+h/2),(605,y+h/2),(605,yy+hh/2),(xx+ww,yy+hh/2)],dash=True,open_arrow=True,label=label,label_box=(485,(y+yy)/2+30,230,34))
    for code,label in cases:
        x,y,w,h=positions[code]; d.box(code+'\n'+label,x,y,w,h,'ellipse',21)
    for code,label,side in actors:
        ax,ay=actorpos[code]; d.actor(label,ax-50,ay-70)
    d.finish('Các đường liền là liên kết tác nhân–ca sử dụng. Đăng nhập/phân quyền là điều kiện tiên quyết; không vẽ include đăng nhập lặp lại cho mọi ca.')


def activity(key,title,steps, note):
    # step: (lane, label, error_text hoặc None), lane=0 tác nhân, lane=1 hệ thống.
    height=150+len(steps)*124
    d=Diagram(key,title,1050,height)
    for x,w,label in [(10,310,'Người thao tác'),(320,720,'Hệ thống Agri-Mart')]:
        d.box('',x,10,w,height-20,'rect',fill='#ffffff')
        d.box(label,x,10,w,45,'rect',size=22,fill='#e8f4fb')
    d.line([(320,55),(320,height-10)],arrow=False)
    d.terminal(165,85)
    previous=(165,97)
    for i,(lane,label,error) in enumerate(steps):
        x=35 if lane==0 else 360
        y=128+i*124; w=260 if lane==0 else 330; h=88
        if error:
            d.box(label,x,y,w,h,'diamond',size=20)
            d.box(error,775,y-2,235,94,size=20,fill='#f5f5f5')
            d.line([(x+w,y+h/2),(775,y+45)],label='[Không]',label_box=(x+w+4,y+6,80,30))
            # Kết thúc nhánh lỗi: không tự ý ghi dữ liệu; người dùng có thể khởi chạy lại theo đặc tả.
            d.terminal(1008,y+115,final=True)
            d.line([(1008,y+92),(1008,y+97)],arrow=False)
        else: d.box(label,x,y,w,h,size=21)
        center=x+w/2
        if previous[0]==center: route=[previous,(center,y)]
        else: route=[previous,(previous[0],y-17),(center,y-17),(center,y)]
        d.line(route)
        if i and steps[i-1][2]: d.text((center+5,y-32,90,25),'[Có]',size=18)
        previous=(center,y+h)
    end=(previous[0],height-38)
    d.line([previous,(end[0],end[1]-18)])
    d.terminal(*end,final=True)
    d.finish(note)


def sequence(key,title,participants,messages,note):
    width=1200; height=170+len(messages)*95
    d=Diagram(key,title,width,height)
    count=len(participants); xs=[110+i*(980/(count-1)) for i in range(count)]
    for x,label in zip(xs,participants):
        d.box(label,x-96,15,192,78,'rect',size=22)
        d.line([(x,93),(x,height-25)],arrow=False,dash=True)
    for i,(a,b,text,reply) in enumerate(messages):
        y=160+i*95; xa,xb=xs[a],xs[b]
        if a==b:
            d.line([(xa,y),(xa+55,y),(xa+55,y+30),(xa,y+30)],dash=reply)
            d.text((max(5,xa-250),y-56,245,50),str(i+1)+'. '+text,20)
        else:
            left=min(xa,xb); span=abs(xb-xa)
            # Tin nhắn có nhãn rộng tối thiểu, nhưng tránh vượt mép trang.
            tw=max(230,span-8); tx=max(6,min(width-tw-6,left+(span-tw)/2))
            d.text((tx,y-67,tw,60),str(i+1)+'. '+text,20)
            d.line([(xa,y),(xb,y)],dash=reply,open_arrow=reply)
    d.finish(note+' Đường nét đứt biểu diễn trả kết quả; số trên mũi tên là thứ tự tương tác. Nhánh lỗi được chỉ rõ bằng điều kiện trong thông điệp và ghi chú.')


def generate():
    usecase('UC01','Nhà cung cấp', [('a','Quản trị viên','L')],
       [('BS01','Tra cứu nhà cung cấp'),('BS02','Thêm nhà cung cấp'),('BS03','Chỉnh sửa nhà cung cấp'),('BS04','Xem thống kê nhập hàng')],
       [('a',k) for k in ['BS01','BS02','BS03','BS04']])
    usecase('UC02','Xét duyệt thay đổi sản phẩm', [('s','Nhân viên','L'),('a','Quản trị viên','R')],
       [('BS05','Xem yêu cầu của mình / toàn bộ'),('BS06','Duyệt tạo hoặc sửa sản phẩm'),('BS07','Từ chối yêu cầu'),('Đã có','Gửi yêu cầu / duyệt nhập kho')],
       [('s','BS05'),('s','Đã có'),('a','BS05'),('a','BS06'),('a','BS07'),('a','Đã có')])
    usecase('UC03','Hoàn đơn và hoàn tiền', [('s','Nhân viên\nORDER_MANAGE','L'),('c','Khách hàng','R')],
       [('BS08','Ghi nhận hoàn toàn bộ đơn'),('BS09','Xác nhận đã hoàn tiền'),('Bổ sung','Xem trạng thái hoàn đơn / tiền'),('Tùy chọn','Nhập lại đúng lô sau kiểm tra')],
       [('s','BS08'),('s','BS09'),('c','Bổ sung')], [('Tùy chọn','BS08','<<extend>>')])
    usecase('UC04','Hỗ trợ thông minh', [('c','Khách hàng','L'),('s','Nhân viên hỗ trợ','R'),('g','Gemini','R')],
       [('BS10','Tư vấn và gợi ý AI'),('BS11','Đặt món / nhóm gợi ý'),('BS12','Tiếp nhận hội thoại'),('BS13','Kết thúc hỗ trợ'),('BS14','Quay lại AI khi đang chờ'),('Đã có','Gửi chữ / ảnh; xem lịch sử')],
       [('c','BS10'),('g','BS10'),('c','BS11'),('c','BS14'),('s','BS12'),('s','BS13'),('c','Đã có'),('s','Đã có')])
    usecase('UC05','Ưu đãi và bản tin', [('c','Khách hàng','L'),('r','Người nhận email','R')],
       [('BS15','Áp dụng / bỏ mã khi đặt hàng'),('Phụ trợ','Sao chép mã ưu đãi'),('BS16','Hủy đăng ký nhận bản tin'),('Đã có','Đăng ký nhận bản tin')],
       [('c','BS15'),('c','Phụ trợ'),('r','BS16'),('r','Đã có')])
    usecase('UC06','Báo cáo mở rộng', [('a','Quản trị viên','L')],
       [('BS17','Xem bán chạy / hàng hết hạn'),('BS18','Đối chiếu doanh thu và vốn'),('BS04','Thống kê theo nhà cung cấp'),('Đã có','Lọc kỳ / xuất báo cáo')],
       [('a',k) for k in ['BS17','BS18','BS04','Đã có']])
    usecase('UC07','Thông báo và trạng thái đã đọc', [('c','Khách hàng','L'),('s','Nhân viên theo quyền','R')],
       [('BS19a','Nhận số tin chưa đọc'),('BS19b','Đánh dấu tin đã đọc'),('BS19c','Nhận số đơn cần xác nhận'),('Đã có','Tải lại dữ liệu qua REST')],
       [('c','BS19a'),('c','BS19b'),('s','BS19a'),('s','BS19b'),('s','BS19c'),('c','Đã có'),('s','Đã có')])

    activities=[
      ('01','Thêm/sửa và xem thống kê nhà cung cấp',[
        (0,'Mở Nhà cung cấp',None),(1,'Tải danh sách / chi tiết',None),(0,'Nhập mới, sửa hoặc chọn kỳ',None),
        (1,'Phiên và dữ liệu hợp lệ?','Báo lỗi; giữ dữ liệu'),(1,'Lưu Supplier hoặc tổng hợp GoodsReceipt',None),(1,'Hiển thị kết quả, biểu đồ',None)],
       'Nhánh thống kê không tạo Supplier. Chi tiết SKU hiện là lũy kế; biểu đồ thống kê nhận kỳ được chọn.'),
      ('02','Xét duyệt thay đổi sản phẩm',[
        (0,'Mở yêu cầu; duyệt hoặc từ chối',None),(1,'Yêu cầu còn hợp lệ?','Báo đã xử lý / thiếu lý do'),
        (1,'Nếu duyệt: kiểm tra quyền người gửi và bản before',None),(1,'Dữ liệu còn hợp lệ?','Hủy transaction; báo xung đột'),
        (1,'Duyệt: áp dụng payload\nTừ chối: giữ dữ liệu thật',None),(1,'Lưu quyết định và commit',None),(0,'Xem trạng thái mới',None)],
       'Kiểm tra người gửi/before chỉ áp dụng nhánh duyệt. CREATE/UPDATE/IMPORT dùng chung bộ máy; báo cáo gốc đã có duyệt IMPORT.'),
      ('03','Nhận hoàn toàn bộ đơn',[
        (0,'Chọn Hoàn đơn, lý do và nhập lại hay không',None),(1,'Đơn đủ điều kiện hoàn?','Từ chối thay đổi'),
        (1,'Nếu nhập lại: kiểm tra SKU, phân bổ và HSD',None),(1,'Quyết định nhập lại hợp lệ?','Báo lỗi; không cộng kho'),
        (1,'Nhập lại đúng lô nếu được chọn',None),(1,'Lưu RETURNED và khoản cần hoàn; commit',None),(1,'Thông báo đơn thay đổi',None)],
       'Hàng không đạt chất lượng chọn không nhập lại. Nhận hoàn và thực trả tiền là hai nghiệp vụ riêng.'),
      ('04','Xác nhận thực trả tiền hoàn',[
        (0,'Thực trả tiền bên ngoài hệ thống',None),(0,'Chọn phương thức, mã và xác nhận',None),
        (1,'Được xác nhận hoàn tiền?','Không ghi nhận hoàn tiền'),(1,'Cập nhật có điều kiện REFUNDED',None),
        (1,'Lưu người trả, thời gian và lịch sử',None),(1,'Thông báo kết quả; không cộng lại kho',None)],
       'Không có lời gọi hoàn tiền VNPay trong nghiệp vụ này. Chuyển khoản bắt buộc mã tham chiếu.'),
      ('05','AI tư vấn theo nhu cầu',[
        (0,'Gửi nhu cầu mua sắm',None),(1,'Lưu tin; giành khóa AI',None),(1,'Chọn catalog / ngữ cảnh; gọi Gemini',None),
        (1,'Kiểm tra phạm vi, ngân sách, ID và kho mới',None),(1,'Phản hồi còn hợp lệ?','Bỏ phản hồi lỗi thời'),
        (1,'Lưu phản hồi / thẻ hợp lệ hoặc hỏi làm rõ',None),(1,'Phát chat:changed',None)],
       'Lỗi Gemini có câu trả lời tạm thời. Yêu cầu người thật/ảnh/xử lý đơn có thể đặt chờ nhân viên; không mặc định bàn giao chỉ vì thiếu ngân sách.'),
      ('06','Đặt hàng từ thẻ AI',[
        (0,'Bấm đặt một món / cả nhóm',None),(1,'Tạo lựa chọn mua trực tiếp',None),(1,'Giá / kho còn hợp lệ?','Báo món không còn mua được'),
        (0,'Kiểm tra địa chỉ và xác nhận đặt',None),(1,'Transaction: kiểm tra lại, phân bổ lô, tạo PENDING',None),
        (1,'Nhân viên duyệt rồi mới mở VNPay',None)],
       'Sơ đồ bổ sung điểm bắt đầu từ AI; luồng mua ngay/duyệt/thanh toán cơ bản đã có trong báo cáo gốc.'),
      ('07','Điều phối hội thoại hỗ trợ',[
        (0,'Nhân viên chọn Tiếp nhận',None),(1,'Được tiếp nhận phòng?','Báo ROOM_TAKEN'),
        (1,'Lưu STAFF_ACTIVE; dừng AI',None),(0,'Trao đổi rồi Kết thúc hỗ trợ',None),(1,'Đúng người phụ trách?','Từ chối kết thúc'),
        (1,'Lưu CLOSED; giữ lịch sử',None),(1,'Tin khách sau đó mở lại AI_ACTIVE',None)],
       'Nhánh khách quay lại AI chỉ được phép khi AI_ACTIVE, chưa phân công. Nó xóa trạng thái chờ, không giành phòng STAFF_ACTIVE.'),
      ('08','Áp dụng mã tại checkout',[
        (0,'Nhập mã hoặc bỏ mã',None),(1,'Preview: kiểm tra thời gian, ngưỡng, lượt',None),(1,'Mã và lựa chọn mua hợp lệ?','Báo lý do; không giảm sai'),
        (1,'Tính giảm đúng PRODUCT / SHIPPING',None),(0,'Xem tổng mới và đặt hàng',None),(1,'Kiểm tra lại lượt; lưu mã và tiền vào đơn',None)],
       'Sao chép mã chưa tiêu thụ lượt. Không tin số tiền giảm do trình duyệt gửi lên.'),
      ('09','Hủy đăng ký email',[
        (0,'Mở liên kết hủy từ email',None),(1,'GET hiển thị trang xác nhận',None),(0,'Bấm Xác nhận hủy (POST)',None),
        (1,'Token hợp lệ?','Báo không tìm thấy'),(1,'Đặt Subscriber.is_active = false',None),(1,'Hiển thị đã hủy; giữ lịch sử',None)],
       'Không cần đăng nhập; token là thông tin xác nhận. GET không thay đổi đăng ký.'),
      ('10','Báo cáo mở rộng',[
        (0,'Chọn loại báo cáo, kỳ và bộ lọc',None),(1,'Phân quyền và khoảng ngày hợp lệ?','Từ chối / yêu cầu chọn lại'),
        (1,'Đọc đơn, phiếu nhập và lô tồn',None),(1,'Tổng hợp theo mốc ngày và đơn vị',None),
        (1,'Tính khoản mục; đánh dấu dữ liệu thiếu',None),(1,'Trả số liệu, biểu đồ và cảnh báo',None),(0,'Xem đối chiếu / đổi thứ tự bán chạy',None)],
       'Tổng tiền nhập khác giá vốn hàng đã bán. Tồn hiện tại khác tồn lịch sử; biểu đồ lượng tách đơn vị.'),
      ('11','Tính giá và phân bổ một SKU theo FEFO',[
        (0,'Chọn quy cách và số lượng',None),(1,'Lọc lô còn hạn, còn lượng',None),(1,'Sắp HSD tăng; cùng hạn theo mã lô',None),
        (1,'Đủ lượng và đúng bước bán?','Báo không đủ hàng / sai lượng'),(1,'Lấy lần lượt các lô; tính giá từng phần',None),
        (1,'Cộng tiền; khi đặt lưu stock_allocations',None),(1,'Trong transaction: trừ lượng từng lô',None)],
       'Đây là xử lý nội bộ của preview/checkout, không phải một chức năng độc lập yêu cầu người dùng chọn lô.'),
      ('12','Cập nhật huy hiệu và đánh dấu đã đọc',[
        (0,'Mở giao diện; kết nối Socket với JWT',None),(1,'Tài khoản và quyền hợp lệ?','Từ chối / ngắt kết nối'),
        (1,'Sau commit: phát sự kiện đúng phạm vi',None),(1,'Frontend gọi REST summary / chi tiết',None),
        (0,'Xem tin đến mốc through_id',None),(1,'Ghi read_by đến mốc; giữ tin mới chưa đọc',None),(1,'Đọc lại số lượng và cập nhật dot đỏ',None)],
       'Sự kiện là tín hiệu đọc lại, không mang toàn bộ dữ liệu khách hàng. Số đơn chờ và số tin chưa đọc là hai chỉ số khác nhau.'),
    ]
    for k,title,steps,note in activities: activity('AD'+k,title,steps,note)

    sequences=[
      ('01','Nhà cung cấp: lưu và tổng hợp', ['Quản trị viên','Giao diện','Supplier service','MongoDB'],[
       (0,1,'Nhập / sửa thông tin',False),(1,2,'POST hoặc PUT /admin/suppliers',False),(2,3,'Kiểm tra mã trùng, tạo / cập nhật',False),
       (3,2,'Supplier hoặc lỗi trùng',True),(2,1,'Kết quả lưu',True),(0,1,'Chọn kỳ thống kê',False),
       (1,2,'GET /admin/reports/suppliers',False),(2,3,'Aggregate GoodsReceipt theo supplier_id và kỳ',False),
       (3,2,'Tiền nhập + số phiếu',True),(2,1,'Dữ liệu biểu đồ; chi tiết SKU lũy kế',True)],
       'Luồng lưu và thống kê là hai lần thao tác; mã trùng dừng bước lưu, không phát sinh nhà cung cấp thứ hai.'),
      ('02','Duyệt / từ chối thay đổi sản phẩm', ['Quản trị viên','Giao diện','ProductChange service','MongoDB'],[
       (0,1,'Mở chi tiết yêu cầu',False),(1,2,'GET /admin/product-changes/:id',False),(2,3,'Đọc before / after / loại / trạng thái',False),
       (3,2,'Nội dung đối chiếu',True),(2,1,'Chi tiết yêu cầu',True),(0,1,'Duyệt hoặc từ chối + lý do',False),
       (1,2,'PATCH .../:id/review',False),(2,3,'Transaction: còn PENDING; kiểm tra quyết định',False),
       (2,3,'[Duyệt] kiểm tra quyền, before; áp dụng payload',False),(2,3,'[Từ chối] bỏ qua áp dụng payload',False),
       (2,3,'Lưu quyết định; commit hoặc rollback khi lỗi',False),(2,1,'Trạng thái + người duyệt + kết quả',True)],
       'Bước 9 và 10 là hai nhánh thay thế theo quyết định, không chạy cùng nhau. Xung đột/đã xử lý làm rollback.'),
      ('03','Nhận hoàn và nhập lại kho tùy chọn', ['Nhân viên','Giao diện','StaffOrder service','MongoDB'],[
       (0,1,'Lý do và lựa chọn nhập lại',False),(1,2,'PATCH /staff/orders/:id/status RETURNED',False),
       (2,3,'Transaction: kiểm tra COMPLETED / PAID',False),(2,3,'[Nhập lại] đối chiếu phân bổ và HSD',False),
       (2,3,'[Hợp lệ] cộng đúng biến thể / lô',False),(2,3,'Lưu RETURNED + return_info; commit',False),
       (2,1,'Chi tiết đơn; thông báo orders:changed',True)],
       'Nếu không nhập lại bỏ qua bước 4–5. Thiếu lô/biến thể hoặc lô hết hạn thì rollback. Thông báo Socket chỉ phát sau commit.'),
      ('04','Xác nhận tiền đã thực hoàn', ['Nhân viên','Giao diện','StaffOrder service','MongoDB'],[
       (0,1,'Xác nhận tiền đã thực trả',False),(1,2,'POST /staff/orders/:id/refund',False),
       (2,2,'Kiểm tra confirmed, method, reference',False),(2,3,'findOneAndUpdate RETURNED + PAID + PENDING',False),
       (3,2,'Đơn mới hoặc không khớp điều kiện',True),(2,1,'REFUNDED hoặc lỗi trạng thái',True),
       (2,1,'Tín hiệu orders:changed; đọc lại REST',False)],
       'Không có đối tượng VNPay trong sơ đồ vì hệ thống không thực hiện giao dịch chuyển tiền tự động.'),
      ('05','AI tư vấn có kiểm tra dữ liệu', ['Khách hàng','Giao diện / API chat','AI worker','MongoDB','Gemini'],[
       (0,1,'Gửi nhu cầu mua sắm',False),(1,3,'Lưu tin và ai_pending',False),(2,3,'Giành khóa; đọc 24 tin và catalog',False),
       (2,4,'Ngữ cảnh + tối đa 60 lựa chọn',False),(4,2,'Phản hồi có ID và số lượng',True),
       (2,3,'Kiểm tra lại tồn / giá / nhóm / ngân sách',False),(2,4,'[Vượt ngân sách] sửa gợi ý tối đa một lần',False),
       (2,3,'Transaction: tin còn mới nhất, AI còn phụ trách?',False),(2,3,'[Đúng] lưu trả lời và recommendations',False),
       (2,1,'chat:changed, giao diện tải lại qua API',False)],
       'Bước 7 là tùy điều kiện. Nếu Gemini lỗi có thông báo tạm thời; nếu ngữ cảnh lỗi thời bỏ câu trả lời. Gemini không truy cập trực tiếp DB.'),
      ('06','Mua từ gợi ý AI', ['Khách hàng','Giao diện','Order service','MongoDB'],[
       (0,1,'Bấm đặt một món / cả nhóm',False),(1,1,'Tạo URL checkout theo ID / lượng',False),
       (1,2,'POST /orders/preview',False),(2,3,'Đọc Product và ưu đãi; tính FEFO',False),(2,1,'Giá / kho / breakdown hiện tại',True),
       (0,1,'Xác nhận địa chỉ và đặt hàng',False),(1,2,'POST /orders/checkout + checkout_key',False),
       (2,3,'Transaction: kiểm tra lại, trừ lô, lưu PENDING',False),(2,1,'Đơn chờ nhân viên xác nhận',True)],
       'Không tin giá trong câu trả lời AI. checkout_key hạn chế tạo trùng khi thử gửi lại. Chưa gọi VNPay trước khi nhân viên duyệt.'),
      ('07','Tiếp nhận, kết thúc và quay lại AI', ['Nhân viên / khách','Giao diện','Support service','MongoDB'],[
       (0,1,'[Nhân viên] tiếp nhận hội thoại',False),(1,2,'POST /staff/support/:id/claim',False),
       (2,3,'Cập nhật có điều kiện STAFF_ACTIVE + người nhận',False),(2,1,'Phòng được nhận hoặc ROOM_TAKEN',True),
       (0,1,'[Người phụ trách] kết thúc hỗ trợ',False),(1,2,'POST /staff/support/:id/close',False),
       (2,3,'Đúng người phụ trách: chuyển CLOSED',False),(0,1,'[Khách đang chờ, chưa ai nhận] quay lại AI',False),
       (1,2,'POST /chat/:id/resume-ai',False),(2,3,'AI_ACTIVE + đúng chủ: xóa chờ; giữ lịch sử',False)],
       'Bước 8–10 là tình huống khác với kết thúc: chỉ dùng khi phòng đang AI_ACTIVE chờ nhân viên, không phải sau khi đã bị đóng.'),
      ('08','Áp mã và kiểm tra lại khi đặt', ['Khách hàng','Giao diện','Order service','MongoDB'],[
       (0,1,'Nhập mã và Áp dụng',False),(1,2,'POST /orders/preview + coupon_code',False),
       (2,3,'Tra mã, thời hạn, nhóm, ngưỡng và lượt',False),(2,1,'Tổng mới hoặc lỗi điều kiện',True),
       (0,1,'Xác nhận đặt',False),(1,2,'POST /orders/checkout',False),
       (2,3,'Transaction: kiểm tra lại / ghi lượt và đơn',False),(2,1,'Đơn với coupon_scope / số tiền giảm',True)],
       'Bỏ mã gọi preview không có coupon_code. Mã giảm phí giao được chặn không vượt phí giao.'),
      ('09','Hủy đăng ký nhận email', ['Người nhận','Trình duyệt','Newsletter API','MongoDB'],[
       (0,1,'Mở link hủy trong email',False),(1,2,'GET /newsletter/unsubscribe/:token',False),
       (2,1,'Trang xác nhận, chưa cập nhật DB',True),(0,1,'Bấm xác nhận',False),(1,2,'POST cùng URL',False),
       (2,3,'Tìm token; is_active = false',False),(3,2,'Kết quả hoặc token không tồn tại',True),(2,1,'Thông báo đã hủy',True)],
       'Token không được đưa vào API danh sách khách đăng ký của nhân viên. Không bắt buộc đăng nhập.'),
      ('10','Tổng hợp báo cáo theo kỳ', ['Quản trị viên','Giao diện','Report service','MongoDB'],[
       (0,1,'Chọn kỳ, loại và đơn vị báo cáo',False),(1,2,'GET /admin/reports/revenue hoặc inventory',False),
       (2,2,'getReportRange: ngày Việt Nam',False),(2,3,'Đọc đơn, phiếu nhập, sản phẩm và ưu đãi',False),
       (3,2,'Dữ liệu lịch sử / tồn hiện tại',True),(2,2,'Tổng hợp mốc hoàn tất / nhận hoàn / trả tiền',False),
       (2,2,'Tách đơn vị; xếp bán chạy; kiểm tra thiếu vốn',False),(2,1,'stats / daily / movements / quality',True)],
       'Là hai API báo cáo cùng dùng bộ lọc; không coi tồn hiện tại là tồn cuối kỳ quá khứ. Không trả lợi nhuận đầy đủ nếu thiếu giá vốn.'),
      ('11','Báo giá FEFO và ghi phân bổ lô', ['Khách hàng','Order service','Stock utility','MongoDB'],[
       (0,1,'Chọn một SKU, số lượng q',False),(1,3,'Đọc Product variants / stocks',False),(1,2,'getSaleQuote(variant, q, discount)',False),
       (2,2,'Lọc còn hạn; HSD tăng, mã lô tăng',False),(2,2,'Lấy lần lượt và cộng giá từng lô',False),
       (2,1,'price_breakdown / line_total',True),(1,0,'Hiển thị tổng hiện tại',True),
       (0,1,'Xác nhận đặt',False),(1,3,'Transaction: kiểm tra, trừ lượng, lưu allocations',False)],
       'getSaleQuote chỉ báo giá, không tự trừ kho. Giá vốn nằm ở phiếu nhập và bản chụp phân bổ; không lấy giá bán làm giá vốn.'),
      ('12','Thông báo và số tin chưa đọc', ['Người dùng','Giao diện','Socket / REST API','MongoDB'],[
       (1,2,'Kết nối Socket: auth.token',False),(2,3,'Kiểm tra JWT, ACTIVE, token_version, quyền',False),
       (2,1,'[Sau commit] chat:changed hoặc orders:changed',False),(1,2,'GET summary / chi tiết theo quyền',False),
       (2,3,'Đếm PENDING hoặc incoming chưa read_by',False),(2,1,'Số lượng mới cho badge',True),
       (1,2,'[Đã xem chat] POST read + through_id',False),(2,3,'addToSet read_by tới mốc đã xem',False),
       (2,1,'Summary mới; tin tới sau mốc vẫn chưa đọc',True)],
       'Khách không nhận sự kiện orders:changed; dữ liệu đơn của khách được đọc lại theo polling. Event chat chỉ tới đúng chủ hoặc nhóm hỗ trợ.'),
    ]
    for k,title,people,msgs,note in sequences: sequence('SQ'+k,title,people,msgs,note)

    d=Diagram('CL01','Các cấu trúc dữ liệu cần bổ sung',1200,1080)
    defs=[
     (40,40,'Supplier\n_id; code; name; phone',340,165),
     (40,335,'GoodsReceipt\nsupplier_id; created_by\ntotal_amount; created_at\nitems: SKU, lượng, unit_cost, HSD',400,230),
     (720,40,'ProductChange\ntype: CREATE / UPDATE / IMPORT\nrequested_by; status\ndata; before; after; result\nreviewed_by; reviewed_at; review_note',435,255),
     (720,415,'Order (bổ sung)\nreturn_info: lý do, nhận hoàn, nhập lại\nrefund_amount / status / method\nngười trả, thời gian, mã tham chiếu\nitems.stock_allocations: lô, lượng,\nlist_price, price, unit_cost, HSD',435,290),
     (40,745,'ChatRoom (bổ sung)\nwaiting_for_staff; handoff_reason\nai_pending; ai_locked_until\nassigned_staff_id; status',430,215),
     (720,815,'ChatMessage (bổ sung)\nrecommendations[]\nread_by[]; reply_to; client_id',435,170),
    ]
    for x,y,text,w,h in defs: d.box(text,x,y,w,h,'rect',size=23)
    d.line([(210,205),(210,335)],label='1 nhà cung cấp / 0..* phiếu',label_box=(20,244,400,45))
    d.line([(470,850),(720,900)],label='1 phòng / 0..* tin',label_box=(460,808,270,40))
    d.finish('Sơ đồ cấu trúc bổ sung, không thay sơ đồ lớp tổng quát. return_info, stock_allocations và recommendations là dữ liệu nhúng, không phải collection riêng. ProductChange tham chiếu User/Product; payload IMPORT chứa supplier_id.')

    d=Diagram('ST01','Trạng thái hoàn đơn và thanh toán',1120,580)
    d.terminal(45,155)
    for x,y,w,label in [(100,105,260,'COMPLETED\nPAID'),(455,105,260,'RETURNED\nPAID / hoàn PENDING'),(815,105,270,'RETURNED\nREFUNDED / hoàn COMPLETED')]: d.box(label,x,y,w,120,size=22)
    d.line([(57,155),(100,155)])
    d.line([(360,165),(455,165)],label='Nhận hoàn',label_box=(350,40,135,50))
    d.line([(715,165),(815,165)],label='Đã thực trả',label_box=(710,40,140,50))
    d.line([(1085,165),(1100,165),(1100,280),(1070,280)])
    d.terminal(1052,280,True)
    d.box('Nhận hoàn có thể nhập lại đúng lô nếu còn hạn và đạt chất lượng.\nXác nhận hoàn tiền không nhập lại kho lần nữa.\nNgoại lệ số tiền cần hoàn bằng 0: đánh dấu hoàn tất ngay khi nhận hoàn.',100,365,985,135,'rect',size=25,fill='#f5f5f5')
    d.finish('Trạng thái xử lý đơn và trạng thái thanh toán là hai trục khác nhau. Luồng này chỉ hoàn toàn bộ đơn đã hoàn tất, không phải hủy đơn đang chờ.')

    d=Diagram('ST02','Trạng thái yêu cầu sản phẩm',1120,570)
    d.terminal(50,280)
    d.box('PENDING',150,220,260,110,size=25)
    d.box('APPROVED',730,100,280,110,size=25)
    d.box('REJECTED',730,370,280,110,size=25)
    d.line([(62,280),(150,280)])
    d.line([(410,250),(550,250),(550,155),(730,155)],label='Duyệt / payload hợp lệ',label_box=(445,72,275,55))
    d.line([(410,300),(550,300),(550,425),(730,425)],label='Từ chối / có lý do',label_box=(440,455,285,55))
    d.text((80,30,525,110),'CREATE, UPDATE và IMPORT cùng dùng bộ trạng thái; quyết định và ghi dữ liệu thật nằm trong transaction.',24)
    d.finish('Không có chuyển trực tiếp APPROVED ↔ REJECTED. Yêu cầu lỗi khi kiểm tra/áp dụng không được ghi APPROVED dở dang.')

    mx=E.Element('mxfile',host='app.diagrams.net',type='device',version='24.7.17')
    for item in ALL:
        page=E.SubElement(mx,'diagram',id=item['key'],name=item['key']+' '+item['title'])
        page.append(item['model'])
    E.ElementTree(mx).write(OUT/'Agri-Mart-so-do-bo-sung.drawio',encoding='utf-8',xml_declaration=True)
    return ALL

if __name__=='__main__':
    diagrams=generate()
    print('Diagrams:',len(diagrams))
