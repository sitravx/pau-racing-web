# Logo görselini (şeffaf WebP/PNG) piksellerine dokunmadan, sadece boş kenarlarını kırparak PNG yapar.
param([string]$In, [string]$Out)
Add-Type -AssemblyName PresentationCore, WindowsBase
$dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]$In, 'None', 'OnLoad')
$src = [System.Windows.Media.Imaging.FormatConvertedBitmap]::new($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
$w = $src.PixelWidth; $h = $src.PixelHeight; $stride = $w * 4
$px = New-Object byte[] ($stride * $h)
$src.CopyPixels($px, $stride, 0)
$x0 = $w; $y0 = $h; $x1 = 0; $y1 = 0
for ($y = 0; $y -lt $h; $y++) {
  for ($x = 0; $x -lt $w; $x++) {
    if ($px[$y * $stride + $x * 4 + 3] -gt 8) {
      if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }
      if ($y -lt $y0) { $y0 = $y }; if ($y -gt $y1) { $y1 = $y }
    }
  }
}
$crop = [System.Windows.Media.Imaging.CroppedBitmap]::new($src, [System.Windows.Int32Rect]::new($x0, $y0, $x1 - $x0 + 1, $y1 - $y0 + 1))
$enc = [System.Windows.Media.Imaging.PngBitmapEncoder]::new()
$enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($crop))
$fs = [IO.File]::Create($Out); $enc.Save($fs); $fs.Close()
"$($x1 - $x0 + 1) x $($y1 - $y0 + 1)"
