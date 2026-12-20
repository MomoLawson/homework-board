package main

import (
	"bytes"
	"encoding/binary"
	"image"
	"image/color"
)

func insideRounded(x, y, size, radius float64) bool {
	cx := x
	if cx < radius {
		cx = radius
	} else if cx > size-radius {
		cx = size - radius
	}
	cy := y
	if cy < radius {
		cy = radius
	} else if cy > size-radius {
		cy = size - radius
	}
	dx, dy := x-cx, y-cy
	return dx*dx+dy*dy <= radius*radius
}

func fillIconRect(img *image.NRGBA, x0, y0, x1, y1 int, c color.NRGBA) {
	b := img.Bounds()
	for y := y0; y < y1; y++ {
		for x := x0; x < x1; x++ {
			if image.Pt(x, y).In(b) {
				img.SetNRGBA(x, y, c)
			}
		}
	}
}

// buildIconImage 生成 64×64 的程序图标：深色圆角底 + 琥珀色书脊 + 浅色横线。
func buildIconImage() *image.NRGBA {
	const size = 64
	img := image.NewNRGBA(image.Rect(0, 0, size, size))
	for y := 0; y < size; y++ {
		for x := 0; x < size; x++ {
			if !insideRounded(float64(x)+0.5, float64(y)+0.5, size, 14) {
				continue
			}
			shade := uint8(24 - y/8)
			img.SetNRGBA(x, y, color.NRGBA{R: shade + 4, G: shade + 12, B: shade + 2, A: 255})
		}
	}
	amber := color.NRGBA{R: 0xF2, G: 0xB2, B: 0x3E, A: 0xFF}
	white := color.NRGBA{R: 0xEE, G: 0xF4, B: 0xEC, A: 0xFF}
	dim := color.NRGBA{R: 0x7E, G: 0x99, B: 0x87, A: 0xFF}
	fillIconRect(img, 11, 14, 17, 50, amber)
	fillIconRect(img, 23, 19, 51, 23, white)
	fillIconRect(img, 23, 28, 45, 31, dim)
	fillIconRect(img, 23, 36, 49, 39, dim)
	fillIconRect(img, 23, 44, 39, 47, dim)
	return img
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
