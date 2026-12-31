package main

import (
	"os"
	"path/filepath"
	"testing"
)

func writeFile(t *testing.T, path, content string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatal(err)
	}
}

func TestDefaultsAndClock(t *testing.T) {
	s := defaultSettings()
	if !s.AutoStart || !s.SilentStart || !s.MinimizeOnClose || !s.OpenBrowser {
		t.Fatalf("unexpected defaults: %+v", s)
	}
	if s.AutoShutdownEnabled || s.AutoShutdownTime != "22:00" || s.AutoShutdownSeconds != 60 || s.CountdownRenderer != "winui3" {
		t.Fatalf("unexpected shutdown defaults: %+v", s)
	}
	s.AutoShutdownTime = "25:00"
	s.AutoShutdownSeconds = 1000
	normalizeSettings(&s)
	if s.AutoShutdownTime != "22:00" || s.AutoShutdownSeconds != 600 {
		t.Fatalf("normalize failed: %+v", s)
	}
}

func TestResolveSourceDataDir(t *testing.T) {
	root := t.TempDir()
	writeFile(t, filepath.Join(root, "作业数据", "_学习数据.json"), "{}")
	writeFile(t, filepath.Join(root, "作业数据", "音频", "a.mp3"), "x")
	got, err := resolveSourceDataDir(root)
	if err != nil || got != filepath.Join(root, "作业数据") {
		t.Fatalf("resolve board folder: got=%q err=%v", got, err)
	}
	direct := filepath.Join(root, "作业板数据")
	writeFile(t, filepath.Join(direct, "_学习数据.json"), "{}")
	got, err = resolveSourceDataDir(direct)
	if err != nil || got != direct {
		t.Fatalf("resolve usb backup: got=%q err=%v", got, err)
	}
	if _, err := resolveSourceDataDir(filepath.Join(root, "missing")); err == nil {
		t.Fatal("expected error for missing data")
	}
}

func TestMigrateIntoEmptyTarget(t *testing.T) {
	srcRoot := t.TempDir()
	writeFile(t, filepath.Join(srcRoot, "作业数据", "_学习数据.json"), `{"config":{}}`)
	writeFile(t, filepath.Join(srcRoot, "作业数据", "音频", "a.mp3"), "audio")
	target := filepath.Join(t.TempDir(), "作业数据")
	settingsFile := filepath.Join(t.TempDir(), "应用设置.json")
	s := defaultSettings()
	s.DataDir = target
	changed, msg, err := migrateIntoCurrent(&s, settingsFile, srcRoot, false)
	if err != nil || !changed {
		t.Fatalf("migrate failed: changed=%v msg=%q err=%v", changed, msg, err)
	}
	if b, err := os.ReadFile(filepath.Join(target, "_学习数据.json")); err != nil || string(b) != `{"config":{}}` {
		t.Fatalf("global not copied: %v %q", err, string(b))
	}
	if b, err := os.ReadFile(filepath.Join(target, "音频", "a.mp3")); err != nil || string(b) != "audio" {
		t.Fatalf("audio not copied: %v %q", err, string(b))
	}
}

func TestChangeDataDirAndExport(t *testing.T) {
	root := t.TempDir()
	current := filepath.Join(root, "当前", "作业数据")
	writeFile(t, filepath.Join(current, "_学习数据.json"), "{}")
	writeFile(t, filepath.Join(current, "2026-12-25", "作业.json"), "[]")
	settingsFile := filepath.Join(root, "应用设置.json")
	s := defaultSettings()
	s.DataDir = current
	next := filepath.Join(root, "新的", "作业数据")
	changed, msg, err := changeDataDir(&s, settingsFile, next)
	if err != nil || !changed {
		t.Fatalf("change data dir failed: changed=%v msg=%q err=%v", changed, msg, err)
	}
	if s.DataDir != next || s.DataRevision != 1 {
		t.Fatalf("settings not updated: %+v", s)
	}
	if _, err := os.Stat(filepath.Join(next, "2026-12-25", "作业.json")); err != nil {
		t.Fatalf("data not copied: %v", err)
	}
	if _, err := os.Stat(filepath.Join(current, "2026-12-25", "作业.json")); err != nil {
		t.Fatalf("old dir should be preserved: %v", err)
	}
	loaded := loadSettings(settingsFile)
	if loaded.DataDir != next || loaded.DataRevision != 1 {
		t.Fatalf("settings file not saved: %+v", loaded)
	}
	// 新目录必须为空
	if _, _, err := changeDataDir(&s, settingsFile, next); err == nil {
		t.Fatal("expected error when new data dir is not empty")
	}

	usb := filepath.Join(root, "U盘")
	changed, msg, err = exportToUsb(s, usb)
	if err != nil || !changed {
		t.Fatalf("export failed: changed=%v msg=%q err=%v", changed, msg, err)
	}
	if _, err := os.Stat(filepath.Join(usb, "作业板数据", "_学习数据.json")); err != nil {
		t.Fatalf("export missing global: %v", err)
	}
	if _, err := os.Stat(filepath.Join(usb, "作业板数据", "应用设置.json")); err == nil {
		t.Fatal("export must not include app settings")
	}
}

func TestCleanUserPathBOM(t *testing.T) {
	path := `C:\\教室\\作业数据`
	got := cleanUserPath("\uFEFF  " + path + "  ")
	if got != path {
		t.Fatalf("BOM path not cleaned: %q", got)
	}
}

func TestResolveSourceDataDirWithBOM(t *testing.T) {
	root := t.TempDir()
	writeFile(t, filepath.Join(root, "作业数据", "_学习数据.json"), "{}")
	got, err := resolveSourceDataDir("\uFEFF" + root)
	if err != nil {
		t.Fatalf("BOM-prefixed source should resolve: %v", err)
	}
	if got != filepath.Join(root, "作业数据") {
		t.Fatalf("unexpected resolved path: %q", got)
	}
}

func TestMigrateWithBOMSource(t *testing.T) {
	srcRoot := t.TempDir()
	writeFile(t, filepath.Join(srcRoot, "作业数据", "_学习数据.json"), `{"config":{}}`)
	writeFile(t, filepath.Join(srcRoot, "作业数据", "音频", "a.mp3"), "audio")
	target := filepath.Join(t.TempDir(), "作业数据")
	s := defaultSettings()
	s.DataDir = target
	changed, _, err := migrateIntoCurrent(&s, filepath.Join(t.TempDir(), "应用设置.json"), "\uFEFF"+srcRoot, true)
	if err != nil || !changed {
		t.Fatalf("migration with BOM-prefixed folder should work: changed=%v err=%v", changed, err)
	}
	if _, err := os.Stat(filepath.Join(target, "_学习数据.json")); err != nil {
		t.Fatalf("data not migrated: %v", err)
	}
}
