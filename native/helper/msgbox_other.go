//go:build !windows

package main

import "fmt"

func confirmMessage(title, text string) bool {
	fmt.Println("[确认]", title, text)
	return false
}

func infoMessage(title, text string) {
	fmt.Println("[提示]", title, text)
}

func escapePressed() bool { return false }
