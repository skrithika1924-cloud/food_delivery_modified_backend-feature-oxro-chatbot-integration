Add-Type -AssemblyName System.Drawing
$inPath = "c:\Users\Vignesh\Desktop\job\food_delivery\frontend\public\oxro-foundation-banner.png"
$outPath = "c:\Users\Vignesh\Desktop\job\food_delivery\frontend\public\oxro-foundation-kids.png"
$img = [System.Drawing.Bitmap]::FromFile($inPath)
$cropW = [int]($img.Width * 0.375)
$cropH = $img.Height
$rect = New-Object System.Drawing.Rectangle(0, 0, $cropW, $cropH)
$cropped = $img.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$cropped.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$cropped.Dispose()
$img.Dispose()
Write-Host "CROPPED_OK"
