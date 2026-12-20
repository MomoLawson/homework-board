//go:build windows

package main

import (
	"errors"

	"golang.org/x/sys/windows/registry"
)

const autoStartValueName = "HomeworkBoardServer"

// applyAutoStart 写入/删除当前用户的开机启动项（HKCU Run），不需要管理员权限。
func applyAutoStart(enabled bool, exePath string) error {
	key, _, err := registry.CreateKey(registry.CURRENT_USER, `Software\Microsoft\Windows\CurrentVersion\Run`, registry.SET_VALUE)
	if err != nil {
		return err
	}
	defer key.Close()
	if enabled {
		return key.SetStringValue(autoStartValueName, `"`+exePath+`"`)
	}
	if err := key.DeleteValue(autoStartValueName); err != nil && !errors.Is(err, registry.ErrNotExist) {
		return err
	}
	return nil
}

func autoStartSupported() bool { return true }
