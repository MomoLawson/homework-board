// 生成 Electron 使用的 256×256 程序图标（ICO 内嵌 32 位 BMP）。
// 用法：go run scripts/electron_icon.go electron/assets/icon.ico
package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"image"
	"image/color"
	"os"
)

func insideRounded(x, y, size, radius float64) bool {
	cx, cy := x, y
	if cx < radius {
		cx = radius
	} else if cx > size-radius {
		cx = size - radius
	}
	if cy < radius {
		cy = radius
	} else if cy > size-radius {
		cy = size - radius
	}
	dx, dy := x-cx, y-cy
	return dx*dx+dy*dy <= radius*radius
}

func fillRect(img *image.NRGBA, x0, y0, x1, y1 int, c color.NRGBA) {
	for y := y0; y < y1; y++ {
		for x := x0; x < x1; x++ {
			if image.Pt(x, y).In(img.Bounds()) {
				img.SetNRGBA(x, y, c)
			}
		}
	}
}

func buildIcon(size int) *image.NRGBA {
	img := image.NewNRGBA(image.Rect(0, 0, size, size))
	s := float64(size) / 64.0
	for y := 0; y < size; y++ {
		for x := 0; x < size; x++ {
			if !insideRounded(float64(x)+0.5, float64(y)+0.5, float64(size), 14*s) {
				continue
			}
			shade := uint8(24 - y/8)
			img.SetNRGBA(x, y, color.NRGBA{R: shade + 4, G: shade + 12, B: shade + 2, A: 255})
		}
	}
	amber := color.NRGBA{R: 0xF2, G: 0xB2, B: 0x3E, A: 0xFF}
	white := color.NRGBA{R: 0xEE, G: 0xF4, B: 0xEC, A: 0xFF}
	dim := color.NRGBA{R: 0x7E, G: 0x99, B: 0x87, A: 0xFF}
	r := func(v float64) int { return int(v * s) }
	fillRect(img, r(11), r(14), r(17), r(50), amber)
	fillRect(img, r(23), r(19), r(51), r(23), white)
	fillRect(img, r(23), r(28), r(45), r(31), dim)
	fillRect(img, r(23), r(36), r(49), r(39), dim)
	fillRect(img, r(23), r(44), r(39), r(47), dim)
	return img
}

func buildICO(img *image.NRGBA) []byte {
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
	const headerSize = 6 + 16
	const bihSize = 40
	imageSize := bihSize + pixels.Len() + mask.Len()
	out := make([]byte, 0, headerSize+imageSize)
	header := make([]byte, headerSize)
	binary.LittleEndian.PutUint16(header[0:], 0)
	binary.LittleEndian.PutUint16(header[2:], 1)
	binary.LittleEndian.PutUint16(header[4:], 1)
	header[6] = byte(w)
	header[7] = byte(h)
	binary.LittleEndian.PutUint16(header[10:], 1)
	binary.LittleEndian.PutUint16(header[12:], 32)
	binary.LittleEndian.PutUint32(header[14:], uint32(imageSize))
	binary.LittleEndian.PutUint32(header[18:], headerSize)
	out = append(out, header...)
	bih := make([]byte, bihSize)
	binary.LittleEndian.PutUint32(bih[0:], bihSize)
	binary.LittleEndian.PutUint32(bih[4:], uint32(w))
	binary.LittleEndian.PutUint32(bih[8:], uint32(h*2))
	binary.LittleEndian.PutUint16(bih[12:], 1)
	binary.LittleEndian.PutUint16(bih[14:], 32)
	binary.LittleEndian.PutUint32(bih[16:], 0)
	binary.LittleEndian.PutUint32(bih[20:], uint32(pixels.Len()+mask.Len()))
	out = append(out, bih...)
	out = append(out, pixels.Bytes()...)
	out = append(out, mask.Bytes()...)
	return out
}

func main() {
	out := "electron/assets/icon.ico"
	if len(os.Args) > 1 {
		out = os.Args[1]
	}
	data := buildICO(buildIcon(256))
	if err := os.WriteFile(out, data, 0o644); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("wrote", out, len(data))
}
