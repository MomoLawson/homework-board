//go:build !windows

package main

import "errors"

func applyAutoStart(enabled bool, exePath string) error {
	return errors.New("开机自启动仅支持 Windows")
}

func autoStartSupported() bool { return false }
