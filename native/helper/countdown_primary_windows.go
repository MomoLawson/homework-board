//go:build windows

package main

import (
	"gioui.org/app"
	"gioui.org/io/event"
)

var (
	procGetSystemMetrics = user32.NewProc("GetSystemMetrics")
	procSetWindowPos     = user32.NewProc("SetWindowPos")
)

// 把 Gio 倒计时窗口移动到主显示器并置顶覆盖，保证多显示器环境只覆盖主屏。
func handleCountdownPlatformEvent(e event.Event) {
	view, ok := e.(app.Win32ViewEvent)
	if !ok || !view.Valid() {
		return
	}
	width, _, _ := procGetSystemMetrics.Call(0)  // SM_CXSCREEN
	height, _, _ := procGetSystemMetrics.Call(1) // SM_CYSCREEN
	if width == 0 || height == 0 {
		return
	}
	// HWND_TOPMOST = -1, SWP_SHOWWINDOW = 0x0040
	_, _, _ = procSetWindowPos.Call(view.HWND, ^uintptr(0), 0, 0, width, height, 0x0040)
}
