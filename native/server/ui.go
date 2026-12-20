package main

import (
	"image"
	"image/color"
	"io"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"sync"
	"time"

	"gioui.org/app"
	"gioui.org/io/clipboard"
	"gioui.org/io/system"
	"gioui.org/layout"
	"gioui.org/op"
	"gioui.org/op/clip"
	"gioui.org/op/paint"
	"gioui.org/text"
	"gioui.org/unit"
	"gioui.org/widget"
	"gioui.org/widget/material"
)

const uiWindowTitle = "作业板服务器 · 控制台"

var (
	controlShowMu sync.Mutex
	controlShowFn func()
)

func setControlShow(fn func()) {
	controlShowMu.Lock()
	controlShowFn = fn
	controlShowMu.Unlock()
}

func triggerControlShow() bool {
	controlShowMu.Lock()
	fn := controlShowFn
	controlShowMu.Unlock()
	if fn == nil {
		return false
	}
	fn()
	return true
}

type controlUI struct {
	info         *serverInfo
	settings     uiSettings
	settingsPath string
	window       *app.Window

	theme     *material.Theme
	iconImage *image.NRGBA
	iconOp    paint.ImageOp

	bg         color.NRGBA
	fg         color.NRGBA
	muted      color.NRGBA
	accent     color.NRGBA
	cardColor  color.NRGBA
	fieldColor color.NRGBA
	ok         color.NRGBA

	autoCheck    widget.Bool
	silentCheck  widget.Bool
	minCheck     widget.Bool
	closeCheck   widget.Bool
	browserCheck widget.Bool

	openBtn     widget.Clickable
	folderBtn   widget.Clickable
	copyBtn     widget.Clickable
	minimizeBtn widget.Clickable
	quitBtn     widget.Clickable

	addrEditor widget.Editor
	dataEditor widget.Editor
	list       widget.List

	hint        string
	mu          sync.Mutex
	hideOnStart bool
	trayReady   chan struct{}
	trayOnce    sync.Once
	done        chan struct{}
	stopOnce    sync.Once
	quitting    bool
}

func newControlUI(info *serverInfo, settings uiSettings, settingsPath string) *controlUI {
	th := material.NewTheme()
	th.Shaper = text.NewShaper()
	th.TextSize = 15
	ui := &controlUI{
		info:         info,
		settings:     settings,
		settingsPath: settingsPath,
		theme:        th,
		iconImage:    buildIconImage(),
		iconOp:       paint.NewImageOp(buildIconImage()),
		bg:           color.NRGBA{R: 0x10, G: 0x15, B: 0x12, A: 0xFF},
		fg:           color.NRGBA{R: 0xE8, G: 0xEF, B: 0xE5, A: 0xFF},
		muted:        color.NRGBA{R: 0x91, G: 0xA2, B: 0x95, A: 0xFF},
		accent:       color.NRGBA{R: 0xF2, G: 0xB2, B: 0x3E, A: 0xFF},
		cardColor:    color.NRGBA{R: 0x18, G: 0x21, B: 0x1C, A: 0xFF},
		fieldColor:   color.NRGBA{R: 0x0C, G: 0x12, B: 0x0E, A: 0xFF},
		ok:           color.NRGBA{R: 0x55, G: 0xD6, B: 0x8A, A: 0xFF},
		trayReady:    make(chan struct{}),
		done:         make(chan struct{}),
		hint:         "设置会自动保存到 作业板服务器设置.json",
	}
	th.Palette = material.Palette{Bg: ui.bg, Fg: ui.fg, ContrastBg: ui.accent, ContrastFg: color.NRGBA{R: 0x1B, G: 0x14, B: 0x04, A: 0xFF}}
	ui.autoCheck.Value = settings.AutoStart
	ui.silentCheck.Value = settings.SilentStart
	ui.minCheck.Value = settings.StartMinimized
	ui.closeCheck.Value = settings.MinimizeOnClose
	ui.browserCheck.Value = settings.OpenBrowser
	ui.addrEditor.SingleLine = true
	ui.addrEditor.ReadOnly = true
	ui.addrEditor.SetText(info.url)
	ui.dataEditor.SingleLine = true
	ui.dataEditor.ReadOnly = true
	ui.dataEditor.SetText(info.dataRoot)
	ui.list = widget.List{List: layout.List{Axis: layout.Vertical}}
	return ui
}

func (ui *controlUI) markTrayReady() {
	ui.trayOnce.Do(func() { close(ui.trayReady) })
}

func runControlUI(info *serverInfo, settings uiSettings, settingsPath string, noBrowser bool, serveErr <-chan error) {
	ui := newControlUI(info, settings, settingsPath)
	ui.hideOnStart = (settings.SilentStart || settings.StartMinimized) && traySupported()
	ui.window = new(app.Window)
	ui.window.Option(
		app.Title(uiWindowTitle),
		app.Size(unit.Dp(760), unit.Dp(700)),
		app.MinSize(unit.Dp(640), unit.Dp(560)),
	)
	go func() {
		if err, ok := <-serveErr; ok && err != nil {
			ui.reportError(err)
		}
	}()
	setControlShow(ui.showWindow)
	if !noBrowser && !settings.SilentStart && settings.OpenBrowser {
		openBrowser(info.url)
	}

	if traySupported() {
		// systray 的消息循环需要独占一个 OS 线程；Gio 的窗口循环和 app.Main 各自运行。
		go func() {
			runtime.LockOSThread()
			runTrayLoop(ui)
		}()
	}
	go ui.eventLoop()
	app.Main()
}

func (ui *controlUI) eventLoop() {
	var ops op.Ops
	firstFrame := true
	for {
		switch e := ui.window.Event().(type) {
		case *app.ClosingEvent:
			ui.mu.Lock()
			quitting := ui.quitting
			ui.mu.Unlock()
			if !quitting && ui.settings.MinimizeOnClose && traySupported() {
				e.Abort()
				ui.hideWindow()
			}
		case app.DestroyEvent:
			if e.Err != nil {
				ui.setHint("窗口错误：" + e.Err.Error())
			}
			ui.cleanup()
			os.Exit(0)
		case app.FrameEvent:
			gtx := app.NewContext(&ops, e)
			ui.layout(gtx)
			e.Frame(gtx.Ops)
			if firstFrame {
				firstFrame = false
				if ui.hideOnStart {
					go ui.hideAfterTrayReady()
				}
			}
		}
	}
}

func (ui *controlUI) hideAfterTrayReady() {
	select {
	case <-ui.trayReady:
		ui.hideWindow()
	case <-time.After(3 * time.Second):
		// 托盘不可用时保持窗口可见，避免程序"消失"。
	}
}

func (ui *controlUI) layout(gtx layout.Context) {
	// 先处理交互，再绘制，保证界面状态与设置同步。
	if ui.autoCheck.Update(gtx) {
		ui.onAutoStartChanged()
	}
	if ui.silentCheck.Update(gtx) {
		ui.settings.SilentStart = ui.silentCheck.Value
		ui.persistSettings()
	}
	if ui.minCheck.Update(gtx) {
		ui.settings.StartMinimized = ui.minCheck.Value
		ui.persistSettings()
	}
	if ui.closeCheck.Update(gtx) {
		ui.settings.MinimizeOnClose = ui.closeCheck.Value
		ui.persistSettings()
	}
	if ui.browserCheck.Update(gtx) {
		ui.settings.OpenBrowser = ui.browserCheck.Value
		ui.persistSettings()
	}
	if ui.openBtn.Clicked(gtx) {
		openBrowser(ui.info.url)
	}
	if ui.folderBtn.Clicked(gtx) {
		openFolder(ui.info.dataRoot)
	}
	if ui.copyBtn.Clicked(gtx) {
		gtx.Execute(clipboard.WriteCmd{Type: "application/text", Data: io.NopCloser(strings.NewReader(ui.info.url))})
		ui.setHint("已复制作业板地址")
	}
	if ui.minimizeBtn.Clicked(gtx) {
		ui.hideWindow()
	}
	if ui.quitBtn.Clicked(gtx) {
		ui.quit()
		return
	}

	paint.Fill(gtx.Ops, ui.bg)
	ui.list.Layout(gtx, 1, func(gtx layout.Context, _ int) layout.Dimensions {
		return layout.UniformInset(unit.Dp(26)).Layout(gtx, func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(ui.header),
				layout.Rigid(layout.Spacer{Height: unit.Dp(18)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.card(gtx, "本地服务", ui.serviceBody)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.card(gtx, "启动与托盘", ui.settingsBody)
				}),
				layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
				layout.Rigid(ui.footer),
			)
		})
	})
}

func (ui *controlUI) header(gtx layout.Context) layout.Dimensions {
	return layout.Flex{Alignment: layout.Middle}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			sz := gtx.Dp(unit.Dp(54))
			gtx.Constraints = layout.Exact(image.Pt(sz, sz))
			return widget.Image{Src: ui.iconOp, Fit: widget.Contain}.Layout(gtx)
		}),
		layout.Rigid(layout.Spacer{Width: unit.Dp(14)}.Layout),
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					l := material.H5(ui.theme, "作业板服务器")
					l.Color = ui.fg
					return l.Layout(gtx)
				}),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					l := material.Body2(ui.theme, "本地服务控制台 · Gio / Direct3D 渲染")
					l.Color = ui.muted
					return l.Layout(gtx)
				}),
			)
		}),
	)
}

func (ui *controlUI) fill(gtx layout.Context, c color.NRGBA, radius unit.Dp) layout.Dimensions {
	size := gtx.Constraints.Min
	r := gtx.Dp(radius)
	defer clip.RRect{Rect: image.Rectangle{Max: size}, NE: r, NW: r, SE: r, SW: r}.Push(gtx.Ops).Pop()
	paint.ColorOp{Color: c}.Add(gtx.Ops)
	paint.PaintOp{}.Add(gtx.Ops)
	return layout.Dimensions{Size: size}
}

func (ui *controlUI) card(gtx layout.Context, title string, body layout.Widget) layout.Dimensions {
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			return ui.fill(gtx, ui.cardColor, 14)
		},
		func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.UniformInset(unit.Dp(18)).Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						l := material.H6(ui.theme, title)
						l.Color = ui.accent
						return l.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(10)}.Layout),
					layout.Rigid(body),
				)
			})
		},
	)
}

func (ui *controlUI) smallLabel(gtx layout.Context, text string) layout.Dimensions {
	l := material.Body2(ui.theme, text)
	l.Color = ui.muted
	return l.Layout(gtx)
}

func (ui *controlUI) field(gtx layout.Context, content layout.Widget) layout.Dimensions {
	return layout.Background{}.Layout(gtx,
		func(gtx layout.Context) layout.Dimensions {
			return ui.fill(gtx, ui.fieldColor, 8)
		},
		func(gtx layout.Context) layout.Dimensions {
			gtx.Constraints.Min.X = gtx.Constraints.Max.X
			return layout.UniformInset(unit.Dp(8)).Layout(gtx, content)
		},
	)
}

func (ui *controlUI) button(gtx layout.Context, click *widget.Clickable, label string, primary bool) layout.Dimensions {
	b := material.Button(ui.theme, click, label)
	b.CornerRadius = 10
	if !primary {
		b.Background = color.NRGBA{R: 0x26, G: 0x32, B: 0x2B, A: 0xFF}
		b.Color = ui.fg
	}
	return b.Layout(gtx)
}

func (ui *controlUI) serviceBody(gtx layout.Context) layout.Dimensions {
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Alignment: layout.Middle}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					l := material.Body1(ui.theme, "● 运行中")
					l.Color = ui.ok
					return l.Layout(gtx)
				}),
				layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.smallLabel(gtx, "启动于 "+ui.info.startedAt.Format("15:04:05"))
				}),
			)
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(14)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.smallLabel(gtx, "作业板地址")
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(4)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.field(gtx, func(gtx layout.Context) layout.Dimensions {
				return material.Editor(ui.theme, &ui.addrEditor, "").Layout(gtx)
			})
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(12)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.smallLabel(gtx, "数据目录")
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(4)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return ui.field(gtx, func(gtx layout.Context) layout.Dimensions {
				return material.Editor(ui.theme, &ui.dataEditor, "").Layout(gtx)
			})
		}),
		layout.Rigid(layout.Spacer{Height: unit.Dp(16)}.Layout),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions {
			return layout.Flex{Alignment: layout.Middle}.Layout(gtx,
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.button(gtx, &ui.openBtn, "打开作业板", true)
				}),
				layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.button(gtx, &ui.folderBtn, "打开数据文件夹", false)
				}),
				layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
				layout.Rigid(func(gtx layout.Context) layout.Dimensions {
					return ui.button(gtx, &ui.copyBtn, "复制地址", false)
				}),
			)
		}),
	)
}

func (ui *controlUI) settingsBody(gtx layout.Context) layout.Dimensions {
	rows := []layout.Widget{
		func(gtx layout.Context) layout.Dimensions {
			return material.CheckBox(ui.theme, &ui.autoCheck, "开机自动启动").Layout(gtx)
		},
		func(gtx layout.Context) layout.Dimensions {
			return material.CheckBox(ui.theme, &ui.silentCheck, "静默启动（仅托盘）").Layout(gtx)
		},
		func(gtx layout.Context) layout.Dimensions {
			return material.CheckBox(ui.theme, &ui.minCheck, "启动后最小化到托盘").Layout(gtx)
		},
		func(gtx layout.Context) layout.Dimensions {
			return material.CheckBox(ui.theme, &ui.closeCheck, "关闭窗口时最小化到托盘").Layout(gtx)
		},
		func(gtx layout.Context) layout.Dimensions {
			return material.CheckBox(ui.theme, &ui.browserCheck, "启动后自动打开作业板").Layout(gtx)
		},
	}
	children := make([]layout.FlexChild, 0, len(rows)+3)
	for _, row := range rows {
		children = append(children, layout.Rigid(row))
	}
	children = append(children, layout.Rigid(layout.Spacer{Height: unit.Dp(8)}.Layout))
	children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
		text := "静默启动：不显示本窗口，也不自动打开作业板，只在托盘运行。\n启动后最小化到托盘：不显示本窗口，但仍会自动打开作业板（除非同时开启静默启动）。\n关闭窗口时最小化到托盘：点击窗口关闭按钮后隐藏到托盘，服务继续运行。\n开机自动启动写入当前用户注册表启动项；移动 exe 位置后请重新勾选一次。"
		if !autoStartSupported() {
			text = "开机自动启动仅支持 Windows。\n静默启动：不显示本窗口，也不自动打开作业板，只在托盘运行。\n启动后最小化到托盘：不显示本窗口，但仍会自动打开作业板（除非同时开启静默启动）。\n关闭窗口时最小化到托盘：点击窗口关闭按钮后隐藏到托盘，服务继续运行。"
		}
		l := material.Body2(ui.theme, text)
		l.Color = ui.muted
		return l.Layout(gtx)
	}))
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx, children...)
}

func (ui *controlUI) footer(gtx layout.Context) layout.Dimensions {
	hint := ui.hintText()
	children := []layout.FlexChild{
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			l := material.Body2(ui.theme, hint)
			l.Color = ui.muted
			return l.Layout(gtx)
		}),
		layout.Rigid(layout.Spacer{Width: unit.Dp(12)}.Layout),
	}
	if traySupported() {
		children = append(children,
			layout.Rigid(func(gtx layout.Context) layout.Dimensions {
				return ui.button(gtx, &ui.minimizeBtn, "最小化到托盘", false)
			}),
			layout.Rigid(layout.Spacer{Width: unit.Dp(10)}.Layout),
		)
	}
	children = append(children, layout.Rigid(func(gtx layout.Context) layout.Dimensions {
		return ui.button(gtx, &ui.quitBtn, "退出服务器", false)
	}))
	return layout.Flex{Alignment: layout.Middle}.Layout(gtx, children...)
}

func (ui *controlUI) hintText() string {
	ui.mu.Lock()
	defer ui.mu.Unlock()
	return ui.hint
}

func (ui *controlUI) setHint(text string) {
	ui.mu.Lock()
	ui.hint = text
	ui.mu.Unlock()
	if ui.window != nil {
		ui.window.Invalidate()
	}
}

func (ui *controlUI) onAutoStartChanged() {
	enabled := ui.autoCheck.Value
	if enabled {
		exe, err := os.Executable()
		if err == nil {
			err = applyAutoStart(true, exe)
		}
		if err != nil {
			ui.autoCheck.Value = false
			ui.setHint("设置开机自动启动失败：" + err.Error())
			return
		}
	} else if err := applyAutoStart(false, ""); err != nil {
		ui.autoCheck.Value = true
		ui.setHint("取消开机自动启动失败：" + err.Error())
		return
	}
	ui.settings.AutoStart = enabled
	ui.persistSettings()
}

func (ui *controlUI) persistSettings() {
	if err := ui.settings.save(ui.settingsPath); err != nil {
		ui.setHint("保存设置失败：" + err.Error())
		return
	}
	ui.setHint("设置已保存 " + time.Now().Format("15:04:05"))
}

func (ui *controlUI) reportError(err error) {
	ui.setHint("服务器异常：" + err.Error())
	ui.showWindow()
}

func (ui *controlUI) showWindow() {
	ui.mu.Lock()
	quitting := ui.quitting
	ui.mu.Unlock()
	if quitting {
		return
	}
	showMainWindow()
	ui.window.Invalidate()
	ui.window.Perform(system.ActionRaise)
}

func (ui *controlUI) hideWindow() {
	if !traySupported() {
		return
	}
	hideMainWindow()
}

func (ui *controlUI) cleanup() {
	ui.stopOnce.Do(func() {
		ui.mu.Lock()
		ui.quitting = true
		ui.mu.Unlock()
		setControlShow(nil)
		ui.info.Stop()
		stopTray()
		close(ui.done)
	})
}

func (ui *controlUI) quit() {
	ui.mu.Lock()
	quitting := ui.quitting
	ui.mu.Unlock()
	if quitting {
		return
	}
	ui.cleanup()
	ui.window.Perform(system.ActionClose)
}

func openFolder(path string) {
	if path == "" {
		return
	}
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("explorer.exe", path)
	case "darwin":
		cmd = exec.Command("open", path)
	default:
		cmd = exec.Command("xdg-open", path)
	}
	_ = cmd.Start()
}

var _ = system.ActionClose
