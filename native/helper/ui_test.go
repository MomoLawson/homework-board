package main

import (
	"image"
	"testing"

	"gioui.org/layout"
	"gioui.org/op"
	"gioui.org/unit"
)

func TestSettingsListIsVertical(t *testing.T) {
	ui := newSettingsUI("/tmp/hw-settings-test.json", "/tmp/hw-app", false, defaultSettings())
	if ui.list.Axis != layout.Vertical {
		t.Fatal("settings list must scroll vertically")
	}
}

func TestUILayoutSmoke(t *testing.T) {
	for _, firstRun := range []bool{false, true} {
		ui := newSettingsUI("/tmp/hw-settings-test.json", "/tmp/hw-app", firstRun, defaultSettings())
		for step := 0; step < 5; step++ {
			ui.step = step
			for tab := 0; tab < 3; tab++ {
				ui.tab = tab
				var ops op.Ops
				gtx := layout.Context{
					Ops:         &ops,
					Metric:      unit.Metric{PxPerDp: 1, PxPerSp: 1},
					Constraints: layout.Exact(image.Pt(1040, 760)),
				}
				dims := ui.layout(gtx)
				if dims.Size.X < 100 || dims.Size.Y < 100 {
					t.Fatalf("bad layout size %v (firstRun=%v step=%d tab=%d)", dims.Size, firstRun, step, tab)
				}
			}
		}
	}
}
