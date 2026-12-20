//go:build !windows

package main

func traySupported() bool { return false }

func runTrayLoop(ui *controlUI) {}

func stopTray() {}
