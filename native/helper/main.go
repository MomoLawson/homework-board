package main

import (
	"flag"
	"fmt"
	"os"
)

func main() {
	settingsPath := flag.String("settings", "", "应用设置 JSON 路径")
	appExe := flag.String("app-exe", "", "作业板主程序路径（用于预览）")
	firstRun := flag.Bool("first-run", false, "首次启动引导")
	countdown := flag.Int("countdown", 0, "独立倒计时秒数")
	preview := flag.Bool("preview", false, "只预览倒计时，不执行关机")
	readyFile := flag.String("ready-file", "", "倒计时窗口就绪标记文件")
	flag.Parse()

	path := *settingsPath
	if path == "" {
		path = defaultSettingsPath()
	}
	if *countdown > 0 {
		runCountdown(*countdown, *preview, *readyFile)
		return
	}
	settings := loadSettings(path)
	if *firstRun && settings.FirstRunCompleted {
		// 已完成的设置不再重复打扰。
		os.Exit(0)
	}
	runSettingsUI(path, *appExe, *firstRun, settings)
}

func fatalf(format string, args ...any) {
	fmt.Fprintf(os.Stderr, format+"\n", args...)
	os.Exit(1)
}
