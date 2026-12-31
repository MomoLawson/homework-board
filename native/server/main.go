// 晚自习作业板 · 原生本地服务器
// 不依赖 PowerShell / .NET，单个可执行文件即可运行。
package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

const (
	appID     = "homework-board"
	appVer    = "5.0.0"
	basePort  = 17876
	portTries = 5
)

var (
	rootDir     string
	dataRoot    string
	audioRoot   string
	htmlFile    string
	shutdownKey string
)

type serverInfo struct {
	port      int
	url       string
	dataRoot  string
	server    *http.Server
	listener  net.Listener
	startedAt time.Time
}

func (s *serverInfo) Stop() {
	if s == nil {
		return
	}
	if s.server != nil {
		_ = s.server.Close()
	}
	if s.listener != nil {
		_ = s.listener.Close()
	}
}

func main() {
	noBrowser := flag.Bool("no-browser", false, "不自动打开浏览器（测试用）")
	headless := flag.Bool("headless", false, "不启动图形界面，仅以控制台方式运行（调试用）")
	rootFlag := flag.String("root", "", "作业板所在目录（默认是可执行文件所在目录）")
	flag.Parse()

	rootDir = resolveRootDir(*rootFlag)
	if rootDir == "" {
		return
	}
	if !preparePaths() {
		return
	}
	shutdownKey = randomToken()

	settingsPath := filepath.Join(rootDir, uiSettingsFileName)
	settings := loadUISettings(settingsPath)

	// 防止重复打开：有实例就唤醒它的控制窗口（没有窗口则打开浏览器）后退出。
	for p := basePort; p < basePort+portTries; p++ {
		if detectInstance(p) {
			url := fmt.Sprintf("http://127.0.0.1:%d/", p)
			fmt.Println("作业板服务器已经在运行：", url)
			if !*noBrowser && !requestShow(p) {
				openBrowser(url)
			}
			return
		}
	}

	listener, port := openListener()
	if listener == nil {
		fatalBox("作业板服务器", "端口 17876-17880 都被占用，无法启动服务器。请关闭占用端口的程序后重试。")
		return
	}

	info := &serverInfo{
		port:      port,
		url:       fmt.Sprintf("http://127.0.0.1:%d/", port),
		dataRoot:  dataRoot,
		listener:  listener,
		startedAt: time.Now(),
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/api/ping", handlePing)
	mux.HandleFunc("/api/state", handleState)
	mux.HandleFunc("/api/save", handleSave)
	mux.HandleFunc("/api/audio", handleAudioUpload)
	mux.HandleFunc("/api/audio/", handleAudioGet)
	mux.HandleFunc("/api/shutdown", handleShutdown)
	mux.HandleFunc("/api/open", handleOpenApp)
	mux.HandleFunc("/api/app-icon", handleAppIcon)
	mux.HandleFunc("/api/show", handleShow)
	mux.HandleFunc("/", handleRoot)
	info.server = &http.Server{Handler: withCORS(mux), ReadHeaderTimeout: 10 * time.Second}
	serveErr := make(chan error, 1)
	go func() {
		err := info.server.Serve(listener)
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			serveErr <- err
		}
		close(serveErr)
	}()

	fmt.Println("作业板地址：", info.url)
	fmt.Println("数据目录：", dataRoot)

	if *headless {
		fmt.Println("无界面模式运行中，关闭本窗口即可停止服务器。")
		if !*noBrowser {
			openBrowser(info.url)
		}
		for err := range serveErr {
			if err != nil {
				fatalBox("作业板服务器", "服务器异常退出："+err.Error())
			}
		}
		return
	}

	runControlUI(info, settings, settingsPath, *noBrowser, serveErr)
}

func resolveRootDir(flagValue string) string {
	dir := flagValue
	if dir == "" {
		exe, err := os.Executable()
		if err != nil {
			fatalBox("作业板服务器", "无法确定程序所在目录："+err.Error())
			return ""
		}
		dir = filepath.Dir(exe)
	}
	dir, _ = filepath.Abs(dir)
	return dir
}

func preparePaths() bool {
	dataRoot = filepath.Join(rootDir, "作业数据")
	audioRoot = filepath.Join(dataRoot, "音频")
	if err := os.MkdirAll(audioRoot, 0o755); err != nil {
		fatalBox("作业板服务器", "无法创建数据目录："+err.Error())
		return false
	}
	htmls, _ := filepath.Glob(filepath.Join(rootDir, "*.html"))
	for _, candidate := range htmls {
		if filepath.Base(candidate) == "作业板.html" {
			htmlFile = candidate
			break
		}
	}
	if htmlFile == "" && len(htmls) > 0 {
		htmlFile = htmls[0]
	}
	if htmlFile == "" {
		fatalBox("作业板服务器", "找不到 .html 文件，请把 作业板服务器.exe 和 作业板.html 放在同一文件夹。")
		return false
	}
	return true
}

func openListener() (net.Listener, int) {
	for p := basePort; p < basePort+portTries; p++ {
		l, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", p))
		if err == nil {
			return l, p
		}
	}
	return nil, 0
}

func requestShow(port int) bool {
	client := &http.Client{Timeout: 700 * time.Millisecond}
	resp, err := client.Post(fmt.Sprintf("http://127.0.0.1:%d/api/show", port), "application/json", nil)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return false
	}
	var data map[string]any
	if json.NewDecoder(resp.Body).Decode(&data) != nil {
		return false
	}
	ok, _ := data["ok"].(bool)
	return ok
}

func handleShow(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if triggerControlShow() {
		writeJSON(w, http.StatusOK, []byte(`{"ok":true}`))
		return
	}
	writeJSON(w, http.StatusOK, []byte(`{"ok":false,"headless":true}`))
}

func fatalBox(title, text string) {
	fmt.Fprintln(os.Stderr, text)
	showMessageBox(title, text)
}

func randomToken() string {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		return fmt.Sprintf("%d", time.Now().UnixNano())
	}
	return hex.EncodeToString(buf)
}

func detectInstance(port int) bool {
	client := &http.Client{Timeout: 400 * time.Millisecond}
	resp, err := client.Get(fmt.Sprintf("http://127.0.0.1:%d/api/ping", port))
	if err == nil {
		defer resp.Body.Close()
		var data map[string]any
		if json.NewDecoder(resp.Body).Decode(&data) == nil && data["app"] == appID {
			return true
		}
	}
	// 兼容上一版 PowerShell 服务：它没有 /api/ping，但 /api/state 会返回这些字段。
	resp2, err2 := client.Get(fmt.Sprintf("http://127.0.0.1:%d/api/state", port))
	if err2 != nil {
		return false
	}
	defer resp2.Body.Close()
	var state map[string]any
	if json.NewDecoder(resp2.Body).Decode(&state) != nil {
		return false
	}
	_, hasToken := state["shutdownToken"]
	_, hasDate := state["date"]
	_, hasDay := state["day"]
	return hasToken && hasDate && hasDay
}

func openBrowser(url string) {
	if runtime.GOOS == "windows" {
		edgeCandidates := []string{}
		if pf := os.Getenv("ProgramFiles"); pf != "" {
			edgeCandidates = append(edgeCandidates, filepath.Join(pf, "Microsoft", "Edge", "Application", "msedge.exe"))
		}
		if pf := os.Getenv("ProgramFiles(x86)"); pf != "" {
			edgeCandidates = append(edgeCandidates, filepath.Join(pf, "Microsoft", "Edge", "Application", "msedge.exe"))
		}
		for _, edge := range edgeCandidates {
			if _, err := os.Stat(edge); err == nil {
				// 允许自动播放听力，仍保留常规浏览器窗口
				cmd := exec.Command(edge, "--autoplay-policy=no-user-gesture-required", url)
				if err := cmd.Start(); err == nil {
					return
				}
			}
		}
		_ = exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
		return
	}
	if runtime.GOOS == "darwin" {
		_ = exec.Command("open", url).Start()
		return
	}
	_ = exec.Command("xdg-open", url).Start()
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Cache-Control", "no-store")
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, body []byte) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_, _ = w.Write(body)
}

func handlePing(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, []byte(`{"app":"`+appID+`","version":"`+appVer+`"}`))
}

func readRaw(path string) json.RawMessage {
	data, err := os.ReadFile(path)
	if err != nil || len(strings.TrimSpace(string(data))) == 0 {
		return json.RawMessage("null")
	}
	if !json.Valid(data) {
		return json.RawMessage("null")
	}
	return json.RawMessage(data)
}

func handleState(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	date := r.URL.Query().Get("date")
	if date == "" {
		date = time.Now().Format("2006-01-02")
	}
	if !validDate(date) {
		http.Error(w, "invalid date", http.StatusBadRequest)
		return
	}
	configYAML, _ := os.ReadFile(filepath.Join(dataRoot, "config.yaml"))
	state := map[string]any{
		"global":        readRaw(filepath.Join(dataRoot, "_学习数据.json")),
		"globalBackup":  readRaw(filepath.Join(dataRoot, "_学习数据.orig.json")),
		"day":           readRaw(filepath.Join(dataRoot, date, "作业.json")),
		"dayBackup":     readRaw(filepath.Join(dataRoot, date, "作业.orig.json")),
		"configYaml":    string(configYAML),
		"security":      readRaw(filepath.Join(dataRoot, "security.key")),
		"date":          date,
		"shutdownToken": shutdownKey,
	}
	body, _ := json.Marshal(state)
	writeJSON(w, http.StatusOK, body)
}

func validDate(date string) bool {
	if len(date) != 10 {
		return false
	}
	_, err := time.Parse("2006-01-02", date)
	return err == nil
}

func handleSave(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, 64<<20))
	if err != nil {
		http.Error(w, "read body failed", http.StatusBadRequest)
		return
	}
	var payload struct {
		Global     json.RawMessage            `json:"global"`
		Days       map[string]json.RawMessage `json:"days"`
		ConfigYaml string                     `json:"configYaml"`
		Security   json.RawMessage            `json:"security"`
	}
	if err := json.Unmarshal(body, &payload); err != nil {
		http.Error(w, "invalid json", http.StatusBadRequest)
		return
	}
	if len(payload.Global) > 0 && string(payload.Global) != "null" {
		// 配置与密码分别写入 config.yaml / security.key，旧字段不留在 _学习数据.json。
		compact := compactGlobalJSON(payload.Global)
		if err := os.WriteFile(filepath.Join(dataRoot, "_学习数据.json"), compact, 0o644); err != nil {
			http.Error(w, "save failed", http.StatusInternalServerError)
			return
		}
		_ = os.WriteFile(filepath.Join(dataRoot, "_学习数据.orig.json"), compact, 0o644)
	}
	if strings.TrimSpace(payload.ConfigYaml) != "" {
		if err := os.WriteFile(filepath.Join(dataRoot, "config.yaml"), []byte(payload.ConfigYaml), 0o644); err != nil {
			http.Error(w, "save config failed", http.StatusInternalServerError)
			return
		}
	}
	if len(payload.Security) > 0 && string(payload.Security) != "null" {
		if !json.Valid(payload.Security) {
			http.Error(w, "invalid security data", http.StatusBadRequest)
			return
		}
		if err := os.WriteFile(filepath.Join(dataRoot, "security.key"), compactJSON(payload.Security), 0o644); err != nil {
			http.Error(w, "save security failed", http.StatusInternalServerError)
			return
		}
	}
	for day, raw := range payload.Days {
		if !validDate(day) || len(raw) == 0 || string(raw) == "null" {
			continue
		}
		dir := filepath.Join(dataRoot, day)
		if err := os.MkdirAll(dir, 0o755); err != nil {
			http.Error(w, "save failed", http.StatusInternalServerError)
			return
		}
		compact := compactJSON(raw)
		if err := os.WriteFile(filepath.Join(dir, "作业.json"), compact, 0o644); err != nil {
			http.Error(w, "save failed", http.StatusInternalServerError)
			return
		}
		_ = os.WriteFile(filepath.Join(dir, "作业.orig.json"), compact, 0o644)
	}
	writeJSON(w, http.StatusOK, []byte(`{"ok":true}`))
}

func compactJSON(raw json.RawMessage) []byte {
	var v any
	if err := json.Unmarshal(raw, &v); err != nil {
		return raw
	}
	out, err := json.Marshal(v)
	if err != nil {
		return raw
	}
	return out
}

func compactGlobalJSON(raw json.RawMessage) []byte {
	var v map[string]any
	if err := json.Unmarshal(raw, &v); err != nil {
		return compactJSON(raw)
	}
	delete(v, "config")
	delete(v, "security")
	out, err := json.Marshal(v)
	if err != nil {
		return compactJSON(raw)
	}
	return out
}

func safeName(name string) string {
	name = strings.ReplaceAll(name, "\\", "/")
	name = filepath.Base(name)
	if name == "." || name == ".." || name == "/" || name == "" {
		return ""
	}
	return name
}

func handleAudioUpload(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	name := safeName(r.URL.Query().Get("name"))
	if name == "" {
		http.Error(w, "audio name missing", http.StatusBadRequest)
		return
	}
	target := filepath.Join(audioRoot, name)
	tmp := target + ".tmp"
	f, err := os.Create(tmp)
	if err != nil {
		http.Error(w, "save failed", http.StatusInternalServerError)
		return
	}
	_, copyErr := io.Copy(f, io.LimitReader(r.Body, 80<<20))
	closeErr := f.Close()
	if copyErr != nil || closeErr != nil {
		_ = os.Remove(tmp)
		http.Error(w, "save failed", http.StatusInternalServerError)
		return
	}
	if err := os.Rename(tmp, target); err != nil {
		_ = os.Remove(tmp)
		http.Error(w, "save failed", http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, []byte(`{"ok":true}`))
}

func mimeFor(name string) string {
	switch strings.ToLower(filepath.Ext(name)) {
	case ".html":
		return "text/html; charset=utf-8"
	case ".yaml", ".yml":
		return "text/yaml; charset=utf-8"
	case ".json":
		return "application/json; charset=utf-8"
	case ".css":
		return "text/css; charset=utf-8"
	case ".js":
		return "application/javascript; charset=utf-8"
	case ".png":
		return "image/png"
	case ".svg":
		return "image/svg+xml"
	case ".mp3":
		return "audio/mpeg"
	case ".wav":
		return "audio/wav"
	case ".ogg":
		return "audio/ogg"
	case ".m4a":
		return "audio/mp4"
	case ".aac":
		return "audio/aac"
	case ".flac":
		return "audio/flac"
	case ".webm":
		return "audio/webm"
	default:
		return "application/octet-stream"
	}
}

func handleAudioGet(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	name := safeName(strings.TrimPrefix(r.URL.Path, "/api/audio/"))
	if name == "" {
		http.NotFound(w, r)
		return
	}
	target := filepath.Join(audioRoot, name)
	file, err := os.Open(target)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil || info.IsDir() {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", mimeFor(name))
	w.Header().Set("Accept-Ranges", "bytes")
	// ServeContent 负责 Range / 206 / Content-Length，浏览器才能得到准确时长并拖动进度。
	http.ServeContent(w, r, name, info.ModTime(), file)
}

func handleShutdown(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var payload struct {
		Token string `json:"token"`
	}
	body, _ := io.ReadAll(io.LimitReader(r.Body, 64<<10))
	_ = json.Unmarshal(body, &payload)
	if payload.Token == "" || payload.Token != shutdownKey {
		writeJSON(w, http.StatusBadRequest, []byte(`{"ok":false,"error":"bad token"}`))
		return
	}
	if runtime.GOOS != "windows" {
		writeJSON(w, http.StatusBadRequest, []byte(`{"ok":false,"demo":true,"error":"not windows"}`))
		return
	}
	if err := exec.Command("shutdown.exe", "/s", "/t", "0", "/f").Start(); err != nil {
		writeJSON(w, http.StatusInternalServerError, []byte(`{"ok":false,"error":"shutdown failed"}`))
		return
	}
	writeJSON(w, http.StatusOK, []byte(`{"ok":true}`))
}

func handleOpenApp(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var payload struct {
		App string `json:"app"`
	}
	body, _ := io.ReadAll(io.LimitReader(r.Body, 64<<10))
	_ = json.Unmarshal(body, &payload)
	var exePath string
	var err error
	switch payload.App {
	case "board":
		exePath, err = findSeewo("board")
	case "visualizer":
		exePath, err = findSeewo("visualizer")
	default:
		writeJSON(w, http.StatusBadRequest, []byte(`{"ok":false,"error":"unknown app"}`))
		return
	}
	if err != nil {
		msg, _ := json.Marshal(map[string]any{"ok": false, "error": err.Error()})
		writeJSON(w, http.StatusNotFound, msg)
		return
	}
	if err := exec.Command(exePath).Start(); err != nil {
		msg, _ := json.Marshal(map[string]any{"ok": false, "error": "启动失败：" + err.Error()})
		writeJSON(w, http.StatusInternalServerError, msg)
		return
	}
	writeJSON(w, http.StatusOK, []byte(`{"ok":true}`))
}

// 返回希沃程序的关联图标（Windows 下用系统 Shell 提取 exe 图标为 PNG）。
func handleAppIcon(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if runtime.GOOS != "windows" {
		http.NotFound(w, r)
		return
	}
	kind := r.URL.Query().Get("app")
	if kind != "board" && kind != "visualizer" {
		http.Error(w, "unknown app", http.StatusBadRequest)
		return
	}
	exePath, err := findSeewo(kind)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	tmp, err := os.CreateTemp("", "hw-app-icon-*.png")
	if err != nil {
		http.Error(w, "icon failed", http.StatusInternalServerError)
		return
	}
	outPath := tmp.Name()
	_ = tmp.Close()
	defer os.Remove(outPath)
	script := `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; $icon=[System.Drawing.Icon]::ExtractAssociatedIcon($env:HW_ICON_TARGET); if($null -eq $icon){exit 1}; $icon.ToBitmap().Save($env:HW_ICON_OUT,[System.Drawing.Imaging.ImageFormat]::Png)`
	cmd := exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script)
	cmd.Env = append(os.Environ(), "HW_ICON_TARGET="+exePath, "HW_ICON_OUT="+outPath)
	if err := cmd.Run(); err != nil {
		http.NotFound(w, r)
		return
	}
	data, err := os.ReadFile(outPath)
	if err != nil || len(data) == 0 {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "image/png")
	w.Header().Set("Cache-Control", "private, max-age=86400")
	_, _ = w.Write(data)
}

// 查找希沃程序。可用环境变量 HW_SEEWO_BOARD / HW_SEEWO_VISUALIZER 指定 exe 路径。
func findSeewo(kind string) (string, error) {
	envKey := "HW_SEEWO_BOARD"
	names := []string{"easynote.exe", "easynote5.exe", "seewoeasinote.exe", "希沃白板.exe"}
	label := "希沃白板"
	if kind == "visualizer" {
		envKey = "HW_SEEWO_VISUALIZER"
		names = []string{"seewovisualizer.exe", "visualizer.exe", "vshow.exe", "seewovideoshow.exe", "easistudio.exe", "希沃视频展台.exe"}
		label = "希沃视频展台"
	}
	if custom := strings.TrimSpace(os.Getenv(envKey)); custom != "" {
		if _, err := os.Stat(custom); err == nil {
			return custom, nil
		}
		return "", fmt.Errorf("环境变量 %s 指向的文件不存在", envKey)
	}
	if runtime.GOOS != "windows" {
		return "", fmt.Errorf("仅 Windows 支持打开%s", label)
	}
	for _, dir := range filepath.SplitList(os.Getenv("PATH")) {
		if dir == "" {
			continue
		}
		for _, name := range names {
			candidate := filepath.Join(dir, name)
			if info, err := os.Stat(candidate); err == nil && !info.IsDir() {
				return candidate, nil
			}
		}
	}
	roots := []string{}
	for _, key := range []string{"ProgramFiles", "ProgramFiles(x86)", "ProgramData", "LOCALAPPDATA"} {
		if v := os.Getenv(key); v != "" {
			roots = append(roots, v)
		}
	}
	var found string
	for _, root := range roots {
		entries, err := os.ReadDir(root)
		if err != nil {
			continue
		}
		for _, entry := range entries {
			if !entry.IsDir() {
				continue
			}
			lower := strings.ToLower(entry.Name())
			if !strings.Contains(lower, "seewo") && !strings.Contains(entry.Name(), "希沃") {
				continue
			}
			base := filepath.Join(root, entry.Name())
			_ = filepath.WalkDir(base, func(path string, d os.DirEntry, walkErr error) error {
				if found != "" || walkErr != nil {
					return filepath.SkipDir
				}
				if d.IsDir() {
					depth := strings.Count(strings.TrimPrefix(path, base), string(os.PathSeparator))
					if depth > 4 {
						return filepath.SkipDir
					}
					return nil
				}
				name := strings.ToLower(d.Name())
				for _, want := range names {
					if strings.EqualFold(name, want) {
						found = path
						return filepath.SkipAll
					}
				}
				return nil
			})
			if found != "" {
				break
			}
		}
		if found != "" {
			break
		}
	}
	if found == "" {
		return "", fmt.Errorf("没有找到%s（可设置环境变量 %s 指定 exe 路径）", label, envKey)
	}
	return found, nil
}

func handleRoot(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	clean := filepath.Clean(r.URL.Path)
	if clean == "/config.yaml" {
		data, err := os.ReadFile(filepath.Join(rootDir, "config.yaml"))
		if err != nil {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/yaml; charset=utf-8")
		_, _ = w.Write(data)
		return
	}
	// 任何非 API 的页面路径都返回作业板入口，避免带尾斜杠、索引页或编码差异时出现 404。
	if strings.HasPrefix(clean, "/api/") {
		http.NotFound(w, r)
		return
	}
	data, err := os.ReadFile(htmlFile)
	if err != nil {
		http.Error(w, "作业板.html 读取失败", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = w.Write(data)
}
