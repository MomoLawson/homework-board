# 晚自习作业板

面向教室希沃大屏的离线作业板。单文件 HTML + 原生 Go 本地服务器（Windows 可执行文件），不使用浏览器存储，学习数据保存在 HTML 同级的 `作业数据/`。

源码仓库：<https://github.com/MomoLawson/homework-board>（MIT）。正式安装包 / 更新包 / 浏览器备用版全部由 GitHub Actions 构建并发布到 [Releases](https://github.com/MomoLawson/homework-board/releases)。

## 目录

- `作业板.html`：构建产物，由 Actions 或本地 `scripts/build.py` 生成，不提交到仓库。
- `config.yaml`：配置模板。
- `作业板服务器.exe` / `启动作业板.bat`：原生本地启动器（Go 编译，不依赖 PowerShell）。服务器自带 Gio (Direct3D 11) 图形控制台和系统托盘，可设置开机自启动、静默启动、启动后最小化到托盘。
- `server.ps1`：旧版 PowerShell 服务，仅作后备保留，启动器不会调用。
- `native/server/`：原生服务器 Go 源码。
- `使用说明.md`：完整使用说明。
- `src/`：构建源码。
  - `head.html`、`style.css`、`experimental.css`、`body.html`、`app.js`
- `scripts/build.py`：生成 `作业板.html`。
- `scripts/package.py`：生成更新包 zip（按需使用，包名带当前日期）。
- `更新包/`：Windows 更新脚本与说明；payload 为生成目录，不纳入 git。

## 构建

仓库只保留源码，**正式交付产物全部由 GitHub Actions 构建**：

- push / PR：`.github/workflows/ci.yml` 在 `windows-latest` 上构建并校验 HTML、Go 服务器和更新包；
- 推送 `v*` tag：`.github/workflows/release.yml` 自动创建 GitHub Release 并上传浏览器备用版 zip、更新包 zip（Electron 4.x 起还会上传 NSIS 安装包和 Electron 更新包）。

本地只用于临时调试构建（产物已被 `.gitignore` 忽略，不提交）：

```bash
python scripts/build.py
cd native/server
CGO_ENABLED=0 go test ./...
go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico icon.ico -manifest app.manifest -o rsrc_windows_amd64.syso
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H=windowsgui" -o ../../作业板服务器.exe .
python ../scripts/package.py
```

## 本版新增（2026-12）

- 修复：更多菜单居中并改为按钮排；浅色主题柔化且已收列表不再用卡片；听力暂停/结束后仍可拖进度；频谱按 40Hz–4kHz 对数取峰值；倍速菜单配色与顺序；不收作业分界线对齐；按学科分类字号与最多三栏；顶栏按钮右对齐；到点前的「标记已收」与上移/下移同款；全部交齐提示；旧数据字段/形状自动兼容。
- 新增通知系统、定时提醒（可倒计时）、定时答案（文字/图片）、听力自动播放前预告倒计时、ClassIsland 课表读取并显示当前课程、希沃白板/视频展台快捷按钮、违禁词排除词、原生服务器与防重复启动。
- 服务器新增 Gio 图形控制台与系统托盘：查看运行状态/地址/数据目录，设置开机自启动、静默启动、启动后最小化到托盘、关闭窗口时最小化到托盘、启动后自动打开作业板。
- 修复：服务器任意页面路径 404；`update.ps1` 改用 GBK 编码；听力播完自动关闭播放界面；播放/暂停时拖动进度不再跳回 00:00 重播；频谱提高 FFT 分辨率并做频段插值，左侧不再多根齐平；ClassIsland 课间显示自定义 `BreakName`，兼容 `OrderedSchedules` / `OverlayClassPlanId` / `TempClassPlanId` 临时换课并支持文件夹自动刷新；撤销“到点自动已收”后不再重复标记和弹通知。
- 实验开关：禁用右键、更多动画、减弱动画、动态字号、到点自动标记已收。
- 性能：默认移除大面积毛玻璃/噪点混合/每帧鼠标高光，输入与点击更跟手。

## 更新包

只有在明确需要更新包时（例如要拿到教室电脑上更新）才执行：

```bash
python3 scripts/package.py
```

包名自动使用当天日期，例如 `作业板更新包_20261213.zip`；同一目录下旧日期的包会被自动删除，避免误用。平时不要运行，也不要把更新包当作提交内容。

## 数据

`作业数据/`、升级备份目录和预览图不纳入 git。真实作业数据只在本地数据文件夹中保存。
