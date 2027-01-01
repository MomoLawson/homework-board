
'use strict';

/* ============================================================
 * 晚自习作业板 · 单文件应用
 *  - 不使用任何浏览器存储；作业/偏好/配置写入用户选择的 JSON 文件
 *  - 配置可从 config.yaml 导入，也可导出
 *  - 分贝计使用 Web Audio，语音为内嵌 edge-tts 音频
 * ============================================================ */

const DEFAULT_VOICE_B64 = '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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUU0LjCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/84TETAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=';
const RANGE_MIN = 30;
const RANGE_MAX = 110;
const WEEKDAYS = ['周日','周一','周二','周三','周四','周五','周六'];
const PALETTE = ['#E8A66B','#6FB4E8','#A79BF2','#62D3B0','#F2C14E','#8FD16A','#E88C8C','#C9A87C','#64C7D8'];

const DEMO = new URLSearchParams(location.search).has('demo');
const HW_BRIDGE = (typeof window !== 'undefined' && window.homeworkBridge && window.homeworkBridge.isElectron) ? window.homeworkBridge : null;
const APP_VERSION = '4.1.0';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const LUCIDE = window.HW_ICONS || {};
const ICONS = {
  plus: LUCIDE.plus || '',
  up: LUCIDE['arrow-up'] || '',
  down: LUCIDE['arrow-down'] || '',
  edit: LUCIDE.pencil || '',
  trash: LUCIDE['trash-2'] || '',
  archive: LUCIDE.archive || '',
  check: LUCIDE.check || '',
  close: LUCIDE.x || '',
  mic: LUCIDE.mic || '',
  play: LUCIDE.play || '',
  pause: LUCIDE.pause || '',
  stop: LUCIDE.square || '',
  more: LUCIDE['more-horizontal'] || '',
  rotate: LUCIDE['rotate-ccw'] || '',
  settings: LUCIDE.settings || '',
  info: LUCIDE.info || '',
  link: LUCIDE.link || '',
  contrast: LUCIDE.contrast || '',
  headphones: LUCIDE.headphones || ''
};

function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach(el => {
    if (el.getAttribute('data-icon-done')) return;
    const svg = LUCIDE[el.getAttribute('data-icon')] || ICONS[el.getAttribute('data-icon')] || '';
    if (!svg) return;
    el.innerHTML = svg;
    el.setAttribute('data-icon-done', '1');
  });
}

/* ---------------- 工具 ---------------- */
const pad2 = n => String(n).padStart(2, '0');
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const deepClone = obj => JSON.parse(JSON.stringify(obj));
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const uid = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function clockOffsetSeconds() {
  return (config && config.bell && Number(config.bell.offset_seconds)) || 0;
}

function nowMs() {
  return Date.now() + clockOffsetSeconds() * 1000;
}

function nowDate() {
  return new Date(nowMs());
}

function isTime(str) {
  return typeof str === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(str);
}

function toMin(str) {
  if (!isTime(str)) return null;
  const [h, m] = str.split(':').map(Number);
  return h * 60 + m;
}

function minToTime(min) {
  const m = clamp(Math.round(min), 0, 23 * 60 + 59);
  return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
}

function timestampForMinutes(min) {
  const d = nowDate();
  d.setHours(Math.floor(min / 60), min % 60, 0, 0);
  return d.getTime();
}

function fmtDur(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

function fmtWords(ms) {
  if (ms < 0) return '已过该时间';
  const m = Math.ceil(ms / 60000);
  if (m < 1) return '不到 1 分钟';
  if (m < 60) return `还有 ${m} 分钟`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `还有 ${h} 小时${r ? ' ' + r + ' 分钟' : ''}`;
}

function addMinutes(hhmm, delta) {
  const base = toMin(hhmm);
  if (base == null) return '18:40';
  return minToTime(clamp(base + delta, 0, 23 * 60 + 59));
}

function readFileText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file, 'utf-8');
  });
}

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1200);
}

/* ============================================================
 * YAML / JSON：使用成熟库（js-yaml + 原生 JSON.parse）
 * ============================================================ */
function parseYaml(text) {
  const raw = String(text == null ? '' : text).replace(/^\uFEFF/, '');
  if (!raw.trim()) return {};
  if (!window.jsyaml || typeof window.jsyaml.load !== 'function') {
    throw new Error('YAML 解析库未加载，请重新生成 作业板.html');
  }
  const data = window.jsyaml.load(raw);
  if (data == null) return {};
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('config.yaml 顶层必须是键值对象');
  }
  return data;
}

function toYaml(value) {
  if (!window.jsyaml || typeof window.jsyaml.dump !== 'function') {
    throw new Error('YAML 序列化库未加载，请重新生成 作业板.html');
  }
  return window.jsyaml.dump(value, { lineWidth: -1, noRefs: true }).replace(/\n$/, '');
}

function configYamlText() {
  const header = [
    '# ============================================================',
    '#  晚自习作业板 · 数据目录配置',
    '#  本文件由作业板自动保存，也可手动修改后重启或在「设置 → 配置与数据」导入。',
    '#  密码哈希保存在同目录的 security.key，不写入本文件或 _学习数据.json。',
    '# ============================================================',
    ''
  ].join('\n');
  return header + toYaml(config) + '\n';
}

/* ============================================================
 * 配置默认值与规范化
 * ============================================================ */
const BASE_CONFIG = {
  app: {
    title: '晚自习作业板',
    class_name: '',
    subtitle: 'NIGHT STUDY · HOMEWORK BOARD',
    mark: '作'
  },
  ui: {
    board_kicker: "TODAY'S ASSIGNMENTS · 今日",
    board_title: '交收安排',
    add_button: '布置作业',
    add_title: '布置作业',
    edit_title: '修改作业',
    add_kicker: 'NEW ASSIGNMENTS',
    edit_kicker: 'EDIT ASSIGNMENT',
    weekend_locked: '周末为休息日，不布置晚自习作业',
    normal_type: '常规作业',
    normal_note: '晚自习收',
    save_changes: '保存修改',
    archive: '归档',
    restore: '恢复',
    archived: '已归档',
    done_items: '已收作业',
    history: '修改记录',
    empty_title: '今晚还没有布置作业',
    empty_desc: '点右上角「布置作业」，收交时间会自动排好。',
    empty_button: '布置第一项作业',
    summary_default: '按收交时间排序',
    summary_pending: '项待收',
    summary_no_due: '项不收',
    summary_done: '项已收',
    collected: 'COLLECTED · 已收',
    done_all: '全部完成',
    mark_done: '标记已收',
    undo: '撤销',
    footer_legend: 'URGENCY · 紧急程度',
    footer_note: '按收交时间自动排序 · 到点提醒',
    evening_kicker: '晚自习'
  },
  theme: {
    accent: '#0a84ff',
    accent_bright: '#5aa9ff',
    green: '#30d158',
    red: '#ff453a',
    background: '#07070a',
    background_deep: '#050507'
  },
  time: { other_time_offset_minutes: 30 },
  display: {
    homework_font_size: 26,
    homework_line_height: 1.22,
    item_gap: 4,
    contrast: 1.06
  },
  settings: { autosave: true },
  bell: { offset_seconds: 0 },
  prediction: {
    enabled: true,
    max_suggestions: 6,
    token_min_chars: 2
  },
  blacklist: {
    enabled: true,
    words: [],
    exclude: [],
    message: '作业内容包含禁用词：{words}'
  },
  publish: { enabled: true, label: '定时发布' },
  listening: {
    title_suffix: '听力',
    spectrum_label: '频谱',
    default_opacity: 55,
    spectrum_bars: 72,
    speeds: [0.75, 1, 1.25, 1.5, 2],
    default_rate: 1,
    default_volume: 1,
    reminder_seconds: 60
  },
  notices: {
    default_seconds: 10,
    font_size: 15,
    reminders: [],
    answers: []
  },
  classisland: {
    enabled: false
  },
  special: {
    WE: {
      code: 'WE',
      label: '周末作业',
      description: '周五/周六可布置 · 周六展示 · 不计时',
      empty: '还没有 WE 周末作业。周五/周六可在「布置作业」里选择 WE 类型。',
      assign_weekdays: [5, 6],
      carry: 'weekend'
    },
    BS: {
      code: 'BS',
      label: '返校作业',
      description: '周五/周六可布置 · 周日晚自习收',
      assign_weekdays: [5, 6],
      carry: 'return'
    },
    AM: {
      code: 'AM',
      label: '晨间练习',
      description: '周六晨间练习 · 不计时',
      empty: '还没有 AM 晨间练习。周六可在「布置作业」里选择 AM 类型。',
      assign_weekdays: [6],
      carry: 'none',
      timed: true,
      default_time: '08:30'
    }
  },
  evening: {
    default_advance_minutes: 10,
    sessions: [{ name: '晚一', start: '18:40', end: '19:30' }]
  },
  subjects: [
    { name: '语文', color: '#E8A66B' },
    { name: '数学', color: '#6FB4E8' },
    { name: '英语', color: '#A79BF2' },
    { name: '物理', color: '#62D3B0' },
    { name: '化学', color: '#F2C14E' },
    { name: '生物', color: '#8FD16A' },
    { name: '政治', color: '#E88C8C' },
    { name: '历史', color: '#C9A87C' },
    { name: '地理', color: '#64C7D8' }
  ],
  urgency: [
    { label: '宽裕', min_minutes: 60, color: '#63D29B' },
    { label: '正常', min_minutes: 15, color: '#E7C65A' },
    { label: '紧急', min_minutes: 5, color: '#F09148' },
    { label: '严重紧急', min_minutes: 0, color: '#F0554A' }
  ],
  alarm: {
    enabled: true,
    title: '请保持安静',
    hint: '{seconds} 秒后自动关闭',
    threshold_db: 65,
    calibration_offset: 90,
    trigger_seconds: 1.2,
    overlay_seconds: 3,
    cooldown_seconds: 12
  },
  calendar: {
    assign_weekday: 5,
    return_weekday: 0,
    weekend: {
      weekday: 6,
      label: '周末',
      start: '08:00',
      end: '17:00'
    }
  }
};

function hexToRgba(hex, alpha) {
  const value = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return `rgba(10,132,255,${alpha})`;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function subjectAudio(name) {
  const subject = config && Array.isArray(config.subjects)
    ? config.subjects.find(item => item.name === name)
    : null;
  return !!(subject && subject.audio);
}

const PASSWORD_ITERATIONS = 150000;

function bytesToBase64(bytes) {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

function base64ToBytes(text) {
  const raw = atob(text);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function validPasswordRecord(record) {
  return !!(record && record.algo === 'PBKDF2-SHA256'
    && typeof record.salt === 'string' && typeof record.hash === 'string'
    && Number(record.iterations) >= 10000 && Number(record.iterations) <= 1000000);
}

function sanitizeSecurity(raw) {
  const defaults = { assign: true, edit: true, archive: true, settings: true, data: true, mic: true };
  const out = { enabled: false, super: null, subjects: {}, policies: defaults };
  if (!isObj(raw)) return out;
  if (validPasswordRecord(raw.super)) out.super = {
    algo: 'PBKDF2-SHA256',
    salt: raw.super.salt,
    hash: raw.super.hash,
    iterations: Math.round(Number(raw.super.iterations) || PASSWORD_ITERATIONS),
    updatedAt: Number(raw.super.updatedAt) || 0
  };
  if (isObj(raw.subjects)) {
    for (const [subject, list] of Object.entries(raw.subjects)) {
      if (!Array.isArray(list)) continue;
      const clean = list.filter(validPasswordRecord).slice(0, 20).map(record => ({
        id: String(record.id || ('pw-' + Math.random().toString(36).slice(2))),
        label: String(record.label || '密码').slice(0, 16),
        algo: 'PBKDF2-SHA256',
        salt: record.salt,
        hash: record.hash,
        iterations: Math.round(Number(record.iterations) || PASSWORD_ITERATIONS),
        createdAt: Number(record.createdAt) || Date.now()
      }));
      if (clean.length) out.subjects[String(subject)] = clean;
    }
  }
  if (isObj(raw.policies)) {
    for (const key of Object.keys(defaults)) {
      out.policies[key] = raw.policies[key] === undefined ? true : !!raw.policies[key];
    }
  }
  out.enabled = !!raw.enabled && !!out.super;
  return out;
}

function securityActive() {
  return !!(security && security.enabled && security.super);
}

function policyEnabled(name) {
  return !security.policies || security.policies[name] !== false;
}

async function derivePasswordHash(password, saltBytes, iterations) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('当前环境不支持安全密码存储，请通过启动器打开');
  }
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(String(password)), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: saltBytes,
    iterations,
    hash: 'SHA-256'
  }, material, 256);
  return new Uint8Array(bits);
}

async function createPasswordRecord(password, label = '密码') {
  if (String(password).length < 4) throw new Error('密码至少 4 位');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = PASSWORD_ITERATIONS;
  const hash = await derivePasswordHash(password, salt, iterations);
  return {
    id: 'pw-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36),
    label: String(label || '密码').trim().slice(0, 16) || '密码',
    algo: 'PBKDF2-SHA256',
    salt: bytesToBase64(salt),
    hash: bytesToBase64(hash),
    iterations,
    createdAt: Date.now()
  };
}

function safeEqualText(a, b) {
  const left = String(a || '');
  const right = String(b || '');
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

async function verifyPasswordRecord(password, record) {
  if (!validPasswordRecord(record)) return false;
  try {
    const hash = await derivePasswordHash(password, base64ToBytes(record.salt), Math.round(Number(record.iterations)));
    return safeEqualText(bytesToBase64(hash), record.hash);
  } catch (e) {
    return false;
  }
}

async function verifySuperPassword(password) {
  return !!(security.super && await verifyPasswordRecord(password, security.super));
}

async function verifySubjectPassword(subject, password) {
  if (await verifySuperPassword(password)) return true;
  const list = security.subjects[subject] || [];
  for (const record of list) {
    if (await verifyPasswordRecord(password, record)) return true;
  }
  return false;
}

function subjectPasswordList(subject) {
  return Array.isArray(security.subjects[subject]) ? security.subjects[subject] : [];
}

function securityStatusText() {
  if (!security.super) return '未设置超管密码 · 密码保护未启用';
  if (!security.enabled) return '密码保护已停用 · 点击启用需超管密码';
  return '密码保护已启用';
}

const BLACKLIST_STRIP_RE = /[\s\u3000\u00a0\u200b-\u200d\u2060\ufeff]/g;
const BLACKLIST_CHAR_RE = /[\s\u3000\u00a0\u200b-\u200d\u2060\ufeff]/;

function compactBlacklistText(text) {
  const chars = [];
  const map = [];
  const raw = String(text || '').toLowerCase();
  for (let i = 0; i < raw.length; i++) {
    if (BLACKLIST_CHAR_RE.test(raw[i])) continue;
    chars.push(raw[i]);
    map.push(i);
  }
  return { text: chars.join(''), map };
}

function compactBlacklistWord(word) {
  return String(word || '').toLowerCase().replace(BLACKLIST_STRIP_RE, '');
}

function blacklistedWords(text) {
  if (!config || !config.blacklist || !config.blacklist.enabled) return [];
  const { text: value, map } = compactBlacklistText(text);
  if (!value) return [];
  // 排除词同样忽略空格/零宽字符，并在压缩后的字符串上做遮罩。
  const masked = new Array(value.length).fill(false);
  for (const phrase of config.blacklist.exclude || []) {
    const target = compactBlacklistWord(phrase);
    if (!target) continue;
    let at = value.indexOf(target);
    while (at >= 0) {
      for (let i = at; i < at + target.length; i++) masked[i] = true;
      at = value.indexOf(target, at + 1);
    }
  }
  return config.blacklist.words.filter(word => {
    const target = compactBlacklistWord(word);
    if (!target) return false;
    let at = value.indexOf(target);
    while (at >= 0) {
      let covered = false;
      for (let i = at; i < at + target.length; i++) {
        if (masked[i]) { covered = true; break; }
      }
      if (!covered) return true;
      at = value.indexOf(target, at + 1);
    }
    return false;
  });
}

function blacklistMessage(words) {
  return (config.blacklist.message || '作业内容包含禁用词：{words}')
    .replace('{words}', words.join('、'));
}

function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return clamp(n, min, max);
}

function normalizeConfig(raw, base = BASE_CONFIG) {
  if (!isObj(raw)) throw new Error('配置内容为空或格式不正确');
  const appRaw = isObj(raw.app) ? raw.app : {};
  const pickText = (value, fallback, max = 48) => {
    const text = String(value ?? fallback).trim().slice(0, max);
    return text || fallback;
  };
  const app = {
    title: pickText(appRaw.title, base.app.title, 20),
    class_name: String(appRaw.class_name ?? base.app.class_name).trim().slice(0, 20),
    subtitle: pickText(appRaw.subtitle, base.app.subtitle, 48),
    mark: pickText(appRaw.mark, base.app.mark, 4)
  };

  const uiRaw = isObj(raw.ui) ? raw.ui : {};
  const ui = {};
  for (const key of Object.keys(base.ui)) {
    ui[key] = pickText(uiRaw[key], base.ui[key], key === 'board_kicker' ? 48 : 60);
  }

  const themeRaw = isObj(raw.theme) ? raw.theme : {};
  const theme = {};
  for (const key of Object.keys(base.theme)) {
    const value = String(themeRaw[key] ?? base.theme[key]).trim();
    theme[key] = /^#[0-9a-f]{6}$/i.test(value) ? value : base.theme[key];
  }

  const timeRaw = isObj(raw.time) ? raw.time : {};
  const time = {
    other_time_offset_minutes: Math.round(clampNum(
      timeRaw.other_time_offset_minutes,
      0, 240, base.time.other_time_offset_minutes
    ))
  };

  const listeningRaw = isObj(raw.listening) ? raw.listening : {};
  const speeds = (Array.isArray(listeningRaw.speeds) ? listeningRaw.speeds : base.listening.speeds)
    .map(Number).filter(v => Number.isFinite(v) && v >= 0.5 && v <= 3)
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .sort((a, b) => a - b);
  const listening = {
    title_suffix: pickText(listeningRaw.title_suffix, base.listening.title_suffix, 12),
    spectrum_label: pickText(listeningRaw.spectrum_label, base.listening.spectrum_label, 8),
    default_opacity: Math.round(clampNum(listeningRaw.default_opacity, 0, 100, base.listening.default_opacity)),
    spectrum_bars: Math.round(clampNum(listeningRaw.spectrum_bars, 16, 160, base.listening.spectrum_bars)),
    speeds: speeds.length ? speeds : base.listening.speeds.slice(),
    default_rate: clampNum(listeningRaw.default_rate, 0.5, 3, base.listening.default_rate),
    default_volume: clampNum(listeningRaw.default_volume, 0, 1, base.listening.default_volume),
    reminder_seconds: Math.round(clampNum(listeningRaw.reminder_seconds, 5, 600, base.listening.reminder_seconds))
  };

  const displayRaw = isObj(raw.display) ? raw.display : {};
  const display = {
    homework_font_size: Math.round(clampNum(displayRaw.homework_font_size, 16, 60, base.display.homework_font_size)),
    homework_line_height: clampNum(displayRaw.homework_line_height, 1, 2.6, base.display.homework_line_height),
    item_gap: Math.round(clampNum(displayRaw.item_gap, 0, 24, base.display.item_gap)),
    contrast: clampNum(displayRaw.contrast, 0.8, 1.6, base.display.contrast)
  };

  const settingsRaw = isObj(raw.settings) ? raw.settings : {};
  const settings = {
    autosave: settingsRaw.autosave === undefined ? base.settings.autosave : !!settingsRaw.autosave
  };

  const bellRaw = isObj(raw.bell) ? raw.bell : {};
  const bell = {
    offset_seconds: Math.round(clampNum(bellRaw.offset_seconds, -300, 300, 0))
  };

  const predictionRaw = isObj(raw.prediction) ? raw.prediction : {};
  const prediction = {
    enabled: predictionRaw.enabled === undefined ? base.prediction.enabled : !!predictionRaw.enabled,
    max_suggestions: Math.round(clampNum(predictionRaw.max_suggestions, 1, 10, base.prediction.max_suggestions)),
    token_min_chars: Math.round(clampNum(predictionRaw.token_min_chars, 1, 6, base.prediction.token_min_chars))
  };

  const blacklistRaw = isObj(raw.blacklist) ? raw.blacklist : {};
  const words = (Array.isArray(blacklistRaw.words) ? blacklistRaw.words : base.blacklist.words)
    .map(v => String(v || '').trim()).filter(Boolean)
    .filter((v, i, arr) => arr.findIndex(x => x.toLowerCase() === v.toLowerCase()) === i)
    .slice(0, 200);
  const excludeWords = (Array.isArray(blacklistRaw.exclude) ? blacklistRaw.exclude : (base.blacklist.exclude || []))
    .map(v => String(v || '').trim()).filter(Boolean)
    .filter((v, i, arr) => arr.findIndex(x => x.toLowerCase() === v.toLowerCase()) === i)
    .slice(0, 200);
  const blacklist = {
    enabled: blacklistRaw.enabled === undefined ? base.blacklist.enabled : !!blacklistRaw.enabled,
    words,
    exclude: excludeWords,
    message: pickText(blacklistRaw.message, base.blacklist.message, 80)
  };
  const publishRaw = isObj(raw.publish) ? raw.publish : {};
  const publish = {
    enabled: publishRaw.enabled === undefined ? base.publish.enabled : !!publishRaw.enabled,
    label: pickText(publishRaw.label, base.publish.label, 12)
  };

  const specialRaw = isObj(raw.special) ? raw.special : {};
  const special = {};
  for (const kind of ['WE', 'BS', 'AM']) {
    const item = isObj(specialRaw[kind]) ? specialRaw[kind] : {};
    const fallback = base.special[kind];
    const assignRaw = Array.isArray(item.assign_weekdays) ? item.assign_weekdays : fallback.assign_weekdays;
    const assignDays = [...new Set(assignRaw.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))];
    special[kind] = {
      code: pickText(item.code, fallback.code, 4).toUpperCase(),
      label: pickText(item.label, fallback.label, 8),
      description: pickText(item.description, fallback.description, 60),
      assign_weekdays: assignDays.length ? assignDays : fallback.assign_weekdays.slice(),
      carry: ['none', 'weekend', 'return'].includes(item.carry) ? item.carry : fallback.carry,
      ...(kind !== 'BS' ? { empty: pickText(item.empty, fallback.empty || '', 80) } : {}),
      ...(kind === 'AM' ? {
        timed: item.timed === undefined ? fallback.timed !== false : !!item.timed,
        default_time: isTime(item.default_time) ? String(item.default_time) : fallback.default_time
      } : {})
    };
  }

  const eveningRaw = isObj(raw.evening) ? raw.evening : {};
  const defaultAdvance = Math.round(clampNum(
    eveningRaw.default_advance_minutes, 0, 120, base.evening.default_advance_minutes
  ));
  let sessionRaw = Array.isArray(eveningRaw.sessions) && eveningRaw.sessions.length
    ? eveningRaw.sessions
    : base.evening.sessions;
  const sessions = [];
  const seenSessions = new Set();
  sessionRaw.forEach((item, idx) => {
    if (!isObj(item)) return;
    const name = String(item.name ?? '').trim().slice(0, 8);
    const start = String(item.start ?? '').trim();
    const end = String(item.end ?? '').trim();
    if (!name) return;
    if (!isTime(start) || !isTime(end)) {
      throw new Error(`第 ${idx + 1} 节晚自习的时间格式不对（应为 HH:MM）`);
    }
    if (toMin(end) <= toMin(start)) {
      throw new Error(`「${name}」的结束时间必须晚于开始时间`);
    }
    if (seenSessions.has(name)) throw new Error(`晚自习节次「${name}」重名了`);
    seenSessions.add(name);
    sessions.push({ name, start, end });
  });
  if (!sessions.length) throw new Error('至少需要保留一节晚自习');
  sessions.sort((a, b) => toMin(a.start) - toMin(b.start));

  let subjectRaw = Array.isArray(raw.subjects) && raw.subjects.length
    ? raw.subjects
    : base.subjects;
  const subjects = [];
  const seenSubjects = new Set();
  subjectRaw.forEach((item, idx) => {
    const name = String(isObj(item) ? item.name : item ?? '').trim().slice(0, 8);
    if (!name || seenSubjects.has(name)) return;
    const color = isObj(item) && /^#[0-9a-f]{6}$/i.test(String(item.color || ''))
      ? String(item.color)
      : PALETTE[idx % PALETTE.length];
    seenSubjects.add(name);
    const audio = isObj(item) && item.audio !== undefined
      ? !!item.audio
      : name === '英语';
    subjects.push({ name, color, audio });
  });
  if (!subjects.length) throw new Error('至少需要配置一个科目');

  let urgencyRaw = Array.isArray(raw.urgency) && raw.urgency.length ? raw.urgency : base.urgency;
  const urgency = [];
  urgencyRaw.forEach((item, idx) => {
    if (!isObj(item)) return;
    const label = String(item.label ?? '').trim().slice(0, 8);
    const min = Number(item.min_minutes);
    if (!label || !Number.isFinite(min) || min < 0) return;
    const color = /^#[0-9a-f]{6}$/i.test(String(item.color || ''))
      ? String(item.color)
      : ['#63D29B', '#E7C65A', '#F09148', '#F0554A'][idx % 4];
    urgency.push({ label, min_minutes: Math.round(min), color });
  });
  urgency.sort((a, b) => b.min_minutes - a.min_minutes);
  if (!urgency.length) urgency.push(...deepClone(base.urgency));
  if (urgency[urgency.length - 1].min_minutes > 0) {
    urgency.push({ label: '严重紧急', min_minutes: 0, color: '#F0554A' });
  }

  const calendarRaw = isObj(raw.calendar) ? raw.calendar : {};
  const weekendRaw = isObj(calendarRaw.weekend) ? calendarRaw.weekend : {};
  const weekday = value => {
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 && n <= 6 ? n : null;
  };
  const defaultWeekdays = ['周日','周一','周二','周三','周四','周五','周六'];
  const weekdayNames = Array.isArray(calendarRaw.weekday_names) && calendarRaw.weekday_names.length === 7
    ? calendarRaw.weekday_names.map((v, i) => pickText(v, defaultWeekdays[i], 4))
    : defaultWeekdays;
  const calendar = {
    weekday_names: weekdayNames,
    assign_weekday: weekday(calendarRaw.assign_weekday) ?? base.calendar.assign_weekday,
    return_weekday: weekday(calendarRaw.return_weekday) ?? base.calendar.return_weekday,
    weekend: {
      weekday: weekday(weekendRaw.weekday) ?? base.calendar.weekend.weekday,
      label: String(weekendRaw.label ?? base.calendar.weekend.label).trim().slice(0, 12) || base.calendar.weekend.label,
      start: isTime(weekendRaw.start) ? String(weekendRaw.start) : base.calendar.weekend.start,
      end: isTime(weekendRaw.end) ? String(weekendRaw.end) : base.calendar.weekend.end
    }
  };
  if (toMin(calendar.weekend.end) <= toMin(calendar.weekend.start)) {
    throw new Error('周末的结束时间必须晚于开始时间');
  }

  const alarmRaw = isObj(raw.alarm) ? raw.alarm : {};
  const alarm = {
    enabled: alarmRaw.enabled === undefined ? base.alarm.enabled : !!alarmRaw.enabled,
    title: pickText(alarmRaw.title, base.alarm.title, 20),
    hint: pickText(alarmRaw.hint, base.alarm.hint, 40),
    threshold_db: Math.round(clampNum(alarmRaw.threshold_db, 30, 110, base.alarm.threshold_db)),
    calibration_offset: Math.round(clampNum(alarmRaw.calibration_offset, 40, 120, base.alarm.calibration_offset)),
    trigger_seconds: clampNum(alarmRaw.trigger_seconds, 0.2, 10, base.alarm.trigger_seconds),
    overlay_seconds: Math.round(clampNum(alarmRaw.overlay_seconds, 1, 30, base.alarm.overlay_seconds)),
    cooldown_seconds: Math.round(clampNum(alarmRaw.cooldown_seconds, 3, 120, base.alarm.cooldown_seconds))
  };

  const noticesRaw = isObj(raw.notices) ? raw.notices : {};
  const baseNotices = isObj(base.notices) ? base.notices : {};
  const reminderRaw = Array.isArray(noticesRaw.reminders)
    ? noticesRaw.reminders
    : (Array.isArray(baseNotices.reminders) ? baseNotices.reminders : []);
  const reminders = [];
  reminderRaw.forEach(item => {
    if (!isObj(item)) return;
    const time = String(item.time ?? '').trim();
    if (!isTime(time)) return;
    const text = String(item.text ?? '').trim().slice(0, 200);
    const countdown = !!item.countdown;
    const lead = Math.round(clampNum(item.lead, 0, 120, countdown ? 5 : 0));
    reminders.push({
      id: item.id ? String(item.id) : uid(),
      time,
      text,
      countdown,
      lead,
      enabled: item.enabled === undefined ? true : !!item.enabled
    });
  });
  const answerRaw = Array.isArray(noticesRaw.answers)
    ? noticesRaw.answers
    : (Array.isArray(baseNotices.answers) ? baseNotices.answers : []);
  const answers = [];
  answerRaw.forEach(item => {
    if (!isObj(item)) return;
    const time = String(item.time ?? '').trim();
    if (!isTime(time)) return;
    const text = String(item.text ?? '').slice(0, 2000);
    const imageRaw = typeof item.image === 'string' ? item.image : '';
    const image = /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(imageRaw) && imageRaw.length <= 3000000
      ? imageRaw
      : '';
    answers.push({
      id: item.id ? String(item.id) : uid(),
      time,
      text,
      image,
      duration: Math.round(clampNum(item.duration, 3, 300, 20)),
      enabled: item.enabled === undefined ? true : !!item.enabled
    });
  });
  const notices = {
    default_seconds: Math.round(clampNum(noticesRaw.default_seconds, 3, 300, baseNotices.default_seconds || 10)),
    font_size: Math.round(clampNum(noticesRaw.font_size, 11, 40, baseNotices.font_size || 15)),
    reminders,
    answers
  };
  const classislandRaw = isObj(raw.classisland) ? raw.classisland : {};
  const classisland = {
    enabled: classislandRaw.enabled === undefined ? !!((base.classisland || {}).enabled) : !!classislandRaw.enabled
  };

  return { app, ui, theme, time, display, settings, bell, prediction, blacklist, publish, listening, notices, classisland, special, evening: { default_advance_minutes: defaultAdvance, sessions }, subjects, urgency, alarm, calendar };
}

/* ============================================================
 * 全局状态
 * ============================================================ */
let DEFAULT_CFG = null;
let config = null;
let configSource = '内置默认';
let items = [];
let prefs = {
  subjects: {}, lastSubject: '', themeMode: 'dark', hideCursor: false, subjectView: false,
  experimentalGlass: false, experimentalShutdown: false,
  experimentalMoreAnimations: false, experimentalReduceAnimations: false,
  experimentalNoContextMenu: false, experimentalAutoDone: false, experimentalDynamicFont: false, experimentalHighContrast: false
};
let today = todayKey();
let customVoice = null;
let security = { enabled: false, super: null, subjects: {}, policies: { assign: true, edit: true, archive: true, settings: true, data: true, mic: true } };
let settingsSuperAuthed = false;
let securityPageAuthed = false;
let shutdownToken = '';
let shutdownTimer = null;
let shutdownRemaining = 10;
let shutdownActive = false;
let shutdownAuto = false;
let shutdownAutoPreview = false;
let shutdownAutoDone = false;
const moreHold = { active: false, start: 0, timer: 0, triggered: false, suppressClick: false };
let passwordResolve = null;

/* 数据文件（不使用任何浏览器存储） */
let rootHandle = null;
let rootName = '';
let serverMode = false;
let dayRolling = false;
let lastSavedAt = 0;
let saveTimer = null;
let saving = false;
let saveQueued = false;
let dirty = false;
let dataError = '';
let changeSeq = 0;
let legacyDataMigrated = false;

/* ClassIsland 解析缓存（随学习数据保存） */
let classIsland = { schedule: null, folder: '', profileName: '', updatedAt: 0, error: '' };
let classIslandDirHandle = null;
let classIslandWatchTimer = null;
let classIslandWatchBusy = false;
let classIslandWatchSignature = '';

/* 通知 / 定时提醒 / 定时答案的运行时状态 */
const activeNotices = new Map();
const firedScheduleKeys = new Set();
const autoWarned = new Set();
const autoRetry = new Map();
let autoDoneArmAt = Date.now();
let noticeDayKey = todayKey();
let answerImageDrafts = new Map();
let answerPickRowId = '';
let pointerSpotlightQueued = false;
let pointerSpotlightEvent = null;

const ui = {
  editing: null,
  subject: '',
  kind: null,
  rows: [],
  activeRow: 0,
  audioRow: null,
  flashKey: null,
  doneOpen: false
};

let audioCtx = null;
let analyser = null;
let micStream = null;
let micOn = false;
let micRaf = null;
let timeBuf = null;
let dbSmoothed = 0;
let dbPeak = 0;
let peakAt = 0;
let aboveSince = 0;
let lastAlarmAt = 0;
let alarmCount = 0;
let lastPaintAt = 0;
let lastHistoryAt = 0;
let lastFrameAt = 0;
let hasFirstSample = false;
let dbHistory = [];
let audioBuffer = null;
let audioBufferKey = '';
let alarmTimer = null;
let alarmCountdownTimer = null;
let alarmDeadline = 0;
let toastTimer = null;
let confirmResolve = null;
let integrityResolve = null;
let lastFocused = null;
let demoPhase = 0;

/* 听力音频 */
const audioBlobs = new Map();
const audioUrls = new Map();
const audioPersisted = new Set();
const autoPlayed = new Set();
let listeningActive = false;
let listeningItem = null;
let listenSource = null;
let listenAnalyser = null;
let listenData = null;
let listenRaf = null;
let listenSeeking = false;
let listenSeekHoldUntil = 0;
let previewAudio = null;
let previewAudioRow = -1;
let previewRequestId = 0;
let spectrumSmoothed = new Float32Array(0);

/* ============================================================
 * 渲染：作业板
 * ============================================================ */
function subjectColor(name) {
  const hit = config.subjects.find(s => s.name === name);
  if (hit) return hit.color;
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

function urgencyFor(ms) {
  if (ms < 0) return { label: '该收了', color: '#ff5b4d', sev: 4, overdue: true };
  const mins = ms / 60000;
  let idx = config.urgency.findIndex(level => mins >= level.min_minutes);
  if (idx < 0) idx = config.urgency.length - 1;
  const level = config.urgency[idx];
  return { label: level.label, color: level.color, sev: idx, overdue: false };
}

function dueInfo(item) {
  if (item.customTime && isTime(item.customTime)) {
    const dueMin = toMin(item.customTime);
    return {
      custom: true,
      name: '其他',
      start: item.customTime,
      end: item.customTime,
      isLast: false,
      advance: 0,
      dueMin,
      dueAt: timestampForMinutes(dueMin)
    };
  }
  if (!item.session) return null;
  const idx = config.evening.sessions.findIndex(s => s.name === item.session);
  if (idx < 0) return null;
  const session = config.evening.sessions[idx];
  const isLast = idx === config.evening.sessions.length - 1;
  const duration = Math.max(1, toMin(session.end) - toMin(session.start));
  const advance = isLast
    ? Math.round(clamp(Number(item.advance ?? config.evening.default_advance_minutes) || 0, 0, duration - 1))
    : 0;
  const dueMin = toMin(session.end) - advance;
  return {
    name: session.name,
    start: session.start,
    end: session.end,
    isLast,
    advance,
    dueMin,
    dueAt: timestampForMinutes(dueMin)
  };
}

function groupKeyOf(item) {
  const info = dueInfo(item);
  const kind = item.kind || '';
  return info ? `${kind}|${info.dueMin}` : `${kind}|free`;
}

function todayItems(includeArchived = false) {
  return items.filter(item => item.day === today && (includeArchived || !item.archived));
}

function itemsInGroup(key, includeDone = false) {
  return todayItems()
    .filter(item => (includeDone || !item.done) && groupKeyOf(item) === key)
    .sort((a, b) => a.order - b.order);
}

function renderItem(item, index, count, allowDone = true) {
  const color = subjectColor(item.subject);
  return `<div class="hw" data-id="${esc(item.id)}" style="--c:${color}">
    <span class="hw-subject">${esc(item.subject)}</span>
    <span class="hw-text" title="${esc(item.content)}">${esc(item.content)}</span>
    ${item.audio && subjectAudio(item.subject) ? `<button class="hw-audio" data-act="audio" title="${esc(item.audio.autoPlay ? item.audio.autoPlay + ' 自动播放' : '播放听力')}">
      ${ICONS.play}
      <span>${item.audio.autoPlay ? esc(item.audio.autoPlay) + ' 自动' : '听力'}</span>
    </button>` : ''}
    ${allowDone ? `<button class="hw-done" data-act="done" title="${esc(config.ui.mark_done)}">${ICONS.check}<span>${esc(config.ui.mark_done)}</span></button>` : ''}
    <div class="hw-actions">
      <button class="hw-act" data-act="up" aria-label="上移" title="上移" ${index === 0 ? 'disabled' : ''}>${ICONS.up}</button>
      <button class="hw-act" data-act="down" aria-label="下移" title="下移" ${index === count - 1 ? 'disabled' : ''}>${ICONS.down}</button>
      <button class="hw-act" data-act="edit" aria-label="修改" title="修改">${ICONS.edit}</button>
      <button class="hw-act" data-act="del" aria-label="归档" title="归档">${ICONS.archive}</button>
    </div>
  </div>`;
}

function renderDueGroup(group, index, kind = '') {
  const info = group.due;
  const urgency = urgencyFor(info.dueAt - nowMs());
  const diff = info.dueAt - nowMs();
  const sub = info.custom
    ? '自定义收交时间'
    : (info.isLast && info.advance > 0
      ? `提前 ${info.advance} 分钟 · ${minToTime(toMin(info.end))} 下课前`
      : '');
  const cd = diff < 0 ? `<span class="cd-label">超时</span>${fmtDur(-diff)}` : fmtDur(diff);
  const itemsHtml = group.items.map((it, idx) => renderItem(it, idx, group.items.length)).join('');
  return `<article class="group ${urgency.overdue ? 'is-overdue' : ''} ${kind === 'BS' ? 'is-bs' : ''} ${kind === 'AM' ? 'is-am' : ''}" data-gkey="${esc(group.key)}" data-due="${info.dueAt}" data-sev="${urgency.sev}" style="--u:${urgency.color};--i:${index}">
    <div class="g-left">
      <div class="g-due">
        <span class="g-time">${minToTime(info.dueMin)}</span>
        <span class="g-session">${kind ? esc(specialOf(kind).code) + ' · ' : ''}${info.custom ? (kind === 'AM' ? minToTime(info.dueMin) + '收' : '其他') : esc(info.name) + '收'}</span>
      </div>
      <div class="g-sub">${sub}</div>
      <div class="g-count" data-cd>${cd}</div>
      <div class="g-urgency"><i></i><span data-urgency-label>${urgency.label}</span></div>
    </div>
    <div class="g-right">
      <div class="g-top">
        <span class="g-meta"><b>${group.items.length}</b> 项作业</span>
      </div>
      <div class="g-items">${itemsHtml}</div>
    </div>
  </article>`;
}

function renderFreeGroup(group, index) {
  const itemsHtml = group.items.map((it, idx) => renderItem(it, idx, group.items.length, false)).join('');
  return `<article class="group is-free" data-gkey="${esc(group.key)}" data-sev="0" style="--u:#8fa399;--i:${index}">
    <div class="g-left">
      <div class="g-free-mark">自</div>
      <div class="g-session">不收作业</div>
      <div class="g-sub">未设置收交时间 · 自主完成</div>
    </div>
    <div class="g-right">
      <div class="g-top">
        <span class="g-meta"><b>${group.items.length}</b> 项作业 · 不设截止</span>
      </div>
      <div class="g-items">${itemsHtml}</div>
    </div>
  </article>`;
}

function renderDoneBlock(doneItems) {
  doneItems = doneItems.filter(item => !groupKeyOf(item).endsWith('|free'));
  if (!doneItems.length) return '';
  const list = [...doneItems].sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0));
  const rows = list.map(item => {
    const info = dueInfo(item);
    const when = info ? `${info.custom ? '其他' : info.name} ${minToTime(info.dueMin)}` : '不设截止';
    return `<div class="done-row">
      <span class="done-check">${ICONS.check}</span>
      <span class="done-subject" style="--c:${subjectColor(item.subject)}">${esc(item.subject)}</span>
      <span class="done-text">${esc(item.content)}</span>
      <span class="done-sub">${esc(when)}</span>
      <button class="done-undo" data-item-act="undo" data-id="${esc(item.id)}">${esc(config.ui.undo)}</button>
    </div>`;
  }).join('');
  return `<details class="done-block" ${ui.doneOpen ? 'open' : ''}>
    <summary class="done-head"><span>${esc(config.ui.done_items)}</span><span>${doneItems.length} 项</span></summary>
    <div class="done-list">${rows}</div>
  </details>`;
}

function renderLegend() {
  const levels = config.urgency;
  const items = levels.map((level, idx) => {
    let range;
    if (idx === 0) range = `≥ ${level.min_minutes} 分钟`;
    else if (level.min_minutes === 0) range = `< ${levels[idx - 1].min_minutes} 分钟`;
    else range = `${level.min_minutes}–${levels[idx - 1].min_minutes} 分钟`;
    return `<span class="legend-item"><i style="background:${level.color};box-shadow:0 0 8px ${level.color}"></i>${esc(level.label)}<em>${range}</em></span>`;
  }).join('');
  return `<span class="legend-title">${esc(config.ui.footer_legend)}</span>${items}
    <span class="legend-note">${esc(config.ui.footer_note)}</span>`;
}

function buildGroups(list) {
  const map = new Map();
  for (const item of list) {
    const key = groupKeyOf(item);
    if (!map.has(key)) map.set(key, { key, due: dueInfo(item), items: [] });
    map.get(key).items.push(item);
  }
  const groups = Array.from(map.values());
  groups.forEach(group => group.items.sort((a, b) => a.order - b.order));
  groups.sort((a, b) => {
    if (a.key.endsWith('|free')) return 1;
    if (b.key.endsWith('|free')) return -1;
    return a.due.dueAt - b.due.dueAt;
  });
  return groups;
}

function renderNormalBoard(normalItems) {
  const active = normalItems.filter(item => !item.done);
  const done = normalItems.filter(item => item.done);
  const groups = buildGroups(active);
  let html = '';
  groups.forEach((group, index) => {
    html += group.key.endsWith('|free') ? renderFreeGroup(group, index) : renderDueGroup(group, index);
  });
  html += renderDoneBlock(done);
  return html;
}

function renderSpecialItem(item) {
  const color = subjectColor(item.subject);
  const info = dueInfo(item);
  const time = item.kind === 'WE'
    ? `${weekdayName(config.calendar.weekend.weekday)}展示`
    : item.kind === 'AM'
      ? `${weekdayName(config.calendar.weekend.weekday)}晨间`
      : (info ? `${info.name} ${minToTime(info.dueMin)}` : '');
  const doneButton = noTimeKind(item.kind) ? '' : (item.done
    ? `<button class="hw-done is-done" data-act="undo-done" title="撤销已收">${ICONS.check}<span>${esc(config.ui.undo)}</span></button>`
    : `<button class="hw-done" data-act="done" title="${esc(config.ui.mark_done)}">${ICONS.check}<span>${esc(config.ui.mark_done)}</span></button>`);
  const actions = item.kind === 'WE' ? '' : `<div class="hw-actions">
      <button class="hw-act" data-act="edit" aria-label="修改">${ICONS.edit}</button>
      <button class="hw-act" data-act="del" aria-label="归档">${ICONS.archive}</button>
    </div>`;
  return `<div class="hw special-item ${item.done ? 'is-done' : ''}" data-id="${esc(item.id)}" style="--c:${color}">
    <span class="hw-subject">${esc(item.subject)}</span>
    <span class="hw-text" title="${esc(item.content)}">${esc(item.content)}</span>
    ${time ? `<span class="special-time">${esc(time)}</span>` : ''}
    ${item.audio && subjectAudio(item.subject) ? `<button class="hw-audio" data-act="audio" title="播放听力">
      ${ICONS.play}<span>听力</span>
    </button>` : ''}
    ${doneButton}
    ${actions}
  </div>`;
}

function renderAmSection(active, done = []) {
  const sp = specialOf('AM');
  const normalized = active.map(item => ({
    ...item,
    session: null,
    customTime: item.customTime || sp.default_time || '08:30'
  }));
  const groups = buildGroups(normalized);
  let body = `<div class="special-head am-head">
    <div class="special-title"><span class="kind-badge am">${esc(sp.code)}</span><div><h3>${esc(sp.label)}</h3><p>${esc(sp.description)}</p></div></div>
    <span class="special-count">${active.length} ${esc(config.ui.summary_pending)}</span>
  </div>`;
  groups.forEach((group, index) => { body += renderDueGroup(group, index, 'AM'); });
  body += renderDoneBlock(done);
  return `<section class="am-timed">${body}</section>`;
}

function renderWeSection(items, fromSaturday = false) {
  const sp = specialOf('WE');
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const body = sorted.length
    ? sorted.map(renderSpecialItem).join('')
    : `<div class="special-empty">${esc(sp.empty)}</div>`;
  return `<section class="special-card we-card">
    <div class="special-head">
      <div class="special-title">
        <span class="kind-badge we">${esc(sp.code)}</span>
        <div><h3>${esc(sp.label)}</h3><p>${fromSaturday ? `本周${esc(config.calendar.weekend.label)} · 不计时` : esc(sp.description)}</p></div>
      </div>
      <span class="special-count">${sorted.length} 项</span>
    </div>
    <div class="special-list">${body}</div>
  </section>`;
}

function renderBsPreview(items) {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const body = sorted.map(item => {
    const info = dueInfo(item);
    const returnName = weekdayName(config.calendar.return_weekday);
    const time = info ? `${returnName} ${info.name} ${minToTime(info.dueMin)} 收` : `${returnName}收`;
    const color = subjectColor(item.subject);
    return `<div class="hw special-item" data-id="${esc(item.id)}" style="--c:${color}">
      <span class="hw-subject">${esc(item.subject)}</span>
      <span class="hw-text" title="${esc(item.content)}">${esc(item.content)}</span>
      <span class="special-time">${esc(time)}</span>
      <div class="hw-actions">
        <button class="hw-act" data-act="edit" aria-label="修改">${ICONS.edit}</button>
        <button class="hw-act" data-act="del" aria-label="归档">${ICONS.archive}</button>
      </div>
    </div>`;
  }).join('');
  const sp = specialOf('BS');
  return `<section class="special-card is-bs">
    <div class="special-head">
      <div class="special-title">
        <span class="kind-badge bs">${esc(sp.code)}</span>
        <div><h3>${esc(sp.label)}</h3><p>${esc(sp.description)}</p></div>
      </div>
      <span class="special-count">${sorted.length} 项</span>
    </div>
    <div class="special-list">${body}</div>
  </section>`;
}

function renderBsTimed(items) {
  const active = items.filter(item => !item.done);
  const done = items.filter(item => item.done);
  const sp = specialOf('BS');
  const groups = buildGroups(active);
  let body = `<div class="special-head bs-head">
    <div class="special-title"><span class="kind-badge bs">${esc(sp.code)}</span><div><h3>${esc(sp.label)}</h3><p>${esc(sp.description)}</p></div></div>
    <span class="special-count">${active.length} ${esc(config.ui.summary_pending)}</span>
  </div>`;
  groups.forEach((group, index) => { body += renderDueGroup(group, index, 'BS'); });
  body += renderDoneBlock(done);
  return `<section class="bs-timed">${body}</section>`;
}

function renderWeekendEmpty() {
  const sp = specialOf('WE');
  return `<div class="weekend-empty">
    <span class="kind-badge we">${esc(sp.code)}</span>
    <strong>${esc(sp.label)}还没有布置</strong>
    <span>周五/周六可布置 ${esc(sp.code)}、${esc(specialOf('BS').code)}；周六还可布置 ${esc(specialOf('AM').code)}</span>
  </div>`;
}

function publishTimeText(ts) {
  const date = new Date(ts);
  return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function renderPublishStrip(pending) {
  if (!pending.length) return '';
  const next = Math.min(...pending.map(item => item.publishAt));
  return `<div class="publish-strip" id="publishStrip" data-publish-at="${next}">
    <span class="p-kicker">SCHEDULED · ${esc(config.publish.label)}</span>
    <b>${pending.length} 项作业</b>
    <span data-publish-cd>将于 ${publishTimeText(next)} 发布 · 倒计时 ${fmtDur(next - nowMs())}</span>
  </div>`;
}

function updatePublishCountdown() {
  const strip = $('#publishStrip');
  if (!strip) return;
  const at = Number(strip.dataset.publishAt);
  if (!Number.isFinite(at)) return;
  const diff = at - nowMs();
  if (diff <= 0) { renderBoard(); return; }
  const el = strip.querySelector('[data-publish-cd]');
  if (el) el.textContent = `将于 ${publishTimeText(at)} 发布 · 倒计时 ${fmtDur(diff)}`;
}

function renderSubjectView(list) {
  const buckets = new Map();
  for (const subject of config.subjects) buckets.set(subject.name, []);
  for (const item of list) {
    if (!buckets.has(item.subject)) buckets.set(item.subject, []);
    buckets.get(item.subject).push(item);
  }
  const used = [...buckets.entries()].filter(([, arr]) => arr.length);
  if (!used.length) {
    return `<div class="empty"><div class="empty-mark">静</div><h3>${esc(config.ui.empty_title)}</h3><p>${esc(config.ui.empty_desc)}</p></div>`;
  }
  const columns = Math.min(3, used.length);
  return `<div class="subject-grid" style="--sv-cols:${columns}">` + used.map(([subject, arr]) => {
    const color = subjectColor(subject);
    const itemsHtml = [...arr].sort((a, b) => a.order - b.order).map(item => {
      const info = dueInfo(item);
      const done = !!item.done;
      const allowDone = !!info && !noTimeKind(item.kind);
      const time = item.kind === 'WE' ? '周末' : (info ? minToTime(info.dueMin) : '不收');
      const kind = item.kind || '';
      const kindLabel = kind ? (specialOf(kind).code || kind) : '';
      const doneButton = allowDone
        ? (done
          ? `<button class="hw-done is-done" data-act="undo-done" title="撤销已收">${ICONS.check}<span>撤销</span></button>`
          : `<button class="hw-done" data-act="done" title="${esc(config.ui.mark_done)}">${ICONS.check}<span>${esc(config.ui.mark_done)}</span></button>`)
        : '';
      return `<div class="hw subject-view-item ${done ? 'is-done' : ''}" data-id="${esc(item.id)}" style="--c:${color}">
        ${kindLabel ? `<span class="sv-kind ${kind.toLowerCase()}">${esc(kindLabel)}</span>` : ''}
        <span class="sv-text" title="${esc(item.content)}">${esc(item.content)}</span>
        <span class="sv-time">${esc(time)}</span>
        ${doneButton}
      </div>`;
    }).join('');
    const dense = arr.length > 7 ? ' is-dense' : '';
    const veryDense = arr.length > 12 ? ' is-very-dense' : '';
    return `<section class="subject-column${dense}${veryDense}" style="--c:${color}">
      <div class="subject-column-head"><i></i><b>${esc(subject)}</b><span>${arr.length} 项</span></div>
      <div class="subject-column-items">${itemsHtml}</div>
    </section>`;
  }).join('') + '</div>';
}

function applySubjectDynamicFont() {
  if (!prefs.experimentalDynamicFont) return;
  $$('.subject-column').forEach(col => {
    const listEl = col.querySelector('.subject-column-items');
    if (!listEl) return;
    const count = listEl.children.length;
    if (!count) { col.style.removeProperty('--sv-font'); return; }
    const room = Math.max(0, listEl.clientHeight - 18);
    const fitted = (room / count - 10) / 1.35;
    col.style.setProperty('--sv-font', clamp(fitted, 9, 20).toFixed(1) + 'px');
  });
}

function allDoneBanner() {
  return `<div class="all-done">
    <span class="all-done-check">${ICONS.check}</span>
    <div><b>${esc(config.ui.done_all || '全部完成')} · 今日作业已全部交齐</b><span>所有需要收的作业都已标记已收，辛苦了。</span></div>
  </div>`;
}

function renderBoard() {
  const allItems = todayItems();
  const pendingPublish = config.publish.enabled
    ? allItems.filter(item => item.publishAt && item.publishAt > nowMs())
    : [];
  const list = config.publish.enabled
    ? allItems.filter(item => !(item.publishAt && item.publishAt > nowMs()))
    : allItems;
  const weekend = isWeekendDate(nowDate());
  const we = list.filter(item => item.kind === 'WE');
  const bs = list.filter(item => item.kind === 'BS');
  const am = list.filter(item => item.kind === 'AM');
  const normal = list.filter(item => !item.kind);
  const normalActive = normal.filter(item => !item.done);
  const normalDone = normal.filter(item => item.done);
  const bsActive = bs.filter(item => !item.done);
  const bsDone = bs.filter(item => item.done);
  const weActive = we.filter(item => !item.done);
  const weDone = we.filter(item => item.done);
  const amActive = am.filter(item => !item.done);
  const amDone = am.filter(item => item.done);
  const markable = weekend
    ? list.filter(item => item.kind === 'AM' && dueInfo(item))
    : list.filter(item => {
        if (!dueInfo(item) || noTimeKind(item.kind)) return false;
        if (item.kind === 'BS') return isReturnDayDate(nowDate());
        return !item.kind;
      });
  const allDone = markable.length > 0 && markable.every(item => item.done);

  const groupsEl0 = $('#groups');
  if (prefs.subjectView) {
    const total = list.length;
    const pendingItems = list.filter(item => !item.done && !!dueInfo(item));
    const freeCount = list.filter(item => !item.done && !dueInfo(item)).length;
    groupsEl0.classList.toggle('is-empty', !total);
    groupsEl0.innerHTML = (allDone ? allDoneBanner() : '') + renderSubjectView(list);
    if (prefs.experimentalDynamicFont) requestAnimationFrame(applySubjectDynamicFont);
    const noDueText = freeCount ? ` · <b>${freeCount}</b> ${esc(config.ui.summary_no_due)}` : '';
    $('#boardSummary').innerHTML = `<b>${total}</b> 项作业 · 按学科分类 · <b>${pendingItems.length}</b> ${esc(config.ui.summary_pending)}${noDueText}`;
    $('#boardFoot').innerHTML = renderLegend();
    return;
  }

  let html = renderPublishStrip(pendingPublish);
  if (allDone) html += allDoneBanner();
  if (weekend) {
    if (amActive.length || amDone.length) html += renderAmSection(amActive, amDone);
    if (weActive.length) html += renderWeSection(weActive, true);
    if (bs.length) html += renderBsPreview(bs);
    if (weDone.length) html += renderDoneBlock(weDone);
    if (!html.trim()) html = renderWeekendEmpty();
  } else {
    // 常规作业先显示；WE / BS 放到当天作业最后，避免影响当天节奏
    if (normal.length) html += renderNormalBoard(normal);
    if (weActive.length) html += renderWeSection(weActive, false);
    if (bs.length && isReturnDayDate(nowDate())) {
      html += renderBsTimed(bs);
    } else if (bs.length && specialAvailable('BS')) {
      html += renderBsPreview(bs);
    }
    if (weDone.length) html += renderDoneBlock(weDone);
  }

  const hasContent = !!html.trim();
  const groupsEl = $('#groups');
  groupsEl.classList.toggle('is-empty', !hasContent);
  if (!hasContent) {
    if (weekend) {
      groupsEl.innerHTML = renderWeekendEmpty();
    } else {
      groupsEl.innerHTML = `<div class="empty">
        <div class="empty-mark">静</div>
        <h3>${esc(config.ui.empty_title)}</h3>
        <p>${esc(config.ui.empty_desc)}</p>
        <button class="btn btn-primary" data-add>${ICONS.plus}${esc(config.ui.empty_button)}</button>
      </div>`;
    }
  } else {
    groupsEl.innerHTML = html;
  }

  let summary = config.ui.summary_default;
  if (weekend) {
    summary = `${esc(specialOf('WE').code)} <b>${we.length}</b> · ${esc(specialOf('AM').code)} <b>${am.length}</b> · ${esc(specialOf('BS').code)} <b>${bs.length}</b>`;
  } else if (list.length) {
    const activeNormalOrBs = [...normalActive, ...bsActive];
    const freeCount = activeNormalOrBs.filter(item => !dueInfo(item)).length;
    const pending = activeNormalOrBs.length - freeCount;
    const doneCount = normalDone.length + bsDone.length;
    summary = `<b>${list.length}</b> 项作业 · <b>${pending}</b> ${esc(config.ui.summary_pending)}${freeCount ? ` · <b>${freeCount}</b> ${esc(config.ui.summary_no_due)}` : ''}${doneCount ? ` · <b>${doneCount}</b> ${esc(config.ui.summary_done)}` : ''}${pendingPublish.length ? ` · <b>${pendingPublish.length}</b> 项定时发布` : ''}`;
  }
  $('#boardSummary').innerHTML = summary;
  $('#boardFoot').innerHTML = renderLegend();

  updateTimers();

  if (ui.flashKey) {
    const key = ui.flashKey;
    ui.flashKey = null;
    requestAnimationFrame(() => {
      const el = document.querySelector(`.group[data-gkey="${key}"]`);
      if (el) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        el.classList.add('is-flash');
        setTimeout(() => el.classList.remove('is-flash'), 1600);
      }
    });
  }
}

function updateTimers() {
  const now = nowMs();
  $$('.group[data-due]').forEach(groupEl => {
    const due = Number(groupEl.dataset.due);
    if (!Number.isFinite(due)) return;
    const diff = due - now;
    const urgency = urgencyFor(diff);
    const cd = groupEl.querySelector('[data-cd]');
    if (cd) {
      if (diff < 0) cd.innerHTML = `<span class="cd-label">超时</span>${fmtDur(-diff)}`;
      else cd.textContent = fmtDur(diff);
    }
    if (groupEl.dataset.sev !== String(urgency.sev)) {
      groupEl.dataset.sev = String(urgency.sev);
      groupEl.style.setProperty('--u', urgency.color);
      groupEl.classList.toggle('is-overdue', urgency.overdue);
      const label = groupEl.querySelector('[data-urgency-label]');
      if (label) label.textContent = urgency.label;
    }
  });
  const dateKey = todayKey(nowDate());
  if (dateKey !== today && !dayRolling) {
    dayRolling = true;
    switchDay(dateKey).catch(() => {}).finally(() => { dayRolling = false; });
  }
}

function markItemDone(id) {
  const item = items.find(x => x.id === id && !x.done && !x.archived);
  if (!item) return;
  if (!dueInfo(item)) {
    toast('不收的作业不需要标记已收');
    return;
  }
  item.done = true;
  item.doneAt = Date.now();
  saveItems();
  renderBoard();
  toast(`已标记「${item.subject}」为已收`, {
    actionLabel: config.ui.undo,
    action: () => undoItemDone(id)
  });
}

function undoItemDone(id) {
  const item = items.find(x => x.id === id && x.done);
  if (!item) return;
  const info = dueInfo(item);
  item.done = false;
  item.doneAt = null;
  // 撤销后，本次到点自动已收不要再把这一项收回去，也不要再次弹“已收”通知。
  item.autoDoneSkipAt = info && Number.isFinite(info.dueAt) ? info.dueAt : nowMs();
  saveItems();
  renderBoard();
  toast('已撤销收齐标记');
}

function moveItem(item, direction) {
  const key = groupKeyOf(item);
  const group = itemsInGroup(key);
  const idx = group.findIndex(x => x.id === item.id);
  const other = group[idx + direction];
  if (!other) return;
  if (item.order === other.order) group.forEach((x, i) => { x.order = i; });
  const tmp = item.order;
  item.order = other.order;
  other.order = tmp;
  saveItems();
  renderBoard();
}

async function archiveItem(item, fromModal = false) {
  if (!item || item.archived) return;
  if (securityActive() && policyEnabled('archive')
    && !(await requireSubjectPassword(item.subject, config.ui.archive))) return;
  item.archived = true;
  item.archivedAt = Date.now();
  saveItems();
  renderBoard();
  renderArchiveList();
  if (fromModal) closeModal('addModal');
  toast(`已归档「${item.subject}」这项作业`, {
    actionLabel: config.ui.restore,
    action: () => {
      item.archived = false;
      item.archivedAt = null;
      saveItems();
      renderBoard();
    }
  });
}

function restoreArchived(item) {
  if (!item) return;
  item.archived = false;
  item.archivedAt = null;
  saveItems();
  renderBoard();
  renderArchiveList();
  toast('已恢复归档作业');
}

/* ============================================================
 * 顶栏时钟 / 晚自习状态
 * ============================================================ */
function updateBellBadge() {
  const el = $('#bellNext');
  if (!el) return;
  // 时钟下不显示校时文字；校准仍由 config.yaml 的 bell.offset_seconds 生效。
  el.textContent = '';
  el.classList.remove('is-soon');
}

function updateClock() {
  const now = nowDate();
  $('#clockMain').textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  $('#clockSec').textContent = pad2(now.getSeconds());
  $('#dateText').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weekdayName(now.getDay())}`;
  updateSessionProgress(now);
  updateBellBadge();
  updatePublishCountdown();
  if (prefs.themeMode === 'sunrise') applyTheme();
}

function updateSessionProgress(now) {
  updateAddAvailability();
  const sessions = config.evening.sessions;
  const wrap = $('#sessionProgress');
  if (!wrap) return;
  const kickerEl = $('#spKicker');
  if (kickerEl) kickerEl.textContent = config.ui.evening_kicker || '晚自习';
  const ciAll = classIslandNow(now);
  if (isWeekendDate(now)) {
    if (ciAll && ciAll.active) { paintClassIslandProgress(ciAll); return; }
    const weekend = config.calendar.weekend;
    const start = toMin(weekend.start);
    const end = toMin(weekend.end);
    const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const pct = clamp((mins - start) / Math.max(1, end - start), 0, 1);
    wrap.className = 'session-progress is-break';
    $('#spName').textContent = weekend.label;
    $('#spTime').textContent = `${weekend.start} – ${weekend.end}`;
    $('#spStatus').textContent = '周末 · 非晚自习';
    $('#spNext').textContent = config.calendar.weekend.label + ' · ' + specialOf('WE').code + ' ' + specialOf('WE').label;
    $('#spFill').style.width = (pct * 100).toFixed(2) + '%';
    $('#spThumb').style.left = (pct * 100).toFixed(2) + '%';
    return;
  }
  const nameEl = $('#spName');
  const timeEl = $('#spTime');
  const fill = $('#spFill');
  const thumb = $('#spThumb');
  const status = $('#spStatus');
  const nextEl = $('#spNext');
  if (!sessions.length) {
    nameEl.textContent = '晚自习';
    timeEl.textContent = '未设置';
    fill.style.width = '0%';
    thumb.style.left = '0%';
    status.textContent = '未设置节次';
    nextEl.textContent = '';
    wrap.className = 'session-progress is-off';
    return;
  }

  const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const first = sessions[0];
  const last = sessions[sessions.length - 1];
  let name = '';
  let range = '';
  let pct = 0;
  let stateText = '';
  let nextText = '';
  let mode = '';

  if (mins < toMin(first.start)) {
    name = '未开始';
    range = `${first.start} 开始`;
    pct = 0;
    stateText = '晚自习前';
    nextText = `第一节 · ${first.name} ${first.start}`;
    mode = 'is-off';
  } else {
    const current = sessions.find(item => mins >= toMin(item.start) && mins < toMin(item.end));
    if (current) {
      const start = toMin(current.start);
      const end = toMin(current.end);
      name = current.name;
      range = `${current.start} – ${current.end}`;
      pct = clamp((mins - start) / Math.max(1, end - start), 0, 1);
      stateText = '进行中';
      const next = sessions.find(item => toMin(item.start) > mins);
      nextText = next ? `下一节 · ${next.name} ${next.start}` : '最后一节';
    } else {
      const previous = [...sessions].reverse().find(item => mins >= toMin(item.end));
      const next = sessions.find(item => mins < toMin(item.start));
      if (next) {
        name = '课间';
        range = `${previous.end} – ${next.start}`;
        pct = clamp((mins - toMin(previous.end)) / Math.max(1, toMin(next.start) - toMin(previous.end)), 0, 1);
        stateText = '课间休息';
        nextText = `下一节 · ${next.name} ${next.start}`;
        mode = 'is-break';
      } else {
        name = '已结束';
        range = last.end;
        pct = 1;
        stateText = '晚自习已结束';
        nextText = '';
        mode = 'is-off';
      }
    }
  }

  const ci = mode === 'is-off' ? ciAll : null;
  if (ci && ci.status !== '课程已结束') {
    paintClassIslandProgress(ci);
    return;
  }

  wrap.className = 'session-progress ' + mode;
  nameEl.textContent = name;
  timeEl.textContent = range;
  fill.style.width = (pct * 100).toFixed(2) + '%';
  thumb.style.left = (pct * 100).toFixed(2) + '%';
  status.textContent = stateText;
  nextEl.textContent = nextText;
  if (mode === 'is-break' && micOn) {
    stopMic();
    toast('课间已自动关闭分贝计');
  }
}

/* ============================================================
 * 添加 / 修改作业
 * ============================================================ */
function isLastSession(name) {
  const sessions = config.evening.sessions;
  return !!name && sessions.length > 0 && sessions[sessions.length - 1].name === name;
}

function autoSessionName() {
  const now = nowDate();
  const mins = now.getHours() * 60 + now.getMinutes();
  const sessions = config.evening.sessions;
  for (const session of sessions) {
    if (toMin(session.end) - mins > 5) return session.name;
  }
  return sessions[sessions.length - 1].name;
}

function defaultOtherTime() {
  const now = nowDate();
  return minToTime(clamp(now.getHours() * 60 + now.getMinutes() + (config.time.other_time_offset_minutes || 0), 0, 23 * 60 + 59));
}

function isWeekendDate(date = nowDate()) {
  return date.getDay() === config.calendar.weekend.weekday;
}

function isAssignDayDate(date = nowDate()) {
  return date.getDay() === config.calendar.assign_weekday;
}

function isReturnDayDate(date = nowDate()) {
  return date.getDay() === config.calendar.return_weekday;
}

function weekdayName(day) {
  return (config && config.calendar && config.calendar.weekday_names)
    ? config.calendar.weekday_names[day]
    : WEEKDAYS[day];
}

function specialOf(kind) {
  return (config && config.special && config.special[kind]) || {
    code: kind,
    label: kind,
    description: '',
    empty: ''
  };
}

function specialAvailable(kind, date = nowDate()) {
  return specialOf(kind).assign_weekdays.includes(date.getDay());
}

function normalAvailable(date = nowDate()) {
  return !isWeekendDate(date);
}

function availableKinds(date = nowDate()) {
  const kinds = [];
  if (normalAvailable(date)) kinds.push(null);
  for (const kind of ['WE', 'BS', 'AM']) {
    if (specialAvailable(kind, date)) kinds.push(kind);
  }
  return kinds;
}

function noTimeKind(kind) {
  return kind === 'WE';
}

function dateForWeekday(targetWeekday) {
  const now = nowDate();
  const diff = (targetWeekday - now.getDay() + 7) % 7;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return todayKey(d);
}

function updateAddAvailability() {
  const btn = $('#addBtn');
  if (!btn) return;
  const weekend = isWeekendDate(nowDate());
  btn.disabled = false;
  btn.title = config.ui.add_button + '（N）';
  document.body.classList.toggle('is-weekend', weekend);
}

function renderKindChips() {
  const field = $('#kindField');
  if (!field) return;
  const kinds = availableKinds();
  const carriedKind = ui.editing && ui.kind && !kinds.includes(ui.kind) ? ui.kind : null;
  const choices = kinds.slice();
  if (carriedKind) choices.push(carriedKind);
  const show = choices.length > 1;
  field.hidden = !show;
  if (!show) {
    if (ui.kind && !choices.includes(ui.kind)) ui.kind = choices[0] ?? null;
    return;
  }
  if (!choices.includes(ui.kind)) ui.kind = choices.includes(null) ? null : choices[0];
  const options = [];
  if (choices.includes(null)) options.push({ value: null, label: config.ui.normal_type, note: config.ui.normal_note });
  for (const kind of ['WE', 'BS', 'AM']) {
    if (!choices.includes(kind)) continue;
    const sp = specialOf(kind);
    options.push({
      value: kind,
      label: `${sp.code} · ${sp.label}`,
      note: carriedKind === kind ? '已布置，保持不变' : sp.description
    });
  }
  $('#kindChips').innerHTML = options.map(item =>
    `<button type="button" class="chip ${ui.kind === item.value ? 'is-active' : ''}" data-kind="${item.value || ''}" title="${esc(item.note)}">${esc(item.label)}</button>`
  ).join('');
  const hint = $('#kindHint');
  if (hint) hint.textContent = (carriedKind ? '已布置类型保持不变 · ' : '今日可布置：')
    + options.map(item => item.value ? specialOf(item.value).code : config.ui.normal_type).join(' / ');
}

function bestSessionFor(subject) {
  const p = prefs.subjects[subject];
  if (!p) return null;
  p.sessions = p.sessions || {};
  const now = nowDate();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const weekday = now.getDay();
  const weekdaySessions = (p.weekdaySessions && p.weekdaySessions[weekday]) || {};
  const combined = {};
  for (const [name, count] of Object.entries(p.sessions)) combined[name] = (combined[name] || 0) + Number(count) * 2;
  for (const [name, count] of Object.entries(weekdaySessions)) combined[name] = (combined[name] || 0) + Number(count) * 3;
  const entries = Object.entries(combined)
    .filter(([name]) => {
      const session = config.evening.sessions.find(s => s.name === name);
      return session && toMin(session.end) - nowMin > 5;
    })
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  if (!entries.length) return null;
  const name = entries[0][0];
  let advance = config.evening.default_advance_minutes;
  if (isLastSession(name) && p.advances) {
    const adv = Object.entries(p.advances).sort((a, b) => Number(b[1]) - Number(a[1]));
    if (adv.length) advance = clamp(Number(adv[0][0]) || advance, 0, 120);
  }
  return { session: name, advance };
}

function contentTokens(text) {
  const raw = String(text || '').toLowerCase();
  const parts = raw.split(/[\s，。、；,.;:：()（）【】\[\]\/\\\-—…]+/).filter(Boolean);
  const tokens = new Set();
  for (const part of parts) {
    if (part.length >= 2) tokens.add(part);
    for (let n = 2; n <= 4; n++) {
      for (let i = 0; i + n <= part.length; i++) {
        tokens.add(part.slice(i, i + n));
      }
    }
  }
  return tokens;
}

function suggestionsFor(subject, query = '') {
  const p = prefs.subjects[subject];
  if (!p) return [];
  const now = Date.now();
  const q = String(query || '').toLowerCase();
  const map = new Map();
  const add = (text, score, count) => {
    const key = String(text || '').trim();
    if (!key) return;
    const old = map.get(key);
    if (!old || score > old.score) map.set(key, { text: key, score, count });
  };
  for (const [text, stat] of Object.entries(p.texts || {})) {
    const count = Number(stat && stat.count) || 0;
    const last = Number(stat && stat.last) || 0;
    let score = count * 10 + Math.max(0, 8 - (now - last) / 86400000);
    if (q) {
      if (text.toLowerCase().startsWith(q)) score += 30;
      else if (text.toLowerCase().includes(q)) score += 8;
      else continue;
    }
    add(text, score, count);
  }
  const minChars = (config.prediction && config.prediction.token_min_chars) || 2;
  for (const [token, stat] of Object.entries(p.tokens || {})) {
    if (token.length < minChars) continue;
    if (q && !token.startsWith(q)) continue;
    const count = Number(stat && stat.count) || 0;
    const last = Number(stat && stat.last) || 0;
    let score = count * 3 + Math.max(0, 4 - (now - last) / 86400000) + (q ? 12 : 0);
    add(token, score, count);
  }
  const limited = config.prediction && config.prediction.enabled === false
    ? [...map.values()].filter(item => (p.texts && p.texts[item.text]))
    : [...map.values()];
  return limited
    .filter(item => !blacklistedWords(item.text).length)
    .sort((a, b) => b.score - a.score);
}

function renderSubjectChips() {
  $('#subjectChips').innerHTML = config.subjects.map(subject =>
    `<button type="button" class="chip ${subject.name === ui.subject ? 'is-active' : ''}" data-subject="${esc(subject.name)}">
      <span class="dot" style="--c:${subject.color}"></span>${esc(subject.name)}
    </button>`
  ).join('');
}

function suggestSessionForSubject(subject) {
  const best = bestSessionFor(subject);
  if (best) return best;
  return { session: autoSessionName(), advance: config.evening.default_advance_minutes };
}

function completionFor(row, value) {
  if (!row || !value) return null;
  if (!config.prediction || config.prediction.enabled === false) return null;
  const query = String(value);
  if (!query.trim()) return null;
  const q = query.toLowerCase();
  const candidates = suggestionsFor(ui.subject, query);
  const match = candidates.find(item => {
    const text = String(item.text || '');
    return text.toLowerCase().startsWith(q) && text.length > query.length;
  });
  return match ? match.text.slice(0, 90) : null;
}

function updateRowGhost(input) {
  if (!input) return;
  const rowEl = input.closest('.hw-row');
  if (!rowEl) return;
  const row = ui.rows[Number(rowEl.getAttribute('data-row'))];
  const ghost = input.closest('.row-input-wrap')?.querySelector('.row-ghost');
  if (!ghost) return;
  const focused = document.activeElement === input;
  const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
  const completion = focused && atEnd ? completionFor(row, input.value) : null;
  if (!completion) {
    ghost.hidden = true;
    ghost.innerHTML = '';
    return;
  }
  ghost.hidden = false;
  ghost.innerHTML = `<span class="ghost-typed">${esc(input.value)}</span><span class="ghost-rest">${esc(completion.slice(input.value.length))}</span>`;
}

function acceptCompletion(input) {
  if (!input) return false;
  const rowEl = input.closest('.hw-row');
  if (!rowEl) return false;
  const row = ui.rows[Number(rowEl.getAttribute('data-row'))];
  const completion = completionFor(row, input.value);
  if (!completion) return false;
  row.content = completion;
  input.value = completion;
  try { input.setSelectionRange(completion.length, completion.length); } catch (e) { /* ignore */ }
  updateRowGhost(input);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

function renderHwRows(focusIndex = -1) {
  const sessions = config.evening.sessions;
  const lastIndex = sessions.length - 1;
  const box = $('#hwRows');
  box.innerHTML = ui.rows.map((row, idx) => {
    const isOther = !!row.customTime;
    const selectedValue = isOther ? '__other__' : (row.session || '__none__');
    const options = [
      `<option value="__none__"${selectedValue === '__none__' ? ' selected' : ''}>不收 · 自主完成</option>`,
      ...sessions.map((session, i) =>
        `<option value="${esc(session.name)}"${selectedValue === session.name ? ' selected' : ''}>${esc(session.name)} · ${session.end}${i === lastIndex ? '（提前）' : ''}</option>`
      ),
      `<option value="__other__"${selectedValue === '__other__' ? ' selected' : ''}>其他时间…</option>`
    ].join('');
    const last = !isOther && isLastSession(row.session);
    const isAm = ui.kind === 'AM';
    const lastSessionObj = sessions[lastIndex];
    const maxAdvance = last ? Math.max(0, toMin(lastSessionObj.end) - toMin(lastSessionObj.start) - 1) : 120;
    const advanceValue = Math.round(clamp(Number(row.advance) || 0, 0, maxAdvance));
    const showTime = !noTimeKind(ui.kind);
    const noTimeSp = noTimeKind(ui.kind) ? specialOf(ui.kind) : null;
    const showAudio = subjectAudio(ui.subject);
    return `<div class="hw-row" data-row="${idx}">
      <span class="row-index">${idx + 1}</span>
      <div class="row-main">
        <div class="row-input-wrap">
          <input class="row-content" maxlength="90" value="${esc(row.content)}" placeholder="作业内容，例如：完成学案 P42–45" aria-label="第 ${idx + 1} 项作业内容" autocomplete="off" spellcheck="false">
          <div class="row-ghost" aria-hidden="true" hidden></div>
        </div>
        <div class="row-meta">
          ${isAm ? `<label class="row-field"><span>收</span><input class="row-am-time" type="time" value="${esc(row.customTime || config.special.AM.default_time || '08:30')}" aria-label="第 ${idx + 1} 项晨间练习收作业时间"></label>` : (showTime ? `<label class="row-field"><span>收</span>
            <select class="row-session" aria-label="第 ${idx + 1} 项收作业时间">${options}</select>
          </label>
          <label class="row-advance" ${last ? '' : 'hidden'}>
            提前 <input class="row-advance-input" type="number" min="0" max="${maxAdvance}" value="${advanceValue}" inputmode="numeric"> 分钟
          </label>
          <label class="row-other" ${isOther ? '' : 'hidden'}>
            时间 <input class="row-other-input" type="time" value="${esc(row.customTime || defaultOtherTime())}"> 收
          </label>` : `<span class="row-field" style="color:#ffd60a">${esc(noTimeSp.code)} · ${esc(noTimeSp.label)}，不计时</span>`)}
          <span class="row-due" data-row-due></span>
        </div>
        ${showAudio ? `<div class="row-audio">
          ${row.audio ? `<div class="audio-box">
            <button class="audio-preview" data-audio-preview="${idx}" type="button" aria-label="试听">▶</button>
            <span class="audio-name" title="${esc(row.audio.name)}">${esc(row.audio.name)}</span>
            <label class="audio-auto-label">自动 <input class="row-audio-auto" type="time" value="${esc(row.audio.autoPlay || '')}"></label>
            <button class="audio-remove" data-audio-remove="${idx}" type="button" aria-label="移除听力">${ICONS.close}</button>
          </div>` : `<button class="audio-pick" data-audio-pick="${idx}" type="button">
            ${ICONS.headphones}
            加入听力音频
          </button>`}
        </div>` : ''}
      </div>
      <button class="row-remove" type="button" data-row-remove="${idx}" aria-label="删除第 ${idx + 1} 项" ${ui.rows.length === 1 ? 'disabled' : ''}>${ICONS.close}</button>
    </div>`;
  }).join('');

  ui.rows.forEach((_, idx) => updateRowDue(idx));
  updateBatchSummary();
  $('#addRowBtn').hidden = !!ui.editing;
  $('#deleteHwBtn').hidden = !ui.editing;

  if (focusIndex >= 0) {
    const target = box.querySelector(`.hw-row[data-row="${focusIndex}"] .row-content`);
    if (target) target.focus();
  }
}

function updateRowDue(index) {
  const row = ui.rows[index];
  if (!row) return;
  const rowEl = $(`#hwRows .hw-row[data-row="${index}"]`);
  if (!rowEl) return;
  const el = rowEl.querySelector('[data-row-due]');
  if (!el) return;
  if (noTimeKind(ui.kind)) {
    el.innerHTML = `${esc(ui.kind === 'AM' ? config.special.AM.label : weekdayName(config.calendar.weekend.weekday) + '展示')} · 不设计时`;
    el.classList.remove('is-over');
    return;
  }
  if (!row.session && !row.customTime) {
    el.innerHTML = '不设收交时间';
    el.classList.remove('is-over');
    return;
  }
  const info = rowDueInfo(row);
  if (!info) {
    el.innerHTML = '请选择时间';
    return;
  }
  const diff = info.dueAt - nowMs();
  const urgency = urgencyFor(diff);
  const advance = info.custom ? ' · 其他时间' : (info.isLast && info.advance > 0 ? ` · 提前 ${info.advance} 分` : '');
  const prefix = ui.kind === 'BS'
    ? `${specialOf('BS').code} · ${weekdayName(config.calendar.return_weekday)} `
    : (ui.kind === 'AM' ? `${specialOf('AM').code} · ${esc(config.special.AM.label)} ` : '');
  el.innerHTML = `${prefix}预计 <b>${minToTime(info.dueMin)}</b> 收${advance} · <em style="color:${urgency.color}">${urgency.label}</em>`;
  el.classList.toggle('is-over', urgency.overdue);
}

function rowDueInfo(row) {
  if (row.customTime && isTime(row.customTime)) {
    const dueMin = toMin(row.customTime);
    return {
      custom: true,
      name: '其他',
      end: row.customTime,
      isLast: false,
      advance: 0,
      dueMin,
      dueAt: timestampForMinutes(dueMin)
    };
  }
  if (!row.session) return null;
  const idx = config.evening.sessions.findIndex(s => s.name === row.session);
  if (idx < 0) return null;
  const session = config.evening.sessions[idx];
  const isLast = idx === config.evening.sessions.length - 1;
  const advance = isLast ? Math.round(clamp(Number(row.advance) || 0, 0, 120)) : 0;
  const dueMin = toMin(session.end) - advance;
  return {
    name: session.name,
    end: session.end,
    isLast,
    advance,
    dueMin,
    dueAt: timestampForMinutes(dueMin)
  };
}

function updateBatchSummary() {
  const filled = ui.rows.filter(row => row.content.trim());
  if (ui.kind === 'AM') {
    const sp = specialOf('AM');
    $('#batchSummary').innerHTML = `<span class="sum-main">${esc(sp.code)} · ${esc(sp.label)} <b>${filled.length}</b> 项</span><span>收作业时间 ${esc(filled[0]?.customTime || config.special.AM.default_time || '08:30')}</span>`;
    $('#submitHwBtn').textContent = ui.editing ? config.ui.save_changes : (filled.length ? `布置 ${filled.length} 项 ${sp.code}` : config.ui.add_button);
    $('#addFootHint').textContent = ui.editing ? '修改后立即生效' : 'Ctrl + Enter 布置全部';
    return;
  }
  if (noTimeKind(ui.kind)) {
    const sp = specialOf(ui.kind);
    $('#batchSummary').innerHTML = `<span class="sum-main">${esc(sp.code)} · ${esc(sp.label)} <b>${filled.length}</b> 项</span><span>${esc(sp.description)}</span>`;
    $('#submitHwBtn').textContent = ui.editing ? config.ui.save_changes : (filled.length ? `布置 ${filled.length} 项 ${sp.code}` : config.ui.add_button);
    $('#addFootHint').textContent = ui.editing ? '修改后立即生效' : 'Ctrl + Enter 布置全部';
    return;
  }
  const counts = new Map();
  filled.forEach(row => {
    const key = row.customTime ? '其他' : (row.session || '__free__');
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  const tags = Array.from(counts.entries()).map(([key, count]) => {
    const label = key === '__free__' ? '自主完成' : key;
    return `<span class="sum-tag">${esc(label)}<i>${count} 项</i></span>`;
  }).join('');
  const main = filled.length
    ? `本次共 <b>${filled.length}</b> 项 ${tags}`
    : '填写作业内容后，这里会显示本次布置的数量与收交时间';
  $('#batchSummary').innerHTML = `<span class="sum-main">${main}</span><span>每项单独设置收交时间</span>`;
  $('#submitHwBtn').textContent = ui.editing
    ? config.ui.save_changes
    : (filled.length ? `布置 ${filled.length} 项${ui.kind === 'BS' ? ' ' + specialOf('BS').code : ''}` : config.ui.add_button);
  $('#addFootHint').textContent = ui.editing ? '修改后立即生效' : 'Ctrl + Enter 布置全部';
}

function renderSuggestions() {
  const row = ui.rows[ui.activeRow] || ui.rows[0];
  const all = suggestionsFor(ui.subject, row ? row.content.trim() : '');
  const query = row ? row.content.trim().toLowerCase() : '';
  const filtered = all;
  $('#suggestFor').textContent = `第 ${Math.min(ui.activeRow + 1, ui.rows.length)} 项`;
  const box = $('#suggestChips');
  if (!filtered.length) {
    box.innerHTML = `<span class="suggest-empty">${all.length ? '没有匹配的常用表述' : '还没有记录，布置后会自动记住这一科的常用作业。'}</span>`;
    return;
  }
  box.innerHTML = filtered.slice(0, (config.prediction && config.prediction.max_suggestions) || 6).map(item =>
    `<button type="button" class="suggest-chip" data-suggest="${esc(item.text)}" title="${esc(item.text)}">${esc(item.text)}<em>×${item.count}</em></button>`
  ).join('');
}

function updatePrefHint() {
  const p = prefs.subjects[ui.subject];
  if (!p) {
    $('#prefHint').textContent = '会自动学习这一科的常用表述';
    return;
  }
  const best = bestSessionFor(ui.subject);
  if (best) {
    $('#prefHint').textContent = `上次常用：${best.session}${isLastSession(best.session) ? ` · 提前 ${best.advance} 分` : ''}`;
  } else {
    $('#prefHint').textContent = '已记住这一科的常用表述';
  }
}

function renderEditHistory(item) {
  const box = $('#editHistory');
  if (!box) return;
  const history = item && Array.isArray(item.history) ? item.history.slice(-8).reverse() : [];
  if (!history.length) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  box.innerHTML = `<div class="history-title">${esc(config.ui.history)}</div>` + history.map(entry => {
    const before = entry.before || {};
    const time = entry.at ? new Date(entry.at).toLocaleString('zh-CN', { hour12: false }) : '';
    const when = before.customTime ? `其他 ${before.customTime}` : (before.session || '不收');
    return `<div class="history-row"><span>${esc(time)}</span><b>${esc(before.subject || '')}</b><em>${esc(before.content || '')}</em><i>${esc(when)}</i></div>`;
  }).join('');
}

function openAdd(item = null) {
  ui.editing = item;
  const kinds = availableKinds();
  ui.kind = item ? (item.kind || null) : (kinds.includes(null) ? null : kinds[0]);
  if (item) {
    ui.subject = item.subject;
    const sessionExists = item.session && config.evening.sessions.some(s => s.name === item.session);
    ui.rows = [{
      content: item.content,
      session: sessionExists ? item.session : null,
      customTime: item.customTime || '',
      advance: item.advance ?? config.evening.default_advance_minutes,
      sessionTouched: true,
      audio: item.audio || null
    }];
    ui.activeRow = 0;
  } else {
    const subjectExists = config.subjects.some(s => s.name === prefs.lastSubject);
    ui.subject = subjectExists ? prefs.lastSubject : config.subjects[0].name;
    const suggested = suggestSessionForSubject(ui.subject);
    ui.rows = [{
      content: '',
      session: suggested.session,
      customTime: ui.kind === 'AM' ? (config.special.AM.default_time || '08:30') : '',
      advance: suggested.advance,
      sessionTouched: false,
      audio: null
    }];
    ui.activeRow = 0;
  }
  $('#addTitle').textContent = item ? config.ui.edit_title : config.ui.add_title;
  $('#addKicker').textContent = item ? config.ui.edit_kicker : config.ui.add_kicker;
  $('#deleteHwBtn').hidden = !item;
  $('#deleteHwBtn').textContent = config.ui.archive;
  $('#settingsError').textContent = '';
  const publishField = $('#publishField');
  if (publishField) publishField.hidden = !config.publish.enabled;
  const publishInput = $('#publishTime');
  if (publishInput) {
    const publishValue = item && item.publishAt && new Date(item.publishAt).toDateString() === nowDate().toDateString()
      ? item.publishAt : null;
    publishInput.value = publishValue ? minToTime(new Date(publishValue).getHours() * 60 + new Date(publishValue).getMinutes()) : '';
  }
  renderEditHistory(item);
  renderKindChips();
  renderSubjectChips();
  renderHwRows();
  renderSuggestions();
  updatePrefHint();
  showModal('addModal');
  setTimeout(() => {
    const el = $('#hwRows .row-content');
    if (el) el.focus();
  }, 80);
}

function addHomeworkRow() {
  if (ui.editing) return;
  const suggested = suggestSessionForSubject(ui.subject);
  ui.rows.push({
    content: '',
    session: suggested.session,
    customTime: '',
    advance: suggested.advance,
    sessionTouched: false,
    audio: null
  });
  ui.activeRow = ui.rows.length - 1;
  renderHwRows(ui.activeRow);
  renderSuggestions();
}

function removeHomeworkRow(index) {
  if (ui.rows.length <= 1) return;
  ui.rows.splice(index, 1);
  ui.activeRow = clamp(ui.activeRow, 0, ui.rows.length - 1);
  renderHwRows();
  renderSuggestions();
}

async function submitHomework() {
  if (passwordResolve) return;
  const subject = ui.subject;
  if (!subject) { toast('请选择科目'); return; }
  const requiredPolicy = ui.editing ? 'edit' : 'assign';
  if (securityActive() && policyEnabled(requiredPolicy)
    && !(await requireSubjectPassword(subject, ui.editing ? '修改作业' : config.ui.add_title))) return;
  const rows = ui.rows.map((row, index) => ({
    ...row,
    index,
    content: row.content.trim()
  }));
  const filled = rows.filter(row => row.content);
  if (!filled.length) {
    toast('先写点作业内容吧');
    const el = $('#hwRows .row-content');
    if (el) el.focus();
    return;
  }
  if (filled.some(row => row.content.length > 90)) {
    toast('作业内容请控制在 90 字以内');
    return;
  }
  const banned = [...new Set(filled.flatMap(row => blacklistedWords(row.content)))];
  if (banned.length) {
    toast(blacklistMessage(banned), { duration: 6200 });
    return;
  }

  let publishAt = null;
  const publishValue = $('#publishTime') ? $('#publishTime').value : '';
  if (config.publish.enabled && publishValue) {
    if (!isTime(publishValue)) { toast('发布时间格式不正确'); return; }
    publishAt = timestampForMinutes(toMin(publishValue));
    if (publishAt <= nowMs() + 3000) {
      toast('发布时间需要晚于现在');
      return;
    }
  }
  let prepared;
  try {
    prepared = filled.map(row => {
      if (noTimeKind(ui.kind)) {
        return { ...row, session: null, customTime: null, advance: null, publishAt };
      }
      if (ui.kind === 'AM') {
        const customTime = row.customTime && isTime(row.customTime)
          ? row.customTime
          : (config.special.AM.default_time || '08:30');
        const info = dueInfo({ subject, content: row.content, session: null, customTime, advance: null, day: today });
        if (publishAt && info && info.dueAt <= publishAt) {
          throw new Error(`第 ${row.index + 1} 项晨间练习收作业时间需晚于发布时间`);
        }
        return { ...row, session: null, customTime, advance: null, publishAt };
      }
      const customTime = row.customTime && isTime(row.customTime) ? row.customTime : null;
      const session = customTime ? null : (row.session || null);
      const isLast = !customTime && isLastSession(session);
      const advance = session && isLast ? Math.round(clamp(Number(row.advance) || 0, 0, 120)) : null;
      if (session && isLast) {
        const sessionInfo = config.evening.sessions.find(s => s.name === session);
        const duration = toMin(sessionInfo.end) - toMin(sessionInfo.start);
        if (advance >= duration) {
          throw new Error(`第 ${row.index + 1} 项提前时间必须小于本节时长（${duration} 分钟）`);
        }
      }
      const info = dueInfo({ subject, content: row.content, session, customTime, advance, day: today });
      if (info && info.dueMin < 0) {
        throw new Error(`第 ${row.index + 1} 项提前时间超过该节时长，请调小`);
      }
      if (session && isLastSession(session)) {
        const sessionInfo = config.evening.sessions.find(s => s.name === session);
        const minDue = toMin(sessionInfo.start) + 1;
        if (info && info.dueMin < minDue) {
          throw new Error(`第 ${row.index + 1} 项提前时间过长，收作业时间需晚于本节开始时间`);
        }
      }
      if (publishAt && info && info.dueAt <= publishAt) {
        throw new Error(`第 ${row.index + 1} 项收作业时间需晚于发布时间`);
      }
      return { ...row, session, customTime, advance, publishAt };
    });
  } catch (e) {
    toast(e.message);
    return;
  }

  if (ui.editing) {
    const row = prepared[0];
    const target = items.find(item => item.id === ui.editing.id);
    if (!target) return;
    const before = {
      subject: target.subject,
      content: target.content,
      session: target.session || null,
      customTime: target.customTime || null,
      advance: target.advance ?? null,
      publishAt: target.publishAt || null
    };
    const nextAudio = (subjectAudio(subject) && row.audio)
      ? { name: row.audio.name, file: row.audio.file, autoPlay: isTime(row.audio.autoPlay) ? row.audio.autoPlay : null }
      : null;
    const changed = before.subject !== subject || before.content !== row.content
      || before.session !== (row.session || null) || before.customTime !== (row.customTime || null)
      || before.advance !== (row.advance ?? null)
      || before.publishAt !== (publishAt || null)
      || JSON.stringify(target.audio || null) !== JSON.stringify(nextAudio);
    if (changed) {
      target.history = Array.isArray(target.history) ? target.history : [];
      target.history.push({ at: Date.now(), by: '编辑', before });
      if (target.history.length > 20) target.history = target.history.slice(-20);
    }
    target.subject = subject;
    target.content = row.content;
    target.session = row.session;
    target.customTime = row.customTime;
    target.advance = row.advance;
    target.kind = ui.kind || null;
    target.audio = nextAudio;
    target.publishAt = publishAt;
    learnPreference(subject, row.content, row.session, row.advance);
    prefs.lastSubject = subject;
    savePrefs();
    saveItems();
    ui.flashKey = groupKeyOf(target);
    closeModal('addModal');
    renderBoard();
    toast('作业已更新');
    return;
  }

  try {
    const seen = new Set();
    for (const row of prepared) {
      const key = [ui.kind || '', row.content, row.session || '', row.customTime || '', row.advance ?? ''].join('|');
      if (seen.has(key)) {
        toast(`第 ${row.index + 1} 项与本次其他项重复`);
        return;
      }
      seen.add(key);
      const duplicate = todayItems().some(item =>
        !item.done &&
        item.subject === subject &&
        (item.kind || null) === (ui.kind || null) &&
        item.content === row.content &&
        item.session === row.session &&
        (item.customTime || null) === (row.customTime || null) &&
        (item.advance ?? null) === (row.advance ?? null)
      );
      if (duplicate) {
        toast(`第 ${row.index + 1} 项已经在列表里了`);
        return;
      }
    }
  } catch (e) {
    toast(e.message);
    return;
  }

  const baseOrder = Math.max(0, ...items.map(x => Number(x.order) || 0)) + 1;
  const created = [];
  prepared.forEach((row, index) => {
    const item = {
      id: uid(),
      day: today,
      subject,
      content: row.content,
      session: row.session,
      customTime: row.customTime,
      advance: row.advance,
      kind: ui.kind || null,
      audio: (subjectAudio(subject) && row.audio) ? {
        name: row.audio.name,
        file: row.audio.file,
        autoPlay: isTime(row.audio.autoPlay) ? row.audio.autoPlay : null
      } : null,
      publishAt: row.publishAt || null,
      done: false,
      doneAt: null,
      autoDoneSkipAt: null,
      order: baseOrder + index,
      createdAt: Date.now()
    };
    items.push(item);
    created.push(item);
    learnPreference(subject, row.content, row.session, row.advance);
  });
  prefs.lastSubject = subject;
  savePrefs();
  saveItems();
  ui.flashKey = groupKeyOf(created[0]);
  closeModal('addModal');
  renderBoard();
  toast(`已布置 ${prepared.length} 项 · ${subject}`);
}

function learnPreference(subject, content, session, advance) {
  if (!prefs.subjects) prefs.subjects = {};
  const p = prefs.subjects[subject] || (prefs.subjects[subject] = { texts: {}, sessions: {}, advances: {} });
  if (!p.texts) p.texts = {};
  if (!p.sessions) p.sessions = {};
  if (!p.advances) p.advances = {};
  const stat = p.texts[content] || (p.texts[content] = { count: 0, last: 0 });
  stat.count = (Number(stat.count) || 0) + 1;
  stat.last = Date.now();
  if (session) p.sessions[session] = (Number(p.sessions[session]) || 0) + 1;
  if (advance != null) p.advances[advance] = (Number(p.advances[advance]) || 0) + 1;
  p.weekdaySessions = p.weekdaySessions || {};
  const weekday = nowDate().getDay();
  p.weekdaySessions[weekday] = p.weekdaySessions[weekday] || {};
  if (session) p.weekdaySessions[weekday][session] = (Number(p.weekdaySessions[weekday][session]) || 0) + 1;
  p.tokens = p.tokens || {};
  const now = Date.now();
  for (const token of contentTokens(content)) {
    const stat = p.tokens[token] || (p.tokens[token] = { count: 0, last: 0 });
    stat.count = (Number(stat.count) || 0) + 1;
    stat.last = now;
  }
  const tokenEntries = Object.entries(p.tokens);
  if (tokenEntries.length > 400) {
    tokenEntries.sort((a, b) => (Number(b[1].last) || 0) - (Number(a[1].last) || 0));
    p.tokens = Object.fromEntries(tokenEntries.slice(0, 300));
  }
  const entries = Object.entries(p.texts);
  if (entries.length > 60) {
    entries.sort((a, b) => (Number(b[1].last) || 0) - (Number(a[1].last) || 0));
    p.texts = Object.fromEntries(entries.slice(0, 40));
  }
}

/* ============================================================
 * ClassIsland 课表解析
 * ============================================================ */
function classIslandClock(value) {
  if (value == null) return null;
  let text = String(value).trim();
  if (!text) return null;
  if (text.includes('T')) text = text.split('T')[1];
  else if (text.includes(' ')) text = text.split(' ').pop();
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?/.exec(text);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

const CLASSISLAND_GLOBAL_GROUP = '00000000-0000-0000-0000-000000000000';

function cleanClassIslandEntries(list) {
  const out = [];
  for (const entry of Array.isArray(list) ? list : []) {
    if (!isObj(entry) || !isTime(entry.start) || !isTime(entry.end)) continue;
    if (toMin(entry.end) <= toMin(entry.start)) continue;
    const kind = entry.kind === 'break' ? 'break' : 'class';
    out.push({
      name: String(entry.name || (kind === 'break' ? '课间' : '课程')).slice(0, 40),
      start: entry.start,
      end: entry.end,
      kind
    });
  }
  out.sort((a, b) => toMin(a.start) - toMin(b.start));
  return out;
}

function sanitizeClassIslandSchedule(raw) {
  if (!isObj(raw)) return null;
  /* 兼容上一版解析缓存：{ days: { 1: [...] } } */
  if (isObj(raw.days) && !Array.isArray(raw.plans)) {
    const days = {};
    let total = 0;
    for (const [wd, list] of Object.entries(raw.days)) {
      const day = Number(wd);
      if (!Number.isInteger(day) || day < 0 || day > 6) continue;
      const clean = cleanClassIslandEntries(list);
      const classes = clean.filter(e => e.kind === 'class').length;
      if (!clean.length || !classes) continue;
      days[String(day)] = clean;
      total += classes;
    }
    return total ? { days } : null;
  }
  if (!Array.isArray(raw.plans)) return null;
  const plans = [];
  for (const plan of raw.plans) {
    if (!isObj(plan)) continue;
    const entries = cleanClassIslandEntries(plan.entries);
    if (!entries.length) continue;
    const weekday = Number(plan.weekday);
    plans.push({
      id: String(plan.id || uid()),
      name: String(plan.name || '课表').slice(0, 40),
      weekday: Number.isInteger(weekday) && weekday >= 0 && weekday <= 6 ? weekday : -1,
      weekDiv: Math.max(0, Math.round(Number(plan.weekDiv) || 0)),
      weekTotal: Math.max(1, Math.round(Number(plan.weekTotal) || 2)),
      group: String(plan.group || CLASSISLAND_GLOBAL_GROUP).toLowerCase(),
      overlay: !!plan.overlay,
      overlaySetupTime: String(plan.overlaySetupTime || ''),
      enabled: plan.enabled !== false,
      order: Number(plan.order) || 0,
      entries
    });
  }
  if (!plans.length) return null;
  const weekRaw = isObj(raw.week) ? raw.week : {};
  const week = {
    start: /^\d{4}-\d{2}-\d{2}$/.test(String(weekRaw.start || '')) ? String(weekRaw.start) : '',
    rotation: Array.isArray(weekRaw.rotation)
      ? weekRaw.rotation.slice(0, 12).map(v => Math.round(Number(v) || 0))
      : [-1, -1, 0, 0, 0],
    maxCycle: Math.round(clampNum(weekRaw.maxCycle, 2, 12, 4))
  };
  const ordered = {};
  if (isObj(raw.ordered)) {
    for (const [key, value] of Object.entries(raw.ordered)) {
      const date = String(key).slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && value) ordered[date] = String(value);
    }
  }
  return {
    profileName: String(raw.profileName || ''),
    profileId: String(raw.profileId || ''),
    week,
    selectedGroup: String(raw.selectedGroup || CLASSISLAND_GLOBAL_GROUP).toLowerCase(),
    overlayEnabled: raw.overlayEnabled !== false,
    overlayClassPlanId: String(raw.overlayClassPlanId || ''),
    tempClassPlanId: String(raw.tempClassPlanId || ''),
    tempClassPlanSetupTime: String(raw.tempClassPlanSetupTime || ''),
    isTempClassPlanGroupEnabled: !!raw.isTempClassPlanGroupEnabled,
    tempClassPlanGroupId: String(raw.tempClassPlanGroupId || '').toLowerCase(),
    tempClassPlanGroupExpireTime: String(raw.tempClassPlanGroupExpireTime || ''),
    tempClassPlanGroupType: raw.tempClassPlanGroupType,
    ordered,
    plans
  };
}

function classIslandDateOnly(value) {
  const text = String(value || '');
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : '';
}

function parseClassIslandProfile(raw, fileName = '') {
  if (!isObj(raw)) return null;
  const layouts = raw.TimeLayouts || raw.timeLayouts;
  const plansRaw = raw.ClassPlans || raw.classPlans;
  const subjects = raw.Subjects || raw.subjects;
  if (!isObj(layouts) || !isObj(plansRaw) || !isObj(subjects)) return null;
  const plans = [];
  let order = 0;
  for (const [planId, plan] of Object.entries(plansRaw)) {
    if (!isObj(plan)) continue;
    order++;
    const rule = isObj(plan.TimeRule) ? plan.TimeRule : (isObj(plan.timeRule) ? plan.timeRule : {});
    const wdRaw = rule.WeekDay ?? rule.weekDay;
    const wd = wdRaw == null ? -1 : Number(wdRaw);
    const layoutId = plan.TimeLayoutId || plan.timeLayoutId;
    const layout = layouts[layoutId];
    if (!isObj(layout) || !Array.isArray(layout.Layouts || layout.layouts)) continue;
    const rawEntries = [];
    for (const item of (layout.Layouts || layout.layouts)) {
      if (!isObj(item)) continue;
      const type = Number(item.TimeType ?? item.timeType ?? 0);
      if (type !== 0 && type !== 1) continue;
      const start = classIslandClock(item.StartTime ?? item.startTime ?? item.StartSecond ?? item.startSecond);
      const end = classIslandClock(item.EndTime ?? item.endTime ?? item.EndSecond ?? item.endSecond);
      if (start == null || end == null || end <= start) continue;
      rawEntries.push({
        start, end, type,
        breakName: String(item.BreakName ?? item.breakName ?? '').trim()
      });
    }
    rawEntries.sort((a, b) => a.start - b.start);
    const classes = Array.isArray(plan.Classes) ? plan.Classes : (Array.isArray(plan.classes) ? plan.classes : []);
    const entries = [];
    let classIdx = 0;
    for (const entry of rawEntries) {
      if (entry.type === 0) {
        const info = classes[classIdx++] || {};
        const subject = subjects[info.SubjectId || info.subjectId] || null;
        const disabled = info.IsEnabled === false || info.isEnabled === false;
        const subjectName = subject ? (subject.Name || subject.name || '') : '';
        entries.push({
          kind: 'class',
          name: disabled ? '空课' : (String(subjectName || '').trim() || '自习'),
          start: minToTime(entry.start),
          end: minToTime(entry.end)
        });
      } else {
        entries.push({
          kind: 'break',
          name: entry.breakName || '课间',
          start: minToTime(entry.start),
          end: minToTime(entry.end)
        });
      }
    }
    if (!entries.length) continue;
    const weekDiv = Number(rule.WeekCountDiv ?? rule.weekCountDiv ?? 0);
    const weekTotal = Number(rule.WeekCountDivTotal ?? rule.weekCountDivTotal ?? 2);
    plans.push({
      id: String(planId),
      name: String(plan.Name || plan.name || '课表').slice(0, 40),
      weekday: Number.isInteger(wd) ? wd : -1,
      weekDiv: Number.isFinite(weekDiv) ? Math.max(0, Math.round(weekDiv)) : 0,
      weekTotal: Number.isFinite(weekTotal) ? Math.max(1, Math.round(weekTotal)) : 2,
      group: String(plan.AssociatedGroup || plan.associatedGroup || CLASSISLAND_GLOBAL_GROUP).toLowerCase(),
      overlay: !!(plan.IsOverlay ?? plan.isOverlay),
      overlaySetupTime: classIslandDateOnly(plan.OverlaySetupTime ?? plan.overlaySetupTime),
      enabled: plan.IsEnabled !== false && plan.isEnabled !== false,
      order,
      entries
    });
  }
  if (!plans.some(p => p.entries.some(e => e.kind === 'class'))) return null;

  /* 日期指定的课表（含临时层） */
  const ordered = {};
  const orderedRaw = raw.OrderedSchedules || raw.orderedSchedules;
  if (isObj(orderedRaw)) {
    for (const [dateText, info] of Object.entries(orderedRaw)) {
      if (!isObj(info)) continue;
      const date = String(dateText).slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const planId = info.ClassPlanId || info.classPlanId;
      if (planId) ordered[date] = String(planId);
    }
  }
  return {
    profileName: String(raw.Name || raw.name || fileName.replace(/\.json$/i, '') || 'ClassIsland 课表'),
    profileId: String(raw.Id || raw.id || ''),
    week: { start: '', rotation: [-1, -1, 0, 0, 0], maxCycle: 4 },
    selectedGroup: String(raw.SelectedClassPlanGroupId || raw.selectedClassPlanGroupId || CLASSISLAND_GLOBAL_GROUP).toLowerCase(),
    overlayEnabled: raw.IsOverlayClassPlanEnabled === undefined ? true : !!raw.IsOverlayClassPlanEnabled,
    overlayClassPlanId: String(raw.OverlayClassPlanId || raw.overlayClassPlanId || ''),
    tempClassPlanId: String(raw.TempClassPlanId || raw.tempClassPlanId || ''),
    tempClassPlanSetupTime: classIslandDateOnly(raw.TempClassPlanSetupTime ?? raw.tempClassPlanSetupTime),
    isTempClassPlanGroupEnabled: !!(raw.IsTempClassPlanGroupEnabled ?? raw.isTempClassPlanGroupEnabled),
    tempClassPlanGroupId: String(raw.TempClassPlanGroupId || raw.tempClassPlanGroupId || '').toLowerCase(),
    tempClassPlanGroupExpireTime: classIslandDateOnly(raw.TempClassPlanGroupExpireTime ?? raw.tempClassPlanGroupExpireTime),
    tempClassPlanGroupType: raw.TempClassPlanGroupType ?? raw.tempClassPlanGroupType,
    ordered,
    plans
  };
}

function parseClassIslandSettings(raw) {
  if (!isObj(raw)) return null;
  if (raw.SelectedProfile === undefined && raw.SingleWeekStartTime === undefined && raw.MultiWeekRotationOffset === undefined) return null;
  const startText = String(raw.SingleWeekStartTime || '');
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(startText);
  const rotation = Array.isArray(raw.MultiWeekRotationOffset)
    ? raw.MultiWeekRotationOffset.map(v => Math.round(Number(v) || 0))
    : [-1, -1, 0, 0, 0];
  return {
    selectedProfile: String(raw.SelectedProfile || ''),
    start: match ? `${match[1]}-${match[2]}-${match[3]}` : '',
    rotation,
    maxCycle: Math.round(clampNum(raw.MultiWeekRotationMaxCycle, 2, 12, 4))
  };
}

function resolveClassIslandPlan(schedule, now) {
  if (!isObj(schedule) || !Array.isArray(schedule.plans)) return null;
  const dateKey = todayKey(now);
  const ordered = isObj(schedule.ordered) ? schedule.ordered : {};
  if (ordered[dateKey]) {
    const forced = schedule.plans.find(p => p.id === ordered[dateKey]);
    if (forced && (schedule.overlayEnabled || !forced.overlay)) return forced;
  }
  /* 旧版 ClassIsland 的“换课/临时层”可能只改 OverlayClassPlanId，而没有写入 OrderedSchedules */
  const overlayId = String(schedule.overlayClassPlanId || '');
  if (overlayId && schedule.overlayEnabled !== false) {
    const overlayPlan = schedule.plans.find(p => p.id === overlayId);
    if (overlayPlan && /^\d{4}-\d{2}-\d{2}$/.test(String(overlayPlan.overlaySetupTime || ''))
        && String(overlayPlan.overlaySetupTime) >= dateKey) {
      return overlayPlan;
    }
  }
  /* 新版 ClassIsland 的 TempClassPlanId 临时课表 */
  const tempId = String(schedule.tempClassPlanId || '');
  const tempSetupTime = String(schedule.tempClassPlanSetupTime || '');
  if (tempId && /^\d{4}-\d{2}-\d{2}$/.test(tempSetupTime) && tempSetupTime >= dateKey) {
    const tempPlan = schedule.plans.find(p => p.id === tempId);
    if (tempPlan) return tempPlan;
  }
  const selectedGroup = String(schedule.selectedGroup || CLASSISLAND_GLOBAL_GROUP).toLowerCase();
  const tempGroupId = String(schedule.tempClassPlanGroupId || '').toLowerCase();
  const tempGroupExpire = String(schedule.tempClassPlanGroupExpireTime || '');
  const tempGroupEnabled = !!schedule.isTempClassPlanGroupEnabled && !!tempGroupId
    && (!/^\d{4}-\d{2}-\d{2}$/.test(tempGroupExpire) || tempGroupExpire >= dateKey);
  const tempGroupRawType = schedule.tempClassPlanGroupType;
  const tempGroupOverride = tempGroupEnabled
    && (tempGroupRawType === 0 || String(tempGroupRawType).toLowerCase() === 'override' || String(tempGroupRawType) === '0');
  const week = isObj(schedule.week) ? schedule.week : {};
  let startMid = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(week.start || ''))) {
    const [y, m, d] = String(week.start).split('-').map(Number);
    startMid = new Date(y, m - 1, d).getTime();
  }
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const elapsed = startMid == null ? 0 : Math.floor((todayMid - startMid) / (7 * 86400000));
  const rotation = Array.isArray(week.rotation) ? week.rotation : [-1, -1, 0, 0, 0];
  const maxCycle = Math.round(clampNum(week.maxCycle, 2, 12, 4));
  const rank = p => (tempGroupEnabled && p.group === tempGroupId ? 3
    : (p.group === selectedGroup ? 2 : (p.group === CLASSISLAND_GLOBAL_GROUP ? 1 : 0)));
  const groupAllowed = p => {
    if (p.group === CLASSISLAND_GLOBAL_GROUP) return true;
    if (tempGroupEnabled) {
      if (tempGroupOverride) return p.group === tempGroupId;
      return p.group === tempGroupId || p.group === selectedGroup;
    }
    return p.group === selectedGroup;
  };
  const candidates = schedule.plans.filter(p =>
    p.enabled !== false && !p.overlay && p.weekday === now.getDay() && groupAllowed(p)
  ).sort((a, b) => rank(b) - rank(a) || (a.order || 0) - (b.order || 0));
  for (const plan of candidates) {
    const total = Math.max(1, Number(plan.weekTotal) || 2);
    if (total > maxCycle) continue;
    if (!plan.weekDiv) return plan;
    const offset = rotation[total] === undefined ? 0 : (Number(rotation[total]) || 0);
    const position = (((elapsed + offset) % total) + total) % total + 1;
    if (Number(plan.weekDiv) === position) return plan;
  }
  return null;
}

function classIslandEntriesFor(schedule, now) {
  if (Array.isArray(schedule.plans)) {
    const plan = resolveClassIslandPlan(schedule, now);
    return plan ? { entries: plan.entries, planName: plan.name } : null;
  }
  if (isObj(schedule.days)) {
    const entries = schedule.days[String(now.getDay())];
    return Array.isArray(entries) && entries.length ? { entries, planName: '' } : null;
  }
  return null;
}

function classIslandNow(now) {
  if (!config || !config.classisland || !config.classisland.enabled) return null;
  const schedule = classIsland && classIsland.schedule;
  if (!schedule) return null;
  const resolved = classIslandEntriesFor(schedule, now);
  if (!resolved) return null;
  const day = resolved.entries;
  const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const classes = day.filter(e => e.kind === 'class');
  const current = day.find(e => mins >= toMin(e.start) && mins < toMin(e.end));
  const nextClass = classes.find(e => toMin(e.start) > mins);
  if (current) {
    const isClass = current.kind === 'class';
    const start = toMin(current.start);
    const end = toMin(current.end);
    return {
      active: true,
      mode: isClass ? '' : 'is-break',
      kicker: isClass ? '当前课程' : '课间',
      name: current.name,
      range: `${current.start} – ${current.end}`,
      pct: clamp((mins - start) / Math.max(1, end - start), 0, 1),
      status: isClass ? '上课中' : '课间休息',
      next: nextClass ? `下节 · ${nextClass.name} ${nextClass.start}` : '',
      planName: resolved.planName
    };
  }
  if (nextClass) {
    return {
      active: false,
      mode: 'is-off', kicker: '课程表', name: nextClass.name,
      range: `${nextClass.start} – ${nextClass.end}`, pct: 0,
      status: '即将上课',
      next: `还有 ${fmtWords(timestampForMinutes(toMin(nextClass.start)) - nowMs())}`,
      planName: resolved.planName
    };
  }
  const lastClass = classes[classes.length - 1];
  if (lastClass) {
    return {
      active: false,
      mode: 'is-off', kicker: '今日课程', name: '已下课',
      range: `最后一节 ${lastClass.end}`, pct: 1, status: '课程已结束', next: '',
      planName: resolved.planName
    };
  }
  return null;
}

function classIslandDayCount(schedule) {
  if (!schedule) return 0;
  if (Array.isArray(schedule.plans)) {
    return new Set(schedule.plans.filter(p => !p.overlay && p.weekday >= 0).map(p => p.weekday)).size;
  }
  return Object.keys(schedule.days || {}).length;
}

function paintClassIslandProgress(ci) {
  const wrap = $('#sessionProgress');
  if (!wrap || !ci) return;
  const kickerEl = $('#spKicker');
  wrap.className = 'session-progress ' + (ci.mode || '');
  if (kickerEl) kickerEl.textContent = 'CURRENT CLASS · ' + (ci.kicker || '当前课程');
  const nameEl = $('#spName');
  const timeEl = $('#spTime');
  const fill = $('#spFill');
  const thumb = $('#spThumb');
  const status = $('#spStatus');
  const nextEl = $('#spNext');
  if (nameEl) nameEl.textContent = ci.name;
  if (timeEl) timeEl.textContent = ci.range;
  if (fill) fill.style.width = (ci.pct * 100).toFixed(2) + '%';
  if (thumb) thumb.style.left = (ci.pct * 100).toFixed(2) + '%';
  if (status) status.textContent = ci.status;
  if (nextEl) nextEl.textContent = ci.next || '';
  if (ci.mode === 'is-break' && micOn) {
    stopMic();
    toast('课间已自动关闭分贝计');
  }
}

function renderClassIslandStatus() {
  const el = $('#classIslandStatus');
  if (!el) return;
  if (classIsland.schedule) {
    const days = classIslandDayCount(classIsland.schedule);
    const when = classIsland.updatedAt ? new Date(classIsland.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '';
    el.textContent = `已解析：${classIsland.profileName || 'ClassIsland 课表'} · ${days} 天有课表${classIsland.folder ? ' · 文件夹 ' + classIsland.folder : ''}${when ? ' · ' + when : ''}`;
  } else {
    el.textContent = '未配置。选择 ClassIsland 的数据文件夹（含 data/Profiles 或 Profiles 子文件夹）后会自动解析时间表和课程表。';
  }
}

async function collectClassIslandFiles(handle, prefix = '') {
  const out = [];
  if (!handle || typeof handle.values !== 'function') return out;
  for await (const entry of handle.values()) {
    const name = String(entry.name || '');
    const path = prefix ? `${prefix}/${name}` : name;
    if (entry.kind === 'directory') {
      const nested = await collectClassIslandFiles(entry, path);
      for (const file of nested) {
        out.push(file);
        if (out.length >= 300) return out;
      }
      continue;
    }
    if (!/\.json$/i.test(name)) continue;
    let file;
    try { file = await entry.getFile(); } catch (e) { continue; }
    if (!file || file.size <= 0 || file.size >= 4 * 1024 * 1024) continue;
    try { Object.defineProperty(file, 'webkitRelativePath', { value: path, configurable: true }); } catch (e) { /* ignore */ }
    out.push(file);
    if (out.length >= 300) return out;
  }
  return out;
}

function classIslandFilesSignature(files) {
  return files.map(file => [
    String(file.webkitRelativePath || file.name || ''),
    file.size,
    file.lastModified
  ].join(':')).sort().join('\n');
}

function stopClassIslandWatch() {
  if (classIslandWatchTimer) clearInterval(classIslandWatchTimer);
  classIslandWatchTimer = null;
  classIslandDirHandle = null;
  classIslandWatchBusy = false;
  classIslandWatchSignature = '';
}

function startClassIslandWatch(handle) {
  stopClassIslandWatch();
  classIslandDirHandle = handle;
  classIslandWatchSignature = '';
  classIslandWatchTimer = setInterval(async () => {
    if (!classIslandDirHandle || classIslandWatchBusy) return;
    classIslandWatchBusy = true;
    try {
      const files = await collectClassIslandFiles(classIslandDirHandle);
      const sig = classIslandFilesSignature(files);
      if (!sig || sig === classIslandWatchSignature) return;
      const first = !classIslandWatchSignature;
      classIslandWatchSignature = sig;
      if (first && classIsland.schedule) return;
      await importClassIslandFolder(files, { quiet: true, keepWatch: true, folderName: classIslandDirHandle.name });
    } catch (e) {
      /* 用户收回权限或文件夹被移除时静默停止，保留上次课表 */
    } finally {
      classIslandWatchBusy = false;
    }
  }, 4000);
}

async function importClassIslandFolder(fileList, options = {}) {
  const files = Array.from(fileList || [])
    .filter(file => /\.json$/i.test(file.name) && file.size > 0 && file.size < 4 * 1024 * 1024)
    .slice(0, 300);
  if (!files.length) { if (!options.quiet) toast('这个文件夹里没有可用的 ClassIsland JSON'); return false; }
  const profiles = [];
  const pieces = { Subjects: null, TimeLayouts: null, ClassPlans: null };
  let settingsInfo = null;
  for (const file of files) {
    let raw;
    try { raw = parseJsonLoose(await readFileText(file)); } catch (e) { continue; }
    if (!isObj(raw)) continue;
    const parsedSettings = parseClassIslandSettings(raw);
    if (parsedSettings) { settingsInfo = settingsInfo || parsedSettings; continue; }
    const hasLayouts = isObj(raw.TimeLayouts) || isObj(raw.timeLayouts);
    const hasPlans = isObj(raw.ClassPlans) || isObj(raw.classPlans);
    if (hasLayouts && hasPlans) {
      profiles.push({
        raw,
        name: String(raw.Name || raw.name || file.name.replace(/\.json$/i, '')),
        fileName: String(file.name || ''),
        path: String(file.webkitRelativePath || file.name || '')
      });
    } else if (hasLayouts) {
      pieces.TimeLayouts = raw.TimeLayouts || raw.timeLayouts;
    } else if (hasPlans) {
      pieces.ClassPlans = raw.ClassPlans || raw.classPlans;
    } else if (isObj(raw.Subjects) || isObj(raw.subjects)) {
      pieces.Subjects = raw.Subjects || raw.subjects;
    }
  }
  if (!profiles.length && pieces.TimeLayouts && pieces.ClassPlans && pieces.Subjects) {
    profiles.push({
      raw: { TimeLayouts: pieces.TimeLayouts, ClassPlans: pieces.ClassPlans, Subjects: pieces.Subjects },
      name: '拆分的 ClassIsland 档案', fileName: '', path: ''
    });
  }
  let chosen = null;
  if (settingsInfo && settingsInfo.selectedProfile) {
    const selected = settingsInfo.selectedProfile.toLowerCase();
    const matching = profiles.filter(profile =>
      profile.fileName.toLowerCase() === selected || profile.path.toLowerCase().endsWith('/' + selected)
    );
    matching.sort((a, b) => {
      const ap = a.path.toLowerCase().includes('/profiles/') ? 0 : 1;
      const bp = b.path.toLowerCase().includes('/profiles/') ? 0 : 1;
      return ap - bp || a.path.split('/').length - b.path.split('/').length;
    });
    const wanted = matching[0];
    if (wanted) {
      const parsed = parseClassIslandProfile(wanted.raw, wanted.fileName);
      if (parsed) chosen = { parsed, profile: wanted, count: 1 };
    }
  }
  if (!chosen) {
    for (const profile of profiles) {
      const parsed = parseClassIslandProfile(profile.raw, profile.fileName);
      if (!parsed) continue;
      const count = parsed.plans.reduce((sum, plan) => sum + plan.entries.filter(e => e.kind === 'class').length, 0);
      if (!chosen || count > chosen.count) chosen = { parsed, profile, count };
    }
  }
  if (!chosen) {
    classIsland.error = '没有找到课表';
    if (!options.quiet) toast('没有找到包含 TimeLayouts / ClassPlans 的 ClassIsland 课表 JSON', { duration: 5200 });
    return false;
  }
  const schedule = chosen.parsed;
  schedule.profileName = chosen.profile.name;
  if (settingsInfo) {
    schedule.week = {
      start: settingsInfo.start || '',
      rotation: settingsInfo.rotation,
      maxCycle: settingsInfo.maxCycle
    };
  }
  const folder = options.folderName
    || (chosen.profile.path && chosen.profile.path.includes('/') ? chosen.profile.path.split('/')[0] : '');
  classIsland = {
    schedule: sanitizeClassIslandSchedule(schedule),
    folder,
    profileName: chosen.profile.name,
    updatedAt: Date.now(),
    error: ''
  };
  config.classisland = { ...(config.classisland || {}), enabled: true };
  saveConfig();
  applyConfig();
  renderBoard();
  updateClock();
  renderClassIslandStatus();
  const switchEl = $('#setClassIslandEnabled');
  if (switchEl) { switchEl.checked = true; syncSwitchStates(); }
  if (options.keepWatch) {
    classIslandWatchSignature = classIslandFilesSignature(files);
  } else if (options.directoryHandle) {
    startClassIslandWatch(options.directoryHandle);
    classIslandWatchSignature = classIslandFilesSignature(files);
  } else {
    stopClassIslandWatch();
  }
  toast(options.quiet ? `ClassIsland 课表已更新：${classIslandDayCount(classIsland.schedule)} 天有课表`
    : `ClassIsland 课表已解析：${classIslandDayCount(classIsland.schedule)} 天有课表`);
  return true;
}

/* ============================================================
 * 设置 / 配置导入导出
 * ============================================================ */
async function switchSettingsTab(name) {
  const currentPane = document.querySelector('.settings-pane.is-active');
  if (currentPane && currentPane.getAttribute('data-pane') === 'security' && name !== 'security') {
    securityPageAuthed = false;
  }
  if (name === 'security' && security.super && !securityPageAuthed) {
    const ok = await requireSuper('进入密码设置', '进入密码设置页需要超级管理员密码。');
    if (!ok) return;
    securityPageAuthed = true;
    settingsSuperAuthed = true;
    renderSecuritySettings();
  }
  const body = $('.modal-settings .modal-body');
  if (body) body.scrollTop = 0;
  $$('.settings-tab').forEach(tab => {
    const active = tab.getAttribute('data-tab') === name;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  $$('.settings-pane').forEach(pane => {
    pane.classList.toggle('is-active', pane.getAttribute('data-pane') === name);
  });
}

function renderArchiveList() {
  const box = $('#archiveList');
  if (!box) return;
  const list = todayItems(true).filter(item => item.archived).sort((a, b) => b.archivedAt - a.archivedAt);
  if (!list.length) {
    box.innerHTML = '<div class="archive-empty">今天没有归档作业。</div>';
    return;
  }
  box.innerHTML = list.map(item => {
    const info = dueInfo(item);
    const when = info ? `${info.name} ${minToTime(info.dueMin)}` : '不设截止';
    return `<div class="archive-row" data-archive-id="${esc(item.id)}">
      <div class="a-main"><b>${esc(item.subject)} · ${esc(item.content)}</b><span>${esc(when)} · ${new Date(item.archivedAt || Date.now()).toLocaleTimeString('zh-CN', { hour12: false })} 归档</span></div>
      <button class="mini-btn" data-restore-id="${esc(item.id)}">${esc(config.ui.restore)}</button>
    </div>`;
  }).join('');
}

function renderSecuritySettings() {
  const status = $('#securityStatus');
  if (status) status.textContent = securityStatusText();
  const toggle = $('#toggleSecurityBtn');
  if (toggle) {
    toggle.disabled = !security.super;
    toggle.textContent = security.enabled ? '停用密码（需超管）' : '启用密码（需超管）';
  }
  $$('#securityPolicies [data-policy]').forEach(input => {
    input.checked = policyEnabled(input.getAttribute('data-policy'));
    input.disabled = !security.super;
  });
  const box = $('#subjectSecurityList');
  if (!box) return;
  box.innerHTML = config.subjects.map(subject => {
    const list = subjectPasswordList(subject.name);
    const rows = list.length
      ? list.map(record => `<div class="security-password-row">
          <b>${esc(record.label || '密码')}</b>
          <span class="hash">${esc(record.hash.slice(0, 14))}…</span>
          <span>${record.createdAt ? new Date(record.createdAt).toLocaleDateString('zh-CN') : ''}</span>
          <button class="mini-btn" type="button" data-delete-password="${esc(record.id)}" data-subject="${esc(subject.name)}">删除</button>
        </div>`).join('')
      : '<div class="security-password-row"><span>还没有设置密码；该科只能使用超管密码。</span></div>';
    return `<div class="security-subject">
      <div class="security-subject-head"><b>${esc(subject.name)}</b><span>${list.length} 个密码</span></div>
      ${rows}
      <div class="security-add-row">
        <input class="security-label" data-subject="${esc(subject.name)}" maxlength="16" placeholder="备注（可选）">
        <input class="security-new" data-subject="${esc(subject.name)}" type="password" maxlength="64" placeholder="新密码（至少 4 位）">
        <button class="mini-btn" type="button" data-add-password="${esc(subject.name)}">添加</button>
      </div>
    </div>`;
  }).join('');
}

async function saveSecurity() {
  markDirty();
  renderSecuritySettings();
}

async function setSuperPassword() {
  const input = $('#setSuperPassword');
  const value = input.value;
  if (value.length < 4) { toast('超管密码至少 4 位'); return; }
  if (security.super) {
    const ok = await requireSuper('修改超级管理员密码', '请输入当前超管密码。');
    if (!ok) return;
  }
  try {
    const record = await createPasswordRecord(value, '超级管理员');
    security.super = {
      algo: record.algo,
      salt: record.salt,
      hash: record.hash,
      iterations: record.iterations,
      updatedAt: Date.now()
    };
    security.enabled = true;
    input.value = '';
    settingsSuperAuthed = true;
    await saveSecurity();
    toast('超管密码已设置');
  } catch (e) {
    toast('设置失败：' + e.message, { duration: 6200 });
  }
}

async function toggleSecurity() {
  if (!security.super) { toast('请先设置超管密码'); return; }
  const ok = await requireSuper(security.enabled ? '停用密码保护' : '启用密码保护', '此操作需要超级管理员密码。');
  if (!ok) return;
  security.enabled = !security.enabled;
  settingsSuperAuthed = true;
  await saveSecurity();
  toast(security.enabled ? '密码保护已启用' : '密码保护已停用');
}

async function addSubjectPassword(subject) {
  if (!security.super) { toast('请先设置超管密码'); return; }
  if (!settingsSuperAuthed) {
    const ok = await requireSuper('添加学科密码', '此操作需要超级管理员密码。');
    if (!ok) return;
    settingsSuperAuthed = true;
  }
  const labelInput = document.querySelector(`.security-label[data-subject="${CSS.escape(subject)}"]`);
  const passwordInput = document.querySelector(`.security-new[data-subject="${CSS.escape(subject)}"]`);
  if (!passwordInput) return;
  const password = passwordInput.value;
  if (password.length < 4) { toast('学科密码至少 4 位'); return; }
  try {
    const record = await createPasswordRecord(password, (labelInput && labelInput.value.trim()) || (subject + '密码'));
    security.subjects[subject] = subjectPasswordList(subject).concat(record).slice(0, 20);
    passwordInput.value = '';
    if (labelInput) labelInput.value = '';
    await saveSecurity();
    toast(`已为「${subject}」添加密码`);
  } catch (e) {
    toast('添加失败：' + e.message, { duration: 6200 });
  }
}

async function deleteSubjectPassword(subject, id) {
  if (!settingsSuperAuthed) {
    const ok = await requireSuper('删除学科密码', '此操作需要超级管理员密码。');
    if (!ok) return;
    settingsSuperAuthed = true;
  }
  security.subjects[subject] = subjectPasswordList(subject).filter(record => record.id !== id);
  if (!security.subjects[subject].length) delete security.subjects[subject];
  await saveSecurity();
  toast('密码已删除');
}

async function openSettings() {
  if (securityActive() && policyEnabled('settings')) {
    const ok = await requireSuper('打开设置', '修改设置需要超级管理员密码。');
    if (!ok) return;
    settingsSuperAuthed = true;
    securityPageAuthed = true;
  } else {
    settingsSuperAuthed = false;
    securityPageAuthed = false;
  }
  $('#setTitle').value = config.app.title;
  $('#setClass').value = config.app.class_name;
  $('#setSubtitle').value = config.app.subtitle;
  $('#setAdvance').value = String(config.evening.default_advance_minutes);
  $('#setAlarmEnabled').checked = !!config.alarm.enabled;
  $('#setThreshold').value = String(config.alarm.threshold_db);
  $('#setOffset').value = String(config.alarm.calibration_offset);
  $('#setTrigger').value = String(config.alarm.trigger_seconds);
  $('#setCooldown').value = String(config.alarm.cooldown_seconds);
  $('#setClockOffset').value = String(config.bell.offset_seconds || 0);
  $('#setExperimentalGlass').checked = !!prefs.experimentalGlass;
  $('#setExperimentalShutdown').checked = !!prefs.experimentalShutdown;
  $('#setExperimentalMoreAnim').checked = !!prefs.experimentalMoreAnimations;
  $('#setExperimentalReduceAnim').checked = !!prefs.experimentalReduceAnimations;
  $('#setExperimentalNoContext').checked = !!prefs.experimentalNoContextMenu;
  $('#setExperimentalAutoDone').checked = !!prefs.experimentalAutoDone;
  $('#setExperimentalDynamicFont').checked = !!prefs.experimentalDynamicFont;
  $('#setExperimentalHighContrast').checked = !!prefs.experimentalHighContrast;
  $('#setListenReminder').value = String(config.listening.reminder_seconds || 60);
  $('#setClassIslandEnabled').checked = !!(config.classisland && config.classisland.enabled);
  $('#setHwFontSize').value = String(config.display.homework_font_size);
  $('#setHwLineHeight').value = String(config.display.homework_line_height);
  $('#setItemGap').value = String(config.display.item_gap);
  $('#setDisplayContrast').value = String(config.display.contrast);
  $('#setNoticeFontSize').value = String(config.notices.font_size);
  $('#setPredictionEnabled').checked = !!config.prediction.enabled;
  $('#setPredictionMax').value = String(config.prediction.max_suggestions);
  $('#setPredictionMin').value = String(config.prediction.token_min_chars);
  $('#setListenSuffix').value = config.listening.title_suffix;
  $('#setSpectrumBars').value = String(config.listening.spectrum_bars);
  $('#setOtherOffset').value = String(config.time.other_time_offset_minutes);
  $('#setPublishLabel').value = config.publish.label;
  $('#setUiPending').value = config.ui.summary_pending;
  $('#setUiNoDue').value = config.ui.summary_no_due;
  $('#setUiDone').value = config.ui.summary_done;
  $('#setUiBoardTitle').value = config.ui.board_title;
  $('#setThemeAccent').value = config.theme.accent;
  $('#setThemeAccentBright').value = config.theme.accent_bright;
  $('#setThemeGreen').value = config.theme.green;
  $('#setThemeRed').value = config.theme.red;
  $('#setThemeBg').value = config.theme.background;
  $('#setThemeBgDeep').value = config.theme.background_deep;
  $('#setSettingsAutosave').checked = !(config.settings && config.settings.autosave === false);
  $('#aboutVersion').textContent = APP_VERSION;
  syncSwitchStates();
  $('#setBlacklistEnabled').checked = !!config.blacklist.enabled;
  $('#setBlacklistMessage').value = config.blacklist.message;
  $('#setBlacklistWords').value = config.blacklist.words.join('\n');
  $('#setBlacklistExclude').value = (config.blacklist.exclude || []).join('\n');
  $('#settingsError').textContent = '';
  $('#configSource').textContent = configSource;
  $('#voiceName').textContent = '提醒语音：' + (customVoice ? '自定义 · ' + customVoice.name : '内置「' + config.alarm.title + '」');
  renderSessionEditor();
  renderReminderEditor();
  renderAnswerEditor();
  renderClassIslandStatus();
  renderArchiveList();
  renderSecuritySettings();
  switchSettingsTab('basic');
  showModal('settingsModal');
}

function sessionRowHtml(session) {
  return `<div class="session-row">
    <input class="sess-name" value="${esc(session.name)}" maxlength="8" aria-label="节次名称">
    <input class="sess-start" type="time" value="${session.start}" aria-label="开始时间">
    <span class="dash">—</span>
    <input class="sess-end" type="time" value="${session.end}" aria-label="结束时间">
    <button class="row-del" type="button" aria-label="删除这一节">${ICONS.close}</button>
  </div>`;
}

function renderSessionEditor() {
  $('#sessionEditor').innerHTML = config.evening.sessions.map(sessionRowHtml).join('');
  updateSessionDeleteButtons();
}

function updateSessionDeleteButtons() {
  const rows = $$('#sessionEditor .session-row');
  rows.forEach(row => {
    const btn = row.querySelector('.row-del');
    if (btn) btn.disabled = rows.length <= 1;
  });
}

function nextSessionName() {
  const names = new Set($$('#sessionEditor .sess-name').map(input => input.value.trim()));
  const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  for (const n of numerals) {
    const name = '晚' + n;
    if (!names.has(name)) return name;
  }
  return '第' + (names.size + 1) + '节';
}

function addSessionRow() {
  const rows = $$('#sessionEditor .session-row');
  const lastEnd = rows.length
    ? rows[rows.length - 1].querySelector('.sess-end').value
    : '19:30';
  const start = addMinutes(lastEnd || '19:30', 10);
  const end = addMinutes(start, 50);
  $('#sessionEditor').insertAdjacentHTML('beforeend', sessionRowHtml({ name: nextSessionName(), start, end }));
  updateSessionDeleteButtons();
}

/* 通知与课表设置：定时提醒 / 定时答案编辑器 */
function reminderRowHtml(item) {
  return `<div class="schedule-row" data-rem-id="${esc(item.id)}">
    <input type="time" class="sch-time rem-time" value="${esc(item.time || '19:00')}" aria-label="提醒时间">
    <label class="sch-check"><input type="checkbox" class="rem-countdown"${item.countdown ? ' checked' : ''}> 显示倒计时</label>
    <label class="sch-lead">提前 <input type="number" class="rem-lead" min="0" max="120" value="${Math.max(0, Number(item.lead) || 0)}"> 分</label>
    <input type="text" class="sch-text rem-text" maxlength="200" value="${esc(item.text || '')}" placeholder="提醒文案，可用 {time}（留空自动生成）">
    <label class="sch-check"><input type="checkbox" class="rem-enabled"${item.enabled !== false ? ' checked' : ''}> 启用</label>
    <button type="button" class="sch-del" data-rem-del="${esc(item.id)}" aria-label="删除提醒">${ICONS.close}</button>
  </div>`;
}

function renderReminderEditor() {
  const box = $('#reminderEditor');
  if (!box) return;
  const list = (config.notices && config.notices.reminders) || [];
  box.innerHTML = list.length
    ? list.map(reminderRowHtml).join('')
    : '<div class="archive-empty">还没有定时提醒。</div>';
}

function answerRowHtml(item) {
  const image = answerImageDrafts.get(item.id) || item.image || '';
  return `<div class="schedule-row" data-ans-id="${esc(item.id)}">
    <input type="time" class="sch-time ans-time" value="${esc(item.time || '20:30')}" aria-label="答案时间">
    <label class="sch-lead">显示 <input type="number" class="ans-duration" min="3" max="300" value="${Math.max(3, Number(item.duration) || 20)}"> 秒</label>
    <label class="sch-check"><input type="checkbox" class="ans-enabled"${item.enabled !== false ? ' checked' : ''}> 启用</label>
    <img class="sch-thumb ans-thumb" alt="答案图片"${image ? ` src="${image}"` : ' hidden'}>
    <button type="button" class="sch-img-btn" data-ans-pick="${esc(item.id)}">图片</button>
    <input type="text" class="sch-text ans-text" maxlength="2000" value="${esc(item.text || '')}" placeholder="答案文字（可只传图片）">
    <button type="button" class="sch-del" data-ans-del="${esc(item.id)}" aria-label="删除答案">${ICONS.close}</button>
  </div>`;
}

function renderAnswerEditor() {
  const box = $('#answerEditor');
  if (!box) return;
  answerImageDrafts = new Map();
  const list = (config.notices && config.notices.answers) || [];
  list.forEach(item => { if (item.image) answerImageDrafts.set(item.id, item.image); });
  box.innerHTML = list.length
    ? list.map(answerRowHtml).join('')
    : '<div class="archive-empty">还没有定时答案。</div>';
}

function addReminderRow() {
  const box = $('#reminderEditor');
  if (!box) return;
  if (box.querySelector('.archive-empty')) box.innerHTML = '';
  box.insertAdjacentHTML('beforeend', reminderRowHtml({
    id: uid(), time: defaultOtherTime(), text: '', countdown: false, lead: 5, enabled: true
  }));
  scheduleSettingsAutosave();
}

function addAnswerRow() {
  const box = $('#answerEditor');
  if (!box) return;
  if (box.querySelector('.archive-empty')) box.innerHTML = '';
  box.insertAdjacentHTML('beforeend', answerRowHtml({
    id: uid(), time: addMinutes(defaultOtherTime(), 30), text: '', image: '', duration: 20, enabled: true
  }));
  scheduleSettingsAutosave();
}

function compressAnswerImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 1200;
          const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round((img.width || 1) * scale));
          canvas.height = Math.max(1, Math.round((img.height || 1) * scale));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          let url = canvas.toDataURL('image/jpeg', 0.82);
          if (url.length > 2500000) url = canvas.toDataURL('image/jpeg', 0.62);
          if (url.length > 3000000) reject(new Error('图片过大，请换一张更小的图片'));
          else resolve(url);
        } catch (e) { reject(e); }
      };
      img.onerror = () => reject(new Error('图片无法读取'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
}

function saveSettingsInternal(closeAfter = true, silent = false) {
  const fail = message => {
    $('#settingsError').textContent = message;
    return false;
  };
  const title = $('#setTitle').value.trim();
  if (!title) return fail('大屏标题不能为空');
  const rows = $$('#sessionEditor .session-row');
  if (!rows.length) return fail('至少保留一节晚自习');
  const sessions = [];
  const names = new Set();
  for (const row of rows) {
    const name = row.querySelector('.sess-name').value.trim();
    const start = row.querySelector('.sess-start').value;
    const end = row.querySelector('.sess-end').value;
    if (!name) return fail('晚自习名称不能为空');
    if (names.has(name)) return fail(`节次「${name}」重名了`);
    if (!isTime(start) || !isTime(end)) return fail(`「${name}」的时间格式不对`);
    if (toMin(end) <= toMin(start)) return fail(`「${name}」的结束时间必须晚于开始时间`);
    names.add(name);
    sessions.push({ name, start, end });
  }
  const advance = Number($('#setAdvance').value);
  if (!Number.isFinite(advance) || advance < 0 || advance > 120) return fail('提前分钟数需在 0–120 之间');
  const lastSession = sessions[sessions.length - 1];
  const lastDuration = toMin(lastSession.end) - toMin(lastSession.start);
  if (advance >= lastDuration) return fail(`提前分钟数必须小于最后一节时长（${lastDuration} 分钟）`);
  const threshold = Number($('#setThreshold').value);
  if (!Number.isFinite(threshold) || threshold < 30 || threshold > 110) return fail('阈值需在 30–110 dB 之间');
  const offset = Number($('#setOffset').value);
  if (!Number.isFinite(offset) || offset < 40 || offset > 120) return fail('校准值需在 40–120 之间');
  const trigger = Number($('#setTrigger').value);
  if (!Number.isFinite(trigger) || trigger < 0.2 || trigger > 10) return fail('持续超标时间需在 0.2–10 秒之间');
  const cooldown = Number($('#setCooldown').value);
  if (!Number.isFinite(cooldown) || cooldown < 3 || cooldown > 120) return fail('提醒间隔需在 3–120 秒之间');
  const clockOffset = Number($('#setClockOffset').value);
  if (!Number.isFinite(clockOffset) || clockOffset < -300 || clockOffset > 300) return fail('时钟校准需在 -300–300 秒之间');
  const blacklistWords = $('#setBlacklistWords').value.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
  const blacklistExclude = ($('#setBlacklistExclude').value || '').split(/\r?\n/).map(v => v.trim()).filter(Boolean);
  const listenReminder = Math.round(Number($('#setListenReminder').value) || 60);
  if (!Number.isFinite(listenReminder) || listenReminder < 5 || listenReminder > 600) return fail('听力提前提醒需在 5–600 秒之间');
  const reminders = $$('#reminderEditor .schedule-row').map(row => {
    const time = row.querySelector('.rem-time').value;
    if (!isTime(time)) return null;
    return {
      id: row.getAttribute('data-rem-id') || uid(),
      time,
      text: row.querySelector('.rem-text').value.trim(),
      countdown: row.querySelector('.rem-countdown').checked,
      lead: Math.round(clamp(Number(row.querySelector('.rem-lead').value) || 0, 0, 120)),
      enabled: row.querySelector('.rem-enabled').checked
    };
  }).filter(Boolean);
  const answers = $$('#answerEditor .schedule-row').map(row => {
    const time = row.querySelector('.ans-time').value;
    if (!isTime(time)) return null;
    const id = row.getAttribute('data-ans-id') || uid();
    const prev = (config.notices && config.notices.answers || []).find(item => item.id === id);
    return {
      id,
      time,
      text: row.querySelector('.ans-text').value,
      image: answerImageDrafts.get(id) || (prev && prev.image) || '',
      duration: Math.round(clamp(Number(row.querySelector('.ans-duration').value) || 20, 3, 300)),
      enabled: row.querySelector('.ans-enabled').checked
    };
  }).filter(Boolean);

  const raw = deepClone(config);
  raw.app = {
    ...raw.app,
    title,
    class_name: $('#setClass').value.trim(),
    subtitle: $('#setSubtitle').value.trim()
  };
  raw.evening = { default_advance_minutes: Math.round(advance), sessions };
  raw.alarm = {
    ...raw.alarm,
    enabled: $('#setAlarmEnabled').checked,
    threshold_db: Math.round(threshold),
    calibration_offset: Math.round(offset),
    trigger_seconds: trigger,
    cooldown_seconds: Math.round(cooldown)
  };
  raw.bell = { ...raw.bell, offset_seconds: Math.round(clockOffset) };
  raw.blacklist = {
    enabled: $('#setBlacklistEnabled').checked,
    words: blacklistWords,
    exclude: blacklistExclude,
    message: $('#setBlacklistMessage').value.trim() || raw.blacklist.message
  };
  raw.listening = { ...raw.listening, reminder_seconds: listenReminder };
  const numberValue = (id, fallback) => {
    const el = $(id);
    if (!el || String(el.value).trim() === '') return fallback;
    const value = Number(el.value);
    return Number.isFinite(value) ? value : fallback;
  };
  raw.display = {
    ...raw.display,
    homework_font_size: numberValue('#setHwFontSize', raw.display.homework_font_size),
    homework_line_height: numberValue('#setHwLineHeight', raw.display.homework_line_height),
    item_gap: numberValue('#setItemGap', raw.display.item_gap),
    contrast: numberValue('#setDisplayContrast', raw.display.contrast)
  };
  raw.notices = {
    ...raw.notices,
    reminders,
    answers,
    font_size: numberValue('#setNoticeFontSize', raw.notices.font_size)
  };
  raw.prediction = {
    ...raw.prediction,
    enabled: $('#setPredictionEnabled').checked,
    max_suggestions: numberValue('#setPredictionMax', raw.prediction.max_suggestions),
    token_min_chars: numberValue('#setPredictionMin', raw.prediction.token_min_chars)
  };
  raw.listening = {
    ...raw.listening,
    reminder_seconds: listenReminder,
    title_suffix: $('#setListenSuffix').value.trim() || raw.listening.title_suffix,
    spectrum_bars: numberValue('#setSpectrumBars', raw.listening.spectrum_bars)
  };
  raw.time = {
    ...raw.time,
    other_time_offset_minutes: numberValue('#setOtherOffset', raw.time.other_time_offset_minutes)
  };
  raw.publish = { ...raw.publish, label: $('#setPublishLabel').value.trim() || raw.publish.label };
  raw.ui = {
    ...raw.ui,
    summary_pending: $('#setUiPending').value.trim() || raw.ui.summary_pending,
    summary_no_due: $('#setUiNoDue').value.trim() || raw.ui.summary_no_due,
    summary_done: $('#setUiDone').value.trim() || raw.ui.summary_done,
    board_title: $('#setUiBoardTitle').value.trim() || raw.ui.board_title
  };
  raw.theme = {
    ...raw.theme,
    accent: $('#setThemeAccent').value || raw.theme.accent,
    accent_bright: $('#setThemeAccentBright').value || raw.theme.accent_bright,
    green: $('#setThemeGreen').value || raw.theme.green,
    red: $('#setThemeRed').value || raw.theme.red,
    background: $('#setThemeBg').value || raw.theme.background,
    background_deep: $('#setThemeBgDeep').value || raw.theme.background_deep
  };
  raw.settings = { ...raw.settings, autosave: $('#setSettingsAutosave').checked };
  raw.classisland = { ...raw.classisland, enabled: $('#setClassIslandEnabled').checked };
  try {
    config = normalizeConfig(raw, DEFAULT_CFG);
  } catch (e) {
    return fail(e.message);
  }
  configSource = serverMode ? '数据目录 config.yaml' : (rootHandle ? '数据文件夹/config.yaml' : '临时（未保存）');
  saveConfig();
  applyConfig();
  renderBoard();
  updateClock();
  if (closeAfter) closeModal('settingsModal');
  $('#settingsError').textContent = '';
  if (!silent) toast(closeAfter ? '设置已保存' : '设置已自动保存');
  return true;
}

function saveSettings() {
  return saveSettingsInternal(true, false);
}

let settingsAutosaveTimer = null;
function scheduleSettingsAutosave(event) {
  if (event && event.target && event.target.closest && event.target.closest('.settings-pane[data-pane="security"]')) return;
  if (!config || !config.settings || config.settings.autosave === false) return;
  clearTimeout(settingsAutosaveTimer);
  settingsAutosaveTimer = setTimeout(() => {
    saveSettingsInternal(false, true);
  }, 700);
}

function saveConfig() {
  markDirty();
}

function saveItems() {
  markDirty();
}

function savePrefs() {
  markDirty();
}

/* ============================================================
 * 数据文件：冰点还原环境下的唯一持久化方式
 * ============================================================ */
const INTEGRITY_KEY = 'HW-BOARD-INTEGRITY-2026-6f3c1a9e7b2d4c8f';
const DATA_GLOBAL_BACKUP = '_学习数据.orig.json';
const DATA_DAY_BACKUP = '作业.orig.json';

function utf8Encode(text) {
  return unescape(encodeURIComponent(String(text)));
}

function sha256Hex(value) {
  const str = utf8Encode(value);
  const rr = (v, a) => (v >>> a) | (v << (32 - a));
  const mp = Math.pow;
  const mw = mp(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = str.length * 8;
  const baseHash = sha256Hex.h || (sha256Hex.h = []);
  const k = sha256Hex.k || (sha256Hex.k = []);
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      baseHash[primeCounter] = (mp(candidate, 0.5) * mw) | 0;
      k[primeCounter++] = (mp(candidate, 1 / 3) * mw) | 0;
    }
  }
  const hash = baseHash.slice(0, 8);
  let text = str + '\x80';
  while (text.length % 64 - 56) text += '\x00';
  for (let i = 0; i < text.length; i++) {
    const j = text.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / mw) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldHash = hash.slice(0, 8);
    hash.length = 8;
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      const temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] + (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.length = 8;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

function signatureOf(snapshot) {
  const copy = deepClone(snapshot);
  delete copy._sig;
  return sha256Hex(INTEGRITY_KEY + canonicalJson(copy));
}

function signSnapshot(snapshot) {
  const copy = deepClone(snapshot);
  copy._sig = signatureOf(copy);
  return copy;
}

function verifySnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return 'missing';
  if (typeof snapshot._sig !== 'string' || !snapshot._sig) return 'unsigned';
  return signatureOf(snapshot) === snapshot._sig ? 'ok' : 'tampered';
}

const DATA_GLOBAL_FILE = '_学习数据.json';
const DATA_CONFIG_FILE = 'config.yaml';
const DATA_SECURITY_FILE = 'security.key';
const DATA_DAY_FILE = '作业.json';

function globalSnapshot() {
  return {
    app: '晚自习作业板',
    version: 2,
    savedAt: new Date().toISOString(),
    prefs: deepClone(prefs),
    classIsland: classIsland.schedule ? {
      folder: classIsland.folder || '',
      profileName: classIsland.profileName || '',
      updatedAt: classIsland.updatedAt || 0,
      schedule: deepClone(classIsland.schedule)
    } : null,
    voice: customVoice && customVoice.b64
      ? { name: customVoice.name || '自定义语音', b64: customVoice.b64 }
      : null
  };
}

function daySnapshot(day = today, list = items) {
  return {
    app: '晚自习作业板',
    version: 2,
    date: day,
    savedAt: new Date().toISOString(),
    items: deepClone(list)
  };
}

function snapshotData() {
  return { ...globalSnapshot(), config: deepClone(config), security: deepClone(security), day: today, items: deepClone(items) };
}

function formatSavedTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('zh-CN', { hour12: false });
  } catch (e) {
    return '';
  }
}

function refreshDataUI() {
  const connected = !!(rootHandle || serverMode);
  const btn = $('#dataBtn');
  if (!btn) return;
  btn.classList.toggle('is-connected', connected);
  btn.classList.toggle('is-warning', !connected && !DEMO);
  btn.classList.toggle('is-error', !!dataError);
  const text = DEMO
    ? '演示模式'
    : serverMode
      ? (dataError ? '保存失败' : (saving ? '保存中…' : (dirty ? '未保存' : '已保存')))
      : connected
        ? (dataError ? '保存失败' : (saving ? '保存中…' : (dirty ? '未保存' : '已保存')))
        : '未连接文件夹';
  $('#dataBtnText').textContent = text;
  btn.title = DEMO
    ? '演示模式不会写入文件夹'
    : serverMode
      ? `启动器自动保存：./作业数据/${today}/${DATA_DAY_FILE}\n${dataError ? '保存失败：' + dataError : dirty ? '有未保存修改' : '已保存' + (lastSavedAt ? ' ' + formatSavedTime(lastSavedAt) : '')}`
      : connected
        ? `数据文件夹：${rootName || '已连接'}\n今日：${today}/${DATA_DAY_FILE}\n${dataError ? '保存失败：' + dataError : dirty ? '有未保存修改' : '已保存' + (lastSavedAt ? ' ' + formatSavedTime(lastSavedAt) : '')}`
        : '冰点还原环境：点击选择数据文件夹';

  const banner = $('#storageBanner');
  if (banner) banner.hidden = connected || DEMO;

  const tree = $('#dataTree');
  if (tree) {
    tree.innerHTML = `${serverMode ? './作业数据' : esc(rootName || '作业数据')}/\n├─ ${DATA_GLOBAL_FILE}      输入记忆 / 课表 / 提醒音\n├─ ${DATA_CONFIG_FILE}         界面、时段、听力与通知配置\n├─ ${DATA_SECURITY_FILE}        超级管理员密码哈希\n├─ 音频/               英语听力\n└─ ${today}/\n   └─ ${DATA_DAY_FILE}      ${todayItems().length} 项作业`;
  }

  const state = $('#dataModalState');
  if (!state) return;
  const card = $('.data-status-card');
  card.classList.toggle('is-connected', connected && !dataError);
  card.classList.toggle('is-error', !!dataError);
  if (DEMO) {
    state.textContent = '演示模式';
    $('#dataModalDesc').textContent = '演示数据只在内存中，不会写入文件夹。';
  } else if (dataError) {
    state.textContent = '保存失败';
    $('#dataModalDesc').textContent = dataError + '。请点「立即保存」重试，或更换数据文件夹。';
  } else if (serverMode) {
    state.textContent = saving ? '正在保存…' : (dirty ? '有未保存修改' : '启动器自动保存');
    $('#dataModalDesc').textContent = saving
      ? '正在写入磁盘，请稍候。'
      : `自动保存在 HTML 同级目录的 作业数据/ 文件夹 · 今日：${today}/${DATA_DAY_FILE}${lastSavedAt ? ' · 上次保存 ' + formatSavedTime(lastSavedAt) : ''}`;
  } else if (connected) {
    state.textContent = saving ? '正在保存…' : (dirty ? '有未保存修改' : '数据文件夹已连接');
    $('#dataModalDesc').textContent = saving
      ? '正在写入磁盘，请稍候。'
      : `根目录：${rootName} · 今日：${today}/${DATA_DAY_FILE}${lastSavedAt ? ' · 上次保存 ' + formatSavedTime(lastSavedAt) : ''}`;
  } else {
    state.textContent = '未连接数据文件夹';
    $('#dataModalDesc').textContent = '当前所有改动只保存在页面内存中，刷新或重启后会丢失。';
  }
  $('#dataModalMsg').textContent = dataError ? ('写入失败：' + dataError) : '';
  $('#dataSaveAsBtn').textContent = serverMode ? '由启动器自动保存' : (connected ? '更换数据文件夹' : '选择数据文件夹');
  $('#dataSaveAsBtn').disabled = DEMO || serverMode;
  $('#dataSaveAsBtn').hidden = serverMode;
  $('#dataSaveNowBtn').disabled = !connected || DEMO || serverMode;
  $('#dataDisconnectBtn').disabled = !connected || serverMode;
  $('#dataImportBtn').disabled = DEMO;
}

function markDirty() {
  if (DEMO) return;
  changeSeq++;
  dirty = true;
  refreshDataUI();
  if (!rootHandle && !serverMode) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveNow(false); }, 650);
}

async function ensureWritePermission(handle, allowPrompt = false) {
  if (!handle || typeof handle.queryPermission !== 'function') return true;
  try {
    let permission = await handle.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted' && allowPrompt && typeof handle.requestPermission === 'function') {
      permission = await handle.requestPermission({ mode: 'readwrite' });
    }
    return permission === 'granted';
  } catch (e) {
    return false;
  }
}

async function readTextFromDir(dir, name) {
  try {
    const fileHandle = await dir.getFileHandle(name);
    const file = await fileHandle.getFile();
    if (!file.size) return null;
    const text = await readFileText(file);
    return text.trim() ? text : null;
  } catch (e) {
    if (e && e.name === 'NotFoundError') return null;
    throw e;
  }
}

async function writeTextToDir(dir, name, text) {
  const fileHandle = await dir.getFileHandle(name, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(String(text));
  await writable.close();
}

async function readJsonFromDir(dir, name) {
  const text = await readTextFromDir(dir, name);
  if (text == null) return null;
  return parseJsonLoose(text);
}

async function writeJsonToDir(dir, name, data) {
  await writeTextToDir(dir, name, JSON.stringify(data, null, 2));
}

async function getDayDirectory(handle, day, create) {
  try {
    return await handle.getDirectoryHandle(day, { create: !!create });
  } catch (e) {
    if (e && e.name === 'NotFoundError') return null;
    throw e;
  }
}

async function readDayItems(handle, day) {
  const dir = await getDayDirectory(handle, day, false);
  if (!dir) return [];
  const data = await readJsonFromDir(dir, DATA_DAY_FILE);
  if (!data) return [];
  return sanitizeItems(dayItemsFromPayload(data), day);
}

/* ---------- 新旧数据兼容：文件形状 / 字段别名 ---------- */
function parseJsonLoose(text) {
  const clean = String(text == null ? '' : text).replace(/^\uFEFF/, '').trim();
  if (!clean) throw new Error('文件内容为空');
  return JSON.parse(clean);
}

/* 接受旧版本的各种字段名，统一成当前格式 */
function migrateItem(raw, index = 0, dayHint = '') {
  if (!isObj(raw)) return null;
  const pick = (...keys) => {
    for (const key of keys) {
      if (raw[key] !== undefined && raw[key] !== null && raw[key] !== '') return raw[key];
    }
    return undefined;
  };
  const subjectRaw = pick('subject', 'subjectName', 'course', '科目');
  const contentRaw = pick('content', 'text', 'homework', 'body', 'task', '内容');
  const titleRaw = pick('title', 'name');
  const subject = String(subjectRaw ?? '').trim();
  const content = String(contentRaw ?? titleRaw ?? '').trim();
  if (!subject || !content) return null;
  let migrated = false;
  if (raw.subject === undefined || raw.content === undefined) migrated = true;

  const kindRaw = String(pick('kind', 'type', 'category') ?? '').trim().toUpperCase();
  const kind = ['WE', 'BS', 'AM'].includes(kindRaw) ? kindRaw : null;
  const sessionRaw = pick('session', 'sessionName', 'session_name', 'period');
  const customRaw = pick('customTime', 'custom_time', 'otherTime', 'dueTime', 'time');
  const advanceRaw = pick('advance', 'advance_minutes', 'advanceMinutes');
  const doneRaw = pick('done', 'finished', 'collected', 'checked', 'submitted');
  const archivedRaw = pick('archived', 'deleted', 'removed');
  let audio = null;
  const audioRaw = pick('audio', 'audioInfo', 'listening');
  if (typeof audioRaw === 'string' && audioRaw.trim()) {
    audio = { name: audioRaw.split(/[\\/]/).pop() || '听力音频', file: audioRaw.trim(), autoPlay: null };
    migrated = true;
  } else if (isObj(audioRaw)) {
    const audioFile = audioRaw.file ?? audioRaw.fileName ?? audioRaw.path ?? audioRaw.id;
    if (typeof audioFile === 'string' && audioFile) {
      const autoRaw = audioRaw.autoPlay ?? audioRaw.auto ?? audioRaw.time;
      audio = {
        name: String(audioRaw.name ?? audioRaw.fileName ?? audioFile),
        file: String(audioFile),
        autoPlay: isTime(String(autoRaw || '')) ? String(autoRaw) : null
      };
      if (audioRaw.file === undefined) migrated = true;
    }
  }
  let publishAt = null;
  const publishRaw = pick('publishAt', 'publish_at', 'publishTime');
  if (typeof publishRaw === 'number' && publishRaw > 0) publishAt = publishRaw;
  else if (typeof publishRaw === 'string' && publishRaw) {
    const ts = Date.parse(publishRaw);
    if (Number.isFinite(ts)) { publishAt = ts; migrated = true; }
  }
  const orderRaw = pick('order', 'sort', 'sortOrder', 'index');
  let done = false;
  if (typeof doneRaw === 'string') done = /^(true|1|yes|是|已收|done)$/i.test(doneRaw);
  else done = !!doneRaw;
  const idRaw = pick('id', 'uid', 'key');
  return {
    migrated,
    value: {
      id: idRaw ? String(idRaw) : '',
      day: String(pick('day', 'date') || dayHint || todayKey()),
      subject,
      content,
      session: sessionRaw != null ? String(sessionRaw) : null,
      customTime: customRaw != null && isTime(String(customRaw)) ? String(customRaw) : null,
      kind,
      carried: !!raw.carried,
      carriedKind: ['WE', 'BS'].includes(String(raw.carriedKind || '').toUpperCase()) ? String(raw.carriedKind).toUpperCase() : null,
      sourceDay: pick('sourceDay', 'source_day') ? String(pick('sourceDay', 'source_day')) : null,
      sourceId: pick('sourceId', 'source_id') ? String(pick('sourceId', 'source_id')) : null,
      advance: advanceRaw == null ? null : Math.round(clamp(Number(advanceRaw) || 0, 0, 120)),
      audio,
      done: done,
      doneAt: (pick('doneAt', 'done_at', 'collectedAt', 'finishedAt') ? Number(pick('doneAt', 'done_at', 'collectedAt', 'finishedAt')) : null) || null,
      archived: !!archivedRaw,
      archivedAt: pick('archivedAt', 'archived_at') ? Number(pick('archivedAt', 'archived_at')) : null,
      history: Array.isArray(raw.history) ? raw.history : [],
      order: Number.isFinite(Number(orderRaw)) ? Number(orderRaw) : (index + 1),
      createdAt: Number(pick('createdAt', 'created_at')) || Date.now(),
      publishAt,
      autoDoneSkipAt: pick('autoDoneSkipAt', 'auto_done_skip_at') ? Number(pick('autoDoneSkipAt', 'auto_done_skip_at')) || null : null
    }
  };
}

function dayItemsFromPayload(data) {
  if (data == null) return [];
  if (Array.isArray(data)) return data;
  if (!isObj(data)) return [];
  for (const key of ['items', 'homework', 'homeworks', 'assignments', 'tasks', 'list', '作业']) {
    if (Array.isArray(data[key])) return data[key];
  }
  if (isObj(data.day) && Array.isArray(data.day.items)) return data.day.items;
  if (isObj(data.data)) return dayItemsFromPayload(data.data);
  if (Array.isArray(data.days)) {
    for (const entry of data.days) {
      if (isObj(entry) && Array.isArray(entry.items)) return entry.items;
    }
  }
  return [];
}

function migrateGlobalData(data) {
  if (!isObj(data)) return data;
  const out = { ...data };
  let changed = false;
  if (out.config !== undefined && !isObj(out.config)) { delete out.config; changed = true; }
  if (out.prefs !== undefined && !isObj(out.prefs)) { delete out.prefs; changed = true; }
  if (out.security !== undefined && !isObj(out.security)) { delete out.security; changed = true; }
  if (out.voice && typeof out.voice.b64 !== 'string') { out.voice = null; changed = true; }
  const alias = [
    ['prefs', ['preferences', 'userPrefs', 'user_prefs']],
    ['security', ['Security', 'passwords']],
    ['config', ['settings', 'Settings']],
    ['voice', ['voiceData', 'alarmVoice']],
    ['classIsland', ['classisland', 'ClassIsland']]
  ];
  for (const [key, olds] of alias) {
    if (out[key] !== undefined) continue;
    for (const old of olds) {
      if (data[old] !== undefined) { out[key] = data[old]; changed = true; break; }
    }
  }
  if (changed) legacyDataMigrated = true;
  return out;
}

function validateGlobalData(data) {
  if (data == null) return;
  if (!isObj(data)) throw new Error('数据格式不正确');
}

function validateCombinedData(data) {
  if (!isObj(data) || !Array.isArray(dayItemsFromPayload(data))) {
    throw new Error('内容不是有效的作业数据');
  }
  validateGlobalData(data);
}

function applyGlobalData(data, overrides = {}) {
  if (!data && !overrides.config && !overrides.security) return;
  const src = data ? migrateGlobalData(data) : {};
  if (overrides.config !== undefined) config = normalizeConfig(overrides.config, DEFAULT_CFG);
  else if (src.config) config = normalizeConfig(src.config, DEFAULT_CFG);
  if (overrides.security !== undefined) security = sanitizeSecurity(overrides.security);
  else if (src.security) security = sanitizeSecurity(src.security);
  if (data) {
    if (src.prefs) prefs = sanitizePrefs(src.prefs);
    if (!overrides.security && !src.security) security = sanitizeSecurity(null);
  }
  if (src.classIsland && isObj(src.classIsland) && isObj(src.classIsland.schedule)) {
    classIsland = {
      schedule: sanitizeClassIslandSchedule(src.classIsland.schedule),
      folder: String(src.classIsland.folder || ''),
      profileName: String(src.classIsland.profileName || ''),
      updatedAt: Number(src.classIsland.updatedAt) || 0,
      error: ''
    };
  } else if (src.classIsland === null) {
    classIsland = { schedule: null, folder: '', profileName: '', updatedAt: 0, error: '' };
  }
  if (src.voice && typeof src.voice.b64 === 'string' && src.voice.b64) {
    customVoice = { name: src.voice.name || '自定义语音', b64: src.voice.b64 };
  } else if (src.voice === null || data) {
    customVoice = null;
  }
  audioBuffer = null;
  audioBufferKey = '';
}

async function fetchServerState(date) {
  if (HW_BRIDGE) {
    const data = await HW_BRIDGE.getState(date);
    if (!data || typeof data !== 'object') throw new Error('返回数据无效');
    return data;
  }
  const response = await fetch('/api/state?date=' + encodeURIComponent(date), { cache: 'no-store' });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data = await response.json();
  if (!data || typeof data !== 'object') throw new Error('返回数据无效');
  return data;
}

async function loadBundledConfig() {
  try {
    const response = await fetch('config.yaml', { cache: 'no-store' });
    if (!response.ok) return;
    const text = await response.text();
    if (!text.trim()) return;
    config = normalizeConfig(parseYaml(text), DEFAULT_CFG);
    configSource = 'config.yaml';
  } catch (e) { /* ignore */ }
}

async function initServerMode() {
  if (!HW_BRIDGE && !/^https?:$/.test(location.protocol)) return false;
  try {
    const state = await fetchServerState(today);
    let globalData = state.global;
    let dayData = state.day;
    let integrityChanged = false;
    const globalBackupOk = verifySnapshot(state.globalBackup) === 'ok';
    const globalStatus = verifySnapshot(globalData);
    if (globalData && globalStatus !== 'ok') {
      const choice = await askIntegrity('学习数据文件被修改', globalStatus, globalBackupOk, '文件：_学习数据.json · 输入记忆、课表、提醒音（配置与密码分别见 config.yaml / security.key）');
      if (choice === 'restore' && globalBackupOk) globalData = state.globalBackup;
      integrityChanged = true;
    }
    const dayBackupOk = verifySnapshot(state.dayBackup) === 'ok';
    const dayStatus = verifySnapshot(dayData);
    if (dayData && dayStatus !== 'ok') {
      const choice = await askIntegrity('当天作业文件被修改', dayStatus, dayBackupOk, '文件：' + (state.date || today) + '/作业.json');
      if (choice === 'restore' && dayBackupOk) dayData = state.dayBackup;
      integrityChanged = true;
    }
    let fileConfig;
    if (typeof state.configYaml === 'string' && state.configYaml.trim()) {
      try { fileConfig = parseYaml(state.configYaml); } catch (e) { fileConfig = undefined; }
    }
    const fileSecurity = state.security && isObj(state.security) ? state.security : undefined;
    const needsFileMigration = (!state.configYaml && !!(globalData && globalData.config))
      || (!state.security && !!(globalData && globalData.security));
    if (globalData) globalData = migrateGlobalData(globalData);
    if (globalData || fileConfig || fileSecurity) applyGlobalData(globalData, { config: fileConfig, security: fileSecurity });
    if (fileConfig === undefined && (!globalData || !globalData.config)) await loadBundledConfig();
    const nextToday = state.date || today;
    let nextItems = dayData ? sanitizeItems(dayItemsFromPayload(dayData), nextToday) : [];
    if (!nextItems.length && globalData) nextItems = sanitizeItems(dayItemsFromPayload(globalData), nextToday);
    serverMode = true;
    shutdownToken = String(state.shutdownToken || '');
    today = nextToday;
    items = nextItems;
    configSource = fileConfig ? '数据目录 config.yaml' : '同级目录';
    dirty = false;
    dataError = '';
    autoPlayed.clear();
    await ensureWeekendCarry();
    applyConfig();
    renderBoard();
    updateClock();
    refreshAudioUrls();
    refreshDataUI();
    if (legacyDataMigrated) {
      legacyDataMigrated = false;
      toast('已自动兼容旧版数据格式');
      setTimeout(() => { saveNow(false); }, 120);
    }
    if (needsFileMigration && !legacyDataMigrated) setTimeout(() => { saveNow(false); }, 160);
    if (integrityChanged) setTimeout(() => { saveNow(false); }, 120);
    return true;
  } catch (e) {
    return false;
  }
}

async function readDayForMerge(day) {
  if (serverMode) {
    const state = await fetchServerState(day);
    return state.day ? sanitizeItems(state.day.items) : [];
  }
  if (rootHandle) {
    return await readDayItems(rootHandle, day);
  }
  return [];
}

async function ensureWeekendCarry() {
  const now = nowDate();
  const weekday = now.getDay();
  let kind = null;
  if (weekday === config.calendar.weekend.weekday) kind = 'WE';
  else if (weekday === config.calendar.return_weekday) kind = 'BS';
  if (!kind) return false;
  if (items.some(item => item.kind === kind)) return false;
  const back = (weekday - config.calendar.assign_weekday + 7) % 7;
  const source = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
  const sourceDay = todayKey(source);
  if (sourceDay === today) return false;
  const sourceItems = await readDayForMerge(sourceDay);
  const candidates = sourceItems.filter(item =>
    item.kind === kind && !item.carried && !item.archived && !item.done
  );
  if (!candidates.length) return false;
  const existing = new Set(items.filter(item => item.carried && item.carriedKind === kind).map(item => item.id));
  const copies = candidates
    .map(item => {
      const copy = carryCopy(item, today, kind);
      copy.sourceDay = sourceDay;
      return copy;
    })
    .filter(item => !existing.has(item.id));
  if (!copies.length) return false;
  items = items.concat(copies);
  saveItems();
  return true;
}

function carryCopy(item, day, kind) {
  const copy = deepClone(item);
  copy.id = 'carry_' + kind + '_' + item.id;
  copy.day = day;
  copy.kind = kind;
  copy.carried = true;
  copy.carriedKind = kind;
  copy.sourceDay = today;
  copy.sourceId = item.id;
  copy.done = false;
  copy.doneAt = null;
  if (kind === 'WE') {
    copy.session = null;
    copy.customTime = null;
    copy.advance = null;
  }
  return copy;
}

function mergeCarried(existing, kind, copies) {
  const kept = existing.filter(item => !(item.carried && item.carriedKind === kind && item.sourceDay === today));
  return kept.concat(copies);
}

async function collectDaysForSave() {
  const days = {};
  days[today] = daySnapshot(today, deepClone(items));
  const weekday = nowDate().getDay();
  const targets = [];
  for (const kind of ['WE', 'BS']) {
    if (!specialAvailable(kind)) continue;
    const sp = specialOf(kind);
    let targetDay = null;
    if (sp.carry === 'weekend') targetDay = config.calendar.weekend.weekday;
    else if (sp.carry === 'return') targetDay = config.calendar.return_weekday;
    if (targetDay == null || targetDay === weekday) continue;
    const target = dateForWeekday(targetDay);
    if (target === today) continue;
    const copies = items.filter(item => item.kind === kind && !item.carried && !item.archived).map(item => carryCopy(item, target, kind));
    const existing = await readDayForMerge(target);
    days[target] = daySnapshot(target, mergeCarried(existing, kind, copies, today));
    targets.push(kind);
  }
  return days;
}

async function saveServer(manual = false) {
  if (saving) { saveQueued = true; return false; }
  saving = true;
  dataError = '';
  const seq = changeSeq;
  refreshDataUI();
  try {
    await persistAudioFiles();
    const days = await collectDaysForSave();
    const signedDays = {};
    for (const [dayKey, dayData] of Object.entries(days)) signedDays[dayKey] = signSnapshot(dayData);
    const payload = {
      global: signSnapshot(globalSnapshot()),
      days: signedDays,
      configYaml: configYamlText(),
      security: deepClone(security)
    };
    if (HW_BRIDGE) {
      const result = await HW_BRIDGE.save(payload);
      if (!result || !result.ok) throw new Error('本地应用保存失败');
    } else {
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('本地服务保存失败（HTTP ' + response.status + '）');
    }
    lastSavedAt = Date.now();
    dataError = '';
    if (seq === changeSeq) dirty = false;
    else { dirty = true; saveQueued = true; }
    refreshDataUI();
    if (manual) toast(HW_BRIDGE ? '已保存到作业数据文件夹' : '已保存到 HTML 同级目录的 作业数据/');
    return true;
  } catch (err) {
    dataError = err && err.message ? err.message : '未知错误';
    refreshDataUI();
    toast('保存失败：' + dataError, { duration: 6200 });
    return false;
  } finally {
    saving = false;
    refreshDataUI();
    const retry = !dataError && (saveQueued || dirty);
    saveQueued = false;
    if (retry && (serverMode || rootHandle)) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { saveNow(false); }, 400);
    }
  }
}

async function saveNow(manual = false) {
  if (DEMO) {
    if (manual) toast('演示模式不会写入文件夹');
    return false;
  }
  if (serverMode) return saveServer(manual);
  if (!rootHandle) {
    if (manual) { openDataModal(); toast('还没有选择数据文件夹'); }
    return false;
  }
  if (saving) { saveQueued = true; return false; }
  if (!(await ensureWritePermission(rootHandle, manual))) {
    dataError = manual ? '没有文件夹写入权限' : '需要写入权限，请点「立即保存」授权';
    refreshDataUI();
    if (manual) toast('保存失败：' + dataError, { duration: 6200 });
    return false;
  }
  saving = true;
  dataError = '';
  const seq = changeSeq;
  const day = today;
  const globalData = signSnapshot(globalSnapshot());
  const dayData = signSnapshot(daySnapshot(day, deepClone(items)));
  refreshDataUI();
  try {
    await writeJsonToDir(rootHandle, DATA_GLOBAL_FILE, globalData);
    await writeJsonToDir(rootHandle, DATA_GLOBAL_BACKUP, globalData);
    await writeTextToDir(rootHandle, DATA_CONFIG_FILE, configYamlText());
    await writeTextToDir(rootHandle, DATA_SECURITY_FILE, JSON.stringify(security, null, 2) + '\n');
    const days = await collectDaysForSave();
    for (const [dayKey, dayDataToWrite] of Object.entries(days)) {
      const signed = signSnapshot(dayDataToWrite);
      const dayDir = await getDayDirectory(rootHandle, dayKey, true);
      await writeJsonToDir(dayDir, DATA_DAY_FILE, signed);
      await writeJsonToDir(dayDir, DATA_DAY_BACKUP, signed);
    }
    await persistAudioFiles();
    lastSavedAt = Date.now();
    dataError = '';
    if (seq === changeSeq) dirty = false;
    else { dirty = true; saveQueued = true; }
    refreshDataUI();
    if (manual) toast(`已保存到 ${day}/${DATA_DAY_FILE}`);
    return true;
  } catch (err) {
    dataError = err && err.message ? err.message : '未知错误';
    refreshDataUI();
    toast('保存失败：' + dataError, { duration: 6200 });
    return false;
  } finally {
    saving = false;
    refreshDataUI();
    const retry = !dataError && (saveQueued || dirty);
    saveQueued = false;
    if (retry && rootHandle) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { saveNow(false); }, 400);
    }
  }
}

async function connectDataFolder() {
  if (DEMO) { toast('演示模式不会写入文件夹'); return; }
  if (serverMode) { toast('启动器已自动连接到 HTML 同级目录'); return; }
  stopListening();
  audioPersisted.clear();
  if (typeof window.showDirectoryPicker !== 'function') {
    toast('此浏览器不支持文件夹自动写入，请用「导出今日数据 JSON」手动备份', { duration: 6200 });
    return;
  }
  try {
    const handle = await window.showDirectoryPicker();
    if (!handle) return;

    /* 目录选择器默认只给读权限，借用这次点击申请读写，后续自动保存才不会再弹权限。 */
    const writable = await ensureWritePermission(handle, true);

    let globalData = null;
    let dayData = null;
    let globalBackup = null;
    let dayBackup = null;
    let dayItems = [];
    let configText = null;
    let securityText = null;
    try {
      globalData = await readJsonFromDir(handle, DATA_GLOBAL_FILE);
      globalBackup = await readJsonFromDir(handle, DATA_GLOBAL_BACKUP);
      configText = await readTextFromDir(handle, DATA_CONFIG_FILE);
      securityText = await readTextFromDir(handle, DATA_SECURITY_FILE);
      if (globalData) validateGlobalData(globalData);
      if (globalBackup) validateGlobalData(globalBackup);
      const dayDir = await getDayDirectory(handle, today, false);
      if (dayDir) {
        dayData = await readJsonFromDir(dayDir, DATA_DAY_FILE);
        dayBackup = await readJsonFromDir(dayDir, DATA_DAY_BACKUP);
        if (dayData) {
          dayItems = sanitizeItems(dayItemsFromPayload(dayData), today);
        }
      }
    } catch (e) {
      throw new Error('读取文件夹失败：' + (e.message || '未知错误'));
    }

    let fileConfig;
    if (configText && configText.trim()) {
      try { fileConfig = parseYaml(configText); } catch (e) { fileConfig = undefined; }
    }
    let fileSecurity;
    if (securityText && securityText.trim()) {
      try { fileSecurity = JSON.parse(securityText.replace(/^\uFEFF/, '')); } catch (e) { fileSecurity = undefined; }
      if (fileSecurity && !isObj(fileSecurity)) fileSecurity = undefined;
    }
    const hasData = !!globalData || !!dayData || !!fileConfig || !!fileSecurity;
    if (hasData && (items.length || dirty)) {
      const ok = await askConfirm(
        '载入数据文件夹',
        `「${handle.name}」里已有学习数据，当前页面上的作业与设置将被替换。`,
        '载入'
      );
      if (!ok) return;
    }

    let integrityChanged = false;
    const globalBackupOk = verifySnapshot(globalBackup) === 'ok';
    const globalStatus = verifySnapshot(globalData);
    if (globalData && globalStatus !== 'ok') {
      const choice = await askIntegrity('学习数据文件被修改', globalStatus, globalBackupOk, '文件：' + handle.name + '/' + DATA_GLOBAL_FILE);
      if (choice === 'restore' && globalBackupOk) globalData = globalBackup;
      integrityChanged = true;
    }
    const dayBackupOk = verifySnapshot(dayBackup) === 'ok';
    const dayStatus = verifySnapshot(dayData);
    if (dayData && dayStatus !== 'ok') {
      const choice = await askIntegrity('当天作业文件被修改', dayStatus, dayBackupOk, '文件：' + handle.name + '/' + today + '/' + DATA_DAY_FILE);
      if (choice === 'restore' && dayBackupOk) dayData = dayBackup;
      integrityChanged = true;
    }

    if (globalData || fileConfig || fileSecurity) applyGlobalData(globalData, { config: fileConfig, security: fileSecurity });
    items = dayData
      ? sanitizeItems(dayItemsFromPayload(dayData), today)
      : (globalData ? sanitizeItems(dayItemsFromPayload(globalData), today) : []);
    const hasDataAfterCheck = !!globalData || !!dayData;
    if (hasDataAfterCheck) { /* loaded */ }
    autoPlayed.clear();

    dataError = '';
    applyConfig();
    renderBoard();
    updateClock();
    drawHistory();

    if (writable) {
      rootHandle = handle;
      rootName = handle.name || '作业数据';
      await ensureWeekendCarry();
      renderBoard();
      configSource = '数据文件夹';
      dirty = true;
      const ok = await saveNow(true);
      refreshAudioUrls();
      refreshDataUI();
      if (ok) {
        closeModal('dataModal');
        toast(hasData ? '已载入数据文件夹，之后修改会自动保存' : '数据文件夹已建立，作业会按天保存');
      }
    } else {
      rootHandle = null;
      rootName = '';
      dataError = '';
      configSource = '导入的数据文件（未连接）';
      dirty = true;
      lastSavedAt = 0;
      refreshDataUI();
      closeModal('dataModal');
      toast('已载入数据，但未获得写入权限；请换一个可写文件夹', { duration: 6200 });
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    toast('选择文件夹失败：' + (err.message || '未知错误'), { duration: 6200 });
  }
}

function applyCombinedData(data) {
  stopListening();
  validateCombinedData(data);
  applyGlobalData(data);
  items = sanitizeItems(dayItemsFromPayload(data));
  configSource = '导入的数据文件（未连接）';
  dirty = true;
  autoPlayed.clear();
  autoWarned.clear();
  applyConfig();
  renderBoard();
  updateClock();
  refreshAudioUrls();
}

function audioExtension(name) {
  const match = /\.([a-z0-9]{2,5})$/i.exec(name || '');
  const ext = match ? match[1].toLowerCase() : 'mp3';
  return ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm'].includes(ext) ? ext : 'mp3';
}

async function refreshAudioUrls() {
  if (serverMode) {
    for (const url of audioUrls.values()) {
      try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
    }
    audioUrls.clear();
    for (const item of todayItems()) {
      if (!item.audio || !item.audio.file) continue;
      audioUrls.set(item.audio.file, HW_BRIDGE ? HW_BRIDGE.audioUrl(item.audio.file) : '/api/audio/' + encodeURIComponent(item.audio.file));
      audioPersisted.add(item.audio.file);
    }
    return;
  }
  for (const url of audioUrls.values()) {
    try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
  }
  audioUrls.clear();
  for (const item of todayItems()) {
    if (!item.audio || !item.audio.file) continue;
    const file = item.audio.file;
    if (audioUrls.has(file)) continue;
    if (audioBlobs.has(file)) {
      audioUrls.set(file, URL.createObjectURL(audioBlobs.get(file)));
      continue;
    }
    if (rootHandle) {
      try {
        const dir = await rootHandle.getDirectoryHandle('音频');
        const fileHandle = await dir.getFileHandle(file);
        const audioFile = await fileHandle.getFile();
        audioUrls.set(file, URL.createObjectURL(audioFile));
        audioPersisted.add(file);
      } catch (e) { /* missing audio */ }
    }
  }
}

async function getAudioUrl(item) {
  const file = item && item.audio && item.audio.file;
  if (!file) return null;
  // 新加入的本地音频优先用 blob URL，保存前也能立即试听/播放；保存后仍可继续使用。
  if (audioUrls.has(file)) return audioUrls.get(file);
  if (audioBlobs.has(file)) {
    const url = URL.createObjectURL(audioBlobs.get(file));
    audioUrls.set(file, url);
    return url;
  }
  if (serverMode) return HW_BRIDGE ? HW_BRIDGE.audioUrl(file) : '/api/audio/' + encodeURIComponent(file);
  if (rootHandle) {
    try {
      const dir = await rootHandle.getDirectoryHandle('音频');
      const fileHandle = await dir.getFileHandle(file);
      const audioFile = await fileHandle.getFile();
      const url = URL.createObjectURL(audioFile);
      audioUrls.set(file, url);
      audioPersisted.add(file);
      return url;
    } catch (e) { /* ignore */ }
  }
  return null;
}

async function persistAudioFiles() {
  if (!rootHandle && !serverMode) return;
  const pending = [...audioBlobs.entries()].filter(([file]) => !audioPersisted.has(file));
  if (!pending.length) return;
  if (serverMode) {
    for (const [file, blob] of pending) {
      if (HW_BRIDGE) {
        const result = await HW_BRIDGE.uploadAudio(file, await blob.arrayBuffer());
        if (!result || !result.ok) throw new Error('音频上传失败');
      } else {
        const response = await fetch('/api/audio?name=' + encodeURIComponent(file), {
          method: 'POST',
          body: blob
        });
        if (!response.ok) throw new Error('音频上传失败');
      }
      audioPersisted.add(file);
    }
    return;
  }
  const dir = await rootHandle.getDirectoryHandle('音频', { create: true });
  for (const [file, blob] of pending) {
    const fileHandle = await dir.getFileHandle(file, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(await blob.arrayBuffer());
    await writable.close();
    audioPersisted.add(file);
  }
}

function updateListenButton() {
  const audio = $('#listenAudio');
  const btn = $('#listenToggleBtn');
  if (!audio || !btn) return;
  const playing = !audio.paused && !audio.ended;
  btn.innerHTML = playing
    ? ICONS.pause
    : ICONS.play;
  btn.setAttribute('aria-label', playing ? '暂停' : '播放');
  syncListenProgress();
}

function syncListenProgress() {
  const audio = $('#listenAudio');
  const seek = $('#listenSeek');
  if (!audio || !seek) return;
  const duration = audio.duration;
  const current = audio.currentTime;
  const hasDuration = Number.isFinite(duration) && duration > 0;
  const pct = hasDuration ? clamp(current / duration, 0, 1) : 0;
  if (!listenSeeking && performance.now() >= listenSeekHoldUntil) {
    seek.value = String(Math.round(pct * 1000));
    seek.style.setProperty('--seek', (pct * 100) + '%');
  }
  $('#listenTime').textContent = `${fmtClock(current)} / ${hasDuration ? fmtClock(duration) : '--:--'}`;
}

function ensureListenGraph() {
  const ctx = getAudioCtx();
  if (!ctx) return null;
  if (!listenSource) {
    try {
      listenSource = ctx.createMediaElementSource($('#listenAudio'));
      listenAnalyser = ctx.createAnalyser();
      listenAnalyser.fftSize = 4096;
      listenAnalyser.smoothingTimeConstant = 0.82;
      listenSource.connect(listenAnalyser);
      listenAnalyser.connect(ctx.destination);
      listenData = new Uint8Array(listenAnalyser.frequencyBinCount);
    } catch (e) {
      return null;
    }
  }
  return listenAnalyser;
}

function drawSpectrum() {
  if (!listeningActive) return;
  const audioRef = $('#listenAudio');
  if (audioRef && audioRef.paused) { listenRaf = null; return; }
  const frameNow = performance.now();
  if (frameNow - (drawSpectrum._last || 0) < 33) {
    listenRaf = requestAnimationFrame(drawSpectrum);
    return;
  }
  drawSpectrum._last = frameNow;
  const canvas = $('#spectrumCanvas');
  const audio = $('#listenAudio');
  if (!canvas || !audio) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) return;
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx2d.clearRect(0, 0, width, height);
  ctx2d.globalCompositeOperation = 'screen';

  const analyser = ensureListenGraph();
  const bars = config.listening.spectrum_bars;
  const gap = 4;
  const barWidth = Math.max(3, (width - gap * (bars - 1)) / bars);
  const maxH = height * 0.82;
  const gradient = ctx2d.createLinearGradient(0, height, 0, height - maxH);
  gradient.addColorStop(0, hexToRgba(config.theme.accent, .62));
  gradient.addColorStop(0.55, 'rgba(191,90,242,.45)');
  gradient.addColorStop(1, hexToRgba(config.theme.accent_bright, .75));
  ctx2d.fillStyle = gradient;

  if (analyser && listenData) {
    analyser.getByteFrequencyData(listenData);
    const bins = listenData.length;
    const nyquist = ((audioCtx && audioCtx.sampleRate) || 44100) / 2;
    const minHz = 40;
    const maxHz = Math.min(4000, nyquist);
    if (spectrumSmoothed.length !== bars) spectrumSmoothed = new Float32Array(bars);
    const values = new Array(bars);
    for (let i = 0; i < bars; i++) {
      const f0 = minHz * Math.pow(maxHz / minHz, i / bars);
      const f1 = minHz * Math.pow(maxHz / minHz, (i + 1) / bars);
      const pos0 = Math.max(0, Math.min(bins - 1, f0 / nyquist * bins));
      const pos1 = Math.max(pos0, Math.min(bins - 1, f1 / nyquist * bins));
      const span = Math.max(0.25, pos1 - pos0);
      const samples = Math.max(2, Math.min(16, Math.ceil(span * 2)));
      let peak = 0;
      let sum = 0;
      let count = 0;
      for (let k = 0; k < samples; k++) {
        const pos = Math.min(bins - 1.0001, pos0 + span * (k + 0.5) / samples);
        const idx = Math.max(0, Math.min(bins - 2, Math.floor(pos)));
        const frac = Math.min(1, Math.max(0, pos - idx));
        const v = listenData[idx] * (1 - frac) + listenData[idx + 1] * frac;
        if (v > peak) peak = v;
        sum += v;
        count++;
      }
      const avg = count ? sum / count : 0;
      const raw = Math.pow((peak * 0.6 + avg * 0.4) / 255, 1.2);
      const prev = spectrumSmoothed[i] || 0;
      const next = raw > prev ? prev + (raw - prev) * 0.55 : prev + (raw - prev) * 0.16;
      spectrumSmoothed[i] = next;
      values[i] = next;
    }
    for (let i = 0; i < bars; i++) {
      const value = values[i];
      const h = Math.max(4, value * maxH);
      const x = i * (barWidth + gap);
      const y = height - h;
      const r = Math.min(barWidth / 2, 5);
      ctx2d.beginPath();
      ctx2d.moveTo(x + r, y);
      ctx2d.arcTo(x + barWidth, y, x + barWidth, y + h, r);
      ctx2d.arcTo(x + barWidth, height, x, height, r);
      ctx2d.arcTo(x, height, x, y, r);
      ctx2d.arcTo(x, y, x + barWidth, y, r);
      ctx2d.closePath();
      ctx2d.fill();
    }
    /* 顶部镜像，让被卡片遮住的部分也能透出频谱 */
    ctx2d.globalAlpha = 0.24;
    const topGradient = ctx2d.createLinearGradient(0, 0, 0, maxH * 0.55);
    topGradient.addColorStop(0, hexToRgba(config.theme.accent_bright, 0));
    topGradient.addColorStop(0.35, hexToRgba(config.theme.accent, .55));
    topGradient.addColorStop(1, 'rgba(191,90,242,.35)');
    ctx2d.fillStyle = topGradient;
    for (let i = 0; i < bars; i++) {
      const value = values[i];
      const h = Math.max(3, value * maxH) * 0.52;
      const x = i * (barWidth + gap);
      ctx2d.fillRect(x, 0, barWidth, h);
    }
    ctx2d.globalAlpha = 1;
  } else {
    ctx2d.fillStyle = 'rgba(255,255,255,.10)';
    ctx2d.fillRect(0, height - 2, width, 2);
  }
  syncListenProgress();
  listenRaf = requestAnimationFrame(drawSpectrum);
}

function fmtClock(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  return pad2(Math.floor(total / 60)) + ':' + pad2(total % 60);
}

function applySpectrumOpacity(value) {
  const canvas = $('#spectrumCanvas');
  if (!canvas) return;
  const pct = clamp(Number(value) || 0, 0, 100);
  canvas.style.setProperty('--spectrum-opacity', String(pct / 100));
  const label = $('#spectrumOpacityVal');
  if (label) label.textContent = Math.round(pct) + '%';
}

async function startListening(item) {
  if (!item || !item.audio) {
    toast('这项作业没有听力音频');
    return false;
  }
  if (micOn) stopMic();
  const url = await getAudioUrl(item);
  if (!url) {
    toast('没有找到听力音频文件，请重新选择');
    return false;
  }
  stopPreviewAudio();
  listeningActive = true;
  listeningItem = item;
  spectrumSmoothed = new Float32Array(0);
  listenSeeking = false;
  listenSeekHoldUntil = 0;
  $('#listenTitle').textContent = `${item.subject}${config.listening.title_suffix}`;
  $('#listenSub').textContent = item.audio.name || item.content;
  $('#listenTime').textContent = '00:00 / --:--';
  listenSeeking = false;
  const seek = $('#listenSeek');
  if (seek) { seek.value = '0'; seek.style.setProperty('--seek', '0%'); }
  const audio = $('#listenAudio');
  audio.pause();
  audio.src = url;
  audio.load();
  audio.playbackRate = Number(($('#listenRate') && $('#listenRate').value) || config.listening.default_rate || 1);
  const volumePct = Number(($('#listenVolume') && $('#listenVolume').value));
  audio.volume = Number.isFinite(volumePct) ? volumePct / 100 : (config.listening.default_volume ?? 1);
  $('#spectrumCanvas').classList.add('is-active');
  $('#listeningBar').classList.add('is-active');
  $('#listeningBar').setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-listening');
  applySpectrumOpacity($('#spectrumOpacity') ? $('#spectrumOpacity').value : config.listening.default_opacity);
  const ctx = getAudioCtx();
  if (ctx) {
    await ctx.resume().catch(() => {});
    ensureListenGraph();
  }
  try {
    await audio.play();
  } catch (e) {
    toast('浏览器阻止了自动播放，请点击播放按钮');
    updateListenButton();
    return false;
  }
  updateListenButton();
  dismissNotice('auto-warn:' + item.id);
  if ($('#alarmOverlay').classList.contains('is-open')) hideAlarm();
  if (!listenRaf) drawSpectrum();
  return true;
}

function stopListening() {
  if (listenRaf) cancelAnimationFrame(listenRaf);
  listenRaf = null;
  listeningActive = false;
  listeningItem = null;
  const audio = $('#listenAudio');
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
  $('#spectrumCanvas').classList.remove('is-active');
  $('#listeningBar').classList.remove('is-active');
  $('#listeningBar').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-listening');
  listenSeeking = false;
  listenSeekHoldUntil = 0;
  const seek = $('#listenSeek');
  if (seek) { seek.value = '0'; seek.style.setProperty('--seek', '0%'); }
  $('#listenTime').textContent = '00:00 / 00:00';
}

function checkAutoAudio() {
  for (const item of todayItems()) {
    if (!item.audio || !item.audio.autoPlay) continue;
    if (item.publishAt && item.publishAt > nowMs()) continue;
    const key = `${item.id}|${item.audio.autoPlay}|${today}`;
    const dueMs = timestampForMinutes(toMin(item.audio.autoPlay));
    const now = nowMs();
    if (now > dueMs + 10 * 60 * 1000) {
      if (!autoPlayed.has(key)) autoPlayed.add(key);
      dismissNotice('auto-warn:' + item.id);
      continue;
    }
    const leadMs = (config.listening.reminder_seconds || 60) * 1000;
    if (now >= dueMs - leadMs && now < dueMs && !autoWarned.has(key)) {
      autoWarned.add(key);
      publishNotice({
        key: 'auto-warn:' + item.id,
        kicker: 'LISTENING · 听力预告',
        text: `即将播放听力，请做好准备。\n即将播放：${item.audio.name || item.content}`,
        countdownTo: dueMs,
        duration: 8
      });
    }
    if (now >= dueMs && !autoPlayed.has(key)) {
      const waitUntil = autoRetry.get(key) || 0;
      if (now >= waitUntil) {
        autoPlayed.add(key);
        Promise.resolve(startListening(item)).then(ok => {
          if (!ok) {
            autoPlayed.delete(key);
            autoRetry.set(key, nowMs() + 5000);
          }
        }).catch(() => { autoPlayed.delete(key); autoRetry.set(key, nowMs() + 5000); });
      }
    }
  }
}

function syncPreviewButtons() {
  $$('[data-audio-preview]').forEach(btn => {
    const idx = Number(btn.getAttribute('data-audio-preview'));
    const playing = !!(previewAudio && previewAudioRow === idx && !previewAudio.paused && !previewAudio.ended);
    btn.textContent = playing ? '■' : '▶';
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-label', playing ? '停止试听' : '试听');
    btn.title = playing ? '停止试听' : '试听';
  });
}

function stopPreviewAudio() {
  previewRequestId += 1;
  if (previewAudio) {
    try { previewAudio.pause(); } catch (e) { /* ignore */ }
    previewAudio = null;
  }
  previewAudioRow = -1;
  syncPreviewButtons();
}

async function togglePreviewAudio(rowIndex) {
  if (previewAudio && previewAudioRow === rowIndex && !previewAudio.paused) {
    stopPreviewAudio();
    return;
  }
  stopPreviewAudio();
  const row = ui.rows[rowIndex];
  if (!row || !row.audio) return;
  const requestId = ++previewRequestId;
  const url = await getAudioUrl({ audio: row.audio });
  if (requestId !== previewRequestId) return;
  if (!url) { toast('音频还没有准备好'); return; }
  previewAudioRow = rowIndex;
  const audio = new Audio(url);
  previewAudio = audio;
  audio.addEventListener('play', syncPreviewButtons);
  audio.addEventListener('pause', syncPreviewButtons);
  audio.addEventListener('ended', () => {
    if (previewAudio === audio) {
      previewAudio = null;
      previewAudioRow = -1;
      syncPreviewButtons();
    }
  });
  syncPreviewButtons();
  audio.play().catch(() => {
    if (previewAudio === audio) {
      previewAudio = null;
      previewAudioRow = -1;
      syncPreviewButtons();
    }
    toast('无法播放这个音频');
  });
}

async function disconnectDataFolder() {
  if (!rootHandle) return;
  stopListening();
  const ok = await askConfirm('断开数据文件夹', '当前页面上的内容会保留，但之后不会再自动写入文件夹，刷新或重启将丢失。', '断开');
  if (!ok) return;
  rootHandle = null;
  rootName = '';
  dataError = '';
  clearTimeout(saveTimer);
  configSource = '临时（未保存）';
  dirty = true;
  refreshDataUI();
  closeModal('dataModal');
  toast('已断开数据文件夹');
}

function exportDataJson() {
  download(
    `作业数据-${today}.json`,
    JSON.stringify(snapshotData(), null, 2),
    'application/json'
  );
  toast('今日数据已导出，请保存到 D 盘或 U 盘');
}

async function handleDataImport(file) {
  if (!file) return;
  try {
    const text = await readFileText(file);
    const data = parseJsonLoose(text);
    validateCombinedData(data);
    if (items.length || dirty) {
      const ok = await askConfirm('导入今日数据', '当前页面上的作业与设置将被文件内容替换。', '导入');
      if (!ok) return;
    }
    rootHandle = null;
    rootName = '';
    dataError = '';
    lastSavedAt = 0;
    legacyDataMigrated = false;
    applyCombinedData(data);
    if (legacyDataMigrated) { toast('已自动兼容旧版数据格式'); legacyDataMigrated = false; }
    refreshDataUI();
    closeModal('dataModal');
    toast('数据已导入；尚未连接数据文件夹');
  } catch (err) {
    toast('导入失败：' + (err.message || '未知错误'));
  }
}

async function switchDay(newDay) {
  if (newDay === today) return;
  stopListening();
  if (serverMode) {
    try {
      const state = await fetchServerState(newDay);
      let dayData = state.day;
      let integrityChanged = false;
      const backupOk = verifySnapshot(state.dayBackup) === 'ok';
      const status = verifySnapshot(dayData);
      if (dayData && status !== 'ok') {
        const choice = await askIntegrity('当天作业文件被修改', status, backupOk, '文件：' + newDay + '/作业.json');
        if (choice === 'restore' && backupOk) dayData = state.dayBackup;
        integrityChanged = true;
      }
      today = newDay;
      items = dayData ? sanitizeItems(dayData.items) : [];
      dirty = false;
      autoPlayed.clear();
      await ensureWeekendCarry();
      applyConfig();
      renderBoard();
      updateClock();
      refreshAudioUrls();
      refreshDataUI();
      if (integrityChanged) saveNow(false);
    } catch (e) {
      dataError = '读取 ' + newDay + ' 的作业失败：' + (e.message || '未知错误');
      toast(dataError, { duration: 6200 });
      refreshDataUI();
    }
    return;
  }
  if (rootHandle && dirty) {
    await saveNow(false);
  }
  let dayData = null;
  let dayBackup = null;
  let integrityChanged = false;
  if (rootHandle) {
    try {
      const dir = await getDayDirectory(rootHandle, newDay, false);
      if (dir) {
        dayData = await readJsonFromDir(dir, DATA_DAY_FILE);
        dayBackup = await readJsonFromDir(dir, DATA_DAY_BACKUP);
        if (dayData && !Array.isArray(dayData.items)) throw new Error(`${newDay}/${DATA_DAY_FILE} 缺少 items`);
        if (dayBackup && !Array.isArray(dayBackup.items)) throw new Error(`${newDay}/${DATA_DAY_BACKUP} 缺少 items`);
      }
      const backupOk = verifySnapshot(dayBackup) === 'ok';
      const status = verifySnapshot(dayData);
      if (dayData && status !== 'ok') {
        const choice = await askIntegrity('当天作业文件被修改', status, backupOk, '文件：' + newDay + '/' + DATA_DAY_FILE);
        if (choice === 'restore' && backupOk) dayData = dayBackup;
        integrityChanged = true;
      }
    } catch (e) {
      dataError = '读取 ' + newDay + ' 的作业失败：' + (e.message || '未知错误');
      toast(dataError, { duration: 6200 });
    }
  }
  today = newDay;
  items = dayData ? sanitizeItems(dayData.items) : [];
  dirty = false;
  autoPlayed.clear();
  await ensureWeekendCarry();
  applyConfig();
  renderBoard();
  updateClock();
  refreshAudioUrls();
  refreshDataUI();
  if (integrityChanged && rootHandle) saveNow(false);
}

async function openDataModal() {
  if (securityActive() && policyEnabled('data')) {
    const ok = await requireSuper('打开数据管理', '访问数据文件夹需要超级管理员密码。');
    if (!ok) return;
  }
  refreshDataUI();
  showModal('dataModal');
}

function resolvedTheme() {
  const mode = prefs.themeMode || 'dark';
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  if (mode === 'system') {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  const now = nowDate();
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= 6 * 60 + 30 && mins < 18 * 60 + 30 ? 'light' : 'dark';
}

function applyTheme() {
  const mode = prefs.themeMode || 'dark';
  const light = resolvedTheme() === 'light';
  document.body.classList.toggle('theme-light', light);
  document.documentElement.style.colorScheme = light ? 'light' : 'dark';
  $$('.theme-option').forEach(btn => {
    btn.classList.toggle('is-active', btn.getAttribute('data-theme') === mode);
  });
}

function applyViewState() {
  document.body.classList.toggle('hide-cursor', !!prefs.hideCursor);
  document.body.classList.toggle('subject-view', !!prefs.subjectView);
  document.body.classList.toggle('anim-more', !!prefs.experimentalMoreAnimations && !prefs.experimentalReduceAnimations);
  document.body.classList.toggle('anim-reduce', !!prefs.experimentalReduceAnimations);
  document.body.classList.toggle('dynamic-font', !!prefs.experimentalDynamicFont);
  document.body.classList.toggle('high-contrast', !!prefs.experimentalHighContrast);
  const hideBtn = $('#hideCursorBtn');
  if (hideBtn) {
    hideBtn.classList.toggle('is-on', !!prefs.hideCursor);
    hideBtn.setAttribute('aria-pressed', prefs.hideCursor ? 'true' : 'false');
  }
  const subjectBtn = $('#subjectViewBtn');
  if (subjectBtn) {
    subjectBtn.classList.toggle('is-on', !!prefs.subjectView);
    subjectBtn.setAttribute('aria-pressed', prefs.subjectView ? 'true' : 'false');
  }
}

function openMoreMenu() {
  const menu = $('#moreMenu');
  const btn = $('#moreBtn');
  if (!menu || !btn) return;
  document.body.classList.add('more-open');
  menu.classList.add('is-open');
  menu.setAttribute('aria-hidden', 'false');
  btn.classList.add('is-open');
  btn.setAttribute('aria-expanded', 'true');
}

function closeMoreMenu() {
  const menu = $('#moreMenu');
  const btn = $('#moreBtn');
  if (!menu || !btn) return;
  document.body.classList.remove('more-open');
  menu.classList.remove('is-open');
  menu.setAttribute('aria-hidden', 'true');
  btn.classList.remove('is-open');
  btn.setAttribute('aria-expanded', 'false');
}

function toggleMoreMenu() {
  const menu = $('#moreMenu');
  if (!menu) return;
  if (menu.classList.contains('is-open')) closeMoreMenu();
  else openMoreMenu();
}

function syncSwitchStates() {
  $$('.switch').forEach(input => {
    const on = !!input.checked;
    input.classList.toggle('is-on', on);
    input.style.setProperty('--switch-on', on ? '1' : '0');
    input.style.setProperty('--switch-knob', on ? '#ffffff' : '#8c998e');
    input.style.background = on ? 'rgba(10,132,255,.48)' : '';
  });
}

function resetMoreHoldVisual() {
  const btn = $('#moreBtn');
  if (btn) btn.classList.remove('is-holding');
  const circle = document.querySelector('#moreHoldRing circle');
  if (circle) circle.style.strokeDashoffset = '100';
}

function startMoreHold(event) {
  if (!prefs.experimentalShutdown || shutdownActive) return;
  if ($('#moreMenu') && $('#moreMenu').classList.contains('is-open')) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  moreHold.active = true;
  moreHold.start = performance.now();
  moreHold.triggered = false;
  moreHold.suppressClick = false;
  try { event.currentTarget.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ }
  moreHold.timer = setInterval(tickMoreHold, 50);
}

function tickMoreHold() {
  if (!moreHold.active) return;
  const elapsed = performance.now() - moreHold.start;
  const btn = $('#moreBtn');
  const circle = document.querySelector('#moreHoldRing circle');
  if (elapsed >= 5000 && btn) {
    btn.classList.add('is-holding');
    if (circle) circle.style.strokeDashoffset = String(100 - Math.min(100, elapsed / 100));
  }
  if (elapsed >= 10000) {
    moreHold.triggered = true;
    moreHold.active = false;
    moreHold.suppressClick = true;
    clearInterval(moreHold.timer);
    startShutdownSequence();
    return;
  }
}

function endMoreHold() {
  if (!moreHold.active) return;
  const elapsed = performance.now() - moreHold.start;
  moreHold.active = false;
  clearInterval(moreHold.timer);
  if (elapsed >= 5000) moreHold.suppressClick = true;
  resetMoreHoldVisual();
}

function startShutdownSequence() {
  if (shutdownActive) return;
  shutdownActive = true;
  shutdownAuto = false;
  shutdownAutoPreview = false;
  shutdownAutoDone = false;
  closeMoreMenu();
  resetMoreHoldVisual();
  shutdownRemaining = 10;
  const overlay = $('#shutdownOverlay');
  const count = $('#shutdownCount');
  const mode = $('#shutdownMode');
  const warning = overlay && overlay.querySelector('.shutdown-warning');
  if (warning) warning.textContent = '长按确认已完成。倒计时结束后执行关机；按 Esc 可取消。';
  if (count) count.textContent = '10';
  if (mode) {
    mode.textContent = serverMode && shutdownToken
      ? '本地服务已连接 · 倒计时结束将执行关机'
      : '演示模式：未连接本地服务，不会执行关机';
  }
  if (overlay) {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }
  document.body.classList.add('shutdown-open');
  shutdownTimer = setInterval(() => {
    shutdownRemaining -= 1;
    if (count) count.textContent = String(Math.max(0, shutdownRemaining));
    if (shutdownRemaining <= 0) {
      clearInterval(shutdownTimer);
      shutdownTimer = null;
      executeShutdown();
    }
  }, 1000);
}

function startAutoShutdownCountdown(seconds, preview = false) {
  if (shutdownActive) closeShutdownOverlay();
  shutdownActive = true;
  shutdownAuto = true;
  shutdownAutoPreview = !!preview;
  shutdownAutoDone = false;
  shutdownRemaining = Math.max(1, Math.floor(Number(seconds) || 60));
  const overlay = $('#shutdownOverlay');
  const count = $('#shutdownCount');
  const mode = $('#shutdownMode');
  const warning = overlay && overlay.querySelector('.shutdown-warning');
  if (count) count.textContent = String(shutdownRemaining);
  if (mode) {
    mode.textContent = shutdownAutoPreview
      ? '自动关机预览 · 不会执行关机'
      : '自动关机 · 倒计时结束将关机';
  }
  if (warning) warning.textContent = shutdownAutoPreview
    ? '这是预览。倒计时结束后自动关闭；按 Esc 可提前结束预览。'
    : '自动关机即将开始。倒计时结束后执行关机；按 Esc 可取消本次关机。';
  if (overlay) {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }
  document.body.classList.add('shutdown-open');
  if (shutdownTimer) clearInterval(shutdownTimer);
  shutdownTimer = setInterval(() => {
    shutdownRemaining -= 1;
    if (count) count.textContent = String(Math.max(0, shutdownRemaining));
    if (shutdownRemaining > 0) return;
    clearInterval(shutdownTimer);
    shutdownTimer = null;
    shutdownAutoDone = true;
    if (!shutdownAutoPreview) {
      if (mode) mode.textContent = '正在关机…';
      return;
    }
    if (mode) mode.textContent = '预览结束';
    setTimeout(() => { if (shutdownAuto && shutdownAutoPreview) closeShutdownOverlay(); }, 900);
  }, 1000);
}

function closeShutdownOverlay() {
  const cancelAuto = shutdownAuto && !shutdownAutoPreview && !shutdownAutoDone;
  if (shutdownTimer) clearInterval(shutdownTimer);
  shutdownTimer = null;
  shutdownActive = false;
  shutdownAuto = false;
  shutdownAutoPreview = false;
  shutdownAutoDone = false;
  if (cancelAuto && HW_BRIDGE && HW_BRIDGE.cancelAutoShutdown) {
    try { HW_BRIDGE.cancelAutoShutdown(); } catch (e) { /* ignore */ }
  }
  const overlay = $('#shutdownOverlay');
  if (overlay) {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('shutdown-open');
  resetMoreHoldVisual();
}

async function executeShutdown() {
  const mode = $('#shutdownMode');
  if (!serverMode || !shutdownToken) {
    if (mode) mode.textContent = '演示结束 · 未执行关机';
    setTimeout(closeShutdownOverlay, 2600);
    return;
  }
  if (mode) mode.textContent = '正在执行关机…';
  try {
    if (HW_BRIDGE) {
      const result = await HW_BRIDGE.shutdown();
      if (!result || !result.ok) throw new Error(result && result.error ? result.error : '本地应用无响应');
    } else {
      const response = await fetch('/api/shutdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: shutdownToken })
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
    }
    if (mode) mode.textContent = '关机指令已发送…';
  } catch (e) {
    if (mode) mode.textContent = '关机请求失败：' + (e.message || '本地服务无响应');
    setTimeout(closeShutdownOverlay, 4200);
  }
}

function applyExperimental() {
  const glassOn = !!prefs.experimentalGlass;
  document.body.classList.toggle('experimental', glassOn);
  const styles = document.getElementById('experimentalGlassStyle');
  if (styles) styles.media = glassOn ? 'all' : 'not all';
  const glassInput = $('#setExperimentalGlass');
  if (glassInput) glassInput.checked = glassOn;
  const shutdownInput = $('#setExperimentalShutdown');
  if (shutdownInput) shutdownInput.checked = !!prefs.experimentalShutdown;
  const map = {
    setExperimentalMoreAnim: 'experimentalMoreAnimations',
    setExperimentalReduceAnim: 'experimentalReduceAnimations',
    setExperimentalNoContext: 'experimentalNoContextMenu',
    setExperimentalAutoDone: 'experimentalAutoDone',
    setExperimentalDynamicFont: 'experimentalDynamicFont',
    setExperimentalHighContrast: 'experimentalHighContrast'
  };
  for (const [id, key] of Object.entries(map)) {
    const input = document.getElementById(id);
    if (input) input.checked = !!prefs[key];
  }
  document.body.classList.toggle('anim-more', !!prefs.experimentalMoreAnimations && !prefs.experimentalReduceAnimations);
  document.body.classList.toggle('anim-reduce', !!prefs.experimentalReduceAnimations);
  document.body.classList.toggle('dynamic-font', !!prefs.experimentalDynamicFont);
  document.body.classList.toggle('high-contrast', !!prefs.experimentalHighContrast);
  syncSwitchStates();
}

function applyConfig() {
  document.title = config.app.title;
  const root = document.documentElement.style;
  root.setProperty('--amber', config.theme.accent);
  root.setProperty('--amber-bright', config.theme.accent_bright);
  root.setProperty('--amber-soft', hexToRgba(config.theme.accent, 0.13));
  root.setProperty('--green', config.theme.green);
  root.setProperty('--red', config.theme.red);
  root.setProperty('--bg', config.theme.background);
  root.setProperty('--bg-deep', config.theme.background_deep);
  root.setProperty('--accent', config.theme.accent);
  root.setProperty('--hw-font-size', config.display.homework_font_size + 'px');
  root.setProperty('--hw-line-height', String(config.display.homework_line_height));
  root.setProperty('--item-gap', config.display.item_gap + 'px');
  root.setProperty('--contrast', String(config.display.contrast));
  root.setProperty('--notice-font-size', config.notices.font_size + 'px');

  $('#brandTitle').textContent = config.app.title;
  $('#brandClass').textContent = config.app.class_name || '未设置班级';
  $('#brandSubtitle').textContent = config.app.subtitle || 'NIGHT STUDY · HOMEWORK BOARD';
  $('#boardKicker').textContent = config.ui.board_kicker;
  $('#boardTitle').textContent = config.ui.board_title;
  $('#addBtnText').textContent = config.ui.add_button;
  $('#spKicker').textContent = config.ui.evening_kicker;
  const kindHint = $('#kindHint');
  if (kindHint) {
    const labels = availableKinds().map(kind => kind ? specialOf(kind).code : config.ui.normal_type);
    kindHint.textContent = '今日可布置：' + labels.join(' / ');
  }
  $('#alarmTitle').textContent = config.alarm.title;
  $('#spectrumLabel').textContent = config.listening.spectrum_label;

  if (!listeningActive) {
    const audioSubject = config.subjects.find(item => item.audio);
    $('#listenTitle').textContent = audioSubject ? audioSubject.name + config.listening.title_suffix : '听力';
  }
  const rateSelect = $('#listenRate');
  if (rateSelect) {
    const current = rateSelect.value || String(config.listening.default_rate);
    const ordered = [...config.listening.speeds].sort((a, b) => b - a);
    rateSelect.innerHTML = ordered.map(rate =>
      `<option value="${rate}"${Number(rate) === Number(current) ? ' selected' : ''}>${rate}×</option>`
    ).join('');
  }
  const volume = $('#listenVolume');
  if (volume) {
    volume.value = String(Math.round((Number(config.listening.default_volume) || 1) * 100));
    const label = $('#listenVolumeVal');
    if (label) label.textContent = volume.value + '%';
  }
  const spectrumSlider = $('#spectrumOpacity');
  if (spectrumSlider && !listeningActive) {
    spectrumSlider.value = String(config.listening.default_opacity);
    applySpectrumOpacity(config.listening.default_opacity);
  }

  const pct = clamp((config.alarm.threshold_db - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * 100, 0, 100);
  const soundDock = $('#soundDock');
  if (soundDock) soundDock.style.setProperty('--threshold', pct + '%');
  $('#alarmThreshold').textContent = config.alarm.threshold_db;
  const alarmHint = $('#alarmHint');
  if (alarmHint) alarmHint.textContent = config.alarm.hint.replace('{seconds}', config.alarm.overlay_seconds);
  applyExperimental();
  applyTheme();
  applyViewState();
}

function importConfigText(text) {
  const next = normalizeConfig(parseYaml(text), DEFAULT_CFG);
  config = next;
  configSource = '导入的 config.yaml';
  saveConfig();
  applyConfig();
  renderBoard();
  updateClock();
  toast('config.yaml 已导入');
}

async function handleConfigFile(file) {
  if (!file) return;
  try {
    const text = await readFileText(file);
    importConfigText(text);
  } catch (e) {
    toast('导入失败：' + e.message);
  }
}

function exportConfigFile() {
  const header = '# 晚自习作业板 · 导出配置\n# 修改后：设置 → 导入 config.yaml\n\n';
  download('config.yaml', header + toYaml(config) + '\n', 'text/yaml');
  toast('config.yaml 已导出');
}

async function handleBackupFile(file) {
  if (!file) return;
  try {
    const text = await readFileText(file);
    const data = parseJsonLoose(text);
    const arr = dayItemsFromPayload(data);
    if (!arr.length) throw new Error('备份文件里没有作业数据');
    const clean = sanitizeItems(arr);
    const ids = new Set(items.map(item => item.id));
    let added = 0;
    clean.forEach(item => {
      if (!ids.has(item.id)) { items.push(item); ids.add(item.id); added++; }
    });
    saveItems();
    renderBoard();
    toast(added ? `已合并 ${added} 项作业` : '没有需要合并的新作业');
  } catch (e) {
    toast('恢复失败：' + e.message);
  }
}

function exportBackup() {
  download(
    `作业备份-${today}.json`,
    JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), items }, null, 2),
    'application/json'
  );
  toast('作业备份已导出');
}

/* ============================================================
 * 弹层 / 提示
 * ============================================================ */
function showModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  lastFocused = document.activeElement;
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (id === 'settingsModal') { settingsSuperAuthed = false; securityPageAuthed = false; }
  if (id === 'addModal' || id === 'editModal') stopPreviewAudio();
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (!document.querySelector('.modal-backdrop.is-open') && lastFocused && document.contains(lastFocused)) {
      try { lastFocused.focus(); } catch (e) { /* ignore */ }
    }
  }, 60);
}

function toast(message, options = {}) {
  const box = $('#toast');
  const actionBtn = $('#toastAction');
  clearTimeout(toastTimer);
  $('#toastMsg').textContent = message;
  if (options.action) {
    actionBtn.hidden = false;
    actionBtn.textContent = options.actionLabel || '撤销';
    actionBtn.onclick = () => {
      clearTimeout(toastTimer);
      box.classList.remove('is-on');
      options.action();
    };
  } else {
    actionBtn.hidden = true;
    actionBtn.onclick = null;
  }
  box.classList.add('is-on');
  toastTimer = setTimeout(() => box.classList.remove('is-on'), options.duration || 3600);
}

/* ============================================================
 * 通知系统 / 定时提醒 / 定时答案 / 到时自动已收
 * ============================================================ */
function publishNotice(options = {}) {
  const stack = $('#noticeStack');
  if (!stack) return null;
  const key = options.key ? String(options.key) : uid();
  if (activeNotices.has(key)) return activeNotices.get(key);
  while (activeNotices.size >= 4) {
    const first = activeNotices.keys().next().value;
    dismissNotice(first, true);
  }
  const el = document.createElement('div');
  el.className = 'notice';
  el.dataset.key = key;
  const body = document.createElement('div');
  body.className = 'notice-body';
  const kickerEl = document.createElement('div');
  kickerEl.className = 'notice-kicker';
  kickerEl.textContent = options.kicker || 'NOTICE · 通知';
  body.appendChild(kickerEl);
  const textEl = document.createElement('div');
  textEl.className = 'notice-text';
  textEl.textContent = String(options.text || '');
  if (!textEl.textContent) textEl.hidden = true;
  body.appendChild(textEl);
  const countEl = document.createElement('div');
  countEl.className = 'notice-count';
  countEl.hidden = true;
  body.appendChild(countEl);
  if (options.image) {
    const img = document.createElement('img');
    img.className = 'notice-image';
    img.alt = '答案图片';
    img.src = options.image;
    body.appendChild(img);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'notice-close';
  close.setAttribute('aria-label', '关闭通知');
  close.textContent = '×';
  close.addEventListener('click', () => dismissNotice(key));
  el.appendChild(body);
  el.appendChild(close);
  stack.appendChild(el);
  const entry = {
    key, el, countEl,
    startedAt: nowMs(),
    countdownTo: Number.isFinite(options.countdownTo) ? options.countdownTo : null,
    duration: Number.isFinite(options.duration) ? Math.max(1, options.duration) : (config.notices.default_seconds || 10),
    timedOutAt: 0,
    dismissing: false
  };
  activeNotices.set(key, entry);
  requestAnimationFrame(() => el.classList.add('is-on'));
  updateNotices();
  return entry;
}

function removeNoticeElement(entry) {
  if (!entry || entry.dismissing) return;
  entry.dismissing = true;
  entry.el.classList.remove('is-on');
  entry.el.classList.add('is-leaving');
  const key = entry.key;
  setTimeout(() => {
    entry.el.remove();
    if (activeNotices.get(key) === entry) activeNotices.delete(key);
  }, 340);
}

function dismissNotice(key, immediate = false) {
  const entry = activeNotices.get(key);
  if (!entry) return;
  if (immediate) {
    entry.el.remove();
    activeNotices.delete(key);
    return;
  }
  removeNoticeElement(entry);
}

function updateNotices() {
  const now = nowMs();
  for (const entry of [...activeNotices.values()]) {
    if (entry.dismissing) continue;
    if (entry.countdownTo != null) {
      const diff = entry.countdownTo - now;
      entry.countEl.hidden = false;
      entry.countEl.textContent = diff > 0 ? `倒计时 ${fmtDur(diff)}` : '时间到';
      if (diff <= 0 && !entry.timedOutAt) entry.timedOutAt = now;
      if (entry.timedOutAt && now - entry.timedOutAt >= entry.duration * 1000) removeNoticeElement(entry);
    } else if (now - entry.startedAt >= entry.duration * 1000) {
      removeNoticeElement(entry);
    }
  }
}

function openNoticeModal() {
  const text = $('#noticeText');
  if (text) text.value = '';
  const count = $('#noticeCountdown');
  if (count) count.value = '0';
  const duration = $('#noticeDuration');
  if (duration) duration.value = String(config.notices.default_seconds || 10);
  showModal('noticeModal');
  setTimeout(() => { if (text) text.focus(); }, 80);
}

function publishManualNotice() {
  const text = ($('#noticeText').value || '').trim();
  if (!text) { toast('请先填写通知内容'); return; }
  const minutes = Math.max(0, Number($('#noticeCountdown').value) || 0);
  const duration = Math.max(3, Number($('#noticeDuration').value) || config.notices.default_seconds || 10);
  publishNotice({
    kicker: 'NOTICE · 通知',
    text,
    countdownTo: minutes > 0 ? nowMs() + minutes * 60000 : null,
    duration
  });
  closeModal('noticeModal');
  toast('通知已发布');
}

function checkScheduledNotices() {
  if (!config || !config.notices) return;
  const now = nowMs();
  const date = nowDate();
  const dayKey = todayKey(date);
  if (dayKey !== noticeDayKey) {
    noticeDayKey = dayKey;
    firedScheduleKeys.clear();
    autoWarned.clear();
    autoRetry.clear();
  }
  for (const item of config.notices.reminders || []) {
    if (!item || !item.enabled || !isTime(item.time)) continue;
    const target = timestampForMinutes(toMin(item.time));
    const key = `rem:${dayKey}:${item.id}:${item.time}`;
    if (firedScheduleKeys.has(key)) continue;
    const startAt = item.countdown ? target - Math.max(0, item.lead || 0) * 60000 : target;
    if (now < startAt) continue;
    if (now > target + 30 * 60000) { firedScheduleKeys.add(key); continue; }
    firedScheduleKeys.add(key);
    const text = (item.text || `时间到了：${item.time}`).replace(/\{time\}/g, item.time);
    publishNotice({
      key,
      kicker: 'REMINDER · 定时提醒',
      text,
      countdownTo: item.countdown ? target : null,
      duration: config.notices.default_seconds || 10
    });
  }
  for (const item of config.notices.answers || []) {
    if (!item || !item.enabled || !isTime(item.time)) continue;
    const target = timestampForMinutes(toMin(item.time));
    const key = `ans:${dayKey}:${item.id}:${item.time}`;
    if (firedScheduleKeys.has(key)) continue;
    if (now < target) continue;
    if (now > target + 30 * 60000) { firedScheduleKeys.add(key); continue; }
    if (!item.text && !item.image) { firedScheduleKeys.add(key); continue; }
    firedScheduleKeys.add(key);
    publishNotice({
      key,
      kicker: 'ANSWER · 定时答案',
      text: item.text || '',
      image: item.image || '',
      duration: item.duration || 20
    });
  }
}

function checkAutoDone() {
  if (!config || !prefs.experimentalAutoDone) return;
  const now = nowMs();
  const nowD = nowDate();
  const dueItems = [];
  for (const item of todayItems()) {
    if (item.done || item.archived) continue;
    if (item.publishAt && item.publishAt > now) continue;
    if (noTimeKind(item.kind)) continue;
    if (item.kind === 'WE') continue;
    if (isWeekendDate(nowD)) {
      if (item.kind !== 'AM') continue;
    } else {
      if (item.kind === 'AM') continue;
      if (item.kind === 'BS' && !isReturnDayDate(nowD)) continue;
    }
    const info = dueInfo(item);
    if (!info || info.dueAt > now) continue;
    if (info.dueAt < autoDoneArmAt - 120000) continue;
    if (Number(item.autoDoneSkipAt) === info.dueAt) continue;
    dueItems.push(item);
  }
  if (!dueItems.length) return;
  const lines = [];
  for (const item of dueItems) {
    item.done = true;
    item.doneAt = now;
    lines.push(`收${item.subject} ${item.content}`);
  }
  saveItems();
  renderBoard();
  const shown = lines.slice(0, 8);
  if (lines.length > 8) shown.push(`…等 ${lines.length} 项`);
  publishNotice({
    kicker: 'AUTO · 到点自动已收',
    text: shown.join('\n'),
    duration: Math.max(6, Math.min(30, 4 + lines.length * 2))
  });
}

function askPassword(options = {}) {
  if (!securityActive() && !options.force) return Promise.resolve(true);
  if (passwordResolve) return Promise.resolve(false);
  const adminOnly = !!options.adminOnly;
  const subject = options.subject || '';
  $('#passwordTitle').textContent = options.title || '请输入密码';
  $('#passwordText').textContent = options.message
    || (adminOnly ? '此操作需要超级管理员密码。' : `请输入「${subject}」的密码，或超级管理员密码。`);
  $('#passwordError').textContent = '';
  $('#passwordInput').value = '';
  $('#passwordSubmit').disabled = false;
  $('#passwordCancel').disabled = false;
  setTimeout(() => $('#passwordInput').focus(), 80);
  return new Promise(resolve => { passwordResolve = resolve; showModal('passwordModal'); });
}

async function settlePassword(value) {
  const resolve = passwordResolve;
  if (!resolve) return;
  if (value === true) {
    passwordResolve = null;
    closeModal('passwordModal');
    resolve(true);
    return;
  }
  passwordResolve = null;
  closeModal('passwordModal');
  resolve(false);
}

async function attemptPassword() {
  if (!passwordResolve || $('#passwordSubmit').disabled) return;
  const value = $('#passwordInput').value;
  if (!value) { $('#passwordError').textContent = '请输入密码'; return; }
  $('#passwordSubmit').disabled = true;
  $('#passwordCancel').disabled = true;
  $('#passwordError').textContent = '校验中…';
  const mode = $('#passwordModal').dataset.mode || 'any';
  const subject = $('#passwordModal').dataset.subject || '';
  let ok = false;
  if (mode === 'admin') ok = await verifySuperPassword(value);
  else ok = await verifySubjectPassword(subject, value);
  if (ok) {
    await settlePassword(true);
  } else {
    $('#passwordError').textContent = '密码不正确';
    $('#passwordSubmit').disabled = false;
    $('#passwordCancel').disabled = false;
    $('#passwordInput').select();
  }
}

function requireSuper(title = '安全验证', message = '此操作需要超级管理员密码。') {
  if (!security.super) return Promise.resolve(true);
  $('#passwordModal').dataset.mode = 'admin';
  $('#passwordModal').dataset.subject = '';
  return askPassword({ title, message, adminOnly: true, force: true });
}

function requireSubjectPassword(subject, title = '安全验证') {
  if (!securityActive()) return Promise.resolve(true);
  $('#passwordModal').dataset.mode = 'subject';
  $('#passwordModal').dataset.subject = subject;
  return askPassword({
    title,
    message: `请输入「${subject}」的密码，或超级管理员密码。`
  });
}

function askIntegrity(title, status, hasBackup, detail = '') {
  $('#integrityTitle').textContent = title;
  const text = status === 'unsigned'
    ? '这个文件没有完整性签名，可能来自旧版本，也可能被修改过。'
    : '这个文件的完整性签名与内容不一致，检测到内容被修改。';
  $('#integrityText').textContent = text;
  $('#integrityDetail').textContent = detail;
  $('#integrityRestore').disabled = !hasBackup;
  $('#integrityRestore').title = hasBackup ? '用上次保存的原始文件覆盖当前内容' : '没有可用的原始文件';
  return new Promise(resolve => {
    integrityResolve = resolve;
    showModal('integrityModal');
  });
}

function settleIntegrity(choice) {
  const resolve = integrityResolve;
  integrityResolve = null;
  closeModal('integrityModal');
  if (resolve) resolve(choice);
}

function askConfirm(title, text, okText = '确定') {
  $('#confirmTitle').textContent = title;
  $('#confirmText').textContent = text;
  $('#confirmOk').textContent = okText;
  return new Promise(resolve => {
    confirmResolve = resolve;
    showModal('confirmModal');
  });
}

function settleConfirm(value) {
  const resolve = confirmResolve;
  confirmResolve = null;
  closeModal('confirmModal');
  if (resolve) resolve(value);
}

/* ============================================================
 * 分贝计
 * ============================================================ */
function paintMeter(value) {
  const threshold = config.alarm.threshold_db;
  const pct = clamp((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * 100, 0, 100);
  const fill = $('#soundBarFill');
  if (!fill) return;
  fill.style.setProperty('--level', pct.toFixed(2) + '%');
  fill.classList.toggle('is-hot', value >= threshold);
  fill.classList.toggle('is-mid', value >= threshold - 8 && value < threshold);
  const dbValue = $('#dbValue');
  dbValue.textContent = String(Math.round(value));
  dbValue.classList.toggle('is-hot', value >= threshold);
}

function idleMeter() {
  const fill = $('#soundBarFill');
  if (fill) fill.style.setProperty('--level', '0%');
  const dbValue = $('#dbValue');
  if (dbValue) {
    dbValue.textContent = '--';
    dbValue.classList.remove('is-hot');
  }
}

function updateMicUI() {
  const btn = $('#micBtn');
  if (!btn) return;
  btn.classList.toggle('is-live', micOn);
  btn.setAttribute('aria-pressed', micOn ? 'true' : 'false');
  btn.title = micOn ? '关闭分贝计' : '开启分贝计';
  btn.setAttribute('aria-label', btn.title);
}

function showMicError(message) {
  toast(message, { duration: 5200 });
}

function clearMicError() {
  /* 声音组件只保留紧凑控件，错误通过 toast 呈现 */
}

function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function getVoiceB64() {
  return (customVoice && customVoice.b64) ? customVoice.b64 : DEFAULT_VOICE_B64;
}

async function ensureVoiceBuffer() {
  if (!audioCtx) return false;
  const b64 = getVoiceB64();
  if (!b64) return false;
  if (audioBuffer && audioBufferKey === b64) return true;
  const response = await fetch('data:audio/mpeg;base64,' + b64);
  const arrayBuffer = await response.arrayBuffer();
  audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  audioBufferKey = b64;
  return true;
}

async function playQuietVoice() {
  try {
    const ctx = getAudioCtx();
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume();
      if (await ensureVoiceBuffer()) {
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
        return true;
      }
    }
  } catch (e) { /* fall through */ }

  try {
    const audio = new Audio('data:audio/mpeg;base64,' + getVoiceB64());
    audio.volume = 1;
    await audio.play();
    return true;
  } catch (e) { /* fall through */ }

  try {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(config.alarm.title);
      utter.lang = 'zh-CN';
      utter.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
      return true;
    }
  } catch (e) { /* fall through */ }

  try {
    const ctx = getAudioCtx();
    if (ctx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => { try { osc.stop(); } catch (e) {} }, 550);
      return true;
    }
  } catch (e) { /* ignore */ }
  return false;
}

function fireAlarm(db) {
  if (!config.alarm.enabled) return;
  const now = Date.now();
  if (now - lastAlarmAt < config.alarm.cooldown_seconds * 1000) return;
  const overlay = $('#alarmOverlay');
  if (overlay.classList.contains('is-open')) return;
  lastAlarmAt = now;
  aboveSince = 0;
  alarmCount++;
  $('#alarmDb').textContent = String(Math.round(db));
  $('#alarmThreshold').textContent = config.alarm.threshold_db;
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  clearTimeout(alarmTimer);
  alarmDeadline = Date.now() + config.alarm.overlay_seconds * 1000;
  updateAlarmCountdown();
  clearInterval(alarmCountdownTimer);
  alarmCountdownTimer = setInterval(updateAlarmCountdown, 200);
  alarmTimer = setTimeout(hideAlarm, config.alarm.overlay_seconds * 1000);
  playQuietVoice();
}

function updateAlarmCountdown() {
  const hint = $('#alarmHint');
  if (!hint) return;
  const seconds = Math.max(0, Math.ceil((alarmDeadline - Date.now()) / 1000));
  hint.textContent = config.alarm.hint.replace('{seconds}', String(seconds));
}

function hideAlarm() {
  clearTimeout(alarmTimer);
  clearInterval(alarmCountdownTimer);
  const overlay = $('#alarmOverlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

async function startMic() {
  if (micOn) return;
  clearMicError();
  if (DEMO) { startDemoMeter(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showMicError('当前浏览器不支持麦克风，请用 Edge 或 Chrome 打开');
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
  } catch (err) {
    let message = '无法开启麦克风：' + (err && err.message ? err.message : '未知错误');
    if (err && err.name === 'NotAllowedError') {
      message = '麦克风权限被拒绝，请点地址栏的麦克风图标允许后重试';
    } else if (err && err.name === 'NotFoundError') {
      message = '没有检测到麦克风，请检查设备连接';
    } else if (err && err.name === 'NotReadableError') {
      message = '麦克风被其他程序占用，请关闭后重试';
    }
    showMicError(message);
    return;
  }
  try {
    const ctx = getAudioCtx();
    if (ctx) {
      await ctx.resume();
      ensureVoiceBuffer().catch(() => {});
    }
    const source = ctx.createMediaStreamSource(micStream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.2;
    timeBuf = new Float32Array(analyser.fftSize);
    source.connect(analyser);

    micOn = true;
    hasFirstSample = false;
    dbSmoothed = 0;
    dbPeak = 0;
    peakAt = performance.now();
    aboveSince = 0;
    lastFrameAt = 0;
    lastPaintAt = 0;
    lastHistoryAt = 0;
    dbHistory = [];
    drawHistory();
    updateMicUI();
    micRaf = requestAnimationFrame(micLoop);
    toast('分贝计已开启');
  } catch (err) {
    if (micStream) micStream.getTracks().forEach(track => track.stop());
    micStream = null;
    analyser = null;
    showMicError('音频分析启动失败：' + (err.message || '未知错误'));
  }
}

function stopMic() {
  if (micRaf) cancelAnimationFrame(micRaf);
  micRaf = null;
  if (micStream) micStream.getTracks().forEach(track => track.stop());
  micStream = null;
  analyser = null;
  micOn = false;
  dbHistory = [];
  idleMeter();
  updateMicUI();
  drawHistory();
}

function micLoop(ts) {
  if (!micOn || !analyser) return;
  micRaf = requestAnimationFrame(micLoop);
  const now = ts || performance.now();
  const dt = lastFrameAt ? Math.min(0.1, Math.max(0.001, (now - lastFrameAt) / 1000)) : 0.016;
  lastFrameAt = now;

  analyser.getFloatTimeDomainData(timeBuf);
  let sum = 0;
  for (let i = 0; i < timeBuf.length; i++) sum += timeBuf[i] * timeBuf[i];
  const rms = Math.sqrt(sum / timeBuf.length);
  const dbfs = 20 * Math.log10(Math.max(rms, 1e-9));
  const raw = clamp(dbfs + config.alarm.calibration_offset, RANGE_MIN, RANGE_MAX);

  if (!hasFirstSample) { dbSmoothed = raw; hasFirstSample = true; }
  else {
    const k = raw > dbSmoothed ? 0.42 : 0.12;
    dbSmoothed += (raw - dbSmoothed) * k;
  }

  if (dbSmoothed > dbPeak) { dbPeak = dbSmoothed; peakAt = now; }
  if (now - peakAt > 3000 && dbPeak > RANGE_MIN) {
    dbPeak = Math.max(dbSmoothed, dbPeak - 0.35);
  }

  if (!listeningActive && config.alarm.enabled && dbSmoothed >= config.alarm.threshold_db) {
    if (!aboveSince) aboveSince = Date.now();
    if (Date.now() - aboveSince >= config.alarm.trigger_seconds * 1000 &&
        Date.now() - lastAlarmAt >= config.alarm.cooldown_seconds * 1000 &&
        !$('#alarmOverlay').classList.contains('is-open')) {
      fireAlarm(dbSmoothed);
    }
  } else {
    aboveSince = 0;
  }

  if (now - lastPaintAt > 75) {
    lastPaintAt = now;
    paintMeter(dbSmoothed);
  }
  if (now - lastHistoryAt >= 1000) {
    lastHistoryAt = now;
    dbHistory.push(dbSmoothed);
    if (dbHistory.length > 60) dbHistory.shift();
    drawHistory();
  }
}

function startDemoMeter() {
  micOn = true;
  hasFirstSample = true;
  dbSmoothed = 46;
  dbPeak = 51;
  peakAt = performance.now();
  dbHistory = Array.from({ length: 60 }, (_, i) => 45 + Math.sin(i / 5.7) * 4 + Math.random() * 2.5);
  updateMicUI();
  paintMeter(dbSmoothed);
  drawHistory();
  toast('演示模式：分贝计为模拟数据');
  micRaf = requestAnimationFrame(demoMeterLoop);
}

function demoMeterLoop(ts) {
  if (!micOn || !DEMO) return;
  micRaf = requestAnimationFrame(demoMeterLoop);
  demoPhase += 0.016;
  const value = 45 + Math.sin(demoPhase * 1.3) * 4 + Math.sin(demoPhase * 7.1) * 1.4 + Math.random() * 1.1;
  dbSmoothed = value;
  if (value > dbPeak) { dbPeak = value; peakAt = ts; }
  if (ts - peakAt > 3000) dbPeak = Math.max(value, dbPeak - 0.25);
  paintMeter(value);
  if (!lastHistoryAt || ts - lastHistoryAt >= 1000) {
    lastHistoryAt = ts;
    dbHistory.push(value);
    if (dbHistory.length > 60) dbHistory.shift();
    drawHistory();
  }
}

function drawHistory() {
  const canvas = $('#historyCanvas');
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 300;
  const height = canvas.clientHeight || 44;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (!dbHistory.length) {
    ctx.fillStyle = 'rgba(232,242,230,.20)';
    ctx.font = '10px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('开启分贝计后显示采样曲线', width / 2, height / 2 + 3);
    return;
  }

  const threshold = config ? config.alarm.threshold_db : 65;
  const thresholdY = height - clamp((threshold - RANGE_MIN) / (RANGE_MAX - RANGE_MIN), 0, 1) * height;
  ctx.strokeStyle = 'rgba(242,178,62,.30)';
  ctx.setLineDash([3, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, thresholdY + 0.5);
  ctx.lineTo(width, thresholdY + 0.5);
  ctx.stroke();
  ctx.setLineDash([]);
  const slots = 60;
  const gap = 2;
  const barW = Math.max(1, (width - gap * (slots - 1)) / slots);
  const start = slots - dbHistory.length;
  dbHistory.forEach((value, idx) => {
    const h = clamp((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * height, 1, height);
    let color = 'rgba(99,210,155,.50)';
    if (value >= threshold) color = 'rgba(255,91,77,.82)';
    else if (value >= threshold - 8) color = 'rgba(242,178,62,.70)';
    ctx.fillStyle = color;
    const x = (start + idx) * (barW + gap);
    ctx.fillRect(x, height - h, barW, h);
  });
}

/* ============================================================
 * 事件绑定 / 启动
 * ============================================================ */
function bindEvents() {
  $('#dataBtn').addEventListener('click', openDataModal);
  $('#bannerConnect').addEventListener('click', openDataModal);
  $('#dataSaveAsBtn').addEventListener('click', connectDataFolder);
  $('#dataSaveNowBtn').addEventListener('click', () => saveNow(true));
  $('#dataDisconnectBtn').addEventListener('click', disconnectDataFolder);
  $('#dataExportBtn').addEventListener('click', exportDataJson);
  $('#dataImportBtn').addEventListener('click', () => $('#dataFileInput').click());
  $('#dataFileInput').addEventListener('change', event => {
    handleDataImport(event.target.files && event.target.files[0]);
    event.target.value = '';
  });

  $('#addBtn').addEventListener('click', () => openAdd());
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#fsBtn').addEventListener('click', toggleFullscreen);
  const seewoBoardBtn = $('#seewoBoardBtn');
  if (seewoBoardBtn) seewoBoardBtn.addEventListener('click', () => openSeewoApp('board'));
  const seewoCamBtn = $('#seewoCamBtn');
  if (seewoCamBtn) seewoCamBtn.addEventListener('click', () => openSeewoApp('visualizer'));

  $$('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
  });

  $$('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', event => {
      if (event.target !== backdrop) return;
      if (backdrop.id === 'confirmModal') settleConfirm(false);
      else closeModal(backdrop.id);
    });
  });

  $('#confirmOk').addEventListener('click', () => settleConfirm(true));
  $('#confirmCancel').addEventListener('click', () => settleConfirm(false));

  $('#groups').addEventListener('toggle', event => {
    if (event.target.classList && event.target.classList.contains('done-block')) ui.doneOpen = event.target.open;
  }, true);

  $('#groups').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-add')) { openAdd(); return; }
    const groupAction = button.getAttribute('data-group-act');
    if (groupAction) return;
    const itemAction = button.getAttribute('data-item-act');
    if (itemAction === 'undo') { undoItemDone(button.getAttribute('data-id')); return; }
    const action = button.getAttribute('data-act');
    if (!action) return;
    const row = button.closest('.hw');
    if (!row) return;
    const item = items.find(x => x.id === row.getAttribute('data-id'));
    if (!item) return;
    if (action === 'up') moveItem(item, -1);
    else if (action === 'down') moveItem(item, 1);
    else if (action === 'edit') openAdd(item);
    else if (action === 'del') archiveItem(item);
    else if (action === 'done') markItemDone(item.id);
    else if (action === 'undo-done') undoItemDone(item.id);
    else if (action === 'audio') startListening(item);
  });

  $('#kindChips').addEventListener('click', event => {
    const chip = event.target.closest('[data-kind]');
    if (!chip) return;
    const value = chip.getAttribute('data-kind');
    const previousKind = ui.kind;
    ui.kind = value || null;
    if (ui.kind === 'AM') {
      ui.rows.forEach(row => { if (!row.customTime) row.customTime = config.special.AM.default_time || '08:30'; });
    } else if (previousKind === 'AM') {
      ui.rows.forEach(row => { row.customTime = ''; });
    }
    renderKindChips();
    renderHwRows();
    renderSuggestions();
    updateBatchSummary();
  });

  $('#subjectChips').addEventListener('click', event => {
    const chip = event.target.closest('[data-subject]');
    if (!chip) return;
    const subject = chip.getAttribute('data-subject');
    if (subject === ui.subject) return;
    ui.subject = subject;
    if (!subjectAudio(subject)) ui.rows.forEach(row => { row.audio = null; });
    const best = bestSessionFor(subject);
    const fallback = autoSessionName();
    ui.rows.forEach(row => {
      if (!row.sessionTouched) {
        row.session = best ? best.session : fallback;
        row.customTime = '';
        row.advance = best ? best.advance : config.evening.default_advance_minutes;
      }
    });
    renderSubjectChips();
    renderHwRows();
    renderSuggestions();
    updatePrefHint();
  });

  $('#hwRows').addEventListener('focusin', event => {
    const rowEl = event.target.closest('.hw-row');
    if (!rowEl) return;
    ui.activeRow = Number(rowEl.getAttribute('data-row'));
    renderSuggestions();
    if (event.target.classList.contains('row-content')) updateRowGhost(event.target);
  });
  $('#hwRows').addEventListener('focusout', event => {
    if (event.target.classList.contains('row-content')) {
      const ghost = event.target.closest('.row-input-wrap')?.querySelector('.row-ghost');
      if (ghost) { ghost.hidden = true; ghost.innerHTML = ''; }
    }
  });
  $('#hwRows').addEventListener('keydown', event => {
    const input = event.target;
    if (!input || !input.classList || !input.classList.contains('row-content')) return;
    if (event.key === 'Tab' || (event.key === 'ArrowRight' && input.selectionStart === input.value.length && input.selectionEnd === input.value.length)) {
      if (acceptCompletion(input)) event.preventDefault();
    }
  });

  $('#hwRows').addEventListener('input', event => {
    const rowEl = event.target.closest('.hw-row');
    if (!rowEl) return;
    const index = Number(rowEl.getAttribute('data-row'));
    const row = ui.rows[index];
    if (!row) return;
    if (event.target.classList.contains('row-content')) {
      row.content = event.target.value;
      ui.activeRow = index;
      updateRowDue(index);
      updateBatchSummary();
      renderSuggestions();
      updateRowGhost(event.target);
    } else if (event.target.classList.contains('row-advance-input')) {
      const session = config.evening.sessions.find(s => s.name === row.session);
      const maxAdvance = row.session && isLastSession(row.session) && session
        ? Math.max(0, toMin(session.end) - toMin(session.start) - 1)
        : 120;
      row.advance = Math.round(clamp(Number(event.target.value) || 0, 0, maxAdvance));
      event.target.value = String(row.advance);
      updateRowDue(index);
    } else if (event.target.classList.contains('row-other-input') || event.target.classList.contains('row-am-time')) {
      row.customTime = event.target.value;
      updateRowDue(index);
    }
    if (event.target.classList.contains('row-content')) {
      event.target.classList.toggle('is-banned', blacklistedWords(event.target.value).length > 0);
    }
  });

  $('#hwRows').addEventListener('change', event => {
    const select = event.target.closest('.row-session');
    if (!select) return;
    const rowEl = select.closest('.hw-row');
    const index = Number(rowEl.getAttribute('data-row'));
    const row = ui.rows[index];
    if (!row) return;
    const value = select.value;
    row.sessionTouched = true;
    if (value === '__other__') {
      row.session = null;
      row.customTime = row.customTime || defaultOtherTime();
    } else if (value === '__none__') {
      row.session = null;
      row.customTime = '';
    } else {
      row.session = value;
      row.customTime = '';
      if (isLastSession(value)) {
        row.advance = Math.round(clamp(Number(row.advance) || config.evening.default_advance_minutes, 0, 120));
      }
    }
    const advanceLabel = rowEl.querySelector('.row-advance');
    if (advanceLabel) advanceLabel.hidden = !(row.session && isLastSession(row.session));
    const advanceInput = rowEl.querySelector('.row-advance-input');
    if (advanceInput) advanceInput.value = String(row.advance);
    const otherLabel = rowEl.querySelector('.row-other');
    if (otherLabel) otherLabel.hidden = !row.customTime;
    const otherInput = rowEl.querySelector('.row-other-input');
    if (otherInput) otherInput.value = row.customTime || defaultOtherTime();
    updateRowDue(index);
    updateBatchSummary();
  });

  $('#hwRows').addEventListener('click', event => {
    const pick = event.target.closest('[data-audio-pick]');
    if (pick) {
      ui.audioRow = Number(pick.getAttribute('data-audio-pick'));
      $('#audioFileInput').click();
      return;
    }
    const removeAudio = event.target.closest('[data-audio-remove]');
    if (removeAudio) {
      const row = ui.rows[Number(removeAudio.getAttribute('data-audio-remove'))];
      if (row) {
        row.audio = null;
        renderHwRows();
      }
      return;
    }
    const preview = event.target.closest('[data-audio-preview]');
    if (preview) {
      togglePreviewAudio(Number(preview.getAttribute('data-audio-preview')));
      return;
    }
    const button = event.target.closest('[data-row-remove]');
    if (!button) return;
    removeHomeworkRow(Number(button.getAttribute('data-row-remove')));
  });

  $('#addRowBtn').addEventListener('click', addHomeworkRow);

  $('#audioFileInput').addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || ui.audioRow === null) return;
    if (file.size > 30 * 1024 * 1024) { toast('听力音频请小于 30MB'); return; }
    const row = ui.rows[ui.audioRow];
    if (!row) return;
    const ext = audioExtension(file.name);
    const key = 'listen_' + uid() + '.' + ext;
    audioBlobs.set(key, file);
    try { audioUrls.set(key, URL.createObjectURL(file)); } catch (e) { /* ignore */ }
    row.audio = { name: file.name, file: key, autoPlay: '' };
    renderHwRows(ui.audioRow);
    syncPreviewButtons();
    toast('已加入听力音频，可设置自动播放时间');
  });

  $('#hwRows').addEventListener('change', event => {
    if (!event.target.classList.contains('row-audio-auto')) return;
    const rowEl = event.target.closest('.hw-row');
    const row = ui.rows[Number(rowEl.getAttribute('data-row'))];
    if (row && row.audio) {
      row.audio.autoPlay = event.target.value || '';
    }
  });

  const rateSelect = $('#listenRate');
  if (rateSelect) {
    rateSelect.addEventListener('change', () => {
      const audio = $('#listenAudio');
      if (audio) audio.playbackRate = Number(rateSelect.value) || 1;
    });
  }
  const volumeInput = $('#listenVolume');
  if (volumeInput) {
    volumeInput.addEventListener('input', () => {
      const audio = $('#listenAudio');
      if (audio) audio.volume = Number(volumeInput.value) / 100;
      const label = $('#listenVolumeVal');
      if (label) label.textContent = volumeInput.value + '%';
    });
  }
  const spectrumSlider = $('#spectrumOpacity');
  if (spectrumSlider) {
    applySpectrumOpacity(spectrumSlider.value);
    spectrumSlider.addEventListener('input', () => applySpectrumOpacity(spectrumSlider.value));
  }

  const listenSeek = $('#listenSeek');
  if (listenSeek) {
    const applySeek = () => {
      const audio = $('#listenAudio');
      const duration = audio ? audio.duration : NaN;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const pct = clamp(Number(listenSeek.value) / 1000, 0, 1);
      const target = pct * duration;
      listenSeekHoldUntil = performance.now() + 300;
      try { audio.currentTime = target; } catch (e) { /* metadata not ready */ }
      listenSeek.style.setProperty('--seek', (pct * 100) + '%');
      $('#listenTime').textContent = `${fmtClock(target)} / ${fmtClock(duration)}`;
    };
    const releaseSeek = () => {
      if (!listenSeeking) return;
      listenSeeking = false;
      listenSeekHoldUntil = performance.now() + 300;
      setTimeout(() => {
        if (listeningActive && !listenSeeking) syncListenProgress();
      }, 330);
    };
    listenSeek.addEventListener('pointerdown', () => {
      listenSeeking = true;
      listenSeekHoldUntil = Infinity;
    });
    listenSeek.addEventListener('input', () => {
      listenSeeking = true;
      listenSeekHoldUntil = Infinity;
      applySeek();
    });
    listenSeek.addEventListener('change', () => { applySeek(); releaseSeek(); });
    listenSeek.addEventListener('pointerup', releaseSeek);
    window.addEventListener('pointerup', releaseSeek);
    listenSeek.addEventListener('keyup', releaseSeek);
    listenSeek.addEventListener('blur', releaseSeek);
  }
  $('#moreBtn').addEventListener('click', event => {
    event.stopPropagation();
    if (moreHold.suppressClick) { moreHold.suppressClick = false; return; }
    toggleMoreMenu();
  });
  $('#moreBtn').addEventListener('pointerdown', startMoreHold);
  $('#moreBtn').addEventListener('pointerup', endMoreHold);
  $('#moreBtn').addEventListener('pointercancel', endMoreHold);
  $('#moreBtn').addEventListener('contextmenu', event => { if (prefs.experimentalShutdown) event.preventDefault(); });
  window.addEventListener('pointerup', endMoreHold);
  $('#hideCursorBtn').addEventListener('click', () => {
    prefs.hideCursor = !prefs.hideCursor;
    savePrefs();
    applyViewState();
    toast(prefs.hideCursor ? '鼠标已隐藏；按 Esc 或打开更多菜单恢复' : '鼠标已恢复');
  });
  document.addEventListener('change', event => {
    if (event.target && event.target.classList && event.target.classList.contains('switch')) {
      syncSwitchStates();
    }
  });
  $('#setExperimentalGlass').addEventListener('change', event => {
    prefs.experimentalGlass = !!event.target.checked;
    savePrefs();
    applyExperimental();
    applyTheme();
    renderBoard();
    toast(prefs.experimentalGlass ? 'Liquid Glass 实验性界面已开启' : '已恢复标准界面');
  });
  $('#setExperimentalShutdown').addEventListener('change', event => {
    prefs.experimentalShutdown = !!event.target.checked;
    if (!prefs.experimentalShutdown) {
      moreHold.active = false;
      clearInterval(moreHold.timer);
      resetMoreHoldVisual();
    }
    savePrefs();
    syncSwitchStates();
    toast(prefs.experimentalShutdown ? '长按关机手势已开启' : '长按关机手势已关闭');
  });
  $('#setExperimentalMoreAnim').addEventListener('change', event => {
    prefs.experimentalMoreAnimations = !!event.target.checked;
    savePrefs();
    applyViewState();
    syncSwitchStates();
    renderBoard();
    toast(prefs.experimentalMoreAnimations ? '更多动画效果已开启' : '已关闭更多动画效果');
  });
  $('#setExperimentalReduceAnim').addEventListener('change', event => {
    prefs.experimentalReduceAnimations = !!event.target.checked;
    savePrefs();
    applyViewState();
    syncSwitchStates();
    toast(prefs.experimentalReduceAnimations ? '已减弱动画效果' : '已恢复默认动画');
  });
  $('#setExperimentalNoContext').addEventListener('change', event => {
    prefs.experimentalNoContextMenu = !!event.target.checked;
    savePrefs();
    syncSwitchStates();
    toast(prefs.experimentalNoContextMenu ? '已禁用右键菜单' : '已恢复右键菜单');
  });
  $('#setExperimentalAutoDone').addEventListener('change', event => {
    prefs.experimentalAutoDone = !!event.target.checked;
    if (prefs.experimentalAutoDone) autoDoneArmAt = nowMs();
    savePrefs();
    syncSwitchStates();
    toast(prefs.experimentalAutoDone ? '到点自动标记已收已开启' : '到点自动标记已收已关闭');
  });
  $('#setExperimentalDynamicFont').addEventListener('change', event => {
    prefs.experimentalDynamicFont = !!event.target.checked;
    savePrefs();
    applyViewState();
    syncSwitchStates();
    renderBoard();
    toast(prefs.experimentalDynamicFont ? '按学科分类动态字号已开启' : '已使用固定字号');
  });
  $('#setExperimentalHighContrast').addEventListener('change', event => {
    prefs.experimentalHighContrast = !!event.target.checked;
    savePrefs();
    applyViewState();
    syncSwitchStates();
    toast(prefs.experimentalHighContrast ? '高对比度界面已开启' : '已恢复标准对比度');
  });
  $('#notifyOpenBtn').addEventListener('click', () => { closeMoreMenu(); openNoticeModal(); });
  $('#settingsNotifyBtn').addEventListener('click', openNoticeModal);
  $('#publishNoticeBtn').addEventListener('click', publishManualNotice);
  $('#addReminderBtn').addEventListener('click', addReminderRow);
  $('#addAnswerBtn').addEventListener('click', addAnswerRow);
  $('#reminderEditor').addEventListener('click', event => {
    const del = event.target.closest('[data-rem-del]');
    if (!del) return;
    const row = del.closest('.schedule-row');
    if (row) row.remove();
    scheduleSettingsAutosave();
  });
  $('#answerEditor').addEventListener('click', event => {
    const del = event.target.closest('[data-ans-del]');
    if (del) {
      const row = del.closest('.schedule-row');
      if (row) {
        answerImageDrafts.delete(row.getAttribute('data-ans-id'));
        row.remove();
      }
      scheduleSettingsAutosave();
      return;
    }
    const pick = event.target.closest('[data-ans-pick]');
    if (pick) {
      answerPickRowId = pick.getAttribute('data-ans-pick') || '';
      $('#answerFileInput').click();
    }
  });
  $('#answerFileInput').addEventListener('change', async event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || !answerPickRowId) return;
    try {
      const dataUrl = await compressAnswerImage(file);
      answerImageDrafts.set(answerPickRowId, dataUrl);
      const row = document.querySelector(`#answerEditor .schedule-row[data-ans-id="${CSS.escape(answerPickRowId)}"]`);
      if (row) {
        const thumb = row.querySelector('.ans-thumb');
        if (thumb) { thumb.src = dataUrl; thumb.hidden = false; }
      }
      saveSettingsInternal(false, true);
      toast('答案图片已加入');
    } catch (e) {
      toast('图片处理失败：' + (e.message || '未知错误'), { duration: 5200 });
    }
    answerPickRowId = '';
  });
  $('#classIslandPickBtn').addEventListener('click', async () => {
    if (typeof window.showDirectoryPicker === 'function') {
      try {
        const handle = await window.showDirectoryPicker();
        const files = await collectClassIslandFiles(handle);
        await importClassIslandFolder(files, { directoryHandle: handle, folderName: handle.name });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        // 某些环境（file:// 或旧版 Edge）不允许目录句柄时，退回 input 选择。
      }
    }
    $('#classIslandDirInput').click();
  });
  $('#classIslandDirInput').addEventListener('change', event => {
    const files = event.target.files;
    importClassIslandFolder(files).catch(() => {});
    event.target.value = '';
  });
  $('#subjectViewBtn').addEventListener('click', () => {
    prefs.subjectView = !prefs.subjectView;
    savePrefs();
    applyViewState();
    renderBoard();
    toast(prefs.subjectView ? '已切换为按学科分类视图' : '已恢复按收交时间视图');
  });
  $$('.theme-option').forEach(btn => {
    btn.addEventListener('click', () => {
      prefs.themeMode = btn.getAttribute('data-theme') || 'dark';
      savePrefs();
      applyTheme();
      toast('外观：' + btn.textContent);
    });
  });
  document.addEventListener('pointermove', event => {
    if (!prefs.experimentalGlass) return;
    if (pointerSpotlightQueued) { pointerSpotlightEvent = event; return; }
    pointerSpotlightQueued = true;
    pointerSpotlightEvent = event;
    requestAnimationFrame(() => {
      pointerSpotlightQueued = false;
      const ev = pointerSpotlightEvent;
      pointerSpotlightEvent = null;
      if (!ev) return;
      const target = ev.target;
      if (!target || !target.closest) return;
      const surface = target.closest('.group,.special-card,.done-block,.subject-column,.modal,.sound-dock,.more-menu,.storage-banner');
      if (!surface) return;
      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      surface.style.setProperty('--gx', (((ev.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
      surface.style.setProperty('--gy', (((ev.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
    });
  }, { passive: true });
  document.addEventListener('contextmenu', event => {
    if (!prefs.experimentalNoContextMenu) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input,textarea,[contenteditable="true"]')) return;
    event.preventDefault();
  });
  document.addEventListener('click', event => {
    const menu = $('#moreMenu');
    if (!menu || !menu.classList.contains('is-open')) return;
    if (event.target.closest('#moreMenu') || event.target.closest('#moreBtn')) return;
    closeMoreMenu();
  });
  if (window.matchMedia) {
    const themeMedia = window.matchMedia('(prefers-color-scheme: light)');
    const handleThemeChange = () => { if (prefs.themeMode === 'system') applyTheme(); };
    if (themeMedia.addEventListener) themeMedia.addEventListener('change', handleThemeChange);
    else if (themeMedia.addListener) themeMedia.addListener(handleThemeChange);
  }
  $('#listenStopBtn').addEventListener('click', stopListening);
  $('#listenToggleBtn').addEventListener('click', () => {
    const audio = $('#listenAudio');
    if (!audio) return;
    if (audio.paused) {
      if (Number.isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05) {
        try { audio.currentTime = 0; } catch (e) { /* ignore */ }
      }
      const ctx = getAudioCtx();
      if (ctx) ctx.resume().catch(() => {});
      audio.play().catch(() => toast('无法播放这个音频'));
    } else {
      audio.pause();
    }
  });
  const listenAudio = $('#listenAudio');
  if (listenAudio) {
    listenAudio.addEventListener('play', () => {
      updateListenButton();
      if (listeningActive && !listenRaf) drawSpectrum();
    });
    listenAudio.addEventListener('pause', updateListenButton);
    listenAudio.addEventListener('loadedmetadata', updateListenButton);
    listenAudio.addEventListener('timeupdate', updateListenButton);
    listenAudio.addEventListener('durationchange', updateListenButton);
    listenAudio.addEventListener('loadedmetadata', syncListenProgress);
    listenAudio.addEventListener('ended', () => {
      updateListenButton();
      syncListenProgress();
      setTimeout(() => {
        const currentAudio = $('#listenAudio');
        if (listeningActive && currentAudio && currentAudio.ended) stopListening();
      }, 350);
    });
  }

  $('#suggestChips').addEventListener('click', event => {
    const chip = event.target.closest('[data-suggest]');
    if (!chip) return;
    const text = chip.getAttribute('data-suggest');
    const row = ui.rows[ui.activeRow] || ui.rows[0];
    if (!row) return;
    const current = row.content.trim();
    let next = text;
    if (current && current !== text) {
      next = current.includes(text) ? current : current + ';' + text;
    }
    row.content = next.slice(0, 90);
    const input = document.querySelector(`#hwRows .hw-row[data-row="${ui.activeRow}"] .row-content`);
    if (input) {
      input.value = row.content;
      input.focus();
      try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) { /* ignore */ }
      updateRowGhost(input);
    }
    updateRowDue(ui.activeRow);
    updateBatchSummary();
    renderSuggestions();
  });

  $('#submitHwBtn').addEventListener('click', submitHomework);
  $('#publishClear').addEventListener('click', () => { $('#publishTime').value = ''; });
  $('#deleteHwBtn').addEventListener('click', () => {
    if (!ui.editing) return;
    archiveItem(ui.editing, true);
  });

  $$('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => switchSettingsTab(tab.getAttribute('data-tab')));
  });

  $('#addSessionBtn').addEventListener('click', addSessionRow);
  $('#sessionEditor').addEventListener('click', event => {
    const button = event.target.closest('.row-del');
    if (!button) return;
    const rows = $$('#sessionEditor .session-row');
    if (rows.length <= 1) { toast('至少保留一节晚自习'); return; }
    const row = button.closest('.session-row');
    if (row) row.remove();
    updateSessionDeleteButtons();
  });
  const openExternalUrl = url => {
    if (HW_BRIDGE && HW_BRIDGE.openExternal) {
      HW_BRIDGE.openExternal(url).catch(() => {});
    } else {
      window.open(url, '_blank', 'noopener');
    }
  };
  $$('a[data-external]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openExternalUrl(link.getAttribute('href'));
    });
  });
  const openGithubBtn = $('#openGithubBtn');
  if (openGithubBtn) openGithubBtn.addEventListener('click', () => openExternalUrl('https://github.com/MomoLawson/homework-board'));
  const openLicenseBtn = $('#openLicenseBtn');
  if (openLicenseBtn) openLicenseBtn.addEventListener('click', () => openExternalUrl('https://github.com/MomoLawson/homework-board/blob/main/LICENSE'));
  $('#saveSettingsBtn').addEventListener('click', saveSettings);
  $('#saveSuperBtn').addEventListener('click', setSuperPassword);
  $('#toggleSecurityBtn').addEventListener('click', toggleSecurity);
  $('#securityPolicies').addEventListener('change', async event => {
    const input = event.target.closest('[data-policy]');
    if (!input) return;
    if (!settingsSuperAuthed && !securityPageAuthed) {
      const ok = await requireSuper('修改密码策略', '修改密码策略需要超级管理员密码。');
      if (!ok) { renderSecuritySettings(); return; }
      securityPageAuthed = true;
    }
    security.policies[input.getAttribute('data-policy')] = input.checked;
    await saveSecurity();
    toast(input.checked ? '该项已开启密码' : '该项已关闭密码');
  });
  $('#subjectSecurityList').addEventListener('click', event => {
    const add = event.target.closest('[data-add-password]');
    if (add) { addSubjectPassword(add.getAttribute('data-add-password')); return; }
    const del = event.target.closest('[data-delete-password]');
    if (del) { deleteSubjectPassword(del.getAttribute('data-subject'), del.getAttribute('data-delete-password')); }
  });
  $('#settingsModal').addEventListener('input', scheduleSettingsAutosave);
  $('#settingsModal').addEventListener('change', scheduleSettingsAutosave);
  $('#archiveList').addEventListener('click', event => {
    const button = event.target.closest('[data-restore-id]');
    if (!button) return;
    const item = items.find(x => x.id === button.getAttribute('data-restore-id'));
    if (item) restoreArchived(item);
  });

  $('#importConfigBtn').addEventListener('click', () => $('#configFileInput').click());
  $('#exportConfigBtn').addEventListener('click', exportConfigFile);
  $('#exportBackupBtn').addEventListener('click', exportBackup);
  $('#importBackupBtn').addEventListener('click', () => $('#backupFileInput').click());
  $('#configFileInput').addEventListener('change', event => {
    handleConfigFile(event.target.files && event.target.files[0]);
    event.target.value = '';
  });
  $('#backupFileInput').addEventListener('change', event => {
    handleBackupFile(event.target.files && event.target.files[0]);
    event.target.value = '';
  });

  $('#voiceTestBtn').addEventListener('click', async () => {
    const ok = await playQuietVoice();
    if (!ok) toast('试听失败，请检查浏览器音频权限');
  });
  $('#voiceUploadBtn').addEventListener('click', () => $('#voiceFileInput').click());
  $('#voiceResetBtn').addEventListener('click', () => {
    customVoice = null;
    audioBuffer = null;
    audioBufferKey = '';
    $('#voiceName').textContent = '提醒语音：内置「' + config.alarm.title + '」';
    markDirty();
    toast('已恢复内置提醒语音');
  });
  $('#voiceFileInput').addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { toast('语音文件请小于 1.5MB'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const b64 = result.split(',')[1];
      if (!b64) { toast('无法读取这个音频文件'); return; }
      customVoice = { b64, name: file.name };
      audioBuffer = null;
      audioBufferKey = '';
      $('#voiceName').textContent = '提醒语音：自定义 · ' + file.name;
      markDirty();
      toast('提醒语音已替换，可点「试听」检查');
      playQuietVoice();
    };
    reader.onerror = () => toast('读取语音文件失败');
    reader.readAsDataURL(file);
  });

  $('#clearTodayBtn').addEventListener('click', async () => {
    const ok = await askConfirm('清空今日作业', `将删除 ${today} 的全部作业记录，此操作不可撤销。`, '清空');
    if (!ok) return;
    items = items.filter(item => item.day !== today);
    saveItems();
    renderBoard();
    toast('今日作业已清空');
  });

  $('#resetConfigBtn').addEventListener('click', async () => {
    const ok = await askConfirm('恢复默认配置', '会覆盖当前标题、晚自习时间和分贝设置，作业数据不受影响。', '恢复');
    if (!ok) return;
    config = deepClone(DEFAULT_CFG);
    configSource = '内置默认';
    saveConfig();
    closeModal('settingsModal');
    applyConfig();
    renderBoard();
    updateClock();
    toast('已恢复默认配置');
  });

  $('#clearArchiveBtn').addEventListener('click', async () => {
    const archived = items.filter(item => item.day === today && item.archived);
    if (!archived.length) { toast('今天没有归档作业'); return; }
    const ok = await askConfirm('清空今日归档', `将永久删除 ${archived.length} 项归档作业，无法恢复。`, '删除');
    if (!ok) return;
    items = items.filter(item => !(item.day === today && item.archived));
    saveItems();
    renderBoard();
    renderArchiveList();
    toast('今日归档已清空');
  });

  $('#clearHistoryBtn').addEventListener('click', async () => {
    const list = items.filter(item => item.day === today && item.history && item.history.length);
    if (!list.length) { toast('今天没有修改记录'); return; }
    const ok = await askConfirm('清除修改记录', `将清除 ${list.length} 项作业的修改历史，作业本身保留。`, '清除');
    if (!ok) return;
    list.forEach(item => { item.history = []; });
    saveItems();
    toast('修改记录已清除');
  });

  $('#clearPrefsBtn').addEventListener('click', async () => {
    const ok = await askConfirm('清除输入记忆', '会清空所有科目的「猜你想输」记录，作业数据不受影响。', '清除');
    if (!ok) return;
    prefs.subjects = {};
    prefs.lastSubject = '';
    savePrefs();
    toast('输入记忆已清除');
  });

  $('#alarmOverlay').addEventListener('click', hideAlarm);
  $('#integrityKeep').addEventListener('click', () => settleIntegrity('keep'));
  $('#integrityRestore').addEventListener('click', () => settleIntegrity('restore'));
  $('#passwordSubmit').addEventListener('click', attemptPassword);
  $('#passwordCancel').addEventListener('click', () => settlePassword(false));
  $('#passwordInput').addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); attemptPassword(); }
  });

  $('#micBtn').addEventListener('click', async () => {
    if (micOn) { stopMic(); return; }
    if (securityActive() && policyEnabled('mic')) {
      const ok = await requireSuper('开启分贝计', '开启分贝计需要超级管理员密码。');
      if (!ok) return;
    }
    startMic();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && shutdownActive) {
      event.preventDefault();
      closeShutdownOverlay();
      return;
    }
    const openModals = $$('.modal-backdrop.is-open');
    if (event.key === 'Escape' && !openModals.length && $('#moreMenu') && $('#moreMenu').classList.contains('is-open')) {
      event.preventDefault();
      closeMoreMenu();
      return;
    }
    if (event.key === 'Escape' && !openModals.length && prefs.hideCursor) {
      event.preventDefault();
      prefs.hideCursor = false;
      savePrefs();
      applyViewState();
      toast('鼠标已恢复');
      return;
    }
    if (event.key === 'Escape' && openModals.length) {
      event.preventDefault();
      const top = openModals[openModals.length - 1];
      if (top.id === 'integrityModal') return;
      if (top.id === 'passwordModal') { settlePassword(false); return; }
      if (top.id === 'confirmModal') settleConfirm(false);
      else closeModal(top.id);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && $('#addModal').classList.contains('is-open')) {
      event.preventDefault();
      submitHomework();
      return;
    }
    if (event.target instanceof Element && event.target.closest('input,textarea,select')) return;
    if (document.querySelector('.modal-backdrop.is-open')) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'n') { event.preventDefault(); openAdd(); }
    else if (key === 's') { event.preventDefault(); openSettings(); }
    else if (key === 'f') { event.preventDefault(); toggleFullscreen(); }
  });

  window.addEventListener('resize', () => { drawHistory(); if (prefs.experimentalDynamicFont) applySubjectDynamicFont(); });
  window.addEventListener('beforeunload', event => {
    if (micStream) micStream.getTracks().forEach(track => track.stop());
    if (dirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
}

function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => toast('当前浏览器不允许全屏'));
    } else {
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {
    toast('当前浏览器不允许全屏');
  }
}

async function refreshSeewoAppIcons() {
  if (!HW_BRIDGE && !serverMode) return;
  const tasks = [['board', '#seewoBoardBtn'], ['visualizer', '#seewoCamBtn']];
  for (const [kind, selector] of tasks) {
    const btn = $(selector);
    if (!btn || btn.classList.contains('has-app-icon')) continue;
    try {
      let dataUrl = '';
      if (HW_BRIDGE && HW_BRIDGE.getAppIcon) {
        const result = await HW_BRIDGE.getAppIcon(kind);
        if (result && result.ok && result.dataUrl) dataUrl = result.dataUrl;
      } else if (serverMode) {
        const response = await fetch('/api/app-icon?app=' + encodeURIComponent(kind), { cache: 'force-cache' });
        if (response.ok) {
          const blob = await response.blob();
          if (blob && blob.size) dataUrl = URL.createObjectURL(blob);
        }
      }
      if (!dataUrl) continue;
      const holder = btn.querySelector('[data-icon]') || btn;
      holder.innerHTML = `<img class="app-icon" src="${dataUrl}" alt="" draggable="false">`;
      btn.classList.add('has-app-icon');
    } catch (e) { /* 没有图标时保留默认 SVG */ }
  }
}

async function openSeewoApp(appId) {
  const name = appId === 'visualizer' ? '希沃视频展台' : '希沃白板';
  if (!serverMode) {
    toast(`仅通过「启动作业板」本地服务启动时可以打开${name}`, { duration: 5200 });
    return;
  }
  try {
    if (HW_BRIDGE) {
      const data = await HW_BRIDGE.openApp(appId);
      if (!data || !data.ok) throw new Error(data && data.error ? data.error : '本地应用无响应');
    } else {
      const response = await fetch('/api/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: appId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || ('HTTP ' + response.status));
    }
    toast(`已打开${name}`);
  } catch (e) {
    toast(`打开${name}失败：` + (e.message || '未找到程序'), { duration: 6200 });
  }
}

/* ============================================================
 * 数据装载 / 初始化
 * ============================================================ */
function sanitizeItems(list, dayHint = '') {
  const source = Array.isArray(list) ? list : dayItemsFromPayload(list);
  if (!Array.isArray(source)) return [];
  const out = [];
  const usedIds = new Set();
  source.forEach((raw, index) => {
    const migrated = migrateItem(raw, index, dayHint);
    if (!migrated) return;
    if (migrated.migrated) legacyDataMigrated = true;
    const value = migrated.value;
    const hasDue = !!(value.session || value.customTime);
    let id = value.id;
    if (!id || usedIds.has(id)) {
      id = uid();
      legacyDataMigrated = true;
    }
    usedIds.add(id);
    const recoveredCarry = value.carried && id.startsWith('carry_WE_') ? 'WE'
      : (value.carried && id.startsWith('carry_BS_') ? 'BS' : null);
    const carriedKind = ['WE', 'BS'].includes(value.carriedKind) ? value.carriedKind : recoveredCarry;
    out.push({
      id,
      day: value.day || dayHint || todayKey(),
      subject: value.subject,
      content: value.content.slice(0, 90),
      session: value.session ? String(value.session) : null,
      customTime: value.customTime,
      kind: value.kind || carriedKind,
      carried: value.carried,
      carriedKind,
      sourceDay: value.sourceDay,
      sourceId: value.sourceId,
      advance: value.advance,
      audio: value.audio,
      done: hasDue ? !!value.done : false,
      doneAt: hasDue && value.doneAt ? value.doneAt : null,
      archived: !!value.archived,
      archivedAt: value.archivedAt || null,
      history: (Array.isArray(value.history) ? value.history.slice(-20) : []).map(entry => ({
        at: Number(entry && entry.at) || 0,
        by: String((entry && entry.by) || '编辑'),
        before: isObj(entry && entry.before) ? {
          content: String(entry.before.content || entry.before.text || ''),
          session: entry.before.session || entry.before.period || null,
          customTime: entry.before.customTime || entry.before.custom_time || null,
          advance: entry.before.advance ?? null,
          subject: String(entry.before.subject || entry.before.subjectName || '')
        } : null
      })),
      order: value.order,
      createdAt: value.createdAt,
      publishAt: value.publishAt,
      autoDoneSkipAt: value.autoDoneSkipAt || null
    });
  });
  return out;
}

function sanitizePrefs(raw) {
  if (!isObj(raw)) return {
    subjects: {}, lastSubject: '', themeMode: 'dark', hideCursor: false, subjectView: false,
    experimentalGlass: false, experimentalShutdown: false,
    experimentalMoreAnimations: false, experimentalReduceAnimations: false,
    experimentalNoContextMenu: false, experimentalAutoDone: false, experimentalDynamicFont: false, experimentalHighContrast: false
  };
  const out = { ...raw };
  if (!isObj(out.subjects)) out.subjects = {};
  out.lastSubject = String(out.lastSubject || '');
  out.themeMode = ['light', 'dark', 'system', 'sunrise'].includes(out.themeMode) ? out.themeMode : 'dark';
  out.hideCursor = !!out.hideCursor;
  out.subjectView = !!out.subjectView;
  /* 旧版只有一个 experimental 开关；迁移时只恢复 Liquid Glass，关机手势必须重新手动开启。 */
  const legacy = !!out.experimental;
  out.experimentalGlass = out.experimentalGlass === undefined ? legacy : !!out.experimentalGlass;
  out.experimentalShutdown = out.experimentalShutdown === undefined ? false : !!out.experimentalShutdown;
  out.experimentalMoreAnimations = !!out.experimentalMoreAnimations;
  out.experimentalReduceAnimations = !!out.experimentalReduceAnimations;
  out.experimentalNoContextMenu = !!out.experimentalNoContextMenu;
  out.experimentalAutoDone = !!out.experimentalAutoDone;
  out.experimentalDynamicFont = !!out.experimentalDynamicFont;
  out.experimentalHighContrast = !!out.experimentalHighContrast;
  delete out.experimental;
  return out;
}

function seedDemo() {
  const mk = (subject, content, session, advance, done, order) => ({
    id: 'demo-' + order + '-' + Math.random().toString(36).slice(2, 5),
    day: today,
    subject,
    content,
    session,
    advance,
    done,
    doneAt: done ? Date.now() - 3600000 : null,
    order,
    createdAt: Date.now() - order * 60000
  });
  items = [
    mk('数学', '配套练习 P42–45，明早讲评', '晚三', null, false, 1),
    mk('英语', '背诵 Unit 5 单词，完成学案', '晚三', null, false, 2),
    mk('语文', '《赤壁赋》默写一遍', '晚四', 10, false, 3),
    mk('生物', '整理本节思维导图', null, null, false, 4),
    mk('化学', '周测卷订正，家长签字', '晚二', null, true, 0)
  ];
  prefs = {
    lastSubject: '数学',
    themeMode: 'dark',
    hideCursor: false,
    subjectView: false,
    experimentalGlass: false,
    experimentalShutdown: false,
    experimentalMoreAnimations: false,
    experimentalReduceAnimations: false,
    experimentalNoContextMenu: false,
    experimentalAutoDone: false,
    experimentalDynamicFont: false,
    subjects: {
      '数学': {
        texts: {
          '配套练习 P42–45，明早讲评': { count: 5, last: Date.now() - 3600000 },
          '整理错题本：电场 3 题': { count: 3, last: Date.now() - 86400000 },
          '完成周测卷': { count: 2, last: Date.now() - 172800000 }
        },
        sessions: { '晚三': 5, '晚四': 1 },
        advances: { 10: 1 }
      },
      '英语': {
        texts: {
          '背诵 Unit 5 单词，完成学案': { count: 4, last: Date.now() - 7200000 },
          '完成阅读训练 2 篇': { count: 2, last: Date.now() - 2 * 86400000 }
        },
        sessions: { '晚三': 4 },
        advances: {}
      },
      '语文': {
        texts: {
          '《赤壁赋》默写一遍': { count: 3, last: Date.now() - 86400000 },
          '作文素材积累 5 条': { count: 1, last: Date.now() - 3 * 86400000 }
        },
        sessions: { '晚四': 3 },
        advances: { 10: 2 }
      }
    }
  };
}

function init() {
  try {
    DEFAULT_CFG = normalizeConfig(parseYaml($('#defaultConfig').textContent), BASE_CONFIG);
  } catch (e) {
    console.error(e);
    document.body.innerHTML = `<div style="padding:60px;font:16px/1.8 sans-serif;color:#eee;background:#0a0f0d;height:100vh">
      <h2>默认配置解析失败</h2><p>${esc(e.message)}</p><p>请检查 HTML 内嵌的 config 配置。</p></div>`;
    return;
  }

  /* 不使用 localStorage / IndexedDB / Cookie：
     启动时从内置默认配置开始，作业与偏好等待载入数据文件。 */
  config = deepClone(DEFAULT_CFG);
  configSource = '内置默认';
  items = [];
  prefs = {
    subjects: {}, lastSubject: '', themeMode: 'dark', hideCursor: false, subjectView: false,
    experimentalGlass: false, experimentalShutdown: false,
    experimentalMoreAnimations: false, experimentalReduceAnimations: false,
    experimentalNoContextMenu: false, experimentalAutoDone: false, experimentalDynamicFont: false, experimentalHighContrast: false
  };
  classIsland = { schedule: null, folder: '', profileName: '', updatedAt: 0, error: '' };
  activeNotices.clear();
  firedScheduleKeys.clear();
  autoWarned.clear();
  customVoice = null;
  rootHandle = null;
  rootName = '';
  dirty = false;
  dataError = '';

  today = todayKey();
  if (DEMO) seedDemo();
  autoDoneArmAt = nowMs();

  hydrateIcons();
  bindEvents();
  applyConfig();
  renderBoard();
  updateClock();
  drawHistory();
  refreshDataUI();
  initServerMode();
  setTimeout(refreshSeewoAppIcons, 700);

  if (HW_BRIDGE) {
    const appSettingsBtn = $('#appSettingsBtn');
    if (appSettingsBtn) {
      appSettingsBtn.hidden = false;
      appSettingsBtn.addEventListener('click', () => {
        if (HW_BRIDGE.openAppSettings) HW_BRIDGE.openAppSettings();
      });
    }
    if (HW_BRIDGE.onOpenBoardSettings) {
      HW_BRIDGE.onOpenBoardSettings(() => { openSettings().catch(() => {}); });
    }
    if (HW_BRIDGE.onAutoShutdown) {
      HW_BRIDGE.onAutoShutdown(options => {
        if (!options) return;
        startAutoShutdownCountdown(options.seconds, !!options.preview);
      });
    }
  }

  setInterval(() => {
    updateClock();
    updateTimers();
    checkAutoAudio();
    checkScheduledNotices();
    checkAutoDone();
    updateNotices();
  }, 1000);

  if (!DEMO && (location.protocol === 'http:' || location.protocol === 'https:')) {
    fetch('config.yaml', { cache: 'no-store' })
      .then(response => response.ok ? response.text() : null)
      .then(text => {
        if (!text || serverMode || rootHandle || configSource === '数据文件夹') return;
        const next = normalizeConfig(parseYaml(text), DEFAULT_CFG);
        config = next;
        configSource = 'config.yaml';
        applyConfig();
        renderBoard();
        updateClock();
        toast('已加载同目录 config.yaml');
      })
      .catch(() => {});
  }

  window.__HW = {
    get config() { return config; },
    get items() { return items; },
    get prefs() { return prefs; },
    get classIsland() { return classIsland; },
    get security() { return security; },
    parseYaml,
    toYaml,
    signSnapshot,
    verifySnapshot,
    openAdd,
    openSettings,
    fireAlarm,
    startMic,
    stopMic,
    snapshotData,
    applyCombinedData,
    saveNow,
    markDirty,
    connectDataFolder,
    disconnectDataFolder,
    switchDay,
    exportDataJson,
    get dataState() {
      return {
        connected: !!rootHandle || serverMode,
        server: serverMode,
        name: serverMode ? '作业数据' : rootName,
        dirty,
        saving,
        error: dataError,
        lastSavedAt
      };
    },
    get state() {
      return {
        configSource, today, micOn, dbSmoothed, dbPeak, alarmCount, demo: DEMO, serverMode,
        threshold: config.alarm.threshold_db, alarmEnabled: config.alarm.enabled,
        aboveForMs: aboveSince ? Date.now() - aboveSince : 0
      };
    }
  };
}

init();
