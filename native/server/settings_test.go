package main

import (
	"encoding/binary"
	"os"
	"path/filepath"
	"testing"
)

func TestBuildICOFormat(t *testing.T) {
	ico := buildICOBytes()
	if out := os.Getenv("HW_ICO_OUT"); out != "" {
		if err := os.WriteFile(out, ico, 0o644); err != nil {
			t.Fatalf("write icon: %v", err)
		}
	}
	if len(ico) < 22 {
		t.Fatalf("ICO too short: %d", len(ico))
	}
	if binary.LittleEndian.Uint16(ico[0:]) != 0 || binary.LittleEndian.Uint16(ico[2:]) != 1 {
		t.Fatal("bad ICO header")
	}
	if binary.LittleEndian.Uint16(ico[4:]) != 1 {
		t.Fatal("ICO must contain exactly one image")
	}
	// ICO 目录项用 0 表示 256 像素。
	if ico[6] != 0 || ico[7] != 0 {
		t.Fatalf("unexpected icon dimensions bytes: %dx%d (expected 256x256)", ico[6], ico[7])
	}
	if binary.LittleEndian.Uint16(ico[12:]) != 32 {
		t.Fatal("icon must be 32-bit")
	}
	offset := binary.LittleEndian.Uint32(ico[18:])
	size := binary.LittleEndian.Uint32(ico[14:])
	if int(offset)+int(size) != len(ico) {
		t.Fatalf("ICO image bounds mismatch: offset=%d size=%d total=%d", offset, size, len(ico))
	}
}

func TestSettingsRoundTrip(t *testing.T) {
	path := filepath.Join(t.TempDir(), uiSettingsFileName)
	want := uiSettings{AutoStart: true, SilentStart: true, StartMinimized: true, MinimizeOnClose: false, OpenBrowser: false}
	if err := want.save(path); err != nil {
		t.Fatalf("save: %v", err)
	}
	got := loadUISettings(path)
	if got != want {
		t.Fatalf("roundtrip mismatch: got %+v want %+v", got, want)
	}
}

func TestSettingsDefaults(t *testing.T) {
	got := loadUISettings(filepath.Join(t.TempDir(), "missing.json"))
	if got != defaultUISettings() {
		t.Fatalf("missing file should return defaults: %+v", got)
	}
	if !got.OpenBrowser || !got.MinimizeOnClose || got.SilentStart || got.AutoStart {
		t.Fatalf("unexpected defaults: %+v", got)
	}
}
