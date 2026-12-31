param(
  [int]$Seconds = 60,
  [string]$ReadyFile = '',
  [switch]$Preview
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase

if ($Seconds -lt 5) { $Seconds = 5 }
if ($Seconds -gt 600) { $Seconds = 600 }
$accent = if ($Preview) { '#60CDFF' } else { '#FFD60A' }
$label = 'SHUTDOWN IN'
$mode = if ($Preview) { '预览不会执行关机，倒计时结束后自动关闭' } else { '倒计时结束后将关机' }
$warning = if ($Preview) { '请保存所有工作。按 Esc 可提前结束预览。' } else { '请保存所有工作。按 Esc 可取消本次关机。' }

[xml]$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="自动关机倒计时" WindowStyle="None" WindowState="Maximized" Topmost="True"
        ShowInTaskbar="False" ResizeMode="NoResize" Background="#0B0B0F"
        Cursor="None" FontFamily="Microsoft YaHei UI, Segoe UI">
  <Grid>
    <Grid.Background>
      <LinearGradientBrush StartPoint="0,0" EndPoint="0,1">
        <GradientStop Color="#0B0B0F" Offset="0"/>
        <GradientStop Color="#050509" Offset="1"/>
      </LinearGradientBrush>
    </Grid.Background>
    <Grid.RowDefinitions>
      <RowDefinition Height="64"/>
      <RowDefinition Height="*"/>
      <RowDefinition Height="64"/>
    </Grid.RowDefinitions>
    <Border Grid.Row="0" Background="#121218" BorderBrush="#2A2A33" BorderThickness="0,0,0,1">
      <TextBlock Text="SHUTDOWN IN · 请保存所有工作 · SHUTDOWN IN · 请保存所有工作 ·" Foreground="#8A8A98"
                 FontSize="18" FontWeight="SemiBold" VerticalAlignment="Center" Margin="40,0"/>
    </Border>
    <StackPanel Grid.Row="1" VerticalAlignment="Center" HorizontalAlignment="Center">
      <TextBlock x:Name="kicker" Text="$label" Foreground="$accent" FontSize="34" FontWeight="Bold"
                 HorizontalAlignment="Center" Margin="0,0,0,6"/>
      <TextBlock x:Name="count" Text="$Seconds" Foreground="#FFFFFF" FontSize="380" FontWeight="Black"
                 FontFamily="Segoe UI Variable Display, Segoe UI" HorizontalAlignment="Center"
                 TextOptions.TextFormattingMode="Display"/>
      <TextBlock x:Name="mode" Text="$mode" Foreground="#F2F2F5" FontSize="28" FontWeight="SemiBold"
                 HorizontalAlignment="Center" Margin="0,4,0,0"/>
      <TextBlock Text="$warning" Foreground="#B8B8C4" FontSize="19" HorizontalAlignment="Center" Margin="0,22,0,0"/>
    </StackPanel>
    <Border Grid.Row="2" Background="#121218" BorderBrush="#2A2A33" BorderThickness="0,1,0,0">
      <TextBlock Text="SHUTDOWN IN · 请保存所有工作 · SHUTDOWN IN · 请保存所有工作 ·" Foreground="#6E6E7C"
                 FontSize="18" FontWeight="SemiBold" VerticalAlignment="Center" HorizontalAlignment="Right" Margin="40,0"/>
    </Border>
  </Grid>
</Window>
"@

$reader = New-Object System.Xml.XmlNodeReader $xaml
$window = [Windows.Markup.XamlReader]::Load($reader)
$countText = $window.FindName('count')
$modeText = $window.FindName('mode')
$script:ended = $false
$script:remaining = $Seconds
$countText.Text = [string]$script:remaining

$window.Add_KeyDown({
  if ($_.Key -eq [System.Windows.Input.Key]::Escape) {
    [Environment]::Exit(2)
  }
})
$window.Add_Closed({
  if (-not $script:ended) { [Environment]::Exit(2) }
})
$window.Add_Loaded({
  $window.Activate() | Out-Null
  $window.Focus() | Out-Null
  if ($ReadyFile) { try { [IO.File]::WriteAllText($ReadyFile, 'ready') } catch { } }
})

$timer = New-Object System.Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromSeconds(1)
$timer.Add_Tick({
  $script:remaining--
  if ($script:remaining -le 0) {
    $script:ended = $true
    $timer.Stop()
    $countText.Text = '0'
    $modeText.Text = if ($Preview) { '预览结束' } else { '正在关机…' }
    [Environment]::Exit(0)
    return
  }
  $countText.Text = [string]$script:remaining
})
$window.Add_Loaded({ $timer.Start() })
[void]$window.ShowDialog()
