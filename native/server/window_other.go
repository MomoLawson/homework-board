//go:build !windows

package main

func hideMainWindow() bool { return false }

func showMainWindow() bool { return false }
