"""Đọc danh mục công khai Freso và xuất Excel; không ghi vào database Agri-Mart."""
import argparse
import json
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote, urlparse
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from xml.sax.saxutils import quoteattr
from zipfile import ZIP_DEFLATED, ZipFile

from tao_excel_50_san_pham import column_name, write_workbook

SITE = 'https://freso.vn'
API = SITE + '/api/product-catalogs/api/v1'
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
HEADERS = {'User-Agent': 'Mozilla/5.0', 'Referer': SITE + '/', 'Accept': 'application/json'}
DETAIL_FIELDS = ['id', 'name', 'productSku', 'slug', 'parentCategoryId', 'parentCategoryName',
                 'parentCategorySlug', 'unit', 'countryOrigin', 'images', 'variantPrices', 'hasPriceDifferent']


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def save_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')


def fetch(url, cache, offline):
    if cache.exists():
        return read_json(cache)
    if offline:
        raise ValueError('Thiếu dữ liệu đã lưu: ' + str(cache))
    # Từng request một, có khoảng nghỉ; không đăng nhập hoặc sử dụng API riêng tư.
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers=HEADERS), timeout=30) as response:
                data = json.load(response)
            save_json(cache, data)
            time.sleep(0.35)
            return data
        except HTTPError as error:
            if error.code not in [429, 502, 503, 504] or attempt == 2:
                raise
            time.sleep(min(int(error.headers.get('Retry-After', '3')), 30))
    raise RuntimeError('Không đọc được ' + url)


def clean(value):
    if value is None:
        return ''
    if isinstance(value, str):
        return re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', value)
    return value


def write_excel(destination, sheets):
    """Dùng bộ ghi XLSX sẵn có của dự án, thêm liên kết bấm được cho URL nguồn/ảnh."""
    sheets = [(name, [[clean(cell) for cell in row] for row in rows], widths, filtered)
              for name, rows, widths, filtered in sheets]
    write_workbook(destination, sheets)
    files = {}
    with ZipFile(destination) as archive:
        for name in archive.namelist():
            files[name] = archive.read(name)
    for index, (_, rows, _, _) in enumerate(sheets, 1):
        links, relationships = [], []
        for row_number, row in enumerate(rows, 1):
            for col, value in enumerate(row, 1):
                if not isinstance(value, str) or urlparse(value).scheme not in ['http', 'https']:
                    continue
                link_id = 'link' + str(len(links) + 1)
                links.append(f'<hyperlink ref="{column_name(col)}{row_number}" r:id="{link_id}"/>')
                relationships.append(f'<Relationship Id="{link_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target={quoteattr(value)} TargetMode="External"/>')
        if links:
            sheet_path = f'xl/worksheets/sheet{index}.xml'
            xml = files[sheet_path].decode('utf-8')
            xml = xml.replace('<worksheet ', '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ', 1)
            xml = xml.replace('</worksheet>', '<hyperlinks>' + ''.join(links) + '</hyperlinks></worksheet>')
            files[sheet_path] = xml.encode('utf-8')
            files[f'xl/worksheets/_rels/sheet{index}.xml.rels'] = (
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                ''.join(relationships) + '</Relationships>').encode('utf-8')
    with ZipFile(destination, 'w', ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    # Kiểm tra cấu trúc XML sau khi thêm liên kết, trước khi giao file.
    with ZipFile(destination) as archive:
        assert archive.testzip() is None
        for name in archive.namelist():
            if name.endswith(('.xml', '.rels')):
                ET.fromstring(archive.read(name))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='Chỉ dùng JSON đã lưu, không gọi Freso')
    parser.add_argument('--source-dir', type=Path, default=Path(__file__).parent / 'freso-source')
    args = parser.parse_args()
    folder = args.source_dir
    folder.mkdir(exist_ok=True)
    detail_cache = folder / 'details.json'
    cached_details = read_json(detail_cache) if detail_cache.exists() else {}
    categories = fetch(API + '/parent-categories?pageNo=1&limit=7', folder / 'categories.json', args.offline)['results']
    metadata_file = folder / 'snapshot.json'
    if not metadata_file.exists():
        save_json(metadata_file, {'collected_at': datetime.now(timezone(timedelta(hours=7))).isoformat(),
                                  'source': SITE, 'scope': 'Danh sách sản phẩm công khai, không đăng nhập'})
    timestamp = read_json(metadata_file)['collected_at']
    products, category_rows, total_by_category = {}, [], {}
    for category in categories:
        first = fetch(API + '/catalogs/' + category['id'] + '?pageNo=1&limit=100',
                      folder / ('catalog-' + category['slug'] + '-1.json'), args.offline)
        total_by_category[category['id']] = first['totalResult']
        category_rows.append([category['name'], category['slug'], 'freso-' + category['slug'],
                              first['totalResult'], category.get('icon', ''), SITE + '/danh-muc-san-pham/' + category['slug']])
        for page in range(1, first['totalPage'] + 1):
            data = first if page == 1 else fetch(API + '/catalogs/' + category['id'] + f'?pageNo={page}&limit=100',
                         folder / ('catalog-' + category['slug'] + '-' + str(page) + '.json'), args.offline)
            for product in data['results']:
                products[product['productId']] = {**product, 'category': category}
    print(json.dumps({'products': len(products), 'need_variant_details': sum(bool(p.get('hasManyVariants')) for p in products.values())}), flush=True)

    raw_rows, variant_rows, import_rows, product_codes = [], [], [], []
    issues = []
    for index, product in enumerate(products.values(), 1):
        category = product['category']
        source_url = SITE + '/san-pham/' + quote(product['productSlug'], safe='-')
        # Một số tên ảnh có dấu/khoảng trắng; mã hóa URL để Excel và màn hình cùng mở được.
        image = quote((product.get('logo') or {}).get('filePath', ''), safe=":/?&=#%[]@!$'()*+,;~-._")
        detail = cached_details.get(product['productId'])
        if product.get('hasManyVariants') and detail is None:
            try:
                # Chỉ lưu thuộc tính sản phẩm cần cho Excel, không sao chép bài mô tả dài.
                if args.offline:
                    raise ValueError('Thiếu chi tiết ' + product['productSlug'])
                with urlopen(Request(API + '/product/' + quote(product['productSlug'], safe='-'), headers=HEADERS), timeout=30) as response:
                    original = json.load(response)
                detail = {key: original.get(key) for key in DETAIL_FIELDS}
                cached_details[product['productId']] = detail
                save_json(detail_cache, cached_details)
                time.sleep(0.35)
            except (OSError, ValueError) as error:
                issues.append([product['productName'], source_url, type(error).__name__, 'Cần kiểm tra lại chi tiết; chưa đưa vào file nhập.'])
        source_unit = str(product.get('unit') or '').strip()
        unit = source_unit.lower().rstrip('.')
        source_sku = product.get('productSku') or ''
        code = 'FRS-' + (source_sku or product['productId'][:12].upper())
        product_codes.append(code)
        note = 'Giá hiển thị công khai trước VAT; cần xác nhận lại theo nhà cung cấp/vị trí.'
        raw_rows.append([product['productName'], source_sku, category['name'], source_unit,
                         product.get('priceOriginal'), product.get('priceAfterAdjustment'),
                         'Có' if product.get('hasManyVariants') else 'Không', product.get('sellerCount'),
                         detail.get('countryOrigin') if detail else '', image, source_url, timestamp, note])
        if product.get('hasManyVariants') and detail is None:
            continue
        variants = (detail or {}).get('variantPrices') or [{
            'variantId': None, 'name': product.get('variantName'), 'skuVariant': None,
            'priceOriginal': product.get('priceOriginal'), 'priceAdjust': product.get('priceAfterAdjustment'),
        }]
        seen_variants = set()
        for number, variant in enumerate(variants, 1):
            variant_key = variant.get('variantId') or 'STD'
            if variant_key in seen_variants:
                continue
            seen_variants.add(variant_key)
            variant_sku = variant.get('skuVariant') or ''
            sku = code + '-' + (variant['variantId'][:8].upper() if variant.get('variantId') else 'STD')
            name = variant.get('name') or ('Bán theo ' + unit if unit else '')
            price = variant.get('priceOriginal')
            variant_rows.append([product['productName'], source_sku, variant_sku, variant.get('name') or '',
                                 source_unit, price, variant.get('priceAdjust'), variant.get('taxRate'),
                                 sku, code, category['name'], image, source_url])
            if not unit or price is None or price < 0 or len(product['productName']) > 200:
                issues.append([product['productName'], source_url, 'Thiếu dữ liệu nhập', 'Thiếu đơn vị/giá hợp lệ hoặc tên quá dài.'])
                continue
            # Mã nội bộ và bước bán là cấu hình Agri-Mart. Không tự bịa thông tin lô/tồn/giá vốn.
            import_rows.append([sku, code, product['productName'], 'freso-' + category['slug'], name, unit,
                                1, '', '', int(price + 0.5), '', '', '', image, source_url])
        if index % 15 == 0:
            print(json.dumps({'processed': index, 'variants': len(variant_rows), 'issues': len(issues)}), flush=True)

    assert len({row[0] for row in import_rows}) == len(import_rows), 'SKU nhập bị trùng'
    assert len(set(product_codes)) == len(products), 'Mã sản phẩm nội bộ bị trùng'
    assert len(products) == sum(total_by_category.values()), 'Thiếu trang danh mục hoặc có sản phẩm nằm ở nhiều nhóm'
    for row in import_rows:
        assert all(row[i] == '' for i in [7, 8, 10, 11, 12]), 'Không được tự tạo tồn, giá vốn hoặc hạn dùng'
        assert row[13].startswith(('http://', 'https://'))
    guide = [
        ['Mục', 'Nội dung'],
        ['Thời điểm lấy', timestamp],
        ['Phạm vi', f'{len(products)} sản phẩm công khai, {len(variant_rows)} dòng quy cách; không đăng nhập tài khoản Freso.'],
        ['Nguồn', SITE],
        ['Giá', 'Giá công khai tham khảo trên Freso. Có thể thay đổi theo nhà cung cấp, quy cách và vị trí. Không dùng làm giá vốn Agri-Mart.'],
        ['VAT', 'Giá trên danh sách/chi tiết Freso là giá trước thuế; bước đặt hàng mới tính VAT. Cột thuế suất chỉ có khi API chi tiết công khai trả về.'],
        ['Tham khảo cách hiển thị giá', 'https://faq.freso.vn/articles/san-pham-gia-tren-san-da-bao-gom-vat-chua/79'],
        ['Ảnh', 'Link ảnh từ Freso/CDN; không tải ảnh vào hệ thống hoặc thay đổi database. Liên kết có thể thay đổi.'],
        ['Quy cách', 'Tên phân loại giữ nguyên khi có dữ liệu chi tiết. Dòng không có tên phân loại dùng nhãn nội bộ Bán theo [đơn vị] trong mẫu nhập.'],
        ['Mã nội bộ', 'code bắt đầu FRS-, sku gồm code và mã nhận diện quy cách. Đây là mã tạo cho Agri-Mart, không phải SKU gốc Freso. SKU gốc được giữ trong file tra cứu.'],
        ['Danh mục', 'Backend đang không chạy nên chưa đối chiếu danh mục Agri-Mart. Tạo danh mục theo sheet Danh muc (slug freso-...), hoặc sửa category_slug sang danh mục đã có.'],
        ['Trái cây', 'API danh sách công khai trả về 0 sản phẩm ở nhóm Trái cây tại thời điểm lấy. Không suy diễn từ sitemap cũ.'],
        ['Mẫu nhập', 'Giữ sheet Nhap hang ở vị trí đầu tiên. ĐIỀN quantity, unit_cost, batch_code, expiry_date theo lô thực tế trước khi nhập. manufactured_date không bắt buộc.'],
        ['Chưa sẵn sàng nhập', 'Các trường lô/tồn/giá vốn đang trống có chủ đích. Chức năng kiểm tra nhập hàng sẽ báo lỗi cho đến khi bạn bổ sung.'],
        ['Giá niêm yết nhập', 'list_price lấy giá gốc công khai của quy cách, làm tròn đến đồng nguyên. Chỉnh lại giá bán của cửa hàng và chính sách VAT trước khi dùng.'],
        ['Bước bán', 'step_quantity đặt 1 như cấu hình nội bộ ban đầu, không phải bước bán lấy từ Freso. Có thể sửa thành 0.5 đối với kg theo nhu cầu.'],
        ['Đơn vị', 'File tra cứu giữ nguyên cách ghi của Freso. Mẫu nhập chuyển chữ thường và bỏ dấu chấm cuối (Kg/Kg. → kg) để thống kê cùng đơn vị. Không đổi giá/quy đổi trọng lượng.'],
        ['Nhà cung cấp', 'Khi nhập vào Agri-Mart phải chọn nhà cung cấp thực tế trên màn hình nhân viên; Freso là sàn, không tự gán làm nhà cung cấp cho mọi sản phẩm.'],
        ['Quy trình', 'Điền lô/tồn/giá vốn → chọn nhà cung cấp → kiểm tra file → chỉnh các dòng lỗi → gửi quản trị viên duyệt.'],
        ['Không đọc được chi tiết', f'{len(issues)} vấn đề được liệt kê trong sheet Can kiem tra; các dòng chưa đủ thông tin không đưa vào mẫu nhập.'],
    ]
    category_header = ['Danh mục Freso', 'Slug nguồn', 'category_slug gợi ý Agri-Mart', 'Số sản phẩm', 'Ảnh danh mục', 'Link danh mục']
    raw_header = ['Tên sản phẩm', 'SKU Freso', 'Danh mục', 'Đơn vị', 'Giá gốc hiển thị (VND)', 'Giá sau điều chỉnh (VND)',
                  'Cần chi tiết quy cách', 'Số nhà cung cấp', 'Xuất xứ công khai', 'Link ảnh', 'Link nguồn', 'Thời điểm lấy', 'Ghi chú giá']
    variant_header = ['Tên sản phẩm', 'SKU sản phẩm Freso', 'SKU quy cách Freso', 'Tên quy cách Freso', 'Đơn vị',
                      'Giá gốc quy cách (VND)', 'Giá điều chỉnh (VND)', 'Thuế suất (%)', 'SKU nội bộ Agri-Mart', 'Mã SP nội bộ Agri-Mart', 'Danh mục', 'Link ảnh', 'Link nguồn']
    issue_sheet = ('Can kiem tra', [['Tên sản phẩm', 'Link nguồn', 'Vấn đề', 'Ghi chú']] + issues, [40, 65, 25, 90], True)
    catalog_path = Path(__file__).parent / 'freso-san-pham.xlsx'
    write_excel(catalog_path, [
        ('San pham', [raw_header] + raw_rows, [42, 22, 27, 12, 22, 24, 22, 18, 25, 65, 65, 30, 95], True),
        ('Quy cach', [variant_header] + variant_rows, [42, 22, 25, 35, 12, 23, 23, 18, 32, 28, 27, 65, 65], True),
        ('Danh muc', [category_header] + category_rows, [30, 32, 38, 20, 65, 65], True),
        ('Huong dan', guide, [28, 130], False), issue_sheet,
    ])
    import_header = ['sku', 'code', 'name', 'category_slug', 'variant_name', 'unit', 'step_quantity',
                     'quantity', 'unit_cost', 'list_price', 'batch_code', 'manufactured_date', 'expiry_date', 'image_url', 'source_url']
    import_paths = []
    for start in range(0, len(import_rows), 1000):
        suffix = '' if len(import_rows) <= 1000 else '-' + str(start // 1000 + 1)
        destination = Path(__file__).parent / ('freso-mau-nhap-hang' + suffix + '.xlsx')
        write_excel(destination, [
            ('Nhap hang', [import_header] + import_rows[start:start + 1000], [32, 25, 44, 36, 35, 14, 16, 15, 19, 19, 24, 23, 23, 65, 65], True),
            ('Danh muc', [category_header] + category_rows, [30, 32, 38, 20, 65, 65], True),
            ('Huong dan', guide, [28, 130], False),
        ])
        import_paths.append(str(destination))
    summary = {'source': SITE, 'collected_at': timestamp, 'products': len(raw_rows), 'variants': len(variant_rows),
               'import_rows': len(import_rows), 'issues': len(issues), 'category_counts': {row[0]: row[3] for row in category_rows},
               'files': [str(catalog_path)] + import_paths}
    save_json(folder / 'summary.json', summary)
    print(json.dumps(summary, ensure_ascii=True), flush=True)


if __name__ == '__main__':
    main()
