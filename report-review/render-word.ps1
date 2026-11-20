$ErrorActionPreference = 'Stop'
$reportDirectory = [System.IO.Path]::GetFullPath($PSScriptRoot)
$documentPath = Join-Path $reportDirectory 'Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026.docx'
$pdfPath = Join-Path $reportDirectory 'Bo-sung-bao-cao-Agri-Mart-Tran-Duy-Phong-12-11-2026.pdf'
$application = $null
$document = $null
try {
    # Tạo phiên Word riêng và chỉ mở tài liệu mới sinh; không mở/chỉnh báo cáo gốc.
    $application = New-Object -ComObject Word.Application
    $application.Visible = $false
    $application.DisplayAlerts = 0
    $application.AutomationSecurity = 3
    $document = $application.Documents.Open($documentPath, $false, $true)
    $document.Repaginate()
    $document.ExportAsFixedFormat($pdfPath, 17)
    Write-Output ('Pages: ' + $document.ComputeStatistics(2))
    Write-Output ('PDF: ' + $pdfPath)
} finally {
    if ($null -ne $document) {
        $document.Close(0)
        [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($document)
    }
    if ($null -ne $application) {
        $application.Quit(0)
        [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($application)
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
