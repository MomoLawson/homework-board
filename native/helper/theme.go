package main

import (
	"bytes"
	_ "embed"
	"image/png"

	"gioui.org/font/opentype"
	"gioui.org/op/paint"
	"gioui.org/text"
	"gioui.org/unit"
	"gioui.org/widget/material"
)

// 内置字体与 Logo：辅助工具不依赖系统字体，避免中文缺字或不同电脑字体不一致。
//
//go:embed fonts/NotoSansCJKsc-Regular.otf
var bundledFont []byte

//go:embed logo.png
var helperLogoPNG []byte

func newBundledTheme() *material.Theme {
	th := material.NewTheme()
	th.TextSize = unit.Sp(14)
	if faces, err := opentype.ParseCollection(bundledFont); err == nil && len(faces) > 0 {
		th.Shaper = text.NewShaper(text.NoSystemFonts(), text.WithCollection(faces))
	}
	return th
}

func helperLogoOp() paint.ImageOp {
	img, err := png.Decode(bytes.NewReader(helperLogoPNG))
	if err != nil {
		return paint.ImageOp{}
	}
	return paint.NewImageOp(img)
}
