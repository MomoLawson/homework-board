package main

import (
	"fmt"
	"image"
	"os"
	"strconv"
	"time"

	"gioui.org/app"
	"gioui.org/font"
	"gioui.org/layout"
	"gioui.org/op"
	"gioui.org/op/clip"
	"gioui.org/op/paint"
	"gioui.org/text"
	"gioui.org/unit"
	"gioui.org/widget"
	"gioui.org/widget/material"
)

type countdownUI struct {
	th      *material.Theme
	preview bool
	seconds int
	endTime time.Time
	cancel  widget.Clickable
}

func runCountdown(seconds int, preview bool) {
	if seconds < 5 {
		seconds = 5
	}
	if seconds > 600 {
		seconds = 600
	}
	ui := &countdownUI{
		th:      material.NewTheme(),
		preview: preview,
		seconds: seconds,
		endTime: time.Now().Add(time.Duration(seconds) * time.Second),
	}
	ui.th.Shaper = text.NewShaper()

	// Windows 下轮询 Esc。倒计时窗口是全屏置顶的，Esc 用于取消本次关机/预览。
	go func() {
		ticker := time.NewTicker(80 * time.Millisecond)
		defer ticker.Stop()
		for range ticker.C {
			if escapePressed() {
				os.Exit(2)
			}
		}
	}()
	time.AfterFunc(time.Duration(seconds)*time.Second, func() { os.Exit(0) })

	go func() {
		w := new(app.Window)
		w.Option(
			app.Title("自动关机倒计时"),
			app.Decorated(false),
			app.TopMost(true),
			app.Fullscreen.Option(),
			app.Size(unit.Dp(1920), unit.Dp(1080)),
		)
		var ops op.Ops
		for {
			switch e := w.Event().(type) {
			case app.DestroyEvent:
				// 用户用 Alt+F4 等方式关闭，被视为取消。
				os.Exit(2)
			case app.FrameEvent:
				gtx := app.NewContext(&ops, e)
				ui.layout(gtx)
				e.Frame(gtx.Ops)
			default:
				handleCountdownPlatformEvent(e)
			}
		}
	}()
	app.Main()
}

func (ui *countdownUI) processClicks(gtx layout.Context) {
	if ui.cancel.Clicked(gtx) {
		os.Exit(2)
	}
}

func (ui *countdownUI) layout(gtx layout.Context) layout.Dimensions {
	ui.processClicks(gtx)
	paint.Fill(gtx.Ops, uiBg)
	remaining := int(time.Until(ui.endTime).Seconds() + 0.999)
	if remaining < 0 {
		remaining = 0
	}
	return layout.Flex{Axis: layout.Vertical}.Layout(gtx,
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.marquee(gtx, false) }),
		layout.Flexed(1, func(gtx layout.Context) layout.Dimensions {
			return layout.Center.Layout(gtx, func(gtx layout.Context) layout.Dimensions {
				gtx.Constraints.Min.X = gtx.Constraints.Max.X/2 + gtx.Dp(unit.Dp(200))
				return layout.Flex{Axis: layout.Vertical, Alignment: layout.Middle}.Layout(gtx,
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						label := "AUTO SHUTDOWN · 自动关机"
						if ui.preview {
							label = "PREVIEW · 自动关机预览"
						}
						l := material.Label(ui.th, unit.Sp(20), label)
						l.Color = uiAccent
						l.Font.Weight = font.Bold
						return l.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(8)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						l := material.Label(ui.th, unit.Sp(240), strconv.Itoa(remaining))
						l.Color = uiText
						l.Font.Weight = font.Bold
						return l.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(4)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						mode := "倒计时结束后将关机"
						if ui.preview {
							mode = "预览不会执行关机，倒计时结束后自动关闭"
						}
						l := material.H5(ui.th, mode)
						l.Color = uiText
						return l.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(18)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						warning := "请保存所有工作。按 Esc 或点击下方按钮可取消本次关机。"
						if ui.preview {
							warning = "按 Esc 或点击下方按钮可提前结束预览。"
						}
						l := material.Body1(ui.th, warning)
						l.Color = uiMuted
						return l.Layout(gtx)
					}),
					layout.Rigid(layout.Spacer{Height: unit.Dp(26)}.Layout),
					layout.Rigid(func(gtx layout.Context) layout.Dimensions {
						label := "取消关机"
						if ui.preview {
							label = "结束预览"
						}
						btn := material.Button(ui.th, &ui.cancel, label)
						btn.Background = uiPanel
						btn.Color = uiText
						return btn.Layout(gtx)
					}),
				)
			})
		}),
		layout.Rigid(func(gtx layout.Context) layout.Dimensions { return ui.marquee(gtx, true) }),
	)
}

func (ui *countdownUI) marquee(gtx layout.Context, bottom bool) layout.Dimensions {
	height := gtx.Dp(unit.Dp(58))
	width := gtx.Constraints.Max.X
	if width <= 0 {
		width = gtx.Dp(unit.Dp(800))
	}
	defer clip.Rect{Max: image.Pt(width, height)}.Push(gtx.Ops).Pop()
	paint.Fill(gtx.Ops, uiPanel)
	phase := int(time.Now().UnixMilli() / 22)
	step := gtx.Dp(unit.Dp(760))
	offset := phase % step
	if bottom {
		offset = step - offset
	}
	textValue := "自动关机倒计时 · AUTO SHUTDOWN · 请保存所有工作 · "
	if bottom {
		textValue = "SHUTDOWN · 请保存所有工作 · 关机倒计时 · "
	}
	for i := -1; i < 3; i++ {
		x := -offset + i*step
		off := op.Offset(image.Pt(x, gtx.Dp(unit.Dp(16)))).Push(gtx.Ops)
		l := material.Label(ui.th, unit.Sp(15), textValue)
		l.Color = uiMuted
		l.Font.Weight = font.Bold
		l.Layout(gtx)
		off.Pop()
	}
	return layout.Dimensions{Size: image.Pt(width, height)}
}

var _ = fmt.Sprintf
