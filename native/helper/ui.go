package main

import (
	"fmt"
	"image/color"

	"os"
	"os/exec"
	"strconv"
	"strings"
	"sync"
	"time"

	"gioui.org/app"

	"gioui.org/layout"
	"gioui.org/op"
	"gioui.org/op/paint"
	"gioui.org/text"
	"gioui.org/unit"
	"gioui.org/widget"
	"gioui.org/widget/material"
)

type settingsUI struct {
	firstRun     bool
	settingsPath string
	appExe       string
	window       *app.Window
	th           *material.Theme

	settings AppSettings
	step     int

	list widget.List

	autoStart      widget.Bool
	silentStart    widget.Bool
	startMinimized widget.Bool
	minimizeClose  widget.Bool
	openBrowser    widget.Bool
	autoShutdown   widget.Bool
	renderer       widget.Enum

	shutdownTime    widget.Editor
	shutdownSeconds widget.Editor

	saveBtn          widget.Clickable
	closeBtn         widget.Clickable
	nextBtn          widget.Clickable
	backBtn          widget.Clickable
	skipBtn          widget.Clickable
	previewBoard     widget.Clickable
	previewElectron  widget.Clickable
	previewGio       widget.Clickable
	migrateFolderBtn widget.Clickable
	changeDirBtn     widget.Clickable
	exportFolderBtn  widget.Clickable
	refreshBtn       widget.Clickable

	backupPaths  []string
	backupClicks map[string]*widget.Clickable
	drives       []DriveInfo
	driveClicks  map[string]*widget.Clickable

	mu         sync.Mutex
	busy       bool
	status     string
	errorText  string
	restarting bool
}

var (
	uiBg      = color.NRGBA{R: 9, G: 9, B: 11, A: 255}
	uiPanel   = color.NRGBA{R: 24, G: 24, B: 27, A: 255}
	uiCard    = color.NRGBA{R: 31, G: 31, B: 36, A: 255}
	uiText    = color.NRGBA{R: 242, G: 240, B: 245, A: 255}
	uiMuted   = color.NRGBA{R: 160, G: 160, B: 170, A: 255}
	uiAccent  = color.NRGBA{R: 232, G: 166, B: 107, A: 255}
	uiAccent2 = color.NRGBA{R: 191, G: 90, B: 242, A: 255}
	uiOK      = color.NRGBA{R: 98, G: 211, B: 176, A: 255}
	uiError   = color.NRGBA{R: 255, G: 107, B: 107, A: 255}
)

func newSettingsUI(settingsPath, appExe string, firstRun bool, settings AppSettings) *settingsUI {
	ui := &settingsUI{
		firstRun:     firstRun,
		settingsPath: settingsPath,
		appExe:       appExe,
		settings:     settings,
		th:           material.NewTheme(),
		backupClicks: map[string]*widget.Clickable{},
		driveClicks:  map[string]*widget.Clickable{},
	}
	ui.th.Shaper = text.NewShaper()
	ui.syncWidgetsFromSettings()
	ui.refreshDevices()
	ui.renderer.Value = settings.CountdownRenderer
	return ui
}

func (ui *settingsUI) syncWidgetsFromSettings() {
	s := ui.settings
	ui.autoStart.Value = s.AutoStart
	ui.silentStart.Value = s.SilentStart
	ui.startMinimized.Value = s.StartMinimized
	ui.minimizeClose.Value = s.MinimizeOnClose
	ui.openBrowser.Value = s.OpenBrowser
	ui.autoShutdown.Value = s.AutoShutdownEnabled
	ui.renderer.Value = s.CountdownRenderer
	ui.shutdownTime.SingleLine = true
	ui.shutdownTime.SetText(s.AutoShutdownTime)
	ui.shutdownSeconds.SingleLine = true
	ui.shutdownSeconds.SetText(strconv.Itoa(s.AutoShutdownSeconds))
}

func (ui *settingsUI) refreshDevices() {
	ui.backupPaths = detectUsbBackups()
	for _, path := range ui.backupPaths {
		if _, ok := ui.backupClicks[path]; !ok {
			ui.backupClicks[path] = new(widget.Clickable)
		}
	}
	ui.drives = listRemovableDrives()
	for _, drive := range ui.drives {
		if _, ok := ui.driveClicks[drive.Root]; !ok {
			ui.driveClicks[drive.Root] = new(widget.Clickable)
		}
	}
}

func (ui *settingsUI) setStatus(status string) {
	ui.mu.Lock()
	ui.status = status
	ui.errorText = ""
	ui.mu.Unlock()
	if ui.window != nil {
		ui.window.Invalidate()
	}
}

func (ui *settingsUI) setError(message string) {
	ui.mu.Lock()
	ui.status = ""
	ui.errorText = message
	ui.mu.Unlock()
	if ui.window != nil {
		ui.window.Invalidate()
	}
}

func (ui *settingsUI) currentStatus() (bool, string, string) {
	ui.mu.Lock()
	defer ui.mu.Unlock()
	return ui.busy, ui.status, ui.errorText
}

func (ui *settingsUI) collectSettings() (AppSettings, error) {
	s := ui.settings
	s.AutoStart = ui.autoStart.Value
	s.SilentStart = ui.silentStart.Value
	s.StartMinimized = ui.startMinimized.Value
	s.MinimizeOnClose = ui.minimizeClose.Value
	s.OpenBrowser = ui.openBrowser.Value
	s.AutoShutdownEnabled = ui.autoShutdown.Value
	clock := strings.TrimSpace(ui.shutdownTime.Text())
	if !validClock(clock) {
		return s, fmt.Errorf("关机时间格式应为 HH:MM（例如 22:00）")
	}
	seconds, err := strconv.Atoi(strings.TrimSpace(ui.shutdownSeconds.Text()))
	if err != nil || seconds < 5 || seconds > 600 {
		return s, fmt.Errorf("倒计时秒数应为 5–600 的整数")
	}
	s.AutoShutdownTime = clock
	s.AutoShutdownSeconds = seconds
	s.CountdownRenderer = ui.renderer.Value
	if s.CountdownRenderer != "electron" {
		s.CountdownRenderer = "gio"
	}
	normalizeSettings(&s)
	return s, nil
}

func (ui *settingsUI) saveCurrent(markCompleted bool) error {
	s, err := ui.collectSettings()
	if err != nil {
		return err
	}
	if markCompleted {
		s.FirstRunCompleted = true
	}
	if err := saveSettings(ui.settingsPath, s); err != nil {
		return err
	}
	ui.settings = s
	return nil
}

func (ui *settingsUI) restartIfNeeded() {
	ui.mu.Lock()
	restarting := ui.restarting
	ui.mu.Unlock()
	if restarting && !ui.firstRun {
		time.Sleep(1100 * time.Millisecond)
		os.Exit(0)
	}
}

func (ui *settingsUI) startDataOp(kind, arg string) {
	ui.mu.Lock()
	if ui.busy {
		ui.mu.Unlock()
		return
	}
	ui.mu.Unlock()
	s, err := ui.collectSettings()
	if err != nil {
		ui.setError(err.Error())
		return
	}
	if !ui.firstRun {
		if err := saveSettings(ui.settingsPath, s); err != nil {
			ui.setError("保存设置失败：" + err.Error())
			return
		}
		ui.settings = s
	}
	ui.mu.Lock()
	ui.busy = true
	ui.status = "正在处理，请稍候…"
	ui.errorText = ""
	ui.mu.Unlock()
	if ui.window != nil {
		ui.window.Invalidate()
	}
	go func() {
		changed := false
		msg := ""
		var opErr error
		restart := false
		switch kind {
		case "migrateFolder":
			path, chooseErr := chooseFolder("选择旧作业板文件夹（或其中的作业数据文件夹）", "")
			if chooseErr != nil {
				opErr = chooseErr
			} else if strings.TrimSpace(path) == "" {
				msg = "已取消。"
			} else {
				changed, msg, opErr = migrateIntoCurrent(&s, ui.settingsPath, path, ui.firstRun)
				restart = changed && !ui.firstRun
			}
		case "migratePath":
			changed, msg, opErr = migrateIntoCurrent(&s, ui.settingsPath, arg, ui.firstRun)
			restart = changed && !ui.firstRun
		case "changeDataDir":
			path, chooseErr := chooseFolder("选择新的数据目录（必须是空文件夹）", s.DataDir)
			if chooseErr != nil {
				opErr = chooseErr
			} else if strings.TrimSpace(path) == "" {
				msg = "已取消。"
			} else {
				changed, msg, opErr = changeDataDir(&s, ui.settingsPath, path)
				restart = changed
			}
		case "exportFolder":
			root, chooseErr := chooseFolder("选择 U 盘或任意文件夹", "")
			if chooseErr != nil {
				opErr = chooseErr
			} else if strings.TrimSpace(root) == "" {
				msg = "已取消。"
			} else {
				changed, msg, opErr = exportToUsb(s, root)
			}
		case "exportDrive":
			changed, msg, opErr = exportToUsb(s, arg)
		}
		ui.mu.Lock()
		ui.busy = false
		ui.errorText = ""
		ui.status = ""
		if opErr != nil {
			ui.errorText = opErr.Error()
		} else {
			ui.status = msg
		}
		if changed {
			ui.settings = s
		}
		if restart {
			ui.restarting = true
		}
		ui.mu.Unlock()
		if ui.window != nil {
			ui.window.Invalidate()
		}
		if restart {
			// 让界面短暂显示结果，然后退出；Electron 会在辅助工具退出后自动重启。
			time.Sleep(1100 * time.Millisecond)
			os.Exit(0)
		}
	}()
}

func (ui *settingsUI) spawnPreview(mode string) {
	if err := ui.saveCurrent(false); err != nil {
		ui.setError(err.Error())
		return
	}
	if strings.TrimSpace(ui.appExe) == "" {
		ui.setError("找不到作业板主程序路径，无法打开预览")
		return
	}
	cmd := exec.Command(ui.appExe, "--preview-countdown="+mode)
	if err := cmd.Start(); err != nil {
		ui.setError("无法打开预览：" + err.Error())
		return
	}
	go func() { _ = cmd.Wait() }()
	ui.setStatus("已打开预览窗口")
}

func (ui *settingsUI) exitSaving() {
	if !ui.firstRun {
		if err := ui.saveCurrent(false); err != nil {
			ui.setError(err.Error())
			return
		}
	}
	os.Exit(0)
}

func (ui *settingsUI) processClicks(gtx layout.Context) {
	if ui.autoStart.Update(gtx) {
	}
	if ui.silentStart.Update(gtx) {
	}
	if ui.startMinimized.Update(gtx) {
	}
	if ui.minimizeClose.Update(gtx) {
	}
	if ui.openBrowser.Update(gtx) {
	}
	if ui.autoShutdown.Update(gtx) {
	}
	if ui.refreshBtn.Clicked(gtx) {
		ui.refreshDevices()
		ui.setStatus("已重新检测 U 盘与备份")
	}
	if ui.saveBtn.Clicked(gtx) {
		if err := ui.saveCurrent(false); err != nil {
			ui.setError(err.Error())
		} else {
			ui.setStatus("设置已保存")
		}
	}
	if ui.closeBtn.Clicked(gtx) {
		ui.exitSaving()
		return
	}
	if ui.migrateFolderBtn.Clicked(gtx) {
		ui.startDataOp("migrateFolder", "")
	}
	if ui.changeDirBtn.Clicked(gtx) {
		ui.startDataOp("changeDataDir", "")
	}
	if ui.exportFolderBtn.Clicked(gtx) {
		ui.startDataOp("exportFolder", "")
	}
	for path, click := range ui.backupClicks {
		if click.Clicked(gtx) {
			ui.startDataOp("migratePath", path)
		}
	}
	for root, click := range ui.driveClicks {
		if click.Clicked(gtx) {
			ui.startDataOp("exportDrive", root)
		}
	}
	if ui.previewBoard.Clicked(gtx) {
		ui.spawnPreview("board")
	}
	if ui.previewElectron.Clicked(gtx) {
		ui.spawnPreview("electron")
	}
	if ui.previewGio.Clicked(gtx) {
		ui.spawnPreview("gio")
	}
	if ui.firstRun {
		busy, _, _ := ui.currentStatus()
		if ui.backBtn.Clicked(gtx) && !busy && ui.step > 0 {
			ui.step--
		}
		if ui.skipBtn.Clicked(gtx) && !busy && ui.step < 4 {
			ui.syncWidgetsFromSettings()
			ui.step++
			if ui.step == 1 {
				ui.refreshDevices()
			}
		}
		if ui.nextBtn.Clicked(gtx) && !busy {
			if ui.step < 4 {
				if err := ui.saveCurrent(false); err != nil {
					ui.setError(err.Error())
				} else {
					ui.step++
					if ui.step == 1 {
						ui.refreshDevices()
					}
				}
			} else {
				if err := ui.saveCurrent(true); err != nil {
					ui.setError(err.Error())
				} else {
					os.Exit(0)
				}
			}
		}
	}
}

func (ui *settingsUI) layout(gtx layout.Context) layout.Dimensions {
	ui.processClicks(gtx)
	paint.Fill(gtx.Ops, uiBg)
	return layout.UniformInset(unit.Dp(0)).Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(ui.header),
			layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Left: unit.Dp(30), Right: unit.Dp(30)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return material.List(ui.th, &ui.list).Layout(gtx, 1, func(gtx layout.Context, _ int) layout.Dimensions {
						return layout.UniformInset(unit.Dp(14)).Layout(gtx, ui.content)
					})
				})
			}),
			layout.Rigid(ui.footer),
		)
	})
}

func (ui *settingsUI) header(gtx layout.Context) layout.Dimensions {
	title := "作业板 · 应用设置"
	subtitle := "这些设置作用于 Electron 桌面版。更改即时保存到应用设置文件。"
	if ui.firstRun {
		title = "作业板 · 首次设置"
		subtitle = fmt.Sprintf("欢迎使用作业板。第 %d / 5 步，可以跳过任意步骤，之后都可在应用设置中修改。", ui.step+1)
	}
	return layout.Inset{Top: unit.Dp(24), Bottom: unit.Dp(16), Left: unit.Dp(32), Right: unit.Dp(32)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				l := material.H5(ui.th, title)
				l.Color = uiText
				return l.Layout(gtx)
			}),
			layout.Rigid(layout.Spacer{Height: unit.Dp(6)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				l := material.Body2(ui.th, subtitle)
				l.Color = uiMuted
				return l.Layout(gtx)
			}),
		)
	})
}

func (ui *settingsUI) sectionTitle(gtx layout.Context, textValue string) layout.Dimensions {
	return layout.Inset{Top: unit.Dp(16), Bottom: unit.Dp(6)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		l := material.Body1(ui.th, textValue)
		l.Color = uiAccent
		return l.Layout(gtx)
	})
}

func (ui *settingsUI) hint(gtx layout.Context, textValue string) layout.Dimensions {
	l := material.Body2(ui.th, textValue)
	l.Color = uiMuted
	return l.Layout(gtx)
}

func (ui *settingsUI) switchRow(gtx layout.Context, label, hintText string, b *widget.Bool) layout.Dimensions {
	return layout.Inset{Top: unit.Dp(4), Bottom: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
					layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
						l := material.Body1(ui.th, label)
						l.Color = uiText
						return l.Layout(gtx)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return material.Switch(ui.th, b, "").Layout(gtx)
					}),
				)
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				if hintText == "" {
					return layout.Dimensions{}
				}
				return layout.Inset{Top: unit.Dp(2)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return ui.hint(gtx, hintText)
				})
			}),
		)
	})
}

func (ui *settingsUI) editorRow(gtx layout.Context, label, hintText string, ed *widget.Editor) layout.Dimensions {
	return layout.Inset{Top: unit.Dp(4), Bottom: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				l := material.Body1(ui.th, label)
				l.Color = uiText
				return l.Layout(gtx)
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return material.Editor(ui.th, ed, hintText).Layout(gtx)
			}),
		)
	})
}

func (ui *settingsUI) button(gtx layout.Context, click *widget.Clickable, label string) layout.Dimensions {
	return layout.Inset{Top: unit.Dp(3), Bottom: unit.Dp(3), Right: unit.Dp(8)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return material.Button(ui.th, click, label).Layout(gtx)
	})
}

func (ui *settingsUI) startupSection(gtx layout.Context) layout.Dimensions {
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.sectionTitle(gtx, "启动与托盘") }),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "开机自启", "登录 Windows 后自动启动作业板（写入当前用户的启动项）。", &ui.autoStart)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "开机自启时静默进入托盘", "关闭此项后，开机自启会像手动启动一样按“启动后自动打开作业板”执行。", &ui.silentStart)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "启动后最小化到托盘", "任何方式启动时都不自动打开作业板窗口。", &ui.startMinimized)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "关闭窗口时最小化到托盘", "关闭此项后，点作业板窗口的关闭按钮会退出整个应用。", &ui.minimizeClose)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "启动后自动打开作业板", "手动启动，或关闭“静默进入托盘”后的开机自启，会显示作业板窗口。", &ui.openBrowser)
		}),
	)
}

func (ui *settingsUI) shutdownSection(gtx layout.Context, withPreview bool) layout.Dimensions {
	children := []layout.FlexChild{
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.sectionTitle(gtx, "自动关机") }),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.switchRow(gtx, "启用每日自动关机", "每天到点开始倒计时，结束后执行强制关机；取消后当天不再自动关机。", &ui.autoShutdown)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.editorRow(gtx, "关机时间（HH:MM，24 小时制）", "22:00", &ui.shutdownTime)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.editorRow(gtx, "倒计时秒数（5–600）", "60", &ui.shutdownSeconds)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(6), Bottom: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						l := material.Body1(ui.th, "独立倒计时窗口的渲染器")
						l.Color = uiText
						return l.Layout(gtx)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return material.RadioButton(ui.th, &ui.renderer, "gio", "Gio（默认）").Layout(gtx)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return material.RadioButton(ui.th, &ui.renderer, "electron", "Electron").Layout(gtx)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.hint(gtx, "作业板窗口聚焦且处于 HTML 全屏时，始终使用板内倒计时。")
					}),
				)
			})
		}),
	}
	if withPreview {
		children = append(children,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Top: unit.Dp(8), Bottom: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							l := material.Body1(ui.th, "预览倒计时（不执行关机）")
							l.Color = uiText
							return l.Layout(gtx)
						}),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return layout.Flex{Axis: layout.Horizontal}.Layout(gtx,
								layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.button(gtx, &ui.previewBoard, "作业板内") }),
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.button(gtx, &ui.previewElectron, "Electron 独立")
								}),
								layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.button(gtx, &ui.previewGio, "Gio 独立") }),
							)
						}),
					)
				})
			}),
		)
	}
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
}

func (ui *settingsUI) dataSection(gtx layout.Context, firstRun bool) layout.Dimensions {
	children := []layout.FlexChild{
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.sectionTitle(gtx, "作业数据") }),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.hint(gtx, "当前数据目录：")
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			l := material.Body2(ui.th, ui.settings.DataDir)
			l.Color = uiText
			return l.Layout(gtx)
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(8), Bottom: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.hint(gtx, "只迁移/恢复 作业数据，不会改动旧文件；数据目录已有内容时会先确认并自动备份。")
			})
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.button(gtx, &ui.migrateFolderBtn, "迁移 / 恢复旧数据…")
						}),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.button(gtx, &ui.refreshBtn, "重新检测 U 盘")
						}),
					)
				}),
			)
		}),
	}
	for _, path := range ui.backupPaths {
		pathCopy := path
		click := ui.backupClicks[path]
		children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			if click == nil {
				return layout.Dimensions{}
			}
			l := material.Button(ui.th, click, "使用 U 盘备份："+pathCopy)
			l.Background = uiAccent
			l.Color = uiBg
			return layout.Inset{Top: unit.Dp(3), Bottom: unit.Dp(3)}.Layout(gtx, l.Layout)
		}))
	}
	if len(ui.backupPaths) == 0 {
		children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.hint(gtx, "未检测到 U 盘备份（U 盘根目录的 作业板数据 文件夹）。")
		}))
	}
	if !firstRun {
		children = append(children,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.button(gtx, &ui.changeDirBtn, "更改数据目录…")
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Top: unit.Dp(8)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return ui.sectionTitle(gtx, "导出到 U 盘")
				})
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.hint(gtx, "目标固定为 <U 盘>\\作业板数据，只导出作业数据，不导出应用设置；已有同名备份时会确认后替换。")
			}),
		)
		for _, drive := range ui.drives {
			driveCopy := drive
			click := ui.driveClicks[drive.Root]
			children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				if click == nil {
					return layout.Dimensions{}
				}
				label := fmt.Sprintf("导出到 %s", strings.TrimRight(driveCopy.Root, "\\"))
				if driveCopy.Label != "" {
					label += "（" + driveCopy.Label + "）"
				}
				label += " · 可用 " + humanBytes(driveCopy.FreeBytes)
				l := material.Button(ui.th, click, label)
				l.Background = uiAccent2
				l.Color = uiText
				return layout.Inset{Top: unit.Dp(3), Bottom: unit.Dp(3)}.Layout(gtx, l.Layout)
			}))
		}
		if len(ui.drives) == 0 {
			children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.hint(gtx, "未检测到可移动磁盘。可手动选择任意文件夹导出。")
			}))
		}
		children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.button(gtx, &ui.exportFolderBtn, "选择任意文件夹导出…")
		}))
	}
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
}

func (ui *settingsUI) statusSection(gtx layout.Context) layout.Dimensions {
	busy, status, errText := ui.currentStatus()
	children := []layout.FlexChild{}
	if busy {
		l := material.Body2(ui.th, status)
		l.Color = uiAccent
		children = append(children, layout.Rigid(l.Layout))
	} else if errText != "" {
		l := material.Body2(ui.th, "错误："+errText)
		l.Color = uiError
		children = append(children, layout.Rigid(l.Layout))
	} else if status != "" {
		l := material.Body2(ui.th, status)
		l.Color = uiOK
		children = append(children, layout.Rigid(l.Layout))
	}
	if len(children) == 0 {
		return layout.Dimensions{}
	}
	return layout.Inset{Top: unit.Dp(14), Bottom: unit.Dp(6)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
	})
}

func (ui *settingsUI) content(gtx layout.Context) layout.Dimensions {
	if ui.firstRun {
		return ui.firstRunContent(gtx)
	}
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(ui.startupSection),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(16)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.shutdownSection(gtx, true)
			})
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(16)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.dataSection(gtx, false)
			})
		}),
		layout.Rigid(ui.statusSection),
	)
}

func (ui *settingsUI) firstRunContent(gtx layout.Context) layout.Dimensions {
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.firstRunStepContent(gtx) }),
		layout.Rigid(ui.statusSection),
	)
}

func (ui *settingsUI) firstRunStepContent(gtx layout.Context) layout.Dimensions {
	switch ui.step {
	case 0:
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				l := material.H5(ui.th, "欢迎使用作业板")
				l.Color = uiText
				return l.Layout(gtx)
			}),
			layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.hint(gtx, "作业板现在使用 Electron 桌面应用运行，不再需要每次启动本地服务器。数据默认放在 %APPDATA%\\作业板\\作业数据，可在之后的应用设置里修改或迁移。\n\n接下来会设置：旧数据迁移（可选）、开机自启与托盘、自动关机（默认关闭）。每一步都可以跳过，之后可随时在托盘右键 →「应用设置」中修改。")
			}),
		)
	case 1:
		return ui.dataSection(gtx, true)
	case 2:
		return ui.startupSection(gtx)
	case 3:
		return ui.shutdownSection(gtx, false)
	default:
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				l := material.H5(ui.th, "设置完成")
				l.Color = uiText
				return l.Layout(gtx)
			}),
			layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.hint(gtx, "点击「完成」后，作业板会自动保存这些设置并进入主界面。之后右键托盘图标可以打开「应用设置」和「作业板设置」。较旧的 ClassIsland 课表、作业数据和听力音频可通过「迁移 / 恢复旧数据」导入。")
			}),
		)
	}
}

func (ui *settingsUI) footer(gtx layout.Context) layout.Dimensions {
	busy, _, _ := ui.currentStatus()
	return layout.Inset{Top: unit.Dp(10), Bottom: unit.Dp(18), Left: unit.Dp(30), Right: unit.Dp(30)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
			layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
				if busy {
					l := material.Caption(ui.th, "正在处理数据，请稍候…")
					l.Color = uiMuted
					return l.Layout(gtx)
				}
				return layout.Dimensions{}
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				if ui.firstRun {
					return layout.Flex{Axis: layout.Horizontal}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							back := material.Button(ui.th, &ui.backBtn, "上一步")
							if ui.step == 0 {
								back.Background = uiPanel
								back.Color = uiMuted
							}
							return back.Layout(gtx)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							if ui.step >= 4 {
								return layout.Dimensions{}
							}
							skip := material.Button(ui.th, &ui.skipBtn, "跳过")
							skip.Background = uiPanel
							skip.Color = uiText
							return skip.Layout(gtx)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							label := "下一步"
							if ui.step == 4 {
								label = "完成"
							}
							next := material.Button(ui.th, &ui.nextBtn, label)
							next.Background = uiAccent
							next.Color = uiBg
							return next.Layout(gtx)
						}),
					)
				}
				return layout.Flex{Axis: layout.Horizontal}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						save := material.Button(ui.th, &ui.saveBtn, "保存设置")
						save.Background = uiAccent
						save.Color = uiBg
						return save.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						close := material.Button(ui.th, &ui.closeBtn, "关闭")
						close.Background = uiPanel
						close.Color = uiText
						return close.Layout(gtx)
					}),
				)
			}),
		)
	})
}

func runSettingsUI(settingsPath, appExe string, firstRun bool, settings AppSettings) {
	ui := newSettingsUI(settingsPath, appExe, firstRun, settings)
	go func() {
		w := new(app.Window)
		ui.window = w
		title := "作业板 · 应用设置"
		if firstRun {
			title = "作业板 · 首次设置"
		}
		w.Option(
			app.Title(title),
			app.Size(unit.Dp(1000), unit.Dp(760)),
			app.MinSize(unit.Dp(820), unit.Dp(600)),
		)
		var ops op.Ops
		for {
			switch e := w.Event().(type) {
			case app.DestroyEvent:
				if !firstRun {
					if _, _, errText := ui.currentStatus(); errText == "" {
						_ = ui.saveCurrent(false)
					}
				}
				os.Exit(0)
			case app.FrameEvent:
				gtx := app.NewContext(&ops, e)
				ui.layout(gtx)
				e.Frame(gtx.Ops)
			}
		}
	}()
	app.Main()
}
