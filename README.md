# 晚自习作业板

<p align="center"><img src="branding/logo-256.png" width="168" alt="作业板 Logo"></p>

面向教室希沃大屏的离线作业板。提供两种运行方式：

- **Electron 桌面版（5.x，推荐）**：安装 `作业板.exe` 后直接运行，内置托盘、开机自启、自动关机、Gio 原生应用设置和首次引导，不再需要本地 HTTP 服务器。
- **浏览器备用版（5.x）**：单文件 HTML + 原生 Go 本地服务器（Windows 可执行文件），不使用浏览器存储，学习数据保存在 HTML 同级的 `作业数据/`；继续作为备用与开发方式保留。

源码仓库：<https://github.com/MomoLawson/homework-board>（MIT）。正式安装包 / 更新包 / 浏览器备用版全部由 GitHub Actions 构建并发布到 [Releases](https://github.com/MomoLawson/homework-board/releases)。

## 目录

- `作业板.html`：构建产物，由 Actions 或本地 `scripts/build.py` 生成，不提交到仓库。
- `branding/`：选定 Logo（`logo.svg` 矢量原稿、`logo-256.png` / `logo-1024.png` 预览图）。
- `config.yaml`：配置模板。
- `作业板服务器.exe` / `启动作业板.bat`：原生本地启动器（Go 编译，不依赖 PowerShell）。服务器自带 Gio (Direct3D 11) 图形控制台和系统托盘，可设置开机自启动、静默启动、启动后最小化到托盘。
- `server.ps1`：旧版 PowerShell 服务，仅作后备保留，启动器不会调用。
- `native/server/`：浏览器备用版的 Go 服务器源码。
- `native/helper/`：Electron 版的 Gio 辅助工具源码（应用设置、首次引导、独立倒计时、数据迁移/导出）。
- `native/helper/fonts/`：内置 Noto Sans CJK SC 字体与 SIL OFL 1.1 许可证，Gio 设置/引导/倒计时不依赖系统字体。
- `electron/`：Electron 主进程、preload、NSIS 安装器配置与 GBK 更新脚本。
- `使用说明.md`：完整使用说明。
- `src/`：构建源码。
  - `head.html`、`style.css`、`experimental.css`、`body.html`、`app.js`
  - `vendor/`：随页面内嵌的 Lucide 图标（ISC）与 js-yaml（MIT）及许可证
- `scripts/build.py`：生成 `作业板.html`。
- `scripts/package.py`：生成更新包 zip（按需使用，包名带当前日期）。
- `更新包/`：Windows 更新脚本与说明；payload 为生成目录，不纳入 git。

## Electron 5.x 桌面版

- 安装包：`homework-board-setup-5.0.0.exe`（GitHub Releases 中的安装包），NSIS 安装向导，支持当前用户安装 / 所有用户安装、自选安装目录，暂时未签名。
- 数据目录：默认 `%APPDATA%\作业板\作业数据`，应用设置 `%APPDATA%\作业板\应用设置.json`；卸载时默认保留数据，卸载器会询问是否同时删除。
- 托盘：左键打开作业板；右键菜单为「打开作业板 / 作业板设置 / 应用设置 / 退出应用」。单实例运行，再次启动会唤醒已有窗口。
- 首次启动：Gio 五步引导（欢迎 → 数据迁移 → 开机自启与托盘 → 自动关机 → 完成）。
- Gio 辅助工具：`作业板辅助工具.exe`，负责应用设置、首次引导、独立关机倒计时、数据迁移/更改数据目录/U 盘导出与恢复；数据操作成功后会自动重启 Electron 应用。设置与引导采用侧栏 + 卡片布局、竖向滚动，并内置 Noto Sans CJK SC 字体，不依赖系统字体。
- 自动关机：默认关闭；时间默认 22:00，倒计时默认 60 秒（5–600 秒）。作业板窗口聚焦且处于 HTML 全屏时使用板内倒计时，其余情况使用独立倒计时（渲染器可选 WinUI3 风格默认 / Electron，WinUI3 不可用时自动回退 Electron）；取消后当天不再触发，错过不补执行。
- 日常更新：GitHub Releases 中的 `homework-board-update-v5.0.0.zip`（整包程序文件 + `update.ps1`，脚本为 GBK 编码，自动定位安装目录，必要时提权；更新前需手动退出应用，不碰 `%APPDATA%` 数据）。
- 浏览器备用版仍在 Releases 的 `homework-board-browser-vX.Y.Z.zip` 中提供。

## 构建

仓库只保留源码，**正式交付产物全部由 GitHub Actions 构建**：

- push / PR：`.github/workflows/ci.yml` 在 `windows-latest` 上构建并校验 HTML、Go 服务器和更新包；
- 推送 `v*` tag：`.github/workflows/release.yml` 自动创建 GitHub Release 并上传三类资产：Electron NSIS 安装包、Electron 整包更新 zip、浏览器备用版 zip。

本地只用于临时调试构建（产物已被 `.gitignore` 忽略，不提交；正式产物只认 Actions）：

```bash
python scripts/build.py
cd native/server
CGO_ENABLED=0 go test ./...
go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico icon.ico -manifest app.manifest -o rsrc_windows_amd64.syso
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H=windowsgui" -o ../../作业板服务器.exe .
cd ../helper
go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico ../../native/server/icon.ico -o rsrc_windows_amd64.syso
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H=windowsgui" -o ../../electron/helper/作业板辅助工具.exe .
go run ../../scripts/electron_icon.go ../../branding/logo-256.png ../../electron/assets/icon.ico
cd ../../electron
npm ci
npx electron-builder --win nsis --x64 --publish never
python ../scripts/package_electron_update.py v5.0.0
```

本机调试 Electron（macOS/Linux 需把辅助工具换成对应平台构建；`HW_APPDATA_DIR` 可隔离测试数据目录）：

```bash
cd electron
npm start
```

## 本版新增（5.0.0，2026-12）

- **数据文件拆分**：界面/时段/听力/通知等配置保存到 `config.yaml`；超级管理员与学科密码哈希保存到 `security.key`；`_学习数据.json` 只保留输入记忆、课表、提醒音与签名。旧版 `_学习数据.json` 中的 `config` / `security` 首次载入后自动迁移。
- **成熟库**：不再使用手写 YAML/JSON 解析；页面内嵌 js-yaml，Electron 使用 js-yaml 读取校准时间，JSON 使用原生 `JSON.parse`。
- **听力修复**：服务端与 Electron 音频协议支持 Range/206，刷新后能正确识别时长并播放；布置/修改弹窗中的试听按钮可播放/停止；弹窗打开时听力条显示在最上层。
- **关机修复**：板内预览会临时置顶并聚焦；Electron 独立倒计时不再依赖 `fullscreen` 而使用主屏边界；WinUI3 风格倒计时不可用时自动回退 Electron；倒计时使用 `bell.offset_seconds` 校准时间；去掉倒计时页面上的取消按钮，只保留 Esc 取消；文案改为 `SHUTDOWN IN`；打开作业板自动最大化但不全屏。
- **界面**：更多菜单使用全屏遮罩并居中显示；省略号、归档、关闭、设置、麦克风等按钮改用 Lucide 图标；归档按钮不再使用垃圾桶图标；时间/日期右对齐，去掉“校时”文字。
- **设置**：新增「高级」页，可改作业字号/行高/间距/对比度、通知字号、预测参数、听力标题/频谱柱数、时间偏移、发布标签、界面文案、主题色、设置自动保存等原本只能在 YAML 里改的项目；新增「关于」页（GitHub、MIT 等许可证信息）；新增实验性高对比度界面。
- **输入与文案**：输入框内 IDE 式补全（Tab / → 接受）；已有文字时点「猜你想输」用 `;` 分隔并追加整句；违禁词匹配忽略空格与零宽字符；不收作业单独显示为「x 项不收」。
- **希沃快捷按钮**：设置 `HW_SEEWO_BOARD` / `HW_SEEWO_VISUALIZER`（或把程序目录加入 PATH）后，按钮使用对应 exe 的图标。
- **其他**：修复连续点击后按钮偶发无响应；倒计时/设置/迁移/输入等测试补充。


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

数据文件夹中：`config.yaml` 保存界面/时段/听力/通知等配置，`security.key` 保存密码哈希，`_学习数据.json` 只保存输入记忆、课表、提醒音与偏好；旧版 `_学习数据.json` 中的 `config` / `security` 会自动迁移到新文件。
