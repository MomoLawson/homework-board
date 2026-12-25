//go:build windows

package main

import (
	"unsafe"

	"golang.org/x/sys/windows"
)

var (
	user32          = windows.NewLazySystemDLL("user32.dll")
	procMessageBoxW = user32.NewProc("MessageBoxW")
	procGetAsyncKey = user32.NewProc("GetAsyncKeyState")
)

func messageBox(title, text string, flags uint) int {
	titlePtr, _ := windows.UTF16PtrFromString(title)
	textPtr, _ := windows.UTF16PtrFromString(text)
	r, _, _ := procMessageBoxW.Call(0, uintptr(unsafe.Pointer(textPtr)), uintptr(unsafe.Pointer(titlePtr)), uintptr(flags))
	return int(r)
}

func confirmMessage(title, text string) bool {
	// MB_YESNO | MB_ICONQUESTION | MB_DEFBUTTON2
	return messageBox(title, text, 0x4|0x20|0x100) == 6
}

func infoMessage(title, text string) {
	// MB_OK | MB_ICONINFORMATION
	messageBox(title, text, 0x0|0x40)
}

func escapePressed() bool {
	r, _, _ := procGetAsyncKey.Call(0x1b)
	return uint16(r)&0x8000 != 0
}
