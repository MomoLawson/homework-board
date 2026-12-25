package main

import (
	"bytes"
	_ "embed"
	"encoding/binary"
	"image"
	"image/draw"
	"image/png"
)

// icon.png 是选定品牌 Logo 的 256×256 版本；嵌入后用于托盘、Gio 控制台和 exe 图标。
//
//go:embed icon.png
var iconPNG []byte

// buildIconImage 返回内嵌的品牌图标（透明圆角外缘）。
func buildIconImage() *image.NRGBA {
	img, err := png.Decode(bytes.NewReader(iconPNG))
	if err != nil {
		panic("decode embedded icon.png: " + err.Error())
	}
	if nrgba, ok := img.(*image.NRGBA); ok {
		return nrgba
	}
	b := img.Bounds()
	dst := image.NewNRGBA(image.Rect(0, 0, b.Dx(), b.Dy()))
	draw.Draw(dst, dst.Bounds(), img, b.Min, draw.Src)
	return dst
}

// buildICOBytes 生成 32 位 BMP ICO（Windows 托盘与窗口图标使用）。
func buildICOBytes() []byte {
	img := buildIconImage()
	b := img.Bounds()
	w, h := b.Dx(), b.Dy()

	pixels := bytes.NewBuffer(make([]byte, 0, w*h*4))
	maskRowBytes := ((w + 31) / 32) * 4
	mask := bytes.NewBuffer(make([]byte, 0, h*maskRowBytes))
	row := make([]byte, maskRowBytes)
	for y := h - 1; y >= 0; y-- {
		for i := range row {
			row[i] = 0
		}
		for x := 0; x < w; x++ {
			c := img.NRGBAAt(x, y)
			pixels.Write([]byte{c.B, c.G, c.R, c.A})
			if c.A < 128 {
				row[x/8] |= 1 << (7 - uint(x%8))
			}
		}
		mask.Write(row)
	}

	const iconHeaderSize = 6 + 16
	const bitmapInfoHeaderSize = 40
	imageSize := bitmapInfoHeaderSize + pixels.Len() + mask.Len()

	out := make([]byte, 0, iconHeaderSize+imageSize)
	header := make([]byte, iconHeaderSize)
	binary.LittleEndian.PutUint16(header[0:], 0) // reserved
	binary.LittleEndian.PutUint16(header[2:], 1) // icon
	binary.LittleEndian.PutUint16(header[4:], 1) // one image
	header[6] = byte(w)
	header[7] = byte(h)
	header[8] = 0
	header[9] = 0
	binary.LittleEndian.PutUint16(header[10:], 1)  // planes
	binary.LittleEndian.PutUint16(header[12:], 32) // bpp
	binary.LittleEndian.PutUint32(header[14:], uint32(imageSize))
	binary.LittleEndian.PutUint32(header[18:], iconHeaderSize)
	out = append(out, header...)

	bih := make([]byte, bitmapInfoHeaderSize)
	binary.LittleEndian.PutUint32(bih[0:], bitmapInfoHeaderSize)
	binary.LittleEndian.PutUint32(bih[4:], uint32(w))
	binary.LittleEndian.PutUint32(bih[8:], uint32(h*2)) // XOR + AND
	binary.LittleEndian.PutUint16(bih[12:], 1)
	binary.LittleEndian.PutUint16(bih[14:], 32)
	binary.LittleEndian.PutUint32(bih[16:], 0) // BI_RGB
	binary.LittleEndian.PutUint32(bih[20:], uint32(pixels.Len()+mask.Len()))
	out = append(out, bih...)
	out = append(out, pixels.Bytes()...)
	out = append(out, mask.Bytes()...)
	return out
}
