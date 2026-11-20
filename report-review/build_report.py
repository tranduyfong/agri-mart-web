"""Tạo tài liệu bổ sung độc lập; không ghi vào báo cáo gốc hay thay đổi mã ứng dụng."""
import sys, json, hashlib, zipfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / '.deps'))
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image
from content import GAPS, SPECS, TESTS, SOURCES
from diagrams import generate

BASE=Path(__file__).parent
NAME='Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026'
doc=Document()
sec=doc.sections[0]
sec.page_width=Cm(21); sec.page_height=Cm(29.7)
# Cùng quy cách trang A4/lề trái 3,5 cm, các lề còn lại 2 cm như báo cáo gốc.
sec.left_margin=Cm(3.5); sec.right_margin=Cm(2)
sec.top_margin=Cm(2); sec.bottom_margin=Cm(2)
sec.header_distance=Cm(1); sec.footer_distance=Cm(1)
for name in ['Normal','Body Text','Caption','Heading 1','Heading 2','Heading 3','Title','Subtitle']:
    st=doc.styles[name]; st.font.name='Times New Roman'
    st._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Times New Roman')
normal=doc.styles['Normal']; normal.font.size=Pt(14)
normal.paragraph_format.line_spacing=1.25
normal.paragraph_format.space_after=Pt(6)
normal.paragraph_format.widow_control=True
for name,size in [('Heading 1',16),('Heading 2',14),('Heading 3',14)]:
    st=doc.styles[name]; st.font.size=Pt(size); st.font.bold=True
    st.font.color.rgb=RGBColor.from_string('173F52')
    st.paragraph_format.keep_with_next=True
    st.paragraph_format.space_before=Pt(10); st.paragraph_format.space_after=Pt(8)
doc.styles['Caption'].font.size=Pt(12)
doc.styles['Caption'].font.italic=True
doc.styles['Caption'].paragraph_format.line_spacing=1.1

def p(text='', bold=False, size=None, align=None):
    para=doc.add_paragraph(); run=para.add_run(text); run.bold=bold
    if size: run.font.size=Pt(size)
    if align is not None: para.alignment=align
    return para

def page(): doc.add_page_break()
def h(text,level=1): return doc.add_heading(text,level)
def caption(text):
    pp=doc.add_paragraph(text,'Caption'); pp.alignment=WD_ALIGN_PARAGRAPH.CENTER
    return pp

def table(headers,rows,widths=None,font=12,first_bold=False):
    tbl=doc.add_table(rows=1,cols=len(headers)); tbl.autofit=False
    tbl.style='Table Grid'
    if widths:
        for col,width in zip(tbl.columns,widths): col.width=Cm(width)
    for cell,text in zip(tbl.rows[0].cells,headers): cell.text=text
    for row in rows:
        cells=tbl.add_row().cells
        for cell,text in zip(cells,row): cell.text=str(text)
    for ri,row in enumerate(tbl.rows):
        for ci,cell in enumerate(row.cells):
            if widths: cell.width=Cm(widths[ci])
            pr=cell._tc.get_or_add_tcPr()
            mar=OxmlElement('w:tcMar')
            for edge in ['top','left','bottom','right']:
                item=OxmlElement('w:'+edge); item.set(qn('w:w'),'65'); item.set(qn('w:type'),'dxa'); mar.append(item)
            pr.append(mar)
            if ri==0:
                sh=OxmlElement('w:shd'); sh.set(qn('w:fill'),'DCEEF8'); pr.append(sh)
            for para in cell.paragraphs:
                para.paragraph_format.line_spacing=1.08
                para.paragraph_format.space_before=Pt(0); para.paragraph_format.space_after=Pt(2)
                para.paragraph_format.keep_with_next=False
                for run in para.runs:
                    run.font.name='Times New Roman'; run.font.size=Pt(font)
                    run.bold=ri==0 or (ci==0 and first_bold)
        if ri==0:
            repeat=OxmlElement('w:tblHeader'); row._tr.get_or_add_trPr().append(repeat)
    after=doc.add_paragraph(); after.paragraph_format.space_after=Pt(1); after.paragraph_format.space_before=Pt(0)
    after.paragraph_format.line_spacing=1; after.add_run().font.size=Pt(2)
    return tbl

def bullet(text):
    pp=p('• '+text); pp.paragraph_format.left_indent=Cm(.3)
    pp.paragraph_format.first_line_indent=Cm(-.3)
    return pp

header=sec.header.paragraphs[0]
header.text='AGRI-MART  |  PHẦN BỔ SUNG PHÂN TÍCH VÀ THIẾT KẾ'
header.runs[0].font.name='Times New Roman'; header.runs[0].font.size=Pt(9)
header.runs[0].font.color.rgb=RGBColor.from_string('65717A')
foot=sec.footer.paragraphs[0]; foot.alignment=WD_ALIGN_PARAGRAPH.CENTER
rr=foot.add_run(); fld=OxmlElement('w:fldSimple'); fld.set(qn('w:instr'),'PAGE'); rr._r.addnext(fld)

p('TÀI LIỆU BỔ SUNG BÁO CÁO ĐỒ ÁN',True,18,WD_ALIGN_PARAGRAPH.CENTER)
p('XÂY DỰNG WEBSITE THƯƠNG MẠI\nNÔNG SẢN VÀ THỰC PHẨM TIÊU DÙNG',True,17,WD_ALIGN_PARAGRAPH.CENTER)
p('Hệ thống Agri-Mart',True,17,WD_ALIGN_PARAGRAPH.CENTER)
p('Sinh viên: Trần Duy Phong\nMã sinh viên: 2221050635',size=15,align=WD_ALIGN_PARAGRAPH.CENTER)
p('Đối chiếu ngày 12/11/2026',size=13,align=WD_ALIGN_PARAGRAPH.CENTER)
h('Phạm vi tài liệu',2)
p('Tài liệu này chỉ trình bày các chức năng và chi tiết nghiệp vụ còn thiếu hoặc chưa được đặc tả đầy đủ trong báo cáo đã gửi, dựa trên mã nguồn hiện có của bốn project. Những chức năng đã trình bày đầy đủ không được viết lại. Báo cáo gốc được giữ nguyên.')
table(['Nội dung','Số lượng'],[
 ('Nhóm chênh lệch được ghi nhận',str(len(GAPS))),('Đặc tả use case bổ sung',str(len(SPECS))),
 ('Sơ đồ ca sử dụng / hoạt động / tuần tự','7 / 12 / 12'),('Sơ đồ cấu trúc bổ sung / trạng thái','1 / 2')],[11.5,4],font=12.5)
p('Các hình là sơ đồ được xây dựng mới từ nghiệp vụ và mã nguồn của dự án. File .drawio đi kèm cho phép chỉnh sửa từng hình, chữ, đường nối; bản Word chèn ảnh để giữ bố cục khi in.',size=12)
p('Không coi phần mô tả mã nguồn là kết quả đã kiểm thử trên môi trường triển khai thực tế. Các giới hạn triển khai được ghi riêng để tránh khẳng định vượt quá hệ thống hiện tại.',size=12)

page(); h('HƯỚNG DẪN GHÉP VÀ MỤC LỤC NỘI DUNG')
for text in [
 '1. Kết quả đối chiếu: chỉ ra phần thiếu và vị trí đã có trong báo cáo.',
 '2. Đặc tả bổ sung: 19 bảng hai cột, giữ các mục Tên Use Case, Tóm tắt, Tác nhân, Điều kiện, Luồng sự kiện, Luồng rẽ nhánh, Kết quả.',
 '3. Sơ đồ bổ sung: 7 Use Case, 12 Activity, 12 Sequence, 1 cấu trúc dữ liệu và 2 trạng thái.',
 '4. Quy tắc nghiệp vụ và dữ liệu bổ sung: FEFO/giá lô, hai thuật toán, thanh toán sau duyệt, báo cáo và giới hạn AI.',
 '5. Ma trận kiểm thử cho nghiệp vụ mới: ca thử, kết quả mong đợi, tệp kiểm thử để đối chiếu.',
 '6. Những phần báo cáo cần hoàn thiện khác: nội dung mẫu, môi trường triển khai, kết quả đo và minh chứng.',
 'Phụ lục: đối chiếu tệp mã nguồn và hướng dẫn sử dụng nguồn sơ đồ.',
]: p(text)
h('Cách sử dụng',2)
bullet('Ghép phần 2 và nhóm UC vào mục Use Case của Chương 2; nhóm AD vào Activity; nhóm SQ vào Sequence. Không cần thay các chức năng cơ bản đã có.')
bullet('Các phần ghi “có một phần” là nội dung mở rộng của chức năng đã có. Khi ghép, đặt sau đặc tả hiện tại hoặc dùng làm luồng bổ sung; không tạo hai bản đặc tả trùng tên.')
bullet('Hình/bảng dùng mã BS, UC, AD, SQ, CL, ST để tránh trùng nhãn hiện tại. Khi đưa vào báo cáo chính, đặt lại Caption theo số chương và cập nhật các danh mục bằng Word.')
bullet('Đăng nhập và phân quyền được dùng làm điều kiện tiên quyết. Sơ đồ không dùng include/extend để biểu diễn mọi quan hệ cha–con hoặc mọi bước xử lý nội bộ.')
bullet('Tài liệu không bổ sung lại quản lý cơ sở bán hàng: phiên bản hiện tại vận hành một cửa hàng. Không ghi thêm bảng Branch hoặc phân công theo cơ sở.')

page(); h('1. KẾT QUẢ ĐỐI CHIẾU BÁO CÁO VÀ DỰ ÁN')
p('Nguồn báo cáo: DATN_CNPM_TranDuyPhong_2221050635_2110.docx. Việc đối chiếu sử dụng phần nội dung chính, 99 bảng và các hình liên quan; không chỉ dựa vào mục lục vì mục lục hiện còn tên chương mẫu và một số số bảng chưa đồng bộ.')
p('Báo cáo đã có đăng ký/xác minh email, đăng nhập/quên mật khẩu, xem/tìm sản phẩm, giỏ hàng, yêu thích, mua ngay, địa chỉ, COD/VNPay, quản lý danh mục/sản phẩm, nhập Excel, lô/hạn dùng, khuyến mãi/mã, banner, bản tin, chat, tài khoản/phân quyền và báo cáo chung. Tài liệu bổ sung không viết lại các nhóm đó.')
for code,name,status,evidence,dest in GAPS:
    h(f'{code}. {name}',2)
    p(f'Mức độ: {status}.',bold=True,size=13)
    p(evidence)
    p('Nội dung bổ sung: '+dest+'.',size=12)
h('Phân biệt nội dung thiếu với chức năng chưa triển khai',2)
p('Các nghiệp vụ BS01–BS19 đều có căn cứ trong mã nguồn hiện tại. Những giới hạn như chưa hoàn một phần, chưa chuyển tiền hoàn tự động, chưa có sổ tiêu hủy và chưa có truy hồi catalog cho quy mô triệu sản phẩm được ghi ở phần 4; không trình bày chúng như chức năng đã hoàn thành.')

for i,u in enumerate(SPECS):
    page()
    if i==0: h('2. ĐẶC TẢ USE CASE BỔ SUNG')
    h(u['code']+'. '+u['name'],2)
    summary={
      'Nhà cung cấp':'Bổ sung nhóm quản trị nguồn cung và truy vết giá trị hàng nhập.',
      'Xét duyệt sản phẩm':'Bổ sung xử lý yêu cầu và quyết định của quản trị viên; không ghi trực tiếp dữ liệu thật khi nhân viên gửi.',
      'Hoàn đơn và hoàn tiền':'Bổ sung nghiệp vụ sau giao hàng, tách nhận hàng trả và ghi nhận tiền thực trả.',
      'Hỗ trợ thông minh':'Bổ sung xử lý nghiệp vụ phía sau hội thoại và thẻ gợi ý sản phẩm.',
      'Ưu đãi và bản tin':'Bổ sung thao tác của khách/người nhận bên cạnh nhóm quản lý của nhân viên.',
      'Báo cáo mở rộng':'Bổ sung các khoản mục và cách diễn giải dữ liệu của báo cáo hiện tại.',
      'Thông báo':'Bổ sung cơ chế đồng bộ giao diện và trạng thái chưa đọc theo phạm vi quyền.',
    }[u['group']]
    rows=[('Mã / Tên Use Case',u['code']+' — '+u['name']),('Tóm tắt',summary),('Tác nhân',u['actor']),
          ('Điều kiện tiên quyết',u['pre']),('Luồng sự kiện','\n'.join(f'{j+1}. {step}' for j,step in enumerate(u['steps']))),
          ('Luồng rẽ nhánh','\n'.join(u['alternatives'])),('Kết quả',u['result']),('Quy tắc / giới hạn',u['rules'])]
    table(['Thuộc tính','Mô tả'],rows,[3.3,12.2],font=12.5,first_bold=True)
    caption(f'Bảng {u["code"]}. Đặc tả Use Case {u["name"]}')
    pp=p('Căn cứ mã nguồn: '+'; '.join(u['refs']),size=10)
    pp.paragraph_format.line_spacing=1.0

diagrams=generate()
for i,item in enumerate(diagrams):
    page()
    if i==0: h('3. SƠ ĐỒ BỔ SUNG')
    prefix={'UC':'Ca sử dụng','AD':'Hoạt động','SQ':'Tuần tự','CL':'Cấu trúc dữ liệu','ST':'Trạng thái'}[item['key'][:2]]
    h(item['key']+'. '+prefix+': '+item['title'],2)
    with Image.open(item['path']) as im: w,hp=im.size
    maxw=15.5; maxh=18.3 if i==0 else 19
    scale=min(maxw/w,maxh/hp)
    para=doc.add_paragraph(); para.alignment=WD_ALIGN_PARAGRAPH.CENTER
    para.paragraph_format.space_after=Pt(3)
    para.add_run().add_picture(item['path'],width=Cm(w*scale),height=Cm(hp*scale))
    caption(f'Hình {item["key"]}. {prefix} — {item["title"]}')
    pp=p(item['note'],size=11.5); pp.paragraph_format.line_spacing=1.1

page(); h('4. QUY TẮC NGHIỆP VỤ VÀ DỮ LIỆU BỔ SUNG')
h('4.1. Một SKU có nhiều lô khác hạn và khác giá',2)
p('Quy cách bán được nhận diện bằng SKU/variant. Mỗi variant có nhiều phần tử stocks; mỗi lô có batch_code, quantity, manufactured_date, expiry_date và list_price riêng. Hai túi 500 g cùng quy cách nhưng khác đợt giá/hạn có thể dùng cùng SKU, khác mã lô; không phải tạo hai sản phẩm.')
table(['Lô cùng SKU','Hạn sử dụng','Lượng có thể bán','Giá bán / túi'],[
 ('LO-A','30/11/2026','2 túi','50.000đ'),('LO-B','03/12/2026','3 túi','60.000đ')],[3.3,4.1,3.8,4.3],font=12)
p('Giả sử đặt trước hoặc trong ngày 30/11/2026 và chưa có ưu đãi: mua 3 túi sẽ lấy 2 túi LO-A và 1 túi LO-B, thành tiền 2 × 50.000 + 1 × 60.000 = 160.000đ. Không lấy giá 50.000đ của lô đầu nhân với toàn bộ 3 túi. Hết LO-A, giá đang hiển thị chuyển theo lô tiếp theo có thể bán.')
bullet('FEFO ưu tiên HSD sớm nhất, không ưu tiên giá rẻ nhất. Cùng HSD dùng thứ tự mã lô. Hàng còn bán được đến hết ngày HSD theo quy ước ngày Việt Nam.')
bullet('getSaleQuote chỉ tính báo giá và price_breakdown. Checkout kiểm tra lại trong transaction, trừ kho và lưu stock_allocations để truy vết/hoàn đúng lô.')
bullet('Giá vốn unit_cost được ghi ở GoodsReceipt.items và chụp trong stock_allocations lúc xuất. Product.stocks không lưu unit_cost trực tiếp; báo cáo tra nguồn vốn từ phiếu nhập khi cần.')
bullet('Cùng SKU + mã lô không được có HSD/NSX hoặc giá bán mâu thuẫn. Đợt khác hạn/khác giá phải dùng mã lô khác, thay vì nhập đè lô cũ.')

h('4.2. Bổ sung cách hiện thực hai thuật toán',2)
p('Levenshtein: chuẩn hóa tiếng Việt, tách từ; đo số phép thêm/xóa/thay ký tự bằng quy hoạch động, chỉ giữ hai hàng. Chuỗi tên/mã khớp trực tiếp có điểm ưu tiên; từ dài dưới 3 ký tự phải đúng, từ 3–5 ký tự cho sai tối đa 1, từ dài hơn cho sai tối đa 2. getSearchSuggestion lấy lại từ có dấu từ tên/mã gần nhất để frontend thông báo từ gợi ý. Độ phức tạp phép đo hai chuỗi dài m, n là O(mn), bộ nhớ O(min(m,n)); tổng tìm kiếm còn phụ thuộc số sản phẩm được quét.')
p('Gợi ý tương tự: recommendation.util.js xây vector đặc trưng có trọng số từ tên, danh mục, mô tả và đơn vị. Tên có trọng số 4, danh mục 2, mô tả 0,25; đặc trưng ID danh mục có trọng số 5 và đơn vị 0,5. IDF = ln((N+1)/(df+1)) + 1. Hệ thống tính Cosine bằng tích vô hướng chia tích độ dài, bỏ sản phẩm gốc, giữ điểm > 0,05 rồi lấy mặc định 6 sản phẩm. Đây là gợi ý theo nội dung, không phải mô hình học hành vi cá nhân của khách.')
p('Giới hạn hiện tại: product.services.js và getCatalog vẫn đọc tập sản phẩm phù hợp vào bộ nhớ rồi xử lý. Không viết trong báo cáo rằng hệ thống đã triển khai vector database, RAG đầy đủ hoặc tìm kiếm ở quy mô hàng triệu bản ghi. Đó là hướng phát triển sau khi có dữ liệu và đo tải thực tế.')

h('4.3. Thanh toán điện tử chỉ mở sau xác nhận đơn',2)
p('Báo cáo đã có COD/VNPay và duyệt đơn; phần cần bổ sung là điều kiện nối hai luồng. Khi khách xác nhận đặt, đơn ở PENDING và kho đã được phân bổ/trừ trong transaction. Nhân viên gọi điện rồi chuyển CONFIRMED. Với VNPay chưa trả, hệ thống đặt payment_ready_at và hạn thanh toán 15 phút; khách chỉ được tạo URL khi can_pay hợp lệ. Trang kết quả của khách đọc lại trạng thái theo polling, trong khi huy hiệu đơn chờ của nhân viên dùng Socket.IO để kích hoạt đọc lại.')
p('Máy chủ xác thực chữ ký và dữ liệu giao dịch trước cập nhật thanh toán. Không khẳng định VNPay production đã được chấp thuận chỉ vì mã nguồn đã tích hợp. Enum MOMO còn xuất hiện trong model/báo cáo để tương thích dữ liệu; không đủ căn cứ để ghi hệ thống đã tích hợp thanh toán MoMo hoàn chỉnh.')

h('4.4. Quy tắc mở rộng cho nhập Excel/CSV',2)
p('Luồng nhập và sửa dữ liệu xem trước đã có trong báo cáo, nên chỉ cần ghép thêm các quy tắc sau:')
bullet('Nhân viên bắt buộc chọn nhà cung cấp trước khi gửi nhập. Chọn/sửa bản nháp chưa làm tăng tồn; phải qua duyệt IMPORT của ADMIN.')
bullet('image_url là cột tùy chọn: để trống vẫn chấp nhận; khi có phải là URL http/https hợp lệ theo kiểm tra của hệ thống, tối đa 2.000 ký tự. Không cam kết nội dung liên kết bên ngoài luôn tồn tại hoặc tải được.')
bullet('Bước kiểm tra hiển thị mã lô, NSX, HSD; giá vốn và giá niêm yết được đối chiếu theo từng dòng. Lưu và kiểm tra lại chạy lại việc kiểm tra toàn bộ dữ liệu trước gửi duyệt.')
bullet('Số lượng dương tối đa 3 chữ số thập phân; số tiền là số nguyên không âm; SKU mới cần đủ dữ liệu sản phẩm/quy cách/danh mục. Nhập một lô nhiều lần phải thống nhất thông tin lô.')

h('4.5. Công thức và mốc ghi nhận báo cáo',2)
table(['Khoản mục','Cách ghi nhận trong mã nguồn'],[
 ('Tổng tiền nhập','Tổng GoodsReceipt.total_amount được tạo trong kỳ; không gồm yêu cầu IMPORT chưa duyệt.'),
 ('Doanh thu hoàn tất','final_amount của đơn đã hoàn tất, theo mốc COMPLETED; đã bao gồm ưu đãi và phần phí giao thu khách.'),
 ('Giá trị nhận hoàn','refund_amount theo returned_at; ghi giảm doanh thu tại ngày nhận hoàn, kể cả còn chờ trả tiền.'),
 ('Tiền đã hoàn','Theo refunded_at lúc nhân viên xác nhận thực trả; không giảm doanh thu lần hai.'),
 ('Giá vốn ròng','Giá vốn các phân bổ đã bán trong kỳ trừ vốn thu hồi của hàng hoàn nhập lại trong kỳ.'),
 ('Voucher','Tách PRODUCT và SHIPPING; tổng mã đã dùng là khoản thống kê, không trừ lại khỏi final_amount.'),
 ('Phí giao thu khách','Phí giao trừ phần voucher SHIPPING. Chưa trừ chi phí thực trả đơn vị vận chuyển.'),
 ('Tồn hết hạn','Lượng hiện còn của lô hết hạn trong kỳ × giá vốn. Ngày ghi tổn thất là ngày kế tiếp HSD.'),
 ('Lợi nhuận ghi nhận','Doanh thu ròng − giá vốn ròng − giá trị tồn hết hạn; để null nếu thiếu các dữ liệu vốn liên quan.')
],[4.0,11.5],font=12)
p('Doanh thu ròng = doanh thu hoàn tất − giá trị nhận hoàn (mã còn có nhánh tương thích đơn hoàn cũ). Ví dụ trong kỳ có doanh thu sau giảm/phí giao 1.000.000đ, nhận hoàn 200.000đ, vốn đã bán 600.000đ, vốn hàng hoàn nhập lại 100.000đ và tồn hết hạn 30.000đ: doanh thu ròng 800.000đ, vốn ròng 500.000đ, lợi nhuận ghi nhận 270.000đ. Khoản tiền thực hoàn được theo dõi riêng, không trừ thêm khỏi 270.000đ.')
p('Hôm nay là mặc định theo múi giờ Việt Nam; các lựa chọn 1 tháng, 1 quý, 1 năm là khoảng gần nhất (1 quý tương ứng 3 tháng), không mặc định là quý/năm tài chính. Các ngày đầu/cuối đều được bao phủ; điều kiện truy vấn nội bộ dùng đầu khoảng bao gồm và đầu ngày sau ngày cuối không bao gồm.')
p('Báo cáo nhập–bán–tồn tính lượng nhập/bán/nhận hoàn/hết hạn theo kỳ, nhưng cột tồn là số hiện tại. Không suy ra tồn đầu hoặc tồn cuối quá khứ khi chưa có sổ biến động kho đầy đủ. Lượng bán chạy là lượng của đơn hiện vẫn COMPLETED, loại RETURNED, và được so trong cùng đơn vị. Giá trị hết hạn là phần tồn hiện tại của lô, chưa phải sổ tiêu hủy bất biến.')

h('4.6. Dữ liệu nhúng mới cần mô tả thêm',2)
table(['Cấu trúc','Trường/ý nghĩa bổ sung'],[
 ('Order.return_info','reason; returned_at/by; restocked; recovered_cost; refund_amount/status; refunded_at/by; refund_method/reference.'),
 ('Order.items.stock_allocations','Giữ lượng, giá niêm yết, giá bán, giá vốn và ngày của từng lô đã xuất, phục vụ giá nhiều lô và hoàn kho.'),
 ('Product.stocks.list_price','Giá niêm yết riêng của lô; nếu null dùng giá mặc định của variant.'),
 ('ChatMessage.recommendations','Tham chiếu product_id, variant_id, lượng và dữ liệu hiển thị; giá/tồn được đọc lại trước dùng.'),
 ('ChatMessage.read_by / client_id / reply_to','Đã đọc theo người dùng; chống tạo trùng khi thử gửi lại; nối phản hồi AI với tin khách.'),
 ('ChatRoom.ai_pending / ai_locked_until','Hàng đợi và khóa có thời hạn; tránh gọi AI/song song hoặc lưu câu trả lời sau khi đổi người phụ trách.'),
 ('ChatRoom.waiting_for_staff / handoff_reason','Tách đang chờ nhân viên khỏi trạng thái người đang phụ trách; phục vụ quay lại AI.')
],[5,10.5],font=12)
p('Supplier và ProductChange đã được định nghĩa trong báo cáo gốc; không tạo thêm bản định nghĩa collection trùng lặp. Các cấu trúc nhúng trên không làm phát sinh collection mới.')

page(); h('5. KIỂM THỬ BỔ SUNG VÀ MINH CHỨNG')
p('Bảng dưới là ma trận ca kiểm thử cần đối chiếu khi ghép vào Chương 3. Tên tệp chỉ vị trí kiểm thử liên quan đang có trong back-end/tests; không đồng nghĩa từng ca trong bảng đã được chạy và đạt trên môi trường của người dùng. Với ca nghiệp vụ chưa có đủ ở tệp hiện tại, cần bổ sung/ghi nhận thủ công khi nghiệm thu.')
table(['Mã','Dữ liệu / thao tác','Kết quả mong đợi'],[(a,b,c) for a,b,c,d in TESTS],[1.5,6.3,7.7],font=11.5)
caption('Bảng KT. Ma trận kiểm thử phần nghiệp vụ bổ sung')
h('Đối chiếu mã kiểm thử',2)
for code,_,__,file in TESTS:
    pp=p(code+': back-end/tests/'+file,size=11)
    pp.paragraph_format.space_after=Pt(2); pp.paragraph_format.line_spacing=1.05
h('Cách ghi nhận kết quả thực nghiệm',2)
bullet('Mỗi ca nên có đầu vào, ảnh/kết quả API, trạng thái DB trước–sau, kết quả thực tế và Đạt/Không đạt; không chỉ chụp giao diện báo thành công.')
bullet('Tách kiểm thử đơn vị, tích hợp với MongoDB replica set thử nghiệm và thao tác giao diện. Không chạy nhập kho/hoàn đơn vào dữ liệu thật chỉ để lấy minh chứng báo cáo.')
bullet('VNPay dùng sandbox; Gemini và SMTP phải ghi rõ cấu hình thử nghiệm, giới hạn/quota. Không đưa API key, mật khẩu, JWT hay chuỗi kết nối vào bản Word.')
log=BASE/'unit-tests.txt'
if log.exists():
    txt=log.read_text(encoding='utf-8',errors='replace')
    import re
    counts={key:re.search(r'# '+key+r' (\d+)',txt) for key in ['tests','pass','fail','skipped']}
    if all(counts.values()):
        h('Kết quả chạy kiểm thử đơn vị trong lần rà soát này',2)
        p('Đã chạy npm test tại back-end ngày 12/11/2026: '+', '.join(key+' = '+counts[key].group(1) for key in counts)+'. Nhật ký unit-tests.txt được lưu kèm bộ tài liệu. Đây chỉ là kết quả nhóm kiểm thử đơn vị; chưa thay thế nghiệm thu giao diện và dịch vụ bên ngoài.')

page(); h('6. CÁC PHẦN BÁO CÁO CẦN HOÀN THIỆN KHÁC')
p('Các nhận xét dưới đây giúp hoàn thiện báo cáo hiện tại, không phải yêu cầu mở rộng thêm chức năng của dự án.')
for title,text in [
 ('Mục lục và danh mục hình/bảng','Mục lục còn các tiêu đề “HƯỚNG DẪN TRÌNH BÀY ĐỒ ÁN”, “HƯỚNG DẪN VIẾT MỘT CHƯƠNG”, “MÔ TẢ NỘI DUNG ĐỒ ÁN TỐT NGHIỆP”; cần bỏ nội dung mẫu và cập nhật toàn bộ trường. Một số số bảng ở danh mục khác nhãn thực trong nội dung; lấy Caption trong phần chính làm căn cứ trước khi đánh số lại.'),
 ('Chương 3 còn hướng dẫn mẫu','Các mục môi trường, cài đặt, mô tả chức năng, luồng giao diện và đánh giá hiệu năng vẫn có câu hướng dẫn thay vì kết quả của Agri-Mart. Cần thay bằng nội dung thực nghiệm và ảnh của phiên bản đang chạy; tài liệu này không viết lại cả chương.'),
 ('Môi trường và kiến trúc triển khai','Nêu bốn project, vai trò người dùng, React/TypeScript/Vite, backend Express/Mongoose, Socket.IO, Gemini, SMTP và VNPay. Khách dùng Redux; STAFF/ADMIN dùng Context. MongoDB phải hỗ trợ transaction (replica set/Atlas). Số phiên bản đã cài nên lấy từ lockfile/npm ls khi ghi kết quả, không coi dấu ^ trong package.json là phiên bản chạy chính xác.'),
 ('Phân quyền và kiểm tra phía máy chủ','Ma trận quyền cần nêu ORDER_MANAGE, SUPPORT_MANAGE, INVENTORY_MANAGE… theo vai trò; STAFF không tự áp dụng thay đổi Product. Kiểm tra frontend là trải nghiệm nhập liệu; máy chủ vẫn kiểm tra quyền, dữ liệu, giá và tồn để chống bỏ qua trình duyệt.'),
 ('Minh chứng UI và responsive','Bổ sung ảnh thực tế cho nhà cung cấp, duyệt thay đổi/từ chối, hoàn đơn/tiền, AI và các tab báo cáo. Tách rõ ảnh Figma là thiết kế, ảnh web chạy là minh chứng triển khai; không dùng ảnh thiết kế làm bằng chứng kiểm thử chức năng.'),
 ('Đánh giá định lượng','Đo thời gian tìm kiếm/gợi ý, thời gian API, số bản ghi, số yêu cầu đồng thời, p50/p95 và cấu hình máy thử. Với AI, đo tỷ lệ gợi ý hợp lệ về ID/kho/ngân sách và hành vi khi thiếu dữ liệu. Hiện tài liệu này chưa chạy tải hay đánh giá lâm sàng; không tự điền số đo giả.'),
 ('Giới hạn và hướng phát triển','Ghi nhận phạm vi một cửa hàng, hoàn toàn bộ đơn, hoàn tiền thực hiện ngoài hệ thống, chưa có sổ tiêu hủy hay công nợ nhà cung cấp, chưa lưu chi phí vận hành thực trả. Hướng tìm kiếm/truy hồi dữ liệu lớn cần thiết kế và đo tải trước khi tuyên bố sẵn sàng cho hàng triệu sản phẩm.'),
 ('Rà soát mô hình UML','Các ca xem/tìm sản phẩm công khai không nhất thiết phải include đăng nhập. Đăng nhập có thể là điều kiện cho nghiệp vụ cần xác thực. extend chỉ biểu diễn hành vi bổ sung có điều kiện, không dùng cho mọi mục con. Đặc tả và sơ đồ cần thống nhất tên trạng thái với code; sơ đồ lớp khái niệm cần phân biệt với collection Mongoose thực tế.'),
]:
    h(title,2); p(text)

page(); h('PHỤ LỤC A. TRUY VẾT MÃ NGUỒN')
table(['Nhóm','Tệp / thành phần','Căn cứ nghiệp vụ'],SOURCES,[2.6,7.0,5.9],font=10.5)
p('Đường dẫn tính từ thư mục gốc agri-mart-web. Các tên hàm trong bảng đặc tả giúp đối chiếu dù số dòng thay đổi sau khi chỉnh code. Kết quả rà soát phản ánh bản mã nguồn đang có tại workspace ngày 12/11/2026; không khẳng định một bản deploy khác cũng đã cập nhật tương ứng.',size=12)
h('PHỤ LỤC B. TỆP ĐÍNH KÈM',1)
bullet('Bản Word: nội dung và bảng có thể chỉnh sửa; 34 hình được chèn nét cao để giữ bố cục in.')
bullet('so-do/Agri-Mart-so-do-bo-sung.drawio: mở bằng diagrams.net; mỗi trang là một sơ đồ có mã tương ứng trong Word, chỉnh sửa được chữ/nút/đường nối.')
bullet('so-do/*.png: hình rõ nét để chèn riêng; PNG không phải bản thay thế cho nguồn sơ đồ chỉnh sửa được.')
bullet('doi-chieu.json: danh sách chênh lệch, đặc tả và tệp căn cứ để rà soát sau này. Không chứa dữ liệu tài khoản, API key hoặc nội dung .env.')
bullet('Mã nguồn content.py, diagrams.py, build_report.py lưu tại report-review để tái tạo tài liệu; không cần chúng để đọc bản Word.')

doc.core_properties.title='Bổ sung báo cáo Agri-Mart — Trần Duy Phong'
doc.core_properties.subject='Đối chiếu báo cáo với mã nguồn và bổ sung phân tích thiết kế'
doc.core_properties.author='Trần Duy Phong'
doc.core_properties.keywords='Agri-Mart; use case; activity; sequence; nhà cung cấp; hoàn đơn; AI'
doc.core_properties.comments='Tài liệu độc lập, chỉ bổ sung phần thiếu; không sửa báo cáo gốc.'
settings=doc.settings.element
update=OxmlElement('w:updateFields'); update.set(qn('w:val'),'true'); settings.append(update)
path=BASE/(NAME+'.docx'); doc.save(path)
audit={'date':'2026-11-12','source_report':'DATN_CNPM_TranDuyPhong_2221050635_2110.docx','gaps':GAPS,'use_cases':SPECS,
       'diagrams':[{'id':d['key'],'title':d['title'],'note':d['note']} for d in diagrams], 'tests':TESTS,'sources':SOURCES,
       'scope':'Read-only source review; separate supplementary document; no website or production database changes.'}
(BASE/'doi-chieu.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'docx':str(path),'use_cases':len(SPECS),'diagrams':len(diagrams),'bytes':path.stat().st_size},ensure_ascii=False))
