param(
  [Parameter(Mandatory)][string] $Source,
  [Parameter(Mandatory)][string] $Atlas,
  [Parameter(Mandatory)][string] $Portrait,
  [ValidateRange(-1, 1)][int] $Column = -1,
  [ValidateRange(80, 132)][int] $FigureHeight = 132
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
    throw 'Each source cel must contain an isolated figure with a transparent margin.'
  }
  [Drawing.Rectangle]::FromLTRB($left, $top, $right + 1, $bottom + 1)
}

$artwork = [Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Source).Path)
$sheet = [Drawing.Bitmap]::new(384, 144)
$face = [Drawing.Bitmap]::new(128, 128)
$graphics = [Drawing.Graphics]::FromImage($sheet)
$faceGraphics = [Drawing.Graphics]::FromImage($face)
try {
  $rows = if ($Column -lt 0) { 2 } else { 4 }
  if ($artwork.Width % 2 -ne 0 -or $artwork.Height % $rows -ne 0) {
    throw 'The source dimensions must divide evenly into the configured cells.'
  }
  $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $faceGraphics.InterpolationMode = $graphics.InterpolationMode
  $cellWidth = $artwork.Width / 2
  $cellHeight = $artwork.Height / $rows
  for ($frame = 0; $frame -lt 4; $frame++) {
    $x = if ($Column -lt 0) { $frame % 2 } else { $Column }
    $y = if ($Column -lt 0) { [Math]::Floor($frame / 2) } else { $frame }
    $cell = [Drawing.Rectangle]::new($x * $cellWidth, $y * $cellHeight, $cellWidth, $cellHeight)
    $cut = Find-CelBounds $artwork $cell
    $scale = [Math]::Min(88 / $cut.Width, $FigureHeight / $cut.Height)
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
