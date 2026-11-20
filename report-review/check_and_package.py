"""Kiểm tra cấu trúc DOCX, bố cục PDF và đóng gói chỉ phần bổ sung."""
from pathlib import Path
import sys, zipfile, json, re, hashlib
import xml.etree.ElementTree as E
sys.path.insert(0,str(Path(__file__).parent/'.deps'))
import pymupdf
from content import SPECS

root=Path(__file__).parent
name='Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026'
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'a':'http://schemas.openxmlformats.org/drawingml/2006/main',
    'wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'}
with zipfile.ZipFile(root/(name+'.docx')) as z:
    assert z.testzip() is None
    xml=E.fromstring(z.read('word/document.xml'))
    text='\n'.join(n.text or '' for n in xml.findall('.//w:t',ns))
    drawings=xml.findall('.//wp:inline',ns)
    assert len(drawings)==34
    assert len(xml.findall('.//w:tbl',ns))==25
    assert 'API KEY:' not in text and 'mongodb+srv://' not in text
    for uc in SPECS: assert uc['code']+'. '+uc['name'] in text
    for part in [n for n in z.namelist() if n.endswith('.rels')]:
        r=E.fromstring(z.read(part))
        assert not any(c.get('TargetMode')=='External' for c in r), 'Unexpected external link'
    for n in drawings:
        ext=n.find('wp:extent',ns)
        assert int(ext.get('cx'))<=int(15.51*360000)
        assert int(ext.get('cy'))<=int(19.01*360000)

pdf=pymupdf.open(root/(name+'.pdf'))
assert len(pdf)==69
image_pages=0
for page in pdf:
    text=page.get_text()
    assert '\ufffd' not in text
    images=page.get_image_info()
    if images:
        image_pages+=1
        assert len(images)==1 and 'Hình ' in text
        for image in images:
            bbox=pymupdf.Rect(image['bbox'])
            assert bbox.x0>=98 and bbox.x1<=page.rect.width-55
            assert bbox.y0>=55 and bbox.y1<=page.rect.height-55
    assert len(text)>180, 'Unexpected almost-empty page'
assert image_pages==34
pdf.close()

drawio=E.parse(root/'so-do/Agri-Mart-so-do-bo-sung.drawio').getroot()
assert len(drawio.findall('diagram'))==34
assert len(list((root/'so-do').glob('*.png')))==34
log=(root/'unit-tests.txt').read_text(encoding='utf-8-sig')
assert '# tests 28' in log and '# pass 28' in log and '# fail 0' in log

files=[root/(name+'.docx'),root/(name+'.pdf'),root/'README.md',root/'doi-chieu.json',root/'unit-tests.txt']
files+=list((root/'so-do').glob('*.png'))+[root/'so-do/Agri-Mart-so-do-bo-sung.drawio']
bundle=root/(name+'-kem-so-do.zip')
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED) as z:
    for f in files: z.write(f,f.relative_to(root).as_posix())
with zipfile.ZipFile(bundle) as z:
    assert z.testzip() is None
    assert len(z.namelist())==40
    assert not any('.deps' in n or 'original-' in n or '.env' in n for n in z.namelist())
summary={'docx':name+'.docx','pages':69,'use_cases':19,'figures':34,'diagram_pages_editable':34,
         'unit_tests':{'tests':28,'pass':28,'fail':0},'package_files':len(files),'package_bytes':bundle.stat().st_size,
         'checks':'DOCX package/XML; image sizes; PDF page/image bounds; source diagram pages; no external links/secrets; ZIP integrity',
         'docx_sha256':hashlib.sha256((root/(name+'.docx')).read_bytes()).hexdigest()}
(root/'validation.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False))
