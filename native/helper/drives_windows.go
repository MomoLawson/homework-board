//go:build windows

package main

import (
	"fmt"
	"unsafe"

	"golang.org/x/sys/windows"
)

type DriveInfo struct {
	Root      string
	Label     string
	FreeBytes uint64
}

var (
	kernel32                 = windows.NewLazySystemDLL("kernel32.dll")
	procGetLogicalDrives     = kernel32.NewProc("GetLogicalDrives")
	procGetDriveTypeW        = kernel32.NewProc("GetDriveTypeW")
	procGetVolumeInformation = kernel32.NewProc("GetVolumeInformationW")
	procGetDiskFreeSpaceEx   = kernel32.NewProc("GetDiskFreeSpaceExW")
)

// listRemovableDrives 枚举所有可移动磁盘（U 盘），包含盘符、卷标与可用空间。
func listRemovableDrives() []DriveInfo {
	out := []DriveInfo{}
	mask, _, _ := procGetLogicalDrives.Call()
	if mask == 0 {
		return out
	}
	for i := 0; i < 26; i++ {
		if mask&(1<<uint(i)) == 0 {
			continue
		}
		root := string(rune('A'+i)) + ":\\"
		rootPtr, err := windows.UTF16PtrFromString(root)
		if err != nil {
			continue
		}
		typ, _, _ := procGetDriveTypeW.Call(uintptr(unsafe.Pointer(rootPtr)))
		if typ != 2 { // DRIVE_REMOVABLE
			continue
		}
		labelBuf := make([]uint16, 261)
		_, _, _ = procGetVolumeInformation.Call(
			uintptr(unsafe.Pointer(rootPtr)),
			uintptr(unsafe.Pointer(&labelBuf[0])),
			uintptr(len(labelBuf)),
			0, 0, 0, 0, 0,
		)
		label := windows.UTF16ToString(labelBuf)
		var free uint64
		_, _, _ = procGetDiskFreeSpaceEx.Call(
			uintptr(unsafe.Pointer(rootPtr)),
			uintptr(unsafe.Pointer(&free)),
			0, 0,
		)
		out = append(out, DriveInfo{Root: root, Label: label, FreeBytes: free})
	}
	return out
}

func drivesNeedAdmin() bool { return false }

func humanBytes(n uint64) string {
	const gb = 1024 * 1024 * 1024
	if n >= gb {
		return fmt.Sprintf("%.1f GB", float64(n)/float64(gb))
	}
	return fmt.Sprintf("%.0f MB", float64(n)/(1024*1024))
}
