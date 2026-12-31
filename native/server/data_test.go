package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestAudioRange(t *testing.T) {
	old := audioRoot
	t.Cleanup(func() { audioRoot = old })
	audioRoot = t.TempDir()
	content := []byte("0123456789abcdef")
	if err := os.WriteFile(filepath.Join(audioRoot, "test.mp3"), content, 0o644); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		rangeHeader  string
		status       int
		body         string
		contentRange string
	}{
		{"bytes=0-3", http.StatusPartialContent, "0123", "bytes 0-3/16"},
		{"bytes=10-", http.StatusPartialContent, "abcdef", "bytes 10-15/16"},
		{"bytes=-3", http.StatusPartialContent, "def", "bytes 13-15/16"},
		{"", http.StatusOK, "0123456789abcdef", ""},
	} {
		req := httptest.NewRequest(http.MethodGet, "/api/audio/test.mp3", nil)
		if tc.rangeHeader != "" {
			req.Header.Set("Range", tc.rangeHeader)
		}
		rec := httptest.NewRecorder()
		handleAudioGet(rec, req)
		if rec.Code != tc.status {
			t.Fatalf("range %q: status %d want %d", tc.rangeHeader, rec.Code, tc.status)
		}
		if rec.Body.String() != tc.body {
			t.Fatalf("range %q: body %q want %q", tc.rangeHeader, rec.Body.String(), tc.body)
		}
		if got := rec.Header().Get("Content-Range"); got != tc.contentRange {
			t.Fatalf("range %q: Content-Range %q want %q", tc.rangeHeader, got, tc.contentRange)
		}
		if got := rec.Header().Get("Accept-Ranges"); got != "bytes" {
			t.Fatalf("range %q: Accept-Ranges %q", tc.rangeHeader, got)
		}
	}
}

func TestSaveAndStateConfigSecurity(t *testing.T) {
	old := dataRoot
	t.Cleanup(func() { dataRoot = old })
	dataRoot = t.TempDir()

	payload := map[string]any{
		"global": map[string]any{
			"app": "晚自习作业板", "config": map[string]any{"old": true}, "security": map[string]any{"old": true}, "prefs": map[string]any{},
		},
		"days":       map[string]any{},
		"configYaml": "app:\n  title: 测试\n",
		"security":   map[string]any{"enabled": false, "super": nil},
	}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPost, "/api/save", bytes.NewReader(body))
	rec := httptest.NewRecorder()
	handleSave(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("save status %d: %s", rec.Code, rec.Body.String())
	}
	globalRaw, err := os.ReadFile(filepath.Join(dataRoot, "_学习数据.json"))
	if err != nil {
		t.Fatal(err)
	}
	var global map[string]any
	if err := json.Unmarshal(globalRaw, &global); err != nil {
		t.Fatal(err)
	}
	if _, ok := global["config"]; ok {
		t.Fatal("global must not contain config")
	}
	if _, ok := global["security"]; ok {
		t.Fatal("global must not contain security")
	}
	yamlRaw, err := os.ReadFile(filepath.Join(dataRoot, "config.yaml"))
	if err != nil || !strings.Contains(string(yamlRaw), "title: 测试") {
		t.Fatalf("config.yaml not saved: %q %v", yamlRaw, err)
	}
	secRaw, err := os.ReadFile(filepath.Join(dataRoot, "security.key"))
	if err != nil || !strings.Contains(string(secRaw), `"enabled":false`) {
		t.Fatalf("security.key not saved: %q %v", secRaw, err)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/state?date=2026-12-31", nil)
	rec = httptest.NewRecorder()
	handleState(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("state status %d", rec.Code)
	}
	var state map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &state); err != nil {
		t.Fatal(err)
	}
	if got, _ := state["configYaml"].(string); !strings.Contains(got, "title: 测试") {
		t.Fatalf("state configYaml = %q", got)
	}
	if sec, ok := state["security"].(map[string]any); !ok || sec["enabled"] != false {
		t.Fatalf("state security = %#v", state["security"])
	}
}
