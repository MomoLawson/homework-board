//go:build !windows

package main

import "errors"

func chooseFolder(title, initial string) (string, error) {
	return "", errors.New("仅 Windows 支持文件夹选择")
}
