# CAD render'larının zeminini siler, boşlukları kırpar, şeffaf PNG yazar.
#  -Mode blue : mavimsi gri zemin (SolidWorks varsayılanı), parça nötr gri. (B-R farkına göre)
#  -Mode light: nötr açık gri zemin, parça koyu/renkli. (kenarlardan taşma doldurma)
param([string]$In, [string]$Out, [string]$Mode = 'blue', [int]$Lo = 7, [int]$Hi = 15, [int]$Lum = 72, [string]$Keep = '', [string]$Clip = '')
# -Keep "x,y x,y ...;x,y ..." : bu çokgenlerin içi (kaynak piksel koordinatı) asla silinmez.
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @"
using System; using System.Collections.Generic;
public static class RenderCut {
  public static void Blue(byte[] p, int lo, int hi) {
    for (int o = 0; o < p.Length; o += 4) {
      // Mavilik oranı (parlaklığa göre): koyu gölgeler de zemin sayılır
      double d = 100.0 * (p[o] - p[o + 2]) / Math.Max(1, (p[o] + p[o + 1] + p[o + 2]) / 3);
      double a = (hi - d) / (double)(hi - lo);
      a = Math.Max(0, Math.Min(1, a));
      p[o + 3] = (byte)(a * 255);
    }
  }
  public static void Light(byte[] p, int w, int h, int lum) {
    var bg = new bool[w * h];
    var q = new Stack<int>();
    for (int x = 0; x < w; x++) { q.Push(x); q.Push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { q.Push(y * w); q.Push(y * w + w - 1); }
    while (q.Count > 0) {
      int i = q.Pop();
      if (bg[i]) continue;
      int o = i * 4, b = p[o], g = p[o + 1], r = p[o + 2];
      int max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b));
      if ((r + g + b) / 3 < lum || max - min > 22) continue;
      bg[i] = true;
      int x = i % w, y = i / w;
      if (x > 0) q.Push(i - 1);
      if (x < w - 1) q.Push(i + 1);
      if (y > 0) q.Push(i - w);
      if (y < h - 1) q.Push(i + w);
    }
    for (int i = 0; i < w * h; i++) if (bg[i]) p[i * 4 + 3] = 0;
  }
  // En büyük bağlı parça dışındaki küçük artıkları temizle, sınır kutusunu döndür
  public static int[] Clean(byte[] p, int w, int h, int minSize) {
    var seen = new bool[w * h];
    int x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (int s = 0; s < w * h; s++) {
      if (seen[s] || p[s * 4 + 3] <= 40) continue;
      var comp = new List<int>(); var q = new Stack<int>(); q.Push(s); seen[s] = true;
      while (q.Count > 0) {
        int i = q.Pop(); comp.Add(i);
        int x = i % w, y = i / w;
        int[] n = { x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1 };
        foreach (var j in n) if (j >= 0 && !seen[j] && p[j * 4 + 3] > 40) { seen[j] = true; q.Push(j); }
      }
      foreach (var i in comp) {
        if (comp.Count < minSize) { p[i * 4 + 3] = 0; continue; }
        int x = i % w, y = i / w;
        x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = Math.Max(y1, y);
      }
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
if ($Mode -eq 'blue') { [RenderCut]::Blue($px, $Lo, $Hi) } else { [RenderCut]::Light($px, $w, $h, $Lum) }
foreach ($poly in ($Keep -split ';' | Where-Object { $_ })) {
  $pts = @($poly.Trim() -split ' ' | ForEach-Object { $a = $_ -split ','; ,@([double]$a[0], [double]$a[1]) })
  for ($y = 0; $y -lt $h; $y++) {
    $xs = @()
    for ($i = 0; $i -lt $pts.Count; $i++) {
      $a = $pts[$i]; $b = $pts[($i + 1) % $pts.Count]
      if (($a[1] -le $y) -ne ($b[1] -le $y)) { $xs += $a[0] + ($y - $a[1]) / ($b[1] - $a[1]) * ($b[0] - $a[0]) }
    }
    $xs = @($xs | Sort-Object)
    for ($k = 0; $k + 1 -lt $xs.Count; $k += 2) {
      for ($x = [int]$xs[$k]; $x -le [int]$xs[$k + 1]; $x++) { $px[($y * $w + $x) * 4 + 3] = 255 }
    }
  }
}
# -Clip "x,y x,y ..." : parçanın dış hattı; bunun dışındaki her şey (gölge, zemin artığı) silinir.
if ($Clip) {
  $pts = @($Clip.Trim() -split ' ' | ForEach-Object { $a = $_ -split ','; ,@([double]$a[0], [double]$a[1]) })
  for ($y = 0; $y -lt $h; $y++) {
    $xs = @()
    for ($i = 0; $i -lt $pts.Count; $i++) {
      $a = $pts[$i]; $b = $pts[($i + 1) % $pts.Count]
      if (($a[1] -le $y) -ne ($b[1] -le $y)) { $xs += $a[0] + ($y - $a[1]) / ($b[1] - $a[1]) * ($b[0] - $a[0]) }
    }
    $xs = @($xs | Sort-Object)
    $k = 0; $inside = $false
    for ($x = 0; $x -lt $w; $x++) {
      while ($k -lt $xs.Count -and $xs[$k] -le $x) { $inside = -not $inside; $k++ }
      if (-not $inside) { $px[($y * $w + $x) * 4 + 3] = 0 }
    }
  }
}
$r = [RenderCut]::Clean($px, $w, $h, 400)
$bmp = [System.Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $px, $w * 4)
$crop = [System.Windows.Media.Imaging.CroppedBitmap]::new($bmp, [System.Windows.Int32Rect]::new($r[0], $r[1], $r[2], $r[3]))
$enc = [System.Windows.Media.Imaging.PngBitmapEncoder]::new()
$enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($crop))
$fs = [IO.File]::Create($Out); $enc.Save($fs); $fs.Close()
"$(Split-Path $Out -Leaf): $($r[2]) x $($r[3])"
