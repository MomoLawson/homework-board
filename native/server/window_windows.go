//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

func findMainWindow() uintptr {
	user32 := syscall.NewLazyDLL("user32.dll")
	findWindow := user32.NewProc("FindWindowW")
	title, err := syscall.UTF16PtrFromString(uiWindowTitle)
	if err != nil {
		return 0
	}
	hwnd, _, _ := findWindow.Call(0, uintptr(unsafe.Pointer(title)))
	return hwnd
}

func hideMainWindow() bool {
	hwnd := findMainWindow()
	if hwnd == 0 {
		return false
	}
	user32 := syscall.NewLazyDLL("user32.dll")
	showWindow := user32.NewProc("ShowWindow")
	const swHide = 0
	showWindow.Call(hwnd, swHide)
	return true
}

func showMainWindow() bool {
	hwnd := findMainWindow()
	if hwnd == 0 {
		return false
	}
	user32 := syscall.NewLazyDLL("user32.dll")
	showWindow := user32.NewProc("ShowWindow")
	setForegroundWindow := user32.NewProc("SetForegroundWindow")
	const swShow = 5
	const swRestore = 9
	showWindow.Call(hwnd, swRestore)
	showWindow.Call(hwnd, swShow)
	setForegroundWindow.Call(hwnd)
	return true
}
