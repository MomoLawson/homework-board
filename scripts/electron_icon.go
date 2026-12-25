// 把品牌 256×256 PNG 转为 Windows ICO（32 位 BMP），供 Electron 应用、托盘和安装器使用。
// 用法：go run scripts/electron_icon.go branding/logo-256.png electron/assets/icon.ico
package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"image"
	"image/draw"
	"image/png"
	"os"
)

func loadIcon(path string) (*image.NRGBA, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	img, err := png.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, err
	}
	b := img.Bounds()
	if b.Dx() != 256 || b.Dy() != 256 {
		return nil, fmt.Errorf("icon must be 256x256, got %dx%d", b.Dx(), b.Dy())
	}
	if nrgba, ok := img.(*image.NRGBA); ok {
		return nrgba, nil
	}
	dst := image.NewNRGBA(image.Rect(0, 0, 256, 256))
	draw.Draw(dst, dst.Bounds(), img, b.Min, draw.Src)
	return dst, nil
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
	header[6] = byte(w) // 256 编码为 0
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
	if len(os.Args) != 3 {
		fmt.Fprintln(os.Stderr, "usage: go run scripts/electron_icon.go <logo-256.png> <icon.ico>")
		os.Exit(2)
	}
	img, err := loadIcon(os.Args[1])
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	data := buildICO(img)
	if err := os.WriteFile(os.Args[2], data, 0o644); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("wrote", os.Args[2], len(data))
}
