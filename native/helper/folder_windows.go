//go:build windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

func psQuote(s string) string {
	return "'" + strings.ReplaceAll(s, "'", "''") + "'"
}

// chooseFolder 调用 Windows 文件夹选择对话框；取消时返回空字符串。
func chooseFolder(title, initial string) (string, error) {
	tmp, err := os.CreateTemp("", "hw-folder-*.txt")
	if err != nil {
		return "", err
	}
	outFile := tmp.Name()
	tmp.Close()
	os.Remove(outFile)
	defer os.Remove(outFile)
	if title == "" {
		title = "选择文件夹"
	}
	script := fmt.Sprintf(`Add-Type -AssemblyName System.Windows.Forms
$dlg = New-Object System.Windows.Forms.FolderBrowserDialog
$dlg.Description = %s
$dlg.SelectedPath = %s
if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
  $utf8 = [System.Text.UTF8Encoding]::new($false)
  [System.IO.File]::WriteAllText(%s, $dlg.SelectedPath, $utf8)
}`, psQuote(title), psQuote(initial), psQuote(outFile))
	cmd := exec.Command("powershell.exe", "-NoProfile", "-STA", "-Command", script)
	cmd.Env = os.Environ()
	if out, err := cmd.CombinedOutput(); err != nil {
		return "", fmt.Errorf("无法打开文件夹选择窗口：%v %s", err, strings.TrimSpace(string(out)))
	}
	data, err := os.ReadFile(outFile)
	if err != nil {
		return "", nil // 用户取消
	}
	return cleanUserPath(string(data)), nil
}
