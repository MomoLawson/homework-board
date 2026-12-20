//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

func showMessageBox(title, text string) {
	user32 := syscall.NewLazyDLL("user32.dll")
	proc := user32.NewProc("MessageBoxW")
	titlePtr, _ := syscall.UTF16PtrFromString(title)
	textPtr, _ := syscall.UTF16PtrFromString(text)
	if titlePtr == nil || textPtr == nil {
		return
	}
	const mbOK = 0x00000000
	const mbIconError = 0x00000010
	const mbSetForeground = 0x00010000
	proc.Call(0, uintptr(unsafe.Pointer(textPtr)), uintptr(unsafe.Pointer(titlePtr)), uintptr(mbOK|mbIconError|mbSetForeground))
}
