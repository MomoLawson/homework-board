package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type AppSettings struct {
	AutoStart           bool   `json:"autoStart"`
	SilentStart         bool   `json:"silentStart"`
	StartMinimized      bool   `json:"startMinimized"`
	MinimizeOnClose     bool   `json:"minimizeOnClose"`
	OpenBrowser         bool   `json:"openBrowser"`
	AutoShutdownEnabled bool   `json:"autoShutdownEnabled"`
	AutoShutdownTime    string `json:"autoShutdownTime"`
	AutoShutdownSeconds int    `json:"autoShutdownSeconds"`
	CountdownRenderer   string `json:"countdownRenderer"`
	DataDir             string `json:"dataDir"`
	DataRevision        int    `json:"dataRevision"`
	FirstRunCompleted   bool   `json:"firstRunCompleted"`
}

func defaultAppDir() string {
	base, err := os.UserConfigDir()
	if err != nil || base == "" {
		base = "."
	}
	return filepath.Join(base, "作业板")
}

func defaultSettingsPath() string {
	return filepath.Join(defaultAppDir(), "应用设置.json")
}

func defaultDataDir() string {
	return filepath.Join(defaultAppDir(), "作业数据")
}

func defaultSettings() AppSettings {
	return AppSettings{
		AutoStart:           true,
		SilentStart:         true,
		StartMinimized:      false,
		MinimizeOnClose:     true,
		OpenBrowser:         true,
		AutoShutdownEnabled: false,
		AutoShutdownTime:    "22:00",
		AutoShutdownSeconds: 60,
		CountdownRenderer:   "winui3",
		DataDir:             defaultDataDir(),
		DataRevision:        0,
		FirstRunCompleted:   false,
	}
}

func normalizeSettings(s *AppSettings) {
	if strings.TrimSpace(s.DataDir) == "" {
		s.DataDir = defaultDataDir()
	}
	if _, err := os.Stat(s.DataDir); err != nil {
		// 不在这里创建，保留用户选择但暂不存在的目录；数据操作成功后才创建。
	}
	if !validClock(s.AutoShutdownTime) {
		s.AutoShutdownTime = "22:00"
	}
	if s.AutoShutdownSeconds < 5 {
		s.AutoShutdownSeconds = 5
	}
	if s.AutoShutdownSeconds > 600 {
		s.AutoShutdownSeconds = 600
	}
	if s.CountdownRenderer != "electron" {
		s.CountdownRenderer = "winui3"
	}
	if s.DataRevision < 0 {
		s.DataRevision = 0
	}
}

// cleanUserPath 去掉文件夹选择器等从 Windows 传来的 BOM、首尾空白。
// Windows PowerShell 5.1 的 UTF8 编码会写入 BOM；如果不去掉，文件路径会变成非法路径，
// 导致“选择了带有作业数据的文件夹却找不到数据”。
func cleanUserPath(value string) string {
	value = strings.TrimSpace(value)
	for strings.HasPrefix(value, "\uFEFF") {
		value = strings.TrimPrefix(value, "\uFEFF")
		value = strings.TrimSpace(value)
	}
	return value
}

func validClock(value string) bool {
	if len(value) != 5 || value[2] != ':' {
		return false
	}
	for i, ch := range value {
		if i == 2 {
			continue
		}
		if ch < '0' || ch > '9' {
			return false
		}
	}
	hh := int(value[0]-'0')*10 + int(value[1]-'0')
	mm := int(value[3]-'0')*10 + int(value[4]-'0')
	return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59
}

func loadSettings(path string) AppSettings {
	s := defaultSettings()
	if data, err := os.ReadFile(path); err == nil {
		text := strings.TrimPrefix(string(data), "\uFEFF")
		if strings.TrimSpace(text) != "" {
			_ = json.Unmarshal([]byte(text), &s)
		}
	}
	normalizeSettings(&s)
	return s
}

func saveSettings(path string, s AppSettings) error {
	normalizeSettings(&s)
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	if err := os.Rename(tmp, path); err != nil {
		_ = os.Remove(tmp)
		if err2 := os.WriteFile(path, data, 0o644); err2 != nil {
			return err2
		}
	}
	return nil
}

func dirHasEntries(dir string) bool {
	entries, err := os.ReadDir(dir)
	return err == nil && len(entries) > 0
}

func isDateDirName(name string) bool {
	return len(name) == 10 && name[4] == '-' && name[7] == '-'
}

func looksLikeDataDir(dir string) bool {
	info, err := os.Stat(dir)
	if err != nil || !info.IsDir() {
		return false
	}
	if _, err := os.Stat(filepath.Join(dir, "_学习数据.json")); err == nil {
		return true
	}
	entries, err := os.ReadDir(dir)
	if err != nil {
		return false
	}
	for _, entry := range entries {
		if entry.IsDir() && (isDateDirName(entry.Name()) || entry.Name() == "音频") {
			return true
		}
	}
	return false
}

// resolveSourceDataDir 兼容：旧作业板目录（含 作业数据）、U 盘根目录（含 作业板数据）、
// 以及直接选中的数据目录 / U 盘备份目录。
func resolveSourceDataDir(source string) (string, error) {
	source = cleanUserPath(source)
	abs, err := filepath.Abs(source)
	if err != nil {
		return "", err
	}
	candidates := []string{abs, filepath.Join(abs, "作业数据"), filepath.Join(abs, "作业板数据")}
	for _, candidate := range candidates {
		if looksLikeDataDir(candidate) {
			return candidate, nil
		}
	}
	return "", errors.New("没有在所选文件夹中找到作业数据（需要 作业数据 文件夹，或包含 _学习数据.json 的数据目录）")
}

func sameOrNested(a, b string) bool {
	aa, err1 := filepath.Abs(a)
	bb, err2 := filepath.Abs(b)
	if err1 != nil || err2 != nil {
		return false
	}
	if strings.EqualFold(aa, bb) {
		return true
	}
	rel, err := filepath.Rel(aa, bb)
	if err == nil && !strings.HasPrefix(rel, "..") {
		return true
	}
	rel, err = filepath.Rel(bb, aa)
	return err == nil && !strings.HasPrefix(rel, "..")
}

func copyDirContents(src, dst string) error {
	info, err := os.Stat(src)
	if err != nil {
		return err
	}
	if !info.IsDir() {
		return errors.New("源路径不是文件夹")
	}
	if err := os.MkdirAll(dst, 0o755); err != nil {
		return err
	}
	entries, err := os.ReadDir(src)
	if err != nil {
		return err
	}
	for _, entry := range entries {
		srcPath := filepath.Join(src, entry.Name())
		dstPath := filepath.Join(dst, entry.Name())
		if entry.IsDir() {
			if err := copyDirContents(srcPath, dstPath); err != nil {
				return err
			}
			continue
		}
		if entry.Type()&os.ModeSymlink != 0 {
			continue
		}
		if err := copyFile(srcPath, dstPath); err != nil {
			return err
		}
	}
	return nil
}

func copyFile(src, dst string) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	info, err := in.Stat()
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	tmp := dst + ".tmp"
	out, err := os.Create(tmp)
	if err != nil {
		return err
	}
	_, copyErr := io.Copy(out, in)
	closeErr := out.Close()
	if copyErr != nil || closeErr != nil {
		_ = os.Remove(tmp)
		if copyErr != nil {
			return copyErr
		}
		return closeErr
	}
	if err := os.Chmod(tmp, info.Mode().Perm()); err != nil {
		// 保留权限失败不致命。
	}
	if err := os.Rename(tmp, dst); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}

func timestamp() string {
	return time.Now().Format("20060102_150405")
}

func backupCurrentData(target string) (string, error) {
	backup := target + "_备份_" + timestamp()
	if _, err := os.Stat(backup); err == nil {
		backup += "_" + fmt.Sprint(time.Now().UnixNano())
	}
	if err := copyDirContents(target, backup); err != nil {
		return "", err
	}
	return backup, nil
}

const title = "作业板"

// migrateIntoCurrent 将 sourcePath 解析出的数据复制到 current。目标已有数据时必须明确确认，
// 确认后先自动备份再覆盖。firstRun 为 true 时不会递增 DataRevision；调用方决定是否重启。
func migrateIntoCurrent(settings *AppSettings, settingsPath, sourcePath string, firstRun bool) (bool, string, error) {
	sourcePath = cleanUserPath(sourcePath)
	src, err := resolveSourceDataDir(sourcePath)
	if err != nil {
		return false, "", err
	}
	target := settings.DataDir
	if sameOrNested(src, target) {
		return false, "", errors.New("源数据目录和目标数据目录不能相同或互相包含")
	}
	if dirHasEntries(target) {
		ok := confirmMessage(title, "目标数据目录已有数据。\n\n是否先自动备份现有数据，再用所选数据覆盖？\n\n"+target)
		if !ok {
			return false, "已取消，未修改任何数据。", nil
		}
		backup, err := backupCurrentData(target)
		if err != nil {
			return false, "", fmt.Errorf("备份现有数据失败：%w", err)
		}
		if err := os.RemoveAll(target); err != nil {
			return false, "", fmt.Errorf("清理目标数据失败：%w", err)
		}
		if err := os.MkdirAll(target, 0o755); err != nil {
			return false, "", err
		}
		if err := copyDirContents(src, target); err != nil {
			return false, "", fmt.Errorf("复制数据失败：%w", err)
		}
		if !firstRun {
			settings.DataRevision++
			if err := saveSettings(settingsPath, *settings); err != nil {
				return false, "", err
			}
		}
		return true, "数据已覆盖，原数据已自动备份到：\n" + backup, nil
	}
	if err := os.MkdirAll(target, 0o755); err != nil {
		return false, "", err
	}
	if err := copyDirContents(src, target); err != nil {
		return false, "", fmt.Errorf("复制数据失败：%w", err)
	}
	if !firstRun {
		settings.DataRevision++
		if err := saveSettings(settingsPath, *settings); err != nil {
			return false, "", err
		}
	}
	return true, "数据已复制到当前数据目录：\n" + target, nil
}

// changeDataDir 将当前数据复制到 newDir；要求 newDir 为空或不存在。成功后才切换。
func changeDataDir(settings *AppSettings, settingsPath, newDir string) (bool, string, error) {
	newDir = cleanUserPath(newDir)
	if newDir == "" {
		return false, "已取消。", nil
	}
	abs, err := filepath.Abs(newDir)
	if err != nil {
		return false, "", err
	}
	current := settings.DataDir
	if sameOrNested(abs, current) {
		return false, "", errors.New("新数据目录不能与当前数据目录相同或互相包含")
	}
	if info, err := os.Stat(abs); err == nil {
		if !info.IsDir() {
			return false, "", errors.New("选择的目标不是文件夹")
		}
		if dirHasEntries(abs) {
			return false, "", errors.New("新数据目录必须为空文件夹。要恢复备份，请使用“迁移/恢复旧数据”。")
		}
	} else if !os.IsNotExist(err) {
		return false, "", err
	}
	if err := os.MkdirAll(abs, 0o755); err != nil {
		return false, "", err
	}
	if err := copyDirContents(current, abs); err != nil {
		_ = os.RemoveAll(abs)
		return false, "", fmt.Errorf("复制当前数据失败：%w", err)
	}
	settings.DataDir = abs
	settings.DataRevision++
	if err := saveSettings(settingsPath, *settings); err != nil {
		return false, "", err
	}
	return true, "数据目录已更改，旧目录已保留：\n" + current, nil
}

func exportToUsb(settings AppSettings, usbRoot string) (bool, string, error) {
	usbRoot = cleanUserPath(usbRoot)
	if usbRoot == "" {
		return false, "已取消。", nil
	}
	target := filepath.Join(usbRoot, "作业板数据")
	if sameOrNested(settings.DataDir, target) {
		return false, "", errors.New("导出目标不能与当前数据目录相同或互相包含")
	}
	if _, err := os.Stat(target); err == nil {
		ok := confirmMessage(title, "USB 上已经存在备份文件夹：\n"+target+"\n\n是否整体替换？")
		if !ok {
			return false, "已取消，未替换已有备份。", nil
		}
		if err := os.RemoveAll(target); err != nil {
			return false, "", fmt.Errorf("删除旧备份失败：%w", err)
		}
	}
	if err := os.MkdirAll(target, 0o755); err != nil {
		return false, "", err
	}
	if err := copyDirContents(settings.DataDir, target); err != nil {
		_ = os.RemoveAll(target)
		return false, "", fmt.Errorf("导出失败：%w", err)
	}
	return true, "已导出作业数据（不含应用设置）到：\n" + target, nil
}

func detectUsbBackups() []string {
	out := []string{}
	for _, drive := range listRemovableDrives() {
		path := filepath.Join(drive.Root, "作业板数据")
		if looksLikeDataDir(path) {
			out = append(out, path)
		}
	}
	return out
}
