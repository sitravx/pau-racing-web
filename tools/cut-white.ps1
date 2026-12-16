# Beyaz zeminli bir görselin arka planını siler (kenarlardan taşma doldurma), boşlukları kırpar, PNG yazar.
param([string]$In, [string]$Out, [int]$Threshold = 250)
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @"
using System.Collections.Generic;
public static class WhiteCut {
  public static int[] Run(byte[] p, int w, int h, int th) {
    var bg = new bool[w * h];
    var q = new Stack<int>();
    for (int x = 0; x < w; x++) { q.Push(x); q.Push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { q.Push(y * w); q.Push(y * w + w - 1); }
    while (q.Count > 0) {
      int i = q.Pop();
      if (bg[i]) continue;
      int o = i * 4;
      if (p[o + 3] > 8 && System.Math.Min(p[o], System.Math.Min(p[o + 1], p[o + 2])) < th) continue;
      bg[i] = true;
      int x = i % w, y = i / w;
      if (x > 0) q.Push(i - 1);
      if (x < w - 1) q.Push(i + 1);
      if (y > 0) q.Push(i - w);
      if (y < h - 1) q.Push(i + w);
    }
    int x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int i = y * w + x;
      if (bg[i]) { p[i * 4 + 3] = 0; continue; }
      // Kenar yumuşatma: komşu 3x3 alanda arka plan oranına göre saydamlık
      int n = 0;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
        int xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || bg[yy * w + xx]) n++;
      }
      if (n > 0) p[i * 4 + 3] = (byte)(p[i * 4 + 3] * (9 - n) / 9);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return new[] { x0, y0, x1 - x0 + 1, y1 - y0 + 1 };
  }
}
"@
$dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]$In, 'None', 'OnLoad')
$src = [System.Windows.Media.Imaging.FormatConvertedBitmap]::new($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
$w = $src.PixelWidth; $h = $src.PixelHeight
$px = New-Object byte[] ($w * $h * 4)
$src.CopyPixels($px, $w * 4, 0)
$r = [WhiteCut]::Run($px, $w, $h, $Threshold)
$bmp = [System.Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $px, $w * 4)
$crop = [System.Windows.Media.Imaging.CroppedBitmap]::new($bmp, [System.Windows.Int32Rect]::new($r[0], $r[1], $r[2], $r[3]))
$enc = [System.Windows.Media.Imaging.PngBitmapEncoder]::new()
$enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($crop))
$fs = [IO.File]::Create($Out); $enc.Save($fs); $fs.Close()
"$($r[2]) x $($r[3])"
