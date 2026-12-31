package main

import (
	"fmt"
	"image"
	"image/color"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"sync"
	"time"

	"gioui.org/app"
	"gioui.org/font"
	"gioui.org/layout"
	"gioui.org/op"
	"gioui.org/op/clip"
	"gioui.org/op/paint"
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
	logoOp       paint.ImageOp

	settings AppSettings
	step     int
	tab      int
	nav      [3]widget.Clickable
	list     widget.List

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
	uiBg          = color.NRGBA{R: 10, G: 11, B: 15, A: 255}
	uiSidebar     = color.NRGBA{R: 16, G: 18, B: 25, A: 255}
	uiCard        = color.NRGBA{R: 23, G: 25, B: 34, A: 255}
	uiCardBorder  = color.NRGBA{R: 255, G: 255, B: 255, A: 23}
	uiRow         = color.NRGBA{R: 29, G: 32, B: 44, A: 255}
	uiRowHover    = color.NRGBA{R: 35, G: 39, B: 53, A: 255}
	uiInput       = color.NRGBA{R: 15, G: 17, B: 25, A: 255}
	uiButton      = color.NRGBA{R: 38, G: 41, B: 55, A: 255}
	uiText        = color.NRGBA{R: 244, G: 241, B: 234, A: 255}
	uiMuted       = color.NRGBA{R: 157, G: 157, B: 174, A: 255}
	uiFaint       = color.NRGBA{R: 112, G: 111, B: 126, A: 255}
	uiAccent      = color.NRGBA{R: 242, G: 178, B: 62, A: 255}
	uiAccent2     = color.NRGBA{R: 191, G: 90, B: 242, A: 255}
	uiAccentSoft  = color.NRGBA{R: 242, G: 178, B: 62, A: 34}
	uiOK          = color.NRGBA{R: 98, G: 211, B: 176, A: 255}
	uiError       = color.NRGBA{R: 255, G: 122, B: 122, A: 255}
	uiSwitchTrack = color.NRGBA{R: 255, G: 255, B: 255, A: 48}
	uiScroll      = color.NRGBA{R: 255, G: 255, B: 255, A: 56}
	uiScrollHover = color.NRGBA{R: 255, G: 255, B: 255, A: 92}
	uiPanel       = color.NRGBA{R: 23, G: 25, B: 34, A: 255}
)

func newSettingsUI(settingsPath, appExe string, firstRun bool, settings AppSettings) *settingsUI {
	ui := &settingsUI{
		firstRun:     firstRun,
		settingsPath: settingsPath,
		appExe:       appExe,
		settings:     settings,
		th:           newBundledTheme(),
		logoOp:       helperLogoOp(),
		backupClicks: map[string]*widget.Clickable{},
		driveClicks:  map[string]*widget.Clickable{},
	}
	ui.list.Axis = layout.Vertical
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
	backupClicks := make(map[string]*widget.Clickable, len(ui.backupPaths))
	for _, path := range ui.backupPaths {
		if click, ok := ui.backupClicks[path]; ok {
			backupClicks[path] = click
		} else {
			backupClicks[path] = new(widget.Clickable)
		}
	}
	ui.backupClicks = backupClicks

	ui.drives = listRemovableDrives()
	driveClicks := make(map[string]*widget.Clickable, len(ui.drives))
	for _, drive := range ui.drives {
		if click, ok := ui.driveClicks[drive.Root]; ok {
			driveClicks[drive.Root] = click
		} else {
			driveClicks[drive.Root] = new(widget.Clickable)
		}
	}
	ui.driveClicks = driveClicks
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
		s.CountdownRenderer = "winui3"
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

func (ui *settingsUI) resetScroll() {
	ui.list.Position = layout.Position{}
}

func (ui *settingsUI) processClicks(gtx layout.Context) {
	busy, _, _ := ui.currentStatus()
	ui.autoStart.Update(gtx)
	ui.silentStart.Update(gtx)
	ui.startMinimized.Update(gtx)
	ui.minimizeClose.Update(gtx)
	ui.openBrowser.Update(gtx)
	ui.autoShutdown.Update(gtx)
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
		ui.spawnPreview("winui3")
	}
	if !ui.firstRun {
		for i := range ui.nav {
			if ui.nav[i].Clicked(gtx) && !busy {
				ui.tab = i
				ui.resetScroll()
			}
		}
	}
	if ui.firstRun {
		if ui.backBtn.Clicked(gtx) && !busy && ui.step > 0 {
			ui.step--
			ui.resetScroll()
		}
		if ui.skipBtn.Clicked(gtx) && !busy && ui.step < 4 {
			ui.syncWidgetsFromSettings()
			ui.step++
			ui.resetScroll()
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
					ui.resetScroll()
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
	return layout.Flex{Axis: layout.Horizontal}.Layout(gtx,
		layout.Rigid(ui.sidebar),
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(ui.topBar),
				layout.Rigid(ui.statusBanner),
				layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
					return layout.Inset{Left: unit.Dp(24), Right: unit.Dp(18)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
						list := material.List(ui.th, &ui.list)
						list.Indicator.Color = uiScroll
						list.Indicator.HoverColor = uiScrollHover
						list.Indicator.MinorWidth = 5
						list.Track.Color = color.NRGBA{}
						items := ui.currentItems()
						return list.Layout(gtx, len(items), func(gtx layout.Context, i int) layout.Dimensions {
							return layout.Inset{Top: unit.Dp(6), Bottom: unit.Dp(6)}.Layout(gtx, items[i])
						})
					})
				}),
				layout.Rigid(ui.footer),
			)
		}),
	)
}

func (ui *settingsUI) sidebar(gtx layout.Context) layout.Dimensions {
	width := gtx.Dp(unit.Dp(236))
	height := gtx.Constraints.Max.Y
	gtx.Constraints.Min = image.Pt(width, height)
	gtx.Constraints.Max = image.Pt(width, height)
	paint.Fill(gtx.Ops, uiSidebar)
	// 右侧分隔线（立即 Pop，避免裁剪掉侧栏内容）
	if height > 0 {
		area := clip.Rect{Min: image.Pt(width-1, 0), Max: image.Pt(width, height)}.Push(gtx.Ops)
		paint.Fill(gtx.Ops, color.NRGBA{R: 255, G: 255, B: 255, A: 15})
		area.Pop()
	}
	return layout.Inset{Top: unit.Dp(22), Bottom: unit.Dp(20), Left: unit.Dp(18), Right: unit.Dp(16)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		children := []layout.FlexChild{
			layout.Rigid(ui.brandBlock),
			layout.Rigid(layout.Spacer{Height: unit.Dp(26)}.Layout),
		}
		if ui.firstRun {
			for i, title := range firstRunStepNames {
				i, title := i, title
				children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.stepBlock(gtx, i, title)
				}))
			}
		} else {
			for i, item := range sidebarItems {
				i, item := i, item
				children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.navBlock(gtx, &ui.nav[i], i, item.title, item.hint, ui.tab == i)
				}))
			}
		}
		children = append(children,
			layout.Flexed(1, layout.Spacer{}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.divider(gtx) }),
			layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.text(gtx, "本地处理 · 自动保存", 11, uiFaint, font.Normal, 1)
			}),
		)
		return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
	})
}

func (ui *settingsUI) brandBlock(gtx layout.Context) layout.Dimensions {
	title := "作业板"
	subtitle := "应用设置"
	if ui.firstRun {
		subtitle = "首次设置"
	}
	return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.logo(gtx, 42) }),
		layout.Rigid(layout.Spacer{Width: unit.Dp(12)}.Layout),
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, title, 17, uiText, font.Medium, 1)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(2)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, subtitle, 11, uiMuted, font.Normal, 1)
				}),
			)
		}),
	)
}

func (ui *settingsUI) navBlock(gtx layout.Context, click *widget.Clickable, idx int, title, hint string, selected bool) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return click.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		gtx.Constraints.Min.X = gtx.Constraints.Max.X
		return layout.Background{}.Layout(gtx,
			func(gtx layout.Context) layout.Dimensions {
				rect := image.Rectangle{Max: gtx.Constraints.Min}
				rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(13)), NW: gtx.Dp(unit.Dp(13)), SE: gtx.Dp(unit.Dp(13)), SW: gtx.Dp(unit.Dp(13))}
				if selected {
					paint.FillShape(gtx.Ops, color.NRGBA{R: 242, G: 178, B: 62, A: 24}, rr.Op(gtx.Ops))
					if rect.Dy() > 0 {
						defer clip.Rect{Min: image.Pt(0, gtx.Dp(unit.Dp(12))), Max: image.Pt(gtx.Dp(unit.Dp(3)), rect.Dy()-gtx.Dp(unit.Dp(12)))}.Push(gtx.Ops).Pop()
						paint.Fill(gtx.Ops, uiAccent)
					}
				} else if click.Hovered() {
					paint.FillShape(gtx.Ops, uiRow, rr.Op(gtx.Ops))
				}
				return layout.Dimensions{Size: gtx.Constraints.Min}
			},
			func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Top: unit.Dp(10), Bottom: unit.Dp(10), Left: unit.Dp(12), Right: unit.Dp(10)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.badge(gtx, fmt.Sprintf("%02d", idx+1), selected) }),
						layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
						layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
							titleColor := uiText
							hintColor := uiMuted
							if selected {
								titleColor = uiAccent
							}
							return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, title, 14.5, titleColor, font.Medium, 1)
								}),
								layout.Rigid(layout.Spacer{Height: unit.Dp(2)}.Layout),
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, hint, 10.5, hintColor, font.Normal, 1)
								}),
							)
						}),
					)
				})
			},
		)
	})
}

func (ui *settingsUI) stepBlock(gtx layout.Context, idx int, title string) layout.Dimensions {
	selected := ui.step == idx
	done := ui.step > idx
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			rect := image.Rectangle{Max: gtx.Constraints.Min}
			rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(13)), NW: gtx.Dp(unit.Dp(13)), SE: gtx.Dp(unit.Dp(13)), SW: gtx.Dp(unit.Dp(13))}
			if selected {
				paint.FillShape(gtx.Ops, color.NRGBA{R: 242, G: 178, B: 62, A: 24}, rr.Op(gtx.Ops))
				if rect.Dy() > 0 {
					defer clip.Rect{Min: image.Pt(0, gtx.Dp(unit.Dp(12))), Max: image.Pt(gtx.Dp(unit.Dp(3)), rect.Dy()-gtx.Dp(unit.Dp(12)))}.Push(gtx.Ops).Pop()
					paint.Fill(gtx.Ops, uiAccent)
				}
			}
			return layout.Dimensions{Size: gtx.Constraints.Min}
		},
		func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(9), Bottom: unit.Dp(9), Left: unit.Dp(12), Right: unit.Dp(10)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				label := fmt.Sprintf("%02d", idx+1)
				mark := selected || done
				return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.badge(gtx, label, mark) }),
					layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
					layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
						col := uiMuted
						if selected {
							col = uiAccent
						} else if done {
							col = uiText
						}
						return ui.text(gtx, title, 14, col, font.Normal, 1)
					}),
				)
			})
		},
	)
}

func (ui *settingsUI) topBar(gtx layout.Context) layout.Dimensions {
	eyebrow, heading, lede := ui.pageHeading()
	return layout.Inset{Top: unit.Dp(22), Bottom: unit.Dp(8), Left: unit.Dp(28), Right: unit.Dp(28)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Start}.Layout(gtx,
			layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.text(gtx, eyebrow, 10.5, uiAccent, font.Medium, 1)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(4)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.text(gtx, heading, 27, uiText, font.Medium, 1)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(5)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.text(gtx, lede, 12, uiMuted, font.Normal, 2)
					}),
				)
			}),
			layout.Rigid(layout.Spacer{Width: unit.Dp(16)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				label := "自动保存"
				if ui.firstRun {
					label = fmt.Sprintf("%d / 5", ui.step+1)
				}
				return layout.Inset{Top: unit.Dp(4)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return ui.pill(gtx, label, uiAccent)
				})
			}),
		)
	})
}

func (ui *settingsUI) pageHeading() (string, string, string) {
	if ui.firstRun {
		switch ui.step {
		case 0:
			return "FIRST RUN · 欢迎", "欢迎使用作业板", "几项简单设置之后，就可以在桌面端开始使用；每一步都可以跳过。"
		case 1:
			return "FIRST RUN · 02 / 05", "迁移旧数据", "可以迁移旧作业板文件夹、U 盘备份或任意包含作业数据的文件夹。"
		case 2:
			return "FIRST RUN · 03 / 05", "启动与托盘", "决定作业板在开机和关闭窗口时的行为。"
		case 3:
			return "FIRST RUN · 04 / 05", "自动关机", "默认关闭；开启后每天到点开始倒计时。"
		default:
			return "FIRST RUN · 05 / 05", "设置完成", "点击「完成」保存设置并进入作业板。"
		}
	}
	switch ui.tab {
	case 1:
		return "SETTINGS · 自动关机", "自动关机", "每日定时关机与独立倒计时窗口；取消后当天不再触发。"
	case 2:
		return "SETTINGS · 作业数据", "作业数据", "迁移、目录和 U 盘备份只处理作业数据，不包含应用设置。"
	default:
		return "SETTINGS · 启动", "启动与托盘", "这些设置作用于 Electron 桌面版；更改会即时写入应用设置文件。"
	}
}

func (ui *settingsUI) statusBanner(gtx layout.Context) layout.Dimensions {
	busy, status, errText := ui.currentStatus()
	if !busy && status == "" && errText == "" {
		return layout.Dimensions{}
	}
	message := status
	col := uiOK
	if busy {
		message = status
		col = uiAccent
	} else if errText != "" {
		message = "错误：" + errText
		col = uiError
	}
	if message == "" {
		return layout.Dimensions{}
	}
	return layout.Inset{Left: unit.Dp(24), Right: unit.Dp(18), Bottom: unit.Dp(6)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		gtx.Constraints.Min.X = gtx.Constraints.Max.X
		return layout.Background{}.Layout(gtx,
			func(gtx layout.Context) layout.Dimensions {
				rect := image.Rectangle{Max: gtx.Constraints.Min}
				rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(12)), NW: gtx.Dp(unit.Dp(12)), SE: gtx.Dp(unit.Dp(12)), SW: gtx.Dp(unit.Dp(12))}
				paint.FillShape(gtx.Ops, color.NRGBA{R: 255, G: 255, B: 255, A: 12}, rr.Op(gtx.Ops))
				return layout.Dimensions{Size: gtx.Constraints.Min}
			},
			func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Top: unit.Dp(9), Bottom: unit.Dp(9), Left: unit.Dp(14), Right: unit.Dp(14)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							size := gtx.Dp(unit.Dp(7))
							gtx.Constraints.Min = image.Pt(size, size)
							gtx.Constraints.Max = gtx.Constraints.Min
							rr := clip.Ellipse{Max: image.Pt(size, size)}
							paint.FillShape(gtx.Ops, col, rr.Op(gtx.Ops))
							return layout.Dimensions{Size: gtx.Constraints.Min}
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(9)}.Layout),
						layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
							return ui.text(gtx, message, 12, uiText, font.Normal, 3)
						}),
					)
				})
			},
		)
	})
}

func (ui *settingsUI) footer(gtx layout.Context) layout.Dimensions {
	return layout.Inset{Top: unit.Dp(8), Bottom: unit.Dp(16), Left: unit.Dp(28), Right: unit.Dp(28)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
			layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
				textValue := "更改即时保存。数据操作成功后会重新启动应用。"
				if ui.firstRun {
					textValue = fmt.Sprintf("首次设置 · 第 %d / 5 步 · 之后可在托盘「应用设置」中修改", ui.step+1)
				}
				return ui.text(gtx, textValue, 11, uiFaint, font.Normal, 1)
			}),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				if ui.firstRun {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.footerButton(gtx, &ui.backBtn, "上一步", false, ui.step == 0)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(8)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							if ui.step >= 4 {
								return layout.Dimensions{}
							}
							return ui.footerButton(gtx, &ui.skipBtn, "跳过", false, false)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(8)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							label := "下一步"
							if ui.step == 4 {
								label = "完成"
							}
							return ui.footerButton(gtx, &ui.nextBtn, label, true, false)
						}),
					)
				}
				return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.footerButton(gtx, &ui.saveBtn, "保存设置", true, false)
					}),
					layout.Rigid(layout.Spacer{Width: unit.Dp(8)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.footerButton(gtx, &ui.closeBtn, "关闭", false, false)
					}),
				)
			}),
		)
	})
}

func (ui *settingsUI) footerButton(gtx layout.Context, click *widget.Clickable, label string, primary, disabled bool) layout.Dimensions {
	btn := material.Button(ui.th, click, label)
	btn.TextSize = unit.Sp(13.5)
	btn.CornerRadius = unit.Dp(10)
	btn.Inset = layout.Inset{Top: unit.Dp(9), Bottom: unit.Dp(9), Left: unit.Dp(16), Right: unit.Dp(16)}
	if primary {
		btn.Background = uiAccent
		btn.Color = color.NRGBA{R: 26, G: 18, B: 6, A: 255}
	} else {
		btn.Background = uiButton
		btn.Color = uiText
	}
	if disabled {
		btn.Background = uiPanel
		btn.Color = uiFaint
	}
	return btn.Layout(gtx)
}

func (ui *settingsUI) currentItems() []layout.Widget {
	if ui.firstRun {
		switch ui.step {
		case 0:
			return []layout.Widget{ui.welcomeCard()}
		case 1:
			return ui.dataCards(true)
		case 2:
			return []layout.Widget{ui.startupCard()}
		case 3:
			return ui.shutdownCards(false)
		default:
			return []layout.Widget{ui.finishCard()}
		}
	}
	switch ui.tab {
	case 1:
		return ui.shutdownCards(true)
	case 2:
		return ui.dataCards(false)
	default:
		return []layout.Widget{ui.startupCard()}
	}
}

type toggleRow struct {
	label string
	hint  string
	value *widget.Bool
}

func (ui *settingsUI) startupCard() layout.Widget {
	rows := []toggleRow{
		{"开机自启", "登录 Windows 后自动启动作业板，写入当前用户的启动项。", &ui.autoStart},
		{"开机自启时静默进入托盘", "关闭此项后，开机自启会像手动启动一样按“启动后自动打开作业板”执行。", &ui.silentStart},
		{"启动后最小化到托盘", "任何方式启动时都不自动打开作业板窗口。", &ui.startMinimized},
		{"关闭窗口时最小化到托盘", "关闭此项后，点作业板窗口的关闭按钮会退出整个应用。", &ui.minimizeClose},
		{"启动后自动打开作业板", "手动启动，或关闭“静默进入托盘”后的开机自启，会显示作业板窗口。", &ui.openBrowser},
	}
	return ui.toggleCard("启动与托盘", "选择作业板在开机、启动和关闭窗口时的行为。", rows)
}

func (ui *settingsUI) toggleCard(title, desc string, rows []toggleRow) layout.Widget {
	return func(gtx layout.Context) layout.Dimensions {
		return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
			children := []layout.FlexChild{
				layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.cardHeader(gtx, title, desc) }),
			}
			for i, row := range rows {
				row := row
				if i > 0 {
					children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return layout.Inset{Top: unit.Dp(2), Bottom: unit.Dp(2)}.Layout(gtx, ui.divider)
					}))
				}
				children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return layout.Inset{Top: unit.Dp(14), Bottom: unit.Dp(14)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
						return ui.toggleRow(gtx, row)
					})
				}))
			}
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
		})
	}
}

func (ui *settingsUI) shutdownCards(withPreview bool) []layout.Widget {
	items := []layout.Widget{
		func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.cardHeader(gtx, "自动关机", "每天到点开始倒计时，结束后执行强制关机；取消后当天不再自动关机。")
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return layout.Inset{Top: unit.Dp(14), Bottom: unit.Dp(14)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
							return ui.toggleRow(gtx, toggleRow{"启用每日自动关机", "错过设定时间或应用当时没有运行，不会补执行。", &ui.autoShutdown})
						})
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return layout.Inset{Top: unit.Dp(2), Bottom: unit.Dp(2)}.Layout(gtx, ui.divider)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return layout.Inset{Top: unit.Dp(14), Bottom: unit.Dp(14)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
							return layout.Flex{Axis: layout.Horizontal}.Layout(gtx,
								layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
									return ui.editorField(gtx, "关机时间", "HH:MM（24 小时制）", "22:00", &ui.shutdownTime)
								}),
								layout.Rigid(layout.Spacer{Width: unit.Dp(16)}.Layout),
								layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
									return ui.editorField(gtx, "倒计时秒数", "5–600 秒", "60", &ui.shutdownSeconds)
								}),
							)
						})
					}),
				)
			})
		},
		func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.cardHeader(gtx, "倒计时窗口", "作业板窗口聚焦且处于 HTML 全屏时，始终使用板内倒计时；其余情况使用独立倒计时。")
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						radio := material.RadioButton(ui.th, &ui.renderer, "winui3", "WinUI3 风格（默认）· Windows 原生窗口")
						radio.Color = uiText
						radio.IconColor = uiAccent
						radio.TextSize = unit.Sp(13.5)
						return radio.Layout(gtx)
					}),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						radio := material.RadioButton(ui.th, &ui.renderer, "electron", "Electron · 网页渲染")
						radio.Color = uiText
						radio.IconColor = uiAccent
						radio.TextSize = unit.Sp(13.5)
						return radio.Layout(gtx)
					}),
				)
			})
		},
	}
	if withPreview {
		items = append(items, func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.cardHeader(gtx, "预览倒计时", "预览不会执行关机，倒计时结束后自动关闭。")
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(14)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.buttonRow(gtx,
							buttonSpec{&ui.previewBoard, "作业板内", false},
							buttonSpec{&ui.previewElectron, "Electron", false},
							buttonSpec{&ui.previewGio, "WinUI3", false},
						)
					}),
				)
			})
		})
	}
	return items
}

func (ui *settingsUI) dataCards(firstRun bool) []layout.Widget {
	items := []layout.Widget{
		func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				children := []layout.FlexChild{
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.cardHeader(gtx, "当前数据目录", "只迁移 / 恢复作业数据，不改动旧文件，也不包含应用设置。")
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.pathBox(gtx, ui.settings.DataDir)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(14)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						if firstRun {
							return ui.buttonRow(gtx, buttonSpec{&ui.migrateFolderBtn, "迁移 / 恢复旧数据…", true})
						}
						return ui.buttonRow(gtx,
							buttonSpec{&ui.migrateFolderBtn, "迁移 / 恢复旧数据…", true},
							buttonSpec{&ui.changeDirBtn, "更改数据目录…", false},
						)
					}),
				}
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
			})
		},
		func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				children := []layout.FlexChild{
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
							layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
								return ui.cardHeader(gtx, "U 盘备份", "自动检测 U 盘根目录的 作业板数据 文件夹；点击一项即可恢复到当前数据目录。")
							}),
							layout.Rigid(func(gtx layout.Context) layout.Dimensions {
								return ui.compactButton(gtx, &ui.refreshBtn, "重新检测")
							}),
						)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
				}
				if len(ui.backupPaths) == 0 {
					children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.text(gtx, "未检测到 U 盘备份（U 盘根目录的 作业板数据 文件夹）。", 12, uiMuted, font.Normal, 0)
					}))
				} else {
					for _, path := range ui.backupPaths {
						path := path
						click := ui.backupClicks[path]
						children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							if click == nil {
								return layout.Dimensions{}
							}
							return layout.Inset{Top: unit.Dp(5), Bottom: unit.Dp(5)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
								return ui.clickableRow(gtx, click, path, "点击恢复此备份", "恢复", uiAccent)
							})
						}))
					}
				}
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
			})
		},
	}
	if !firstRun {
		items = append(items, func(gtx layout.Context) layout.Dimensions {
			return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
				children := []layout.FlexChild{
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.cardHeader(gtx, "导出到 U 盘", "目标固定为 <U 盘>\\作业板数据，只导出作业数据；已有同名备份时会确认后替换。")
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
				}
				if len(ui.drives) == 0 {
					children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						return ui.text(gtx, "未检测到可移动磁盘。可手动选择任意文件夹导出。", 12, uiMuted, font.Normal, 0)
					}))
				} else {
					for _, drive := range ui.drives {
						drive := drive
						click := ui.driveClicks[drive.Root]
						children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							if click == nil {
								return layout.Dimensions{}
							}
							title := strings.TrimRight(drive.Root, "\\")
							if drive.Label != "" {
								title += "（" + drive.Label + "）"
							}
							return layout.Inset{Top: unit.Dp(5), Bottom: unit.Dp(5)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
								return ui.clickableRow(gtx, click, title, "可用 "+humanBytes(drive.FreeBytes), "导出", uiAccent2)
							})
						}))
					}
				}
				children = append(children, layout.Rigid(layout.Spacer{Height: unit.Dp(14)}.Layout))
				children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.buttonRow(gtx, buttonSpec{&ui.exportFolderBtn, "选择任意文件夹导出…", false})
				}))
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
			})
		})
	}
	return items
}

func (ui *settingsUI) welcomeCard() layout.Widget {
	return func(gtx layout.Context) layout.Dimensions {
		return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.logo(gtx, 76) }),
						layout.Rigid(layout.Spacer{Width: unit.Dp(18)}.Layout),
						layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
							return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, "作业板现在使用 Electron 桌面应用运行", 19, uiText, font.Medium, 2)
								}),
								layout.Rigid(layout.Spacer{Height: unit.Dp(6)}.Layout),
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, "不再需要每次启动本地服务器。数据默认放在 %APPDATA%\\作业板\\作业数据，之后可以修改或迁移。", 12.5, uiMuted, font.Normal, 0)
								}),
							)
						}),
					)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(18)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.divider(gtx) }),
				layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, "接下来会设置", 12.5, uiText, font.Medium, 1)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(8)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, "① 旧数据迁移（可选）  ② 开机自启与托盘  ③ 自动关机（默认关闭）", 13, uiMuted, font.Normal, 0)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(10)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, "每一步都可以跳过；之后可随时在托盘右键 →「应用设置」中修改。", 12, uiFaint, font.Normal, 0)
				}),
			)
		})
	}
}

func (ui *settingsUI) finishCard() layout.Widget {
	return func(gtx layout.Context) layout.Dimensions {
		return ui.card(gtx, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.badge(gtx, "✓", true)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(12)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.text(gtx, "准备就绪", 20, uiText, font.Medium, 1)
						}),
					)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.divider(gtx) }),
				layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, "点击「完成」后，作业板会自动保存这些设置并进入主界面。之后右键托盘图标可以打开「应用设置」和「作业板设置」。", 13, uiMuted, font.Normal, 0)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(8)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, "较旧的 ClassIsland 课表、作业数据和听力音频，仍可通过「迁移 / 恢复旧数据」导入。", 12, uiFaint, font.Normal, 0)
				}),
			)
		})
	}
}

func (ui *settingsUI) card(gtx layout.Context, body layout.Widget) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			rect := image.Rectangle{Max: gtx.Constraints.Min}
			r := gtx.Dp(unit.Dp(18))
			rr := clip.RRect{Rect: rect, NE: r, NW: r, SE: r, SW: r}
			paint.FillShape(gtx.Ops, uiCard, rr.Op(gtx.Ops))
			path := rr.Path(gtx.Ops)
			defer clip.Stroke{Path: path, Width: float32(gtx.Dp(unit.Dp(1)))}.Op().Push(gtx.Ops).Pop()
			paint.Fill(gtx.Ops, uiCardBorder)
			return layout.Dimensions{Size: gtx.Constraints.Min}
		},
		func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.UniformInset(unit.Dp(19)).Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				gtx.Constraints.Min.X = gtx.Constraints.Max.X
				return body(gtx)
			})
		},
	)
}

func (ui *settingsUI) cardHeader(gtx layout.Context, title, desc string) layout.Dimensions {
	children := []layout.FlexChild{
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.text(gtx, title, 17, uiText, font.Medium, 1)
		}),
	}
	if desc != "" {
		children = append(children,
			layout.Rigid(layout.Spacer{Height: unit.Dp(5)}.Layout),
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.text(gtx, desc, 12, uiMuted, font.Normal, 0)
			}),
		)
	}
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
}

func (ui *settingsUI) toggleRow(gtx layout.Context, row toggleRow) layout.Dimensions {
	return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, row.label, 14.5, uiText, font.Medium, 2)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(4)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.text(gtx, row.hint, 12, uiMuted, font.Normal, 0)
				}),
			)
		}),
		layout.Rigid(layout.Spacer{Width: unit.Dp(16)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			sw := material.Switch(ui.th, row.value, "")
			sw.Color.Enabled = uiAccent
			sw.Color.Disabled = uiMuted
			sw.Color.Track = uiSwitchTrack
			return sw.Layout(gtx)
		}),
	)
}

func (ui *settingsUI) editorField(gtx layout.Context, title, hint, placeholder string, ed *widget.Editor) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.text(gtx, title+" · "+hint, 11.5, uiMuted, font.Normal, 1)
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(6)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.Background{}.Layout(gtx,
				func(gtx layout.Context) layout.Dimensions {
					rect := image.Rectangle{Max: gtx.Constraints.Min}
					rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(10)), NW: gtx.Dp(unit.Dp(10)), SE: gtx.Dp(unit.Dp(10)), SW: gtx.Dp(unit.Dp(10))}
					paint.FillShape(gtx.Ops, uiInput, rr.Op(gtx.Ops))
					path := rr.Path(gtx.Ops)
					defer clip.Stroke{Path: path, Width: float32(gtx.Dp(unit.Dp(1)))}.Op().Push(gtx.Ops).Pop()
					paint.Fill(gtx.Ops, uiCardBorder)
					return layout.Dimensions{Size: gtx.Constraints.Min}
				},
				func(gtx layout.Context) layout.Dimensions {
					gtx.Constraints.Min.X = gtx.Constraints.Max.X
					return layout.Inset{Top: unit.Dp(9), Bottom: unit.Dp(9), Left: unit.Dp(12), Right: unit.Dp(12)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
						gtx.Constraints.Min.X = gtx.Constraints.Max.X
						e := material.Editor(ui.th, ed, placeholder)
						e.TextSize = unit.Sp(15)
						e.Color = uiText
						e.HintColor = uiFaint
						e.SelectionColor = uiAccentSoft
						return e.Layout(gtx)
					})
				},
			)
		}),
	)
}

func (ui *settingsUI) pathBox(gtx layout.Context, path string) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			rect := image.Rectangle{Max: gtx.Constraints.Min}
			rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(10)), NW: gtx.Dp(unit.Dp(10)), SE: gtx.Dp(unit.Dp(10)), SW: gtx.Dp(unit.Dp(10))}
			paint.FillShape(gtx.Ops, uiInput, rr.Op(gtx.Ops))
			pathOp := rr.Path(gtx.Ops)
			defer clip.Stroke{Path: pathOp, Width: float32(gtx.Dp(unit.Dp(1)))}.Op().Push(gtx.Ops).Pop()
			paint.Fill(gtx.Ops, uiCardBorder)
			return layout.Dimensions{Size: gtx.Constraints.Min}
		},
		func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.Inset{Top: unit.Dp(11), Bottom: unit.Dp(11), Left: unit.Dp(12), Right: unit.Dp(12)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.text(gtx, path, 12, uiText, font.Normal, 2)
			})
		},
	)
}

func (ui *settingsUI) clickableRow(gtx layout.Context, click *widget.Clickable, title, subtitle, action string, accent color.NRGBA) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	return click.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
		gtx.Constraints.Min.X = gtx.Constraints.Max.X
		return layout.Background{}.Layout(gtx,
			func(gtx layout.Context) layout.Dimensions {
				rect := image.Rectangle{Max: gtx.Constraints.Min}
				rr := clip.RRect{Rect: rect, NE: gtx.Dp(unit.Dp(11)), NW: gtx.Dp(unit.Dp(11)), SE: gtx.Dp(unit.Dp(11)), SW: gtx.Dp(unit.Dp(11))}
				bg := uiRow
				if click.Hovered() {
					bg = uiRowHover
				}
				paint.FillShape(gtx.Ops, bg, rr.Op(gtx.Ops))
				return layout.Dimensions{Size: gtx.Constraints.Min}
			},
			func(gtx layout.Context) layout.Dimensions {
				return layout.Inset{Top: unit.Dp(11), Bottom: unit.Dp(11), Left: unit.Dp(12), Right: unit.Dp(12)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
					return layout.Flex{Axis: layout.Horizontal, Alignment: layout.Middle}.Layout(gtx,
						layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
							return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, title, 12.5, uiText, font.Medium, 2)
								}),
								layout.Rigid(layout.Spacer{Height: unit.Dp(3)}.Layout),
								layout.Rigid(func(gtx layout.Context) layout.Dimensions {
									return ui.text(gtx, subtitle, 11, uiMuted, font.Normal, 1)
								}),
							)
						}),
						layout.Rigid(layout.Spacer{Width: unit.Dp(12)}.Layout),
						layout.Rigid(func(gtx layout.Context) layout.Dimensions {
							return ui.pill(gtx, action, accent)
						}),
					)
				})
			},
		)
	})
}

func (ui *settingsUI) buttonRow(gtx layout.Context, specs ...buttonSpec) layout.Dimensions {
	children := make([]layout.FlexChild, 0, len(specs)*2)
	for i, spec := range specs {
		spec := spec
		if i > 0 {
			children = append(children, layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout))
		}
		children = append(children, layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			btn := material.Button(ui.th, spec.click, spec.label)
			btn.TextSize = unit.Sp(13.5)
			btn.CornerRadius = unit.Dp(10)
			btn.Inset = layout.Inset{Top: unit.Dp(10), Bottom: unit.Dp(10), Left: unit.Dp(10), Right: unit.Dp(10)}
			if spec.primary {
				btn.Background = uiAccent
				btn.Color = color.NRGBA{R: 26, G: 18, B: 6, A: 255}
			} else {
				btn.Background = uiButton
				btn.Color = uiText
			}
			return btn.Layout(gtx)
		}))
	}
	return layout.Flex{Axis: layout.Horizontal}.Layout(gtx, children...)
}

type buttonSpec struct {
	click   *widget.Clickable
	label   string
	primary bool
}

func (ui *settingsUI) compactButton(gtx layout.Context, click *widget.Clickable, label string) layout.Dimensions {
	btn := material.Button(ui.th, click, label)
	btn.TextSize = unit.Sp(11.5)
	btn.CornerRadius = unit.Dp(9)
	btn.Inset = layout.Inset{Top: unit.Dp(7), Bottom: unit.Dp(7), Left: unit.Dp(11), Right: unit.Dp(11)}
	btn.Background = uiButton
	btn.Color = uiText
	return btn.Layout(gtx)
}

func (ui *settingsUI) pill(gtx layout.Context, textValue string, accent color.NRGBA) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Min.X
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			rect := image.Rectangle{Max: gtx.Constraints.Min}
			r := rect.Dy() / 2
			if r > rect.Dx()/2 {
				r = rect.Dx() / 2
			}
			rr := clip.RRect{Rect: rect, NE: r, NW: r, SE: r, SW: r}
			paint.FillShape(gtx.Ops, color.NRGBA{R: accent.R, G: accent.G, B: accent.B, A: 28}, rr.Op(gtx.Ops))
			return layout.Dimensions{Size: gtx.Constraints.Min}
		},
		func(gtx layout.Context) layout.Dimensions {
			return layout.Inset{Top: unit.Dp(5), Bottom: unit.Dp(5), Left: unit.Dp(10), Right: unit.Dp(10)}.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.text(gtx, textValue, 11, accent, font.Medium, 1)
			})
		},
	)
}

func (ui *settingsUI) badge(gtx layout.Context, textValue string, active bool) layout.Dimensions {
	size := gtx.Dp(unit.Dp(27))
	gtx.Constraints.Min = image.Pt(size, size)
	gtx.Constraints.Max = image.Pt(size, size)
	bg := color.NRGBA{R: 255, G: 255, B: 255, A: 18}
	fg := uiMuted
	if active {
		bg = uiAccentSoft
		fg = uiAccent
	}
	return layout.Stack{Alignment: layout.Center}.Layout(gtx,
		layout.Stacked(func(gtx layout.Context) layout.Dimensions {
			rr := clip.Ellipse{Max: image.Pt(size, size)}
			paint.FillShape(gtx.Ops, bg, rr.Op(gtx.Ops))
			return layout.Dimensions{Size: image.Pt(size, size)}
		}),
		layout.Stacked(func(gtx layout.Context) layout.Dimensions {
			return layout.Center.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return ui.text(gtx, textValue, 10.5, fg, font.Medium, 1)
			})
		}),
	)
}

func (ui *settingsUI) logo(gtx layout.Context, sizeDp unit.Dp) layout.Dimensions {
	size := gtx.Dp(sizeDp)
	gtx.Constraints.Min = image.Pt(size, size)
	gtx.Constraints.Max = image.Pt(size, size)
	return widget.Image{Src: ui.logoOp, Fit: widget.Contain, Scale: 1.0 / float32(gtx.Metric.PxPerDp)}.Layout(gtx)
}

func (ui *settingsUI) divider(gtx layout.Context) layout.Dimensions {
	gtx.Constraints.Min.X = gtx.Constraints.Max.X
	h := gtx.Dp(unit.Dp(1))
	if h < 1 {
		h = 1
	}
	size := image.Pt(gtx.Constraints.Min.X, h)
	defer clip.Rect{Max: size}.Push(gtx.Ops).Pop()
	paint.Fill(gtx.Ops, color.NRGBA{R: 255, G: 255, B: 255, A: 14})
	return layout.Dimensions{Size: size}
}

func (ui *settingsUI) text(gtx layout.Context, value string, size unit.Sp, col color.NRGBA, weight font.Weight, maxLines int) layout.Dimensions {
	l := material.Label(ui.th, size, value)
	l.Color = col
	l.Font.Weight = weight
	l.MaxLines = maxLines
	if maxLines > 0 {
		l.Truncator = "…"
	}
	return l.Layout(gtx)
}

var sidebarItems = []struct{ title, hint string }{
	{"启动与托盘", "开机、窗口与托盘"},
	{"自动关机", "每日关机与倒计时"},
	{"作业数据", "迁移、目录与 U 盘"},
}

var firstRunStepNames = []string{"欢迎", "迁移旧数据", "启动与托盘", "自动关机", "完成"}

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
			app.Size(unit.Dp(1040), unit.Dp(760)),
			app.MinSize(unit.Dp(900), unit.Dp(620)),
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
