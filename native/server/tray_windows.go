//go:build windows

package main

import (
	"sync"

	"github.com/energye/systray"
)

var trayStopOnce sync.Once

func traySupported() bool { return true }

// runTrayLoop 在主 goroutine 上运行 systray 的 Windows 消息循环。
func runTrayLoop(ui *controlUI) {
	systray.Run(func() {
		systray.SetIcon(buildICOBytes())
		systray.SetTooltip("作业板服务器")
		systray.SetOnClick(func(menu systray.IMenu) { ui.showWindow() })
		systray.SetOnDClick(func(menu systray.IMenu) { ui.showWindow() })

		mShow := systray.AddMenuItem("显示控制台", "显示作业板服务器控制台")
		mBoard := systray.AddMenuItem("打开作业板", "在浏览器中打开作业板")
		mFolder := systray.AddMenuItem("打开数据文件夹", "打开作业数据文件夹")
		systray.AddSeparator()
		mQuit := systray.AddMenuItem("退出服务器", "关闭本地服务并退出")
		mShow.Click(func() { ui.showWindow() })
		mBoard.Click(func() { openBrowser(ui.info.url) })
		mFolder.Click(func() { openFolder(ui.info.dataRoot) })
		mQuit.Click(func() { ui.quit() })
		ui.markTrayReady()
	}, func() {})
}

func stopTray() {
	trayStopOnce.Do(func() { systray.Quit() })
}
