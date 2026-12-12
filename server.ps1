$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataRoot = Join-Path $Root '作业数据'
$AudioRoot = Join-Path $DataRoot '音频'
$ShutdownToken = [guid]::NewGuid().ToString('N')
New-Item -ItemType Directory -Force -Path $DataRoot | Out-Null
New-Item -ItemType Directory -Force -Path $AudioRoot | Out-Null

function Write-Utf8([string]$Path, [string]$Text) {
  $enc = [System.Text.UTF8Encoding]::new($false)
  [System.IO.File]::WriteAllText($Path, $Text, $enc)
}

function Send-Bytes($Stream, [int]$Status, [string]$Type, [byte[]]$Bytes) {
  $reason = 'OK'
  switch ($Status) {
    400 { $reason = 'Bad Request' }
    404 { $reason = 'Not Found' }
    405 { $reason = 'Method Not Allowed' }
    500 { $reason = 'Internal Server Error' }
  }
  $head = "HTTP/1.1 $Status $reason`r`nContent-Type: $Type`r`nContent-Length: $($Bytes.Length)`r`nConnection: close`r`nCache-Control: no-store`r`nAccess-Control-Allow-Origin: *`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
  $Stream.Write($hb, 0, $hb.Length)
  if ($Bytes.Length -gt 0) { $Stream.Write($Bytes, 0, $Bytes.Length) }
  $Stream.Flush()
}

function Send-Text($Stream, [int]$Status, [string]$Type, [string]$Text) {
  Send-Bytes $Stream $Status $Type ([System.Text.Encoding]::UTF8.GetBytes($Text))
}

function Get-Mime([string]$Path) {
  switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
    '.html' { 'text/html; charset=utf-8' }
    '.yaml' { 'text/yaml; charset=utf-8' }
    '.yml'  { 'text/yaml; charset=utf-8' }
    '.json' { 'application/json; charset=utf-8' }
    '.css'  { 'text/css; charset=utf-8' }
    '.js'   { 'application/javascript; charset=utf-8' }
    '.png'  { 'image/png' }
    '.svg'  { 'image/svg+xml' }
    '.mp3'  { 'audio/mpeg' }
    '.wav'  { 'audio/wav' }
    '.ogg'  { 'audio/ogg' }
    '.m4a'  { 'audio/mp4' }
    default { 'application/octet-stream' }
  }
}

function Read-Body($Stream, [long]$Length) {
  $ms = New-Object System.IO.MemoryStream
  $buf = New-Object byte[] 65536
  $left = $Length
  while ($left -gt 0) {
    $want = [Math]::Min([long]$buf.Length, $left)
    $read = $Stream.Read($buf, 0, [int]$want)
    if ($read -le 0) { break }
    $ms.Write($buf, 0, $read)
    $left -= $read
  }
  return $ms.ToArray()
}

function Write-BodyToFile($Stream, [long]$Length, [string]$Path) {
  $fs = [System.IO.File]::Create($Path)
  try {
    $buf = New-Object byte[] 65536
    $left = $Length
    while ($left -gt 0) {
      $want = [Math]::Min([long]$buf.Length, $left)
      $read = $Stream.Read($buf, 0, [int]$want)
      if ($read -le 0) { break }
      $fs.Write($buf, 0, $read)
      $left -= $read
    }
  } finally {
    $fs.Close()
  }
}

$htmlFile = Get-ChildItem -Path $Root -Filter '*.html' -File | Select-Object -First 1
if (-not $htmlFile) {
  Write-Host 'No .html file found next to server.ps1.'
  exit 1
}

$listener = $null
foreach ($candidatePort in 17876..17880) {
  try {
    $candidate = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $candidatePort)
    $candidate.Start()
    $listener = $candidate
    break
  } catch {
    $listener = $null
  }
}
if (-not $listener) {
  Write-Host 'Ports 17876-17880 are busy. Close other launchers and try again.'
  exit 1
}
$port = $listener.LocalEndpoint.Port
$url = "http://127.0.0.1:$port/"

$edge = @()
if ($env:ProgramFiles) { $edge += (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe') }
if (${env:ProgramFiles(x86)}) { $edge += (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe') }
$edge = $edge | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($edge) { Start-Process -FilePath $edge -ArgumentList $url } else { Start-Process $url }

Write-Host "Homework board: $url"
Write-Host "Data folder: $DataRoot"
Write-Host "Close this window to stop the local server."

while ($true) {
  $client = $listener.AcceptTcpClient()
  $stream = $client.GetStream()
  try {
    $stream.ReadTimeout = 20000
    $headerBytes = New-Object 'System.Collections.Generic.List[byte]'
    $last4 = New-Object byte[] 4
    while ($true) {
      $b = $stream.ReadByte()
      if ($b -lt 0) { break }
      $headerBytes.Add([byte]$b)
      $last4[0] = $last4[1]; $last4[1] = $last4[2]; $last4[2] = $last4[3]; $last4[3] = [byte]$b
      if ($last4[0] -eq 13 -and $last4[1] -eq 10 -and $last4[2] -eq 13 -and $last4[3] -eq 10) { break }
      if ($headerBytes.Count -gt 131072) { break }
    }
    if ($headerBytes.Count -eq 0) { continue }
    $headerText = [System.Text.Encoding]::ASCII.GetString($headerBytes.ToArray())
    $lines = $headerText -split "`r`n"
    $requestLine = $lines[0] -split ' '
    $method = $requestLine[0].ToUpperInvariant()
    $target = $requestLine[1]
    $headers = @{}
    for ($i = 1; $i -lt $lines.Count; $i++) {
      if ($lines[$i] -match '^([^:]+):\s*(.*)$') { $headers[$matches[1].ToLowerInvariant()] = $matches[2] }
    }
    $length = 0
    if ($headers.ContainsKey('content-length')) { [int]::TryParse($headers['content-length'], [ref]$length) | Out-Null }

    $qpos = $target.IndexOf('?')
    if ($qpos -ge 0) {
      $path = $target.Substring(0, $qpos)
      $queryText = $target.Substring($qpos + 1)
    } else {
      $path = $target
      $queryText = ''
    }
    $path = [System.Uri]::UnescapeDataString($path)
    $query = @{}
    if ($queryText) {
      foreach ($pair in $queryText.Split('&')) {
        $kv = $pair -split '=', 2
        if ($kv.Count -eq 2) {
          $query[[System.Uri]::UnescapeDataString($kv[0])] = [System.Uri]::UnescapeDataString($kv[1])
        }
      }
    }

    if ($method -eq 'GET') {
      if ($path -eq '/' -or $path -eq '/index.html' -or $path -eq ('/' + $htmlFile.Name)) {
        Send-Bytes $stream 200 'text/html; charset=utf-8' ([System.IO.File]::ReadAllBytes($htmlFile.FullName))
      } elseif ($path -eq '/config.yaml') {
        $cfg = Join-Path $Root 'config.yaml'
        if (Test-Path $cfg) { Send-Bytes $stream 200 (Get-Mime $cfg) ([System.IO.File]::ReadAllBytes($cfg)) } else { Send-Text $stream 404 'text/plain; charset=utf-8' 'not found' }
      } elseif ($path -eq '/api/state') {
        $date = $query['date']
        if (-not $date) { $date = Get-Date -Format 'yyyy-MM-dd' }
        if ($date -notmatch '^\d{4}-\d{2}-\d{2}$') { throw 'invalid date' }
        $globalPath = Join-Path $DataRoot '_学习数据.json'
        $dayPath = Join-Path (Join-Path $DataRoot $date) '作业.json'
        $globalBackupPath = Join-Path $DataRoot '_学习数据.orig.json'
        $dayBackupPath = Join-Path (Join-Path $DataRoot $date) '作业.orig.json'
        $globalText = if (Test-Path $globalPath) { [System.IO.File]::ReadAllText($globalPath, [System.Text.Encoding]::UTF8) } else { 'null' }
        $dayText = if (Test-Path $dayPath) { [System.IO.File]::ReadAllText($dayPath, [System.Text.Encoding]::UTF8) } else { 'null' }
        $globalBackupText = if (Test-Path $globalBackupPath) { [System.IO.File]::ReadAllText($globalBackupPath, [System.Text.Encoding]::UTF8) } else { 'null' }
        $dayBackupText = if (Test-Path $dayBackupPath) { [System.IO.File]::ReadAllText($dayBackupPath, [System.Text.Encoding]::UTF8) } else { 'null' }
        if ([string]::IsNullOrWhiteSpace($globalText)) { $globalText = 'null' }
        if ([string]::IsNullOrWhiteSpace($dayText)) { $dayText = 'null' }
        if ([string]::IsNullOrWhiteSpace($globalBackupText)) { $globalBackupText = 'null' }
        if ([string]::IsNullOrWhiteSpace($dayBackupText)) { $dayBackupText = 'null' }
        $json = '{"global":' + $globalText + ',"day":' + $dayText + ',"globalBackup":' + $globalBackupText + ',"dayBackup":' + $dayBackupText + ',"date":"' + $date + '","shutdownToken":"' + $ShutdownToken + '"}'
        Send-Text $stream 200 'application/json; charset=utf-8' $json
      } elseif ($path -like '/api/audio/*') {
        $name = [System.IO.Path]::GetFileName([System.Uri]::UnescapeDataString($path.Substring('/api/audio/'.Length)))
        $file = Join-Path $AudioRoot $name
        if ($name -and (Test-Path $file)) { Send-Bytes $stream 200 (Get-Mime $file) ([System.IO.File]::ReadAllBytes($file)) } else { Send-Text $stream 404 'text/plain; charset=utf-8' 'audio not found' }
      } else {
        Send-Text $stream 404 'text/plain; charset=utf-8' 'not found'
      }
    } elseif ($method -eq 'POST') {
      if ($headers.ContainsKey('expect') -and $headers['expect'] -match '100-continue') {
        $continue = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 100 Continue`r`n`r`n")
        $stream.Write($continue, 0, $continue.Length)
        $stream.Flush()
      }
      if ($path -eq '/api/shutdown') {
        $body = Read-Body $stream $length
        $text = [System.Text.Encoding]::UTF8.GetString($body)
        $payload = $null
        try { $payload = $text | ConvertFrom-Json } catch { $payload = $null }
        if (-not $payload -or -not $payload.token -or $payload.token -ne $ShutdownToken) {
          Send-Text $stream 400 'application/json; charset=utf-8' '{"ok":false,"error":"bad token"}'
        } elseif ($env:OS -ne 'Windows_NT') {
          Send-Text $stream 400 'application/json; charset=utf-8' '{"ok":false,"demo":true,"error":"not windows"}'
        } else {
          Start-Process -FilePath 'shutdown.exe' -ArgumentList '/s','/t','0','/f' -WindowStyle Hidden
          Send-Text $stream 200 'application/json; charset=utf-8' '{"ok":true}'
        }
      } elseif ($path -eq '/api/save') {
        $body = Read-Body $stream $length
        $text = [System.Text.Encoding]::UTF8.GetString($body)
        $payload = $text | ConvertFrom-Json
        if ($payload.global) {
          $globalJson = $payload.global | ConvertTo-Json -Depth 40 -Compress
          Write-Utf8 (Join-Path $DataRoot '_学习数据.json') $globalJson
          Write-Utf8 (Join-Path $DataRoot '_学习数据.orig.json') $globalJson
        }
        if ($payload.days) {
          foreach ($prop in $payload.days.PSObject.Properties) {
            $day = $prop.Name
            if ($day -notmatch '^\d{4}-\d{2}-\d{2}$') { continue }
            $dir = Join-Path $DataRoot $day
            New-Item -ItemType Directory -Force -Path $dir | Out-Null
            $dayJson = $prop.Value | ConvertTo-Json -Depth 40 -Compress
            Write-Utf8 (Join-Path $dir '作业.json') $dayJson
            Write-Utf8 (Join-Path $dir '作业.orig.json') $dayJson
          }
        }
        Send-Text $stream 200 'application/json; charset=utf-8' '{"ok":true}'
      } elseif ($path -eq '/api/audio') {
        $name = $query['name']
        if (-not $name) { throw 'audio name missing' }
        $name = [System.IO.Path]::GetFileName($name)
        if (-not $name) { throw 'audio name invalid' }
        $target = Join-Path $AudioRoot $name
        Write-BodyToFile $stream $length $target
        Send-Text $stream 200 'application/json; charset=utf-8' '{"ok":true}'
      } else {
        Send-Text $stream 404 'text/plain; charset=utf-8' 'not found'
      }
    } else {
      Send-Text $stream 405 'text/plain; charset=utf-8' 'method not allowed'
    }
  } catch {
    try { Send-Text $stream 500 'text/plain; charset=utf-8' ('server error: ' + $_.Exception.Message) } catch {}
  } finally {
    try { $stream.Close() } catch {}
    try { $client.Close() } catch {}
  }
}
