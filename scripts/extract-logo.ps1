Add-Type -AssemblyName System.Drawing

$src = "C:\Users\omers\.cursor\projects\c-Users-omers-OneDrive-Desktop-second\assets\c__Users_omers_AppData_Roaming_Cursor_User_workspaceStorage_79f4a41abb9ec89784fc3279cec1e420_images_image-f76bc9b2-71d3-4fb1-924c-55588cca189d.png"
$outDir = "C:\Users\omers\OneDrive\Desktop\second\images"
$iconPath = Join-Path $outDir "logo-icon.png"
$logoPath = Join-Path $outDir "logo.png"

if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

$bitmap = [System.Drawing.Bitmap]::FromFile($src)
$width = $bitmap.Width
$height = $bitmap.Height

$minX = $width
$minY = $height
$maxX = 0
$maxY = 0

for ($y = 0; $y -lt $height; $y++) {
    for ($x = 0; $x -lt $width; $x++) {
        $pixel = $bitmap.GetPixel($x, $y)
        $r = [int]$pixel.R
        $g = [int]$pixel.G
        $b = [int]$pixel.B
        $a = [int]$pixel.A

        $isBlueBg = ($b -gt 120) -and ($b -gt ($r + 25)) -and ($b -gt ($g + 10)) -and ($r -lt 170)
        $isWhite = ($r -gt 210) -and ($g -gt 210) -and ($b -gt 210)

        if ($isWhite -and -not $isBlueBg -and $a -gt 20) {
            if ($x -lt $minX) { $minX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

$cropWidth = $maxX - $minX + 1
$cropHeight = $maxY - $minY + 1

$cropped = New-Object System.Drawing.Bitmap $cropWidth, $cropHeight, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($cropped)
$graphics.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

for ($y = 0; $y -lt $cropHeight; $y++) {
    for ($x = 0; $x -lt $cropWidth; $x++) {
        $srcX = $minX + $x
        $srcY = $minY + $y
        $pixel = $bitmap.GetPixel($srcX, $srcY)
        $r = [int]$pixel.R
        $g = [int]$pixel.G
        $b = [int]$pixel.B

        $isBlueBg = ($b -gt 120) -and ($b -gt ($r + 25)) -and ($b -gt ($g + 10)) -and ($r -lt 170)
        $isWhite = ($r -gt 210) -and ($g -gt 210) -and ($b -gt 210)

        if ($isWhite -and -not $isBlueBg) {
            $cropped.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, 255, 255, 255))
        }
    }
}

function Save-ScaledImage {
    param(
        [System.Drawing.Bitmap]$Source,
        [int]$TargetWidth,
        [int]$TargetHeight,
        [string]$Destination
    )

    $result = New-Object System.Drawing.Bitmap $TargetWidth, $TargetHeight, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($result)
    $g.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $scale = [Math]::Min($TargetWidth / $Source.Width, $TargetHeight / $Source.Height)
    $drawWidth = [int]($Source.Width * $scale)
    $drawHeight = [int]($Source.Height * $scale)
    $offsetX = [int](($TargetWidth - $drawWidth) / 2)
    $offsetY = [int](($TargetHeight - $drawHeight) / 2)

    $g.DrawImage($Source, $offsetX, $offsetY, $drawWidth, $drawHeight)
    $result.Save($Destination, [System.Drawing.Imaging.ImageFormat]::Png)

    $g.Dispose()
    $result.Dispose()
}

Save-ScaledImage -Source $cropped -TargetWidth 256 -TargetHeight 256 -Destination $iconPath

$logoWidth = 320
$logoHeight = [int]($cropHeight * ($logoWidth / $cropWidth))
$logoBitmap = New-Object System.Drawing.Bitmap $logoWidth, $logoHeight, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$logoGraphics = [System.Drawing.Graphics]::FromImage($logoBitmap)
$logoGraphics.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
$logoGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$logoGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$logoGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$logoGraphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$logoGraphics.DrawImage($cropped, 0, 0, $logoWidth, $logoHeight)
$logoBitmap.Save($logoPath, [System.Drawing.Imaging.ImageFormat]::Png)

$graphics.Dispose()
$cropped.Dispose()
$logoGraphics.Dispose()
$logoBitmap.Dispose()
$bitmap.Dispose()

Write-Output "Saved $iconPath"
Write-Output "Saved $logoPath"
