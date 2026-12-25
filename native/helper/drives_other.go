//go:build !windows

package main

import "fmt"

type DriveInfo struct {
	Root      string
	Label     string
	FreeBytes uint64
}

func listRemovableDrives() []DriveInfo { return nil }

func humanBytes(n uint64) string {
	return fmt.Sprintf("%d", n)
}
