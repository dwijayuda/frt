param(
  [Parameter(Mandatory)][string] $Source,
  [Parameter(Mandatory)][string] $Atlas,
  [Parameter(Mandatory)][string] $Portrait
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function Find-CelBounds([Drawing.Bitmap] $Artwork, [Drawing.Rectangle] $Cel) {
  $left = $Cel.Right
  $top = $Cel.Bottom
  $right = -1
  $bottom = -1
  for ($y = $Cel.Top; $y -lt $Cel.Bottom; $y++) {
    for ($x = $Cel.Left; $x -lt $Cel.Right; $x++) {
      if ($Artwork.GetPixel($x, $y).A -lt 40) { continue }
      $left = [Math]::Min($left, $x)
      $top = [Math]::Min($top, $y)
      $right = [Math]::Max($right, $x)
      $bottom = [Math]::Max($bottom, $y)
    }
  }
  if ($right -lt $left -or $left -eq $Cel.Left -or $top -eq $Cel.Top -or
      $right -eq ($Cel.Right - 1) -or $bottom -eq ($Cel.Bottom - 1)) {
    throw 'Each source quadrant must contain an isolated figure with a transparent margin.'
  }
  [Drawing.Rectangle]::FromLTRB($left, $top, $right + 1, $bottom + 1)
}

$artwork = [Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Source).Path)
$sheet = [Drawing.Bitmap]::new(384, 144)
$face = [Drawing.Bitmap]::new(128, 128)
$graphics = [Drawing.Graphics]::FromImage($sheet)
$faceGraphics = [Drawing.Graphics]::FromImage($face)
try {
  if ($artwork.Width % 2 -ne 0 -or $artwork.Height % 2 -ne 0) {
    throw 'Expected an even two-by-two source sheet.'
  }
  $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $faceGraphics.InterpolationMode = $graphics.InterpolationMode
  $cellWidth = $artwork.Width / 2
  $cellHeight = $artwork.Height / 2
  for ($frame = 0; $frame -lt 4; $frame++) {
    $cell = [Drawing.Rectangle]::new(($frame % 2) * $cellWidth,
      [Math]::Floor($frame / 2) * $cellHeight, $cellWidth, $cellHeight)
    $cut = Find-CelBounds $artwork $cell
    $scale = [Math]::Min(88 / $cut.Width, 132 / $cut.Height)
    $width = [Math]::Round($cut.Width * $scale)
    $height = [Math]::Round($cut.Height * $scale)
    $destination = [Drawing.Rectangle]::new($frame * 96 + (96 - $width) / 2, 140 - $height, $width, $height)
    $graphics.DrawImage($artwork, $destination, $cut, [Drawing.GraphicsUnit]::Pixel)
    if ($frame -eq 0) {
      $side = [Math]::Min($cut.Width + 24, [Math]::Floor($cut.Height / 2))
      $upper = [Drawing.Rectangle]::new($cut.X - ($side - $cut.Width) / 2,
        [Math]::Max(0, $cut.Y - 7), $side, $side)
      $faceGraphics.DrawImage($artwork, [Drawing.Rectangle]::new(0, 0, 128, 128),
        $upper, [Drawing.GraphicsUnit]::Pixel)
    }
  }
  $sheet.Save($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Atlas), [Drawing.Imaging.ImageFormat]::Png)
  $face.Save($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Portrait), [Drawing.Imaging.ImageFormat]::Png)
} finally {
  $graphics.Dispose()
  $faceGraphics.Dispose()
  $sheet.Dispose()
  $face.Dispose()
  $artwork.Dispose()
}
