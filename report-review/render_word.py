"""Xuất PDF bằng một phiên Word độc lập; chỉ mở bản bổ sung mới tạo."""
from pathlib import Path
import win32com.client

directory = Path(__file__).parent.resolve()
source = directory / 'Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026.docx'
target = source.with_suffix('.pdf')
print('Creating isolated Word instance', flush=True)
word = win32com.client.DispatchEx('Word.Application')
print('Word instance created', flush=True)
document = None
try:
    word.Visible = False
    word.DisplayAlerts = 0
    word.AutomationSecurity = 3
    print('Opening supplementary report', flush=True)
    document = word.Documents.Open(FileName=str(source), ConfirmConversions=False,
                                   ReadOnly=True, AddToRecentFiles=False,
                                   OpenAndRepair=True, NoEncodingDialog=True)
    print('Opened; exporting PDF', flush=True)
    document.ExportAsFixedFormat(OutputFileName=str(target), ExportFormat=17,
                                 OpenAfterExport=False)
    print('Exported PDF', flush=True)
finally:
    if document is not None:
        document.Close(SaveChanges=0)
    word.Quit(SaveChanges=0)
