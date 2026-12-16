param([string]$In, [string]$Out)
Add-Type -AssemblyName PresentationCore, WindowsBase
$dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]$In, 'None', 'OnLoad')
$conv = [System.Windows.Media.Imaging.FormatConvertedBitmap]::new($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
$w = $conv.PixelWidth; $h = $conv.PixelHeight; $stride = $w * 4
$px = New-Object byte[] ($stride * $h)
$conv.CopyPixels($px, $stride, 0)
$fs = [IO.File]::Create($Out)
$bw = [IO.BinaryWriter]::new($fs)
$bw.Write([int]$w); $bw.Write([int]$h); $bw.Write($px)
$bw.Close()
"dumped $w x $h"
