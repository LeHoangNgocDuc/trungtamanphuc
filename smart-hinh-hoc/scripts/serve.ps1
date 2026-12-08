param(
  [int]$Port = 5173,
  [switch]$Dist
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$serveRoot = if ($Dist) { [System.IO.Path]::GetFullPath((Join-Path $projectRoot 'dist')) } else { $projectRoot }
$rootPrefix = if ($serveRoot.EndsWith([System.IO.Path]::DirectorySeparatorChar)) { $serveRoot } else { $serveRoot + [System.IO.Path]::DirectorySeparatorChar }

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.mjs'  = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.ico'  = 'image/x-icon'
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "Smart Hình Học đang chạy tại http://localhost:$Port (Thư mục: $serveRoot)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      $urlPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
      if ([string]::IsNullOrEmpty($urlPath) -or $urlPath -eq '/') {
        $urlPath = '/index.html'
      }
      $relPath = $urlPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
      $candidate = [System.IO.Path]::GetFullPath((Join-Path $serveRoot $relPath))

      if (-not $candidate.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        $res.StatusCode = 403
        $res.Close()
        continue
      }

      $target = $candidate
      if (-not (Test-Path -LiteralPath $target -PathType Leaf) -and (-not $Dist)) {
        $pubCandidate = [System.IO.Path]::GetFullPath((Join-Path (Join-Path $projectRoot 'public') $relPath))
        $pubPrefix = [System.IO.Path]::GetFullPath((Join-Path $projectRoot 'public')) + [System.IO.Path]::DirectorySeparatorChar
        if ($pubCandidate.StartsWith($pubPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $pubCandidate -PathType Leaf)) {
          $target = $pubCandidate
        }
      }

      if (Test-Path -LiteralPath $target -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($target).ToLowerInvariant()
        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $bytes = [System.IO.File]::ReadAllBytes($target)
        $res.StatusCode = 200
        $res.ContentType = $contentType
        $res.Headers['Cache-Control'] = 'no-store'
        $res.ContentLength64 = $bytes.LongLength
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $msg = [System.Text.Encoding]::UTF8.GetBytes('Không tìm thấy tệp')
        $res.StatusCode = 404
        $res.ContentType = 'text/plain; charset=utf-8'
        $res.ContentLength64 = $msg.LongLength
        $res.OutputStream.Write($msg, 0, $msg.Length)
      }
    } catch {
      $res.StatusCode = 500
    } finally {
      try { $res.Close() } catch {}
    }
  }
} finally {
  if ($listener.IsListening) { $listener.Stop() }
  $listener.Close()
}
