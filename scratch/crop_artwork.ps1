Add-Type -AssemblyName System.Drawing
$inPath = "c:\Users\Vignesh\Desktop\job\food_delivery\frontend\public\oxro-foundation-card.jpg"
$outPath = "c:\Users\Vignesh\Desktop\job\food_delivery\frontend\public\oxro-foundation-artwork.png"
$img = [System.Drawing.Bitmap]::FromFile($inPath)
Write-Host "WIDTH: $($img.Width) HEIGHT: $($img.Height)"

# The wave ends around 80% of height, just above the buttons row
# Let's crop from 0 to 80.5% of height (keeping the artwork, wavy divider, and margin)
$cropH = [int]($img.Height * 0.81)
$rect = New-Object System.Drawing.Rectangle(0, 0, $img.Width, $cropH)
$cropped = $img.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$cropped.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$cropped.Dispose()
$img.Dispose()
Write-Host "ARTWORK_SAVED_OK"
