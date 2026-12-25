$ErrorActionPreference = 'Stop'
$PackageRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$Payload = Join-Path $PackageRoot 'payload'
if (-not (Test-Path (Join-Path $Payload '作业板.html'))) {
  Write-Host '找不到 payload\作业板.html。请把更新包解压完整后再运行。' -ForegroundColor Red
  Read-Host '按 Enter 退出'
  exit 1
}

$Target = $PackageRoot
if (-not (Test-Path (Join-Path $Target '作业板.html'))) {
  Add-Type -AssemblyName System.Windows.Forms
  $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
  $dialog.Description = '请选择原作业板文件夹（里面应有 作业板.html）'
  $dialog.SelectedPath = $PackageRoot
  if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { exit 0 }
  $Target = $dialog.SelectedPath
}

if (-not (Test-Path (Join-Path $Target '作业板.html'))) {
  Write-Host "目标文件夹里没有找到 作业板.html：$Target" -ForegroundColor Red
  Read-Host '按 Enter 退出'
  exit 1
}
if (-not (Test-Path (Join-Path $Target '作业数据'))) {
  Write-Host '警告：目标文件夹里没有 作业数据。继续将只更新程序，不会创建或写入学习数据。' -ForegroundColor Yellow
}

Write-Host ''
Write-Host '即将更新：' -ForegroundColor Cyan
Write-Host "  原文件夹：$Target"
Write-Host "  更新文件：作业板.html / 作业板服务器.exe / server.ps1 / 使用说明.md / 启动作业板.bat"
Write-Host "  配置文件：自动合并原 config.yaml（旧值保留，只补缺失项）"
Write-Host "  数据文件夹：$Target\作业数据（只备份，不修改）"
Write-Host ''
Write-Host '请先关闭正在运行的作业板服务窗口（作业板服务器.exe 或旧版 server.ps1）。' -ForegroundColor Yellow
Read-Host '确认已关闭后按 Enter 开始'

$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$backup = Join-Path $Target "_升级备份_$stamp"
New-Item -ItemType Directory -Force -Path $backup | Out-Null

$oldFiles = @('作业板.html', 'config.yaml', 'server.ps1', '作业板服务器.exe', '使用说明.md', '启动作业板.bat')
foreach ($file in $oldFiles) {
  $src = Join-Path $Target $file
  if (Test-Path $src) {
    Copy-Item -LiteralPath $src -Destination (Join-Path $backup $file) -Force
  }
}

$data = Join-Path $Target '作业数据'
if (Test-Path $data) {
  Write-Host '正在备份 作业数据（包含作业、密码哈希、签名备份和音频）...' -ForegroundColor Cyan
  $dataBackup = Join-Path $backup '作业数据'
  & robocopy $data $dataBackup /E /COPY:DAT /R:2 /W:1 /NFL /NDL /NP | Out-Null
  if ($LASTEXITCODE -gt 7) {
    throw "备份 作业数据 失败（robocopy 退出码 $LASTEXITCODE）。未更新任何程序文件。"
  }
}

# ------------------------------------------------------------
# 自动合并 config.yaml：只追加旧文件里缺少的键，不删除/不覆盖旧值
# ------------------------------------------------------------
function Get-ConfigSections([string[]]$Lines) {
  $sections = New-Object System.Collections.ArrayList
  for ($i = 0; $i -lt $Lines.Count; $i++) {
    if ($Lines[$i] -match '^([A-Za-z_][A-Za-z0-9_]*):') {
      $section = [pscustomobject]@{ Key = $matches[1]; Start = $i; End = $Lines.Count }
      if ($sections.Count -gt 0) {
        $lastSection = $sections[$sections.Count - 1]
        $lastSection.End = $i
      }
      [void]$sections.Add($section)
    }
  }
  return $sections
}

function Get-ConfigChildren([string[]]$Lines, [int]$Start, [int]$End, [int]$Indent) {
  $children = New-Object System.Collections.ArrayList
  $pattern = '^' + (' ' * $Indent) + '([A-Za-z_][A-Za-z0-9_]*):'
  for ($i = $Start; $i -lt $End; $i++) {
    if ($Lines[$i] -match $pattern) {
      $child = [pscustomobject]@{ Key = $matches[1]; Start = $i; End = $End }
      if ($children.Count -gt 0) {
        $lastChild = $children[$children.Count - 1]
        $lastChild.End = $i
      }
      [void]$children.Add($child)
    }
  }
  return $children
}

$script:ConfigInsertOps = @{}
function Add-ConfigInsert([int]$Index, [string[]]$Block) {
  if (-not $script:ConfigInsertOps.ContainsKey($Index)) {
    $script:ConfigInsertOps[$Index] = New-Object System.Collections.ArrayList
  }
  foreach ($line in $Block) { [void]$script:ConfigInsertOps[$Index].Add($line) }
}

function Copy-ConfigBlock([string[]]$Lines, $Child) {
  $block = New-Object System.Collections.ArrayList
  for ($i = $Child.Start; $i -lt $Child.End; $i++) { [void]$block.Add($Lines[$i]) }
  return $block
}

function Merge-ConfigFile([string]$OldPath, [string]$NewPath, [string]$OutPath) {
  $oldLines = @(Get-Content -LiteralPath $OldPath -Encoding UTF8)
  $newLines = @(Get-Content -LiteralPath $NewPath -Encoding UTF8)
  $oldSections = @(Get-ConfigSections $oldLines)
  $newSections = @(Get-ConfigSections $newLines)
  $script:ConfigInsertOps = @{}
  $appendSections = New-Object System.Collections.ArrayList

  foreach ($newSection in $newSections) {
    $oldSection = @($oldSections | Where-Object { $_.Key -eq $newSection.Key }) | Select-Object -First 1
    if (-not $oldSection) {
      for ($i = $newSection.Start; $i -lt $newSection.End; $i++) { [void]$appendSections.Add($newLines[$i]) }
      continue
    }

    $oldChildren = @(Get-ConfigChildren $oldLines $oldSection.Start $oldSection.End 2)
    $newChildren = @(Get-ConfigChildren $newLines $newSection.Start $newSection.End 2)
    $sectionExtras = New-Object System.Collections.ArrayList

    foreach ($newChild in $newChildren) {
      $oldChild = @($oldChildren | Where-Object { $_.Key -eq $newChild.Key }) | Select-Object -First 1
      if (-not $oldChild) {
        $block = Copy-ConfigBlock $newLines $newChild
        foreach ($line in $block) { [void]$sectionExtras.Add($line) }
        continue
      }

      # 已存在的映射（如 special.WE / calendar.weekend）只补缺失的下一层键
      $oldGrand = @(Get-ConfigChildren $oldLines $oldChild.Start $oldChild.End 4)
      $newGrand = @(Get-ConfigChildren $newLines $newChild.Start $newChild.End 4)
      if ($oldGrand.Count -eq 0 -or $newGrand.Count -eq 0) { continue }

      $grandExtras = New-Object System.Collections.ArrayList
      foreach ($ng in $newGrand) {
        $og = @($oldGrand | Where-Object { $_.Key -eq $ng.Key }) | Select-Object -First 1
        if (-not $og) {
          $block = Copy-ConfigBlock $newLines $ng
          foreach ($line in $block) { [void]$grandExtras.Add($line) }
        }
      }
      if ($grandExtras.Count -gt 0) {
        $grandBlock = [string[]]$grandExtras.ToArray()
        Add-ConfigInsert $oldChild.End $grandBlock
      }
    }

    if ($sectionExtras.Count -gt 0) {
      $sectionBlock = [string[]]$sectionExtras.ToArray()
      Add-ConfigInsert $oldSection.End $sectionBlock
    }
  }

  if ($appendSections.Count -gt 0) {
    $appendBlock = [string[]]$appendSections.ToArray()
    Add-ConfigInsert $oldLines.Count $appendBlock
  }

  if ($script:ConfigInsertOps.Count -eq 0) {
    return $false
  }

  $merged = New-Object 'System.Collections.Generic.List[string]'
  $merged.AddRange([string[]]$oldLines)
  foreach ($idx in @($script:ConfigInsertOps.Keys | Sort-Object -Descending)) {
    $block = [string[]]$script:ConfigInsertOps[$idx].ToArray()
    $merged.InsertRange([int]$idx, $block)
  }
  $enc = New-Object System.Text.UTF8Encoding -ArgumentList $false
  [System.IO.File]::WriteAllText($OutPath, (($merged -join "`r`n") + "`r`n"), $enc)
  return $true
}

$copyFiles = @('作业板.html', 'server.ps1', '作业板服务器.exe', '使用说明.md', '启动作业板.bat')
foreach ($file in $copyFiles) {
  $src = Join-Path $Payload $file
  if (-not (Test-Path $src)) { throw "更新包缺少文件：$file" }
  Copy-Item -LiteralPath $src -Destination (Join-Path $Target $file) -Force
}

# config.yaml：在原文件上只追加缺失的新键，不删除/不覆盖旧值。
$oldConfig = Join-Path $Target 'config.yaml'
$newConfigTemplate = Join-Path $Payload 'config.yaml'
$configWasPresent = Test-Path $oldConfig
$configMergeNote = ''
if ($configWasPresent) {
  Copy-Item -LiteralPath $newConfigTemplate -Destination (Join-Path $Target 'config.yaml.new') -Force
  try {
    $configMerged = Merge-ConfigFile $oldConfig $newConfigTemplate $oldConfig
    if ($configMerged) {
      $configMergeNote = 'config.yaml 已自动合并：旧值保留，只追加缺失的新项目。'
      Write-Host $configMergeNote -ForegroundColor Green
    } else {
      $configMergeNote = 'config.yaml 没有缺失的新项目，保持原文件不变。'
      Write-Host $configMergeNote -ForegroundColor Green
    }
  } catch {
    $configMergeNote = 'config.yaml 自动合并失败，原文件保持不变；新版模板在 config.yaml.new。'
    Write-Host ('config.yaml 自动合并失败，原文件保持不变：' + $_.Exception.Message) -ForegroundColor Yellow
    Write-Host '新版模板已写入 config.yaml.new；新版仍会用内置配置运行。' -ForegroundColor Yellow
  }
} else {
  Copy-Item -LiteralPath $newConfigTemplate -Destination $oldConfig -Force
  $configMerged = $true
  $configMergeNote = '没有旧 config.yaml，已写入新版完整模板。'
}

$newHash = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $Target '作业板.html')).Hash
$oldHash = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $Payload '作业板.html')).Hash
if ($newHash -ne $oldHash) {
  throw '作业板.html 复制校验失败。请检查文件是否被占用。'
}

$log = @(
  "更新时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
  "原文件夹：$Target",
  "备份目录：$backup",
  '作业数据未修改；更新后由新版程序自动补齐缺失的 config 字段。',
  $configMergeNote,
  '新版完整模板另存为 config.yaml.new（仅供对照）。',
  '实际运行设置仍以 作业数据\_学习数据.json 为准；新增配置也会由新版内置配置自动补齐。',
  '如需要回滚：关闭服务，把备份目录里的文件复制回原文件夹；作业数据按需恢复。'
)
$log | Set-Content -LiteralPath (Join-Path $backup '更新日志.txt') -Encoding UTF8

Write-Host ''
Write-Host '更新完成。' -ForegroundColor Green
Write-Host "备份目录：$backup"
Write-Host '作业数据没有被脚本改写。'
Write-Host '请双击“启动作业板.bat”重新启动新版。'
Write-Host '新版会自动把缺少的 display / bell / blacklist / publish / special.AM 等配置项补进当前设置。'
Read-Host '按 Enter 退出'
