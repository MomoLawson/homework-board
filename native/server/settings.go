package main

import (
	"encoding/json"
	"os"
)

const uiSettingsFileName = "作业板服务器设置.json"

type uiSettings struct {
	AutoStart       bool `json:"autoStart"`
	SilentStart     bool `json:"silentStart"`
	StartMinimized  bool `json:"startMinimized"`
	MinimizeOnClose bool `json:"minimizeOnClose"`
	OpenBrowser     bool `json:"openBrowser"`
}

func defaultUISettings() uiSettings {
	return uiSettings{
		AutoStart:       false,
		SilentStart:     false,
		StartMinimized:  false,
		MinimizeOnClose: true,
		OpenBrowser:     true,
	}
}

func loadUISettings(path string) uiSettings {
	settings := defaultUISettings()
	data, err := os.ReadFile(path)
	if err != nil || len(data) == 0 {
		return settings
	}
	_ = json.Unmarshal(data, &settings)
	return settings
}

func (s uiSettings) save(path string) error {
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return err
	}
	data = append(data, '\n')
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	if err := os.Rename(tmp, path); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}
