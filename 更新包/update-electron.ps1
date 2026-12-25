$ErrorActionPreference = 'Stop'

$AppName = '作业板'
$Payload = Join-Path $PSScriptRoot 'payload'

if (-not (Test-Path -LiteralPath $Payload -PathType Container)) {
  Write-Host '找不到 payload 文件夹，请确认更新包完整解压，且不要单独移动 update.ps1。'
  exit 1
}

function Test-IsAdmin {
  $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($identity)
  return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Get-RegistryApps {
  $roots = @(
    'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall'
  )
  foreach ($root in $roots) {
    if (-not (Test-Path $root)) { continue }
    foreach ($key in (Get-ChildItem $root -ErrorAction SilentlyContinue)) {
      $info = $null
      try { $info = Get-ItemProperty -LiteralPath $key.PSPath -ErrorAction Stop } catch { continue }
      if ($info.DisplayName -eq $AppName -or $info.DisplayName -like "$AppName*") {
        $info
      }
    }
  }
}

function Resolve-InstallDir {
  $candidates = New-Object System.Collections.Generic.List[string]
  foreach ($info in (Get-RegistryApps)) {
    if ($info.InstallLocation) {
      $c = ([string]$info.InstallLocation).Trim().Trim('"').TrimEnd('\')
      if ($c) { $candidates.Add($c) }
    }
    foreach ($value in @($info.DisplayIcon, $info.UninstallString)) {
      if (-not $value) { continue }
      $text = ([string]$value).Trim()
      if ($text -match '^"([^"]+)"') { $text = $Matches[1] }
      else { $text = ($text -split ',')[0].Trim().Trim('"') }
      if (-not $text) { continue }
      $text = $text.TrimEnd('\')
      if ([IO.Path]::GetFileName($text) -ieq ($AppName + '.exe')) {
        $candidates.Add((Split-Path -Parent $text))
      } elseif (Test-Path -LiteralPath $text -PathType Container) {
        $candidates.Add($text)
      }
    }
  }
  $candidates.Add((Join-Path $env:LOCALAPPDATA ('Programs\' + $AppName)))
  $candidates.Add((Join-Path $env:ProgramFiles $AppName))
  if (${env:ProgramFiles(x86)}) { $candidates.Add((Join-Path ${env:ProgramFiles(x86)} $AppName)) }

  $seen = @{}
  foreach ($candidate in $candidates) {
    if (-not $candidate) { continue }
    $full = [IO.Path]::GetFullPath($candidate)
    if ($seen.ContainsKey($full.ToLowerInvariant())) { continue }
    $seen[$full.ToLowerInvariant()] = $true
    if ((Test-Path -LiteralPath (Join-Path $full ($AppName + '.exe')) -PathType Leaf)) {
      return $full
    }
  }
  return $null
}

function Test-NeedAdmin([string]$dir) {
  if (Test-IsAdmin) { return $false }
  $protected = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramData) | Where-Object { $_ }
  $lower = $dir.ToLowerInvariant()
  foreach ($base in $protected) {
    $baseLower = ([IO.Path]::GetFullPath($base)).TrimEnd('\').ToLowerInvariant()
    if ($lower -eq $baseLower -or $lower.StartsWith($baseLower + '\')) { return $true }
  }
  try {
    $probe = Join-Path $dir ('.hw-write-test-' + [Guid]::NewGuid().ToString('N') + '.tmp')
    [IO.File]::WriteAllText($probe, 'test')
    Remove-Item -LiteralPath $probe -Force -ErrorAction SilentlyContinue
    return $false
  } catch {
    return $true
  }
}

$installDir = Resolve-InstallDir
if (-not $installDir) {
  Write-Host '没有找到已安装的作业板。请先运行安装包（作业板安装包 exe），或确认安装目录。'
  exit 1
}

if (Test-NeedAdmin $installDir) {
  Write-Host '更新到所有用户安装目录需要管理员权限，正在请求提升…'
  $argsList = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ('"' + $PSCommandPath + '"'))
  try {
    $proc = Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $argsList -Wait -PassThru
    exit $proc.ExitCode
  } catch {
    Write-Host '未获得管理员权限，无法更新。'
    exit 1
  }
}

while ((Get-Process -Name $AppName -ErrorAction SilentlyContinue) -or (Get-Process -Name ($AppName + '辅助工具') -ErrorAction SilentlyContinue)) {
  Write-Host ''
  Write-Host '检测到作业板正在运行。请右键托盘图标 →「退出应用」，完全退出后继续。'
  $line = Read-Host '退出后按 Enter 继续；输入 Q 取消'
  if ($line -match '^[Qq]') {
    Write-Host '已取消更新。'
    exit 1
  }
}

Write-Host "正在更新：$installDir"
$rc = & robocopy $Payload $installDir /E /COPY:DAT /R:2 /W:1 /NFL /NDL /NJH /NJS /NP
if ($LASTEXITCODE -ge 8) {
  Write-Host "更新失败（robocopy 返回 $LASTEXITCODE）。请确认作业板已退出，并检查目录权限。"
  exit 1
}

Write-Host ''
Write-Host '更新完成。数据和应用设置保存在 %APPDATA%\作业板，未作改动。'
Write-Host '请重新打开作业板。'
Read-Host '按 Enter 关闭'
