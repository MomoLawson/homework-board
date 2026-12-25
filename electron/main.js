'use strict';

const {
  app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, dialog, protocol,
  net, screen, shell
} = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { spawn } = require('child_process');

const APP_DIR_NAME = '作业板';
const DATA_DIR_NAME = '作业数据';
const SETTINGS_FILE = '应用设置.json';
const SHUTDOWN_STATE_FILE = '自动关机状态.json';
const APP_ID = 'cn.homeworkboard.app';

const DEFAULT_SETTINGS = {
  autoStart: true,
  silentStart: true,
  startMinimized: false,
  minimizeOnClose: true,
  openBrowser: true,
  autoShutdownEnabled: false,
  autoShutdownTime: '22:00',
  autoShutdownSeconds: 60,
  countdownRenderer: 'gio',
  dataDir: '',
  dataRevision: 0,
  firstRunCompleted: false
};

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// 在获取单实例锁前先隔离运行时目录；作业数据/应用设置仍位于 %APPDATA%\作业板。
try {
  const earlyAppDir = process.env.HW_APPDATA_DIR
    ? path.resolve(process.env.HW_APPDATA_DIR)
    : path.join(app.getPath('appData'), APP_DIR_NAME);
  app.setPath('userData', path.join(earlyAppDir, '运行时'));
} catch (e) { /* ignore */ }

protocol.registerSchemesAsPrivileged([{
  scheme: 'hw-media',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, bypassCSP: true }
}]);

let singleInstance = false;
try {
  singleInstance = app.requestSingleInstanceLock();
} catch (e) {
  singleInstance = true;
}
if (!singleInstance) {
  app.quit();
}

let appDir = '';
let settingsPath = '';
let defaultDataDir = '';
let settings = { ...DEFAULT_SETTINGS };
let activeDataDir = '';
let activeDataRevision = 0;
let boardWindow = null;
let boardLoaded = false;
let boardFullscreen = false;
let tray = null;
let quitting = false;
let firstRunInProgress = false;
let settingsHelpers = new Set();
let pendingDataRestart = false;
let lastAppliedAutoStart = null;
let autoShutdownTimer = null;
let autoCountdown = null;
let autoShutdownState = { triggeredDate: '', canceledDate: '' };
let appStartedAt = Date.now();
let pendingBoardSettings = false;
let watcher = null;

function appDirectory() {
  if (process.env.HW_APPDATA_DIR) return path.resolve(process.env.HW_APPDATA_DIR);
  return path.join(app.getPath('appData'), APP_DIR_NAME);
}

function resolveDataDir(value) {
  const text = String(value || '').trim();
  if (text) {
    try { return path.resolve(text); } catch (e) { /* ignore */ }
  }
  return defaultDataDir;
}

function normalizeSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  const merged = { ...DEFAULT_SETTINGS, ...value };
  merged.autoStart = merged.autoStart !== false;
  merged.silentStart = !!merged.silentStart;
  merged.startMinimized = !!merged.startMinimized;
  merged.minimizeOnClose = merged.minimizeOnClose !== false;
  merged.openBrowser = merged.openBrowser !== false;
  merged.autoShutdownEnabled = !!merged.autoShutdownEnabled;
  merged.autoShutdownTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(merged.autoShutdownTime || ''))
    ? String(merged.autoShutdownTime) : '22:00';
  merged.autoShutdownSeconds = Math.round(clamp(Number(merged.autoShutdownSeconds), 5, 600, 60));
  merged.countdownRenderer = merged.countdownRenderer === 'electron' ? 'electron' : 'gio';
  merged.dataRevision = Math.round(Number(merged.dataRevision) || 0);
  merged.firstRunCompleted = !!merged.firstRunCompleted;
  return merged;
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function saveSettingsFile(value) {
  fs.mkdirSync(appDir, { recursive: true });
  const temp = settingsPath + '.tmp-electron';
  fs.writeFileSync(temp, JSON.stringify(value, null, 2), 'utf8');
  try { fs.renameSync(temp, settingsPath); } catch (e) {
    try { fs.unlinkSync(temp); } catch (err) { /* ignore */ }
    fs.writeFileSync(settingsPath, JSON.stringify(value, null, 2), 'utf8');
  }
}

function readSettingsFile() {
  try {
    if (!fs.existsSync(settingsPath)) {
      saveSettingsFile(DEFAULT_SETTINGS);
      return { ...DEFAULT_SETTINGS };
    }
    const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
    return normalizeSettings(JSON.parse(raw));
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function validDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(date || ''));
}

function readJsonFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const text = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').trim();
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

function writeJsonFile(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value), 'utf8');
}

function audioDirectory() {
  return path.join(activeDataDir, '音频');
}

function safeName(name) {
  const base = path.basename(String(name || '').replace(/\\/g, '/'));
  if (!base || base === '.' || base === '..' || base === '/') return '';
  return base;
}

function readShutdownState() {
  const raw = readJsonFile(path.join(appDir, SHUTDOWN_STATE_FILE));
  return {
    triggeredDate: raw && typeof raw.triggeredDate === 'string' ? raw.triggeredDate : '',
    canceledDate: raw && typeof raw.canceledDate === 'string' ? raw.canceledDate : ''
  };
}

function writeShutdownState() {
  try {
    writeJsonFile(path.join(appDir, SHUTDOWN_STATE_FILE), autoShutdownState);
  } catch (e) { /* ignore */ }
}

function helperPath() {
  if (process.env.HW_HELPER_PATH) return process.env.HW_HELPER_PATH;
  if (app.isPackaged) return path.join(process.resourcesPath, 'helper', '作业板辅助工具.exe');
  return path.join(__dirname, 'helper', '作业板辅助工具.exe');
}

function iconPath() {
  return path.join(__dirname, 'assets', 'icon.ico');
}

function showHelperMissing() {
  dialog.showErrorBox('作业板', '找不到应用设置辅助工具（作业板辅助工具.exe）。请重新安装作业板，或通过更新包更新完整程序。');
}

function runHelper(args, options = {}) {
  const exe = helperPath();
  if (!fs.existsSync(exe)) {
    if (!options.silent) showHelperMissing();
    return null;
  }
  let child;
  try {
    child = spawn(exe, args, { windowsHide: false, stdio: 'ignore' });
  } catch (e) {
    if (!options.silent) dialog.showErrorBox('作业板', '无法启动辅助工具：' + e.message);
    return null;
  }
  if (options.track !== false) settingsHelpers.add(child);
  child.on('error', () => {
    settingsHelpers.delete(child);
    if (!options.silent) dialog.showErrorBox('作业板', '辅助工具启动失败，请检查安装是否完整。');
  });
  child.on('exit', (code) => {
    settingsHelpers.delete(child);
    if (options.onExit) {
      try { options.onExit(child, code); } catch (e) { /* ignore */ }
    }
    maybeRestartForData();
  });
  return child;
}

function openAppSettings() {
  runHelper([
    '--settings', settingsPath,
    '--app-exe', process.execPath
  ]);
}

function openFirstRunWizard() {
  return new Promise((resolve) => {
    const child = runHelper([
      '--first-run',
      '--settings', settingsPath,
      '--app-exe', process.execPath
    ], {
      onExit: () => resolve()
    });
    if (!child) resolve();
  });
}

function applyAutoStart() {
  if (process.platform !== 'win32') return;
  const want = !!settings.autoStart;
  if (lastAppliedAutoStart === want) return;
  try {
    app.setLoginItemSettings({
      openAtLogin: want,
      path: process.execPath,
      args: ['--autostart']
    });
    lastAppliedAutoStart = want;
  } catch (e) {
    // 注册表写入失败不阻塞应用使用。
  }
}

function applySettings(newSettings, fromWatcher = false) {
  settings = normalizeSettings(newSettings);
  applyAutoStart();
  if (!settings.autoShutdownEnabled && autoCountdown) {
    cancelAutoCountdown(true);
  }
  if (!firstRunInProgress) {
    const nextDataDir = resolveDataDir(settings.dataDir);
    if (nextDataDir !== activeDataDir || settings.dataRevision !== activeDataRevision) {
      pendingDataRestart = true;
      maybeRestartForData();
    }
  }
}

function maybeRestartForData() {
  if (!pendingDataRestart || firstRunInProgress || settingsHelpers.size > 0 || quitting) return;
  pendingDataRestart = false;
  setTimeout(() => {
    if (quitting || settingsHelpers.size > 0) return;
    try {
      app.relaunch();
      app.exit(0);
    } catch (e) { /* ignore */ }
  }, 350);
}

function watchSettings() {
  watcher = fs.watchFile(settingsPath, { interval: 700 }, () => {
    const next = readSettingsFile();
    applySettings(next, true);
  });
}

function registerIpc() {
  ipcMain.handle('hw:get-state', (_event, date) => {
    const day = validDate(date) ? date : localDateKey();
    return {
      global: readJsonFile(path.join(activeDataDir, '_学习数据.json')),
      globalBackup: readJsonFile(path.join(activeDataDir, '_学习数据.orig.json')),
      day: readJsonFile(path.join(activeDataDir, day, '作业.json')),
      dayBackup: readJsonFile(path.join(activeDataDir, day, '作业.orig.json')),
      date: day,
      shutdownToken: 'electron'
    };
  });

  ipcMain.handle('hw:save', (_event, payload) => {
    try {
      if (!payload || typeof payload !== 'object') return { ok: false, error: 'invalid payload' };
      const global = payload.global;
      if (global && global !== null) {
        const globalPath = path.join(activeDataDir, '_学习数据.json');
        writeJsonFile(globalPath, global);
        try { writeJsonFile(path.join(activeDataDir, '_学习数据.orig.json'), global); } catch (e) { /* ignore */ }
      }
      const days = payload.days && typeof payload.days === 'object' ? payload.days : {};
      for (const [day, value] of Object.entries(days)) {
        if (!validDate(day) || value == null) continue;
        const dir = path.join(activeDataDir, day);
        fs.mkdirSync(dir, { recursive: true });
        writeJsonFile(path.join(dir, '作业.json'), value);
        try { writeJsonFile(path.join(dir, '作业.orig.json'), value); } catch (e) { /* ignore */ }
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : '保存失败' };
    }
  });

  ipcMain.handle('hw:upload-audio', (_event, name, data) => {
    try {
      const safe = safeName(name);
      if (!safe) return { ok: false, error: '音频名称无效' };
      let buffer;
      if (Buffer.isBuffer(data)) buffer = data;
      else if (data instanceof ArrayBuffer) buffer = Buffer.from(data);
      else if (ArrayBuffer.isView(data)) buffer = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
      else return { ok: false, error: '音频数据无效' };
      if (buffer.length > 80 * 1024 * 1024) return { ok: false, error: '音频文件超过 80MB' };
      fs.mkdirSync(audioDirectory(), { recursive: true });
      const target = path.join(audioDirectory(), safe);
      const temp = target + '.tmp';
      fs.writeFileSync(temp, buffer);
      try { fs.renameSync(temp, target); } catch (e) {
        try { fs.unlinkSync(temp); } catch (err) { /* ignore */ }
        return { ok: false, error: '保存音频失败' };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : '保存音频失败' };
    }
  });

  ipcMain.handle('hw:open-app', (_event, appId) => openSeewoApp(appId));
  ipcMain.handle('hw:open-app-settings', () => {
    openAppSettings();
    return { ok: true };
  });
  ipcMain.handle('hw:shutdown', () => executeShutdown());

  ipcMain.on('hw:fullscreen', (_event, value) => {
    boardFullscreen = !!value;
  });
  ipcMain.on('hw:auto-shutdown-cancel', () => {
    if (autoCountdown) cancelAutoCountdown(false, 'board');
  });
  ipcMain.on('hw:countdown-cancel', (event) => {
    if (autoCountdown && autoCountdown.window && autoCountdown.window.webContents === event.sender) {
      cancelAutoCountdown(false, 'window');
    }
  });
}

function openSeewoApp(kind) {
  return new Promise((resolve) => {
    const label = kind === 'visualizer' ? '希沃视频展台' : '希沃白板';
    const envKey = kind === 'visualizer' ? 'HW_SEEWO_VISUALIZER' : 'HW_SEEWO_BOARD';
    const names = kind === 'visualizer'
      ? ['seewovisualizer.exe', 'visualizer.exe', 'vshow.exe', 'seewovideoshow.exe', 'easistudio.exe', '希沃视频展台.exe']
      : ['easynote.exe', 'easynote5.exe', 'seewoeasinote.exe', '希沃白板.exe'];
    if (process.platform !== 'win32') {
      resolve({ ok: false, error: `仅 Windows 支持打开${label}` });
      return;
    }
    let exePath = '';
    const custom = String(process.env[envKey] || '').trim();
    if (custom) {
      if (fs.existsSync(custom)) exePath = custom;
      else { resolve({ ok: false, error: `环境变量 ${envKey} 指向的文件不存在` }); return; }
    }
    if (!exePath) {
      const roots = ['ProgramFiles', 'ProgramFiles(x86)', 'ProgramData', 'LOCALAPPDATA']
        .map((key) => process.env[key]).filter(Boolean);
      for (const root of roots) {
        let entries = [];
        try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch (e) { continue; }
        for (const entry of entries) {
          if (!entry.isDirectory()) continue;
          const lower = entry.name.toLowerCase();
          if (!lower.includes('seewo') && !entry.name.includes('希沃')) continue;
          exePath = findExecutable(path.join(root, entry.name), names, 0);
          if (exePath) break;
        }
        if (exePath) break;
      }
    }
    if (!exePath) {
      resolve({ ok: false, error: `没有找到${label}（可设置环境变量 ${envKey} 指定 exe 路径）` });
      return;
    }
    try {
      const child = spawn(exePath, [], { detached: true, stdio: 'ignore', windowsHide: false });
      child.on('error', (e) => resolve({ ok: false, error: '启动失败：' + e.message }));
      child.on('spawn', () => resolve({ ok: true }));
      child.unref();
    } catch (e) {
      resolve({ ok: false, error: '启动失败：' + (e.message || e) });
    }
  });
}

function findExecutable(dir, names, depth) {
  if (depth > 4) return '';
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return ''; }
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (names.some((name) => name.toLowerCase() === entry.name.toLowerCase())) {
      return path.join(dir, entry.name);
    }
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const found = findExecutable(path.join(dir, entry.name), names, depth + 1);
    if (found) return found;
  }
  return '';
}

function executeShutdown() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve({ ok: false, error: '仅 Windows 支持关机' });
      return;
    }
    try {
      const child = spawn('shutdown.exe', ['/s', '/t', '0', '/f'], { windowsHide: true, stdio: 'ignore' });
      child.on('error', (e) => resolve({ ok: false, error: '关机命令启动失败：' + e.message }));
      child.on('spawn', () => resolve({ ok: true }));
    } catch (e) {
      resolve({ ok: false, error: '关机命令启动失败：' + (e.message || e) });
    }
  });
}

function createBoardWindow() {
  if (boardWindow && !boardWindow.isDestroyed()) return boardWindow;
  boardLoaded = false;
  boardFullscreen = false;
  boardWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: '作业板',
    icon: iconPath(),
    autoHideMenuBar: true,
    backgroundColor: '#09090b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false
    }
  });
  boardWindow.setMenuBarVisibility(false);
  boardWindow.on('enter-html-full-screen', () => { boardFullscreen = true; });
  boardWindow.on('leave-html-full-screen', () => { boardFullscreen = false; });
  boardWindow.on('close', (event) => {
    if (quitting) return;
    if (settings.minimizeOnClose) {
      event.preventDefault();
      boardWindow.hide();
      return;
    }
    quitting = true;
    cleanupOnQuit();
    app.quit();
  });
  boardWindow.on('closed', () => { boardWindow = null; boardLoaded = false; });
  boardWindow.webContents.on('did-finish-load', () => {
    boardLoaded = true;
    if (pendingBoardSettings) {
      pendingBoardSettings = false;
      sendToBoard('hw:open-board-settings');
    }
  });
  boardWindow.loadFile(path.join(__dirname, 'renderer', '作业板.html')).catch(() => {});
  return boardWindow;
}

function showBoard() {
  const win = createBoardWindow();
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function hideBoard() {
  if (boardWindow && !boardWindow.isDestroyed()) boardWindow.hide();
}

function sendToBoard(channel, data) {
  if (!boardWindow || boardWindow.isDestroyed()) return;
  const send = () => {
    if (!boardWindow || boardWindow.isDestroyed()) return;
    boardWindow.webContents.send(channel, data);
  };
  if (boardLoaded && !boardWindow.webContents.isLoading()) send();
  else boardWindow.webContents.once('did-finish-load', send);
}

function openBoardSettings() {
  showBoard();
  if (!boardLoaded) {
    pendingBoardSettings = true;
    return;
  }
  sendToBoard('hw:open-board-settings');
}

function createTray() {
  if (tray) return;
  let image = nativeImage.createFromPath(iconPath());
  if (image.isEmpty()) image = nativeImage.createEmpty();
  tray = new Tray(image);
  tray.setToolTip('作业板');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '打开作业板', click: () => showBoard() },
    { label: '作业板设置', click: () => openBoardSettings() },
    { label: '应用设置', click: () => openAppSettings() },
    { type: 'separator' },
    { label: '退出应用', click: () => requestQuit() }
  ]));
  tray.on('click', () => showBoard());
}

function requestQuit() {
  quitting = true;
  cleanupOnQuit();
  app.quit();
}

function cleanupOnQuit() {
  if (autoCountdown) {
    const wasActual = !autoCountdown.preview;
    if (wasActual) {
      autoShutdownState.canceledDate = localDateKey();
      writeShutdownState();
    }
    endCountdownResources(autoCountdown);
    autoCountdown = null;
  }
  for (const child of [...settingsHelpers]) {
    try { child.kill(); } catch (e) { /* ignore */ }
  }
  settingsHelpers.clear();
  if (watcher) { try { fs.unwatchFile(settingsPath); } catch (e) { /* ignore */ } watcher = null; }
}

function countdownRenderer() {
  return settings.countdownRenderer === 'electron' ? 'electron' : 'gio';
}

function shouldShowBoardAtStartup() {
  const auto = process.argv.includes('--autostart');
  if (auto && settings.silentStart) return false;
  if (settings.startMinimized) return false;
  return !!settings.openBrowser;
}

function endCountdownResources(state) {
  if (!state) return;
  if (state.timer) clearTimeout(state.timer);
  state.timer = null;
  if (state.window && !state.window.isDestroyed()) {
    try { state.window.close(); } catch (e) { /* ignore */ }
  }
  state.window = null;
  if (state.helper && !state.helper.killed) {
    try { state.helper.kill(); } catch (e) { /* ignore */ }
  }
  state.helper = null;
}

function cancelAutoCountdown(silent = false, source = '') {
  if (!autoCountdown) return;
  const state = autoCountdown;
  const actual = !state.preview;
  autoCountdown = null;
  if (actual) {
    autoShutdownState.canceledDate = localDateKey();
    writeShutdownState();
  }
  endCountdownResources(state);
  if (!silent) {
    // 取消后，主窗口若在显示板内倒计时，由页面自己收起；其余窗口已关闭。
  }
}

function finishCountdown() {
  if (!autoCountdown) return;
  const state = autoCountdown;
  autoCountdown = null;
  if (state.timer) clearTimeout(state.timer);
  state.timer = null;
  if (state.window && !state.window.isDestroyed()) {
    try { state.window.close(); } catch (e) { /* ignore */ }
  }
  if (state.helper) {
    setTimeout(() => {
      if (state.helper && !state.helper.killed) {
        try { state.helper.kill(); } catch (e) { /* ignore */ }
      }
    }, 600);
  }
  if (!state.preview) {
    executeShutdown().then((result) => {
      if (!result || !result.ok) {
        try { dialog.showErrorBox('作业板', '自动关机失败：' + ((result && result.error) || '未知错误')); } catch (e) { /* ignore */ }
      }
    });
  }
}

function startCountdown(mode, preview) {
  if (process.env.HW_DEBUG) console.log('[hw] startCountdown', mode, preview, 'busy=', !!autoCountdown);
  if (autoCountdown) return false;
  const seconds = Math.round(clamp(settings.autoShutdownSeconds, 5, 600, 60));
  const state = {
    mode, preview: !!preview, seconds, endAt: Date.now() + seconds * 1000,
    timer: null, helper: null, window: null
  };
  autoCountdown = state;
  if (mode === 'board') {
    if (!boardWindow || boardWindow.isDestroyed()) {
      autoCountdown = null;
      return false;
    }
    sendToBoard('hw:auto-shutdown', { seconds, preview: !!preview });
  } else if (mode === 'gio') {
    const args = ['--countdown', String(seconds), '--settings', settingsPath];
    if (preview) args.push('--preview');
    const helper = runHelper(args, {
      track: true,
      silent: true,
      onExit: (_child, code) => {
        if (!autoCountdown || autoCountdown.helper !== helper) return;
        const remaining = autoCountdown.endAt - Date.now();
        // 2 是辅助工具返回的“用户取消/关闭窗口”，任何时刻都必须取消。
        if (code === 2) { cancelAutoCountdown(false, 'gio'); return; }
        // 0 表示辅助工具倒计时结束；如果明显早于主进程计时，按取消处理。
        if (code !== 0 || remaining > 1800) cancelAutoCountdown(false, 'gio');
      }
    });
    if (!helper) {
      autoCountdown = null;
      return false;
    }
    state.helper = helper;
  } else {
    const primary = screen.getPrimaryDisplay();
    if (process.env.HW_DEBUG) console.log('[hw] creating electron countdown', primary.bounds);
    const win = new BrowserWindow({
      ...primary.bounds,
      frame: false,
      fullscreen: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      closable: true,
      focusable: true,
      show: false,
      backgroundColor: '#07040b',
      title: '自动关机倒计时',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false
      }
    });
    state.window = win;
    win.once('ready-to-show', () => {
      if (!win.isDestroyed()) {
        try { win.setAlwaysOnTop(true, 'screen-saver'); } catch (e) { /* ignore */ }
        win.show();
        win.focus();
      }
    });
    win.on('closed', () => {
      if (autoCountdown && autoCountdown.window === win) {
        cancelAutoCountdown(false, 'window-closed');
      }
    });
    win.loadFile(path.join(__dirname, 'renderer', 'countdown.html'), {
      query: { seconds: String(seconds), preview: preview ? '1' : '0' }
    }).catch(() => {});
  }
  state.timer = setTimeout(finishCountdown, seconds * 1000);
  return true;
}

function parsePreviewArg(argv) {
  for (const arg of argv || []) {
    const text = String(arg || '');
    if (text.startsWith('--preview-countdown=')) {
      const value = text.slice('--preview-countdown='.length);
      if (value === 'board' || value === 'electron' || value === 'gio') return value;
    }
  }
  return '';
}

function previewCountdown(mode) {
  if (process.env.HW_DEBUG) console.log('[hw] previewCountdown', mode, 'autoCountdown=', !!autoCountdown);
  if (autoCountdown) return;
  if (mode === 'board') {
    showBoard();
    // 等窗口展示后再发，避免预览在隐藏窗口中触发。
    setTimeout(() => startCountdown('board', true), 250);
  } else {
    startCountdown(mode, true);
  }
}

function beginAutoShutdownIfDue() {
  if (!settings.autoShutdownEnabled || autoCountdown) return;
  const match = /^(\d{2}):(\d{2})$/.exec(settings.autoShutdownTime);
  if (!match) return;
  const now = new Date();
  const scheduled = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(match[1]), Number(match[2]), 0, 0);
  const nowMs = now.getTime();
  if (scheduled.getTime() < appStartedAt - 5000) return; // 应用当时未运行，不补执行
  if (nowMs < scheduled.getTime() || nowMs >= scheduled.getTime() + 30000) return;
  const dateKey = localDateKey(now);
  if (autoShutdownState.triggeredDate === dateKey || autoShutdownState.canceledDate === dateKey) return;
  autoShutdownState.triggeredDate = dateKey;
  writeShutdownState();
  const useBoard = !!(boardWindow && !boardWindow.isDestroyed() && boardWindow.isVisible()
    && !boardWindow.isMinimized() && boardWindow.isFocused() && boardFullscreen);
  const mode = useBoard ? 'board' : countdownRenderer();
  startCountdown(mode, false);
}

function startScheduleTicker() {
  if (autoShutdownTimer) clearInterval(autoShutdownTimer);
  autoShutdownTimer = setInterval(() => {
    beginAutoShutdownIfDue();
    if (autoCountdown && !autoCountdown.preview) {
      // 主窗口被隐藏/关闭时，板内倒计时仍然由主进程计时。
    }
  }, 500);
}

function handlePreviewArguments(mode) {
  if (!mode) return false;
  if (mode === 'board') {
    showBoard();
    setTimeout(() => previewCountdown('board'), 300);
  } else {
    previewCountdown(mode);
  }
  return true;
}

app.on('second-instance', (_event, commandLine) => {
  if (process.env.HW_DEBUG) console.log('[hw] second-instance', commandLine);
  const mode = parsePreviewArg(commandLine);
  if (mode) {
    handlePreviewArguments(mode);
    return;
  }
  showBoard();
});

app.on('before-quit', () => {
  quitting = true;
  cleanupOnQuit();
});

app.on('window-all-closed', () => {
  // 主窗口关闭时若设置要求退出，会走 app.quit；这里只在真正没有托盘时退出。
  if (!tray || quitting) app.quit();
});

app.whenReady().then(async () => {
  app.setAppUserModelId(APP_ID);
  appDir = appDirectory();
  settingsPath = path.join(appDir, SETTINGS_FILE);
  defaultDataDir = path.join(appDir, DATA_DIR_NAME);
  fs.mkdirSync(appDir, { recursive: true });
  fs.mkdirSync(defaultDataDir, { recursive: true });

  settings = readSettingsFile();
  activeDataDir = resolveDataDir(settings.dataDir);
  activeDataRevision = settings.dataRevision;
  fs.mkdirSync(activeDataDir, { recursive: true });
  autoShutdownState = readShutdownState();
  appStartedAt = Date.now();

  registerIpc();

  protocol.handle('hw-media', (request) => {
    try {
      const url = new URL(request.url);
      const name = safeName(decodeURIComponent(url.pathname.replace(/^\/+/, '')));
      if (!name) return new Response('Not found', { status: 404 });
      const target = path.join(audioDirectory(), name);
      if (!fs.existsSync(target)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(target).toString());
    } catch (e) {
      return new Response('Not found', { status: 404 });
    }
  });

  createTray();
  startScheduleTicker();
  watchSettings();

  firstRunInProgress = !settings.firstRunCompleted;
  if (firstRunInProgress) {
    createTray();
    await openFirstRunWizard();
    firstRunInProgress = false;
    settings = readSettingsFile();
    activeDataDir = resolveDataDir(settings.dataDir);
    activeDataRevision = settings.dataRevision;
    fs.mkdirSync(activeDataDir, { recursive: true });
    applyAutoStart();
    createBoardWindow();
    if (shouldShowBoardAtStartup()) showBoard();
    pendingDataRestart = false;
  } else {
    createTray();
    applyAutoStart();
    createBoardWindow();
    if (shouldShowBoardAtStartup()) showBoard();
  }

  const previewMode = parsePreviewArg(process.argv);
  if (previewMode) {
    if (previewMode === 'board') {
      showBoard();
      setTimeout(() => previewCountdown('board'), 500);
    } else {
      previewCountdown(previewMode);
    }
  }
}).catch((error) => {
  try {
    dialog.showErrorBox('作业板', '启动失败：' + (error && error.message ? error.message : String(error)));
  } catch (e) { /* ignore */ }
  app.quit();
});
