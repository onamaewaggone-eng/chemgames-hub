// ==================== QUẢN LÝ PHÂN QUYỀN TRUY CẬP (MÃ PHÒNG 8 KÝ TỰ CÓ HẠN & MẬT KHẨU THẦY TỰ GÕ) ====================
import { GAMES } from '../data/constants';
import { persistActiveRoomCode, clearActiveRoomCode } from './liveRoomSync';
import { clearAllBaiLam } from './luuBaiLam';
import {
  ROOM_HOURS,
  normalizeRoomCode,
  formatRoomCode,
  createTimedCode,
  readTimedCode,
} from './maPhongCoHan.js';
import { checkStudent, cleanName } from './matKhauHocSinh.js';
import { roomNow } from './gioMayChu.js';

export { ROOM_HOURS, normalizeRoomCode, formatRoomCode, createTimedCode, readTimedCode };

export const PRODUCTION_PUBLIC_ORIGIN = 'https://chemgames-hub.vercel.app';

export const TEACHER_SECRET =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_TEACHER_KEY) ||
  'congtienchem2026';

export const ADMIN_USER =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ADMIN_USER) ||
  'congtien99';

export const ADMIN_PASS =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ADMIN_PASS) ||
  'Tien@1999';

export const PREVIEW_SECRET =
  (typeof import.meta !== 'undefined' && import.meta.env && String(import.meta.env.VITE_PREVIEW_KEY || '').trim()) ||
  '';

// Khóa mới (phiên bản mật khẩu tự gõ)
export const STORAGE_TEACHER_KEY = 'chemgames_teacher_session_v2';
export const STORAGE_ROOM_KEY = 'chemgames_phong_v3';

// Khóa cũ cần xóa sạch khi mở trang
export const LEGACY_STORAGE_KEYS = Object.freeze([
  'chemgames_scoped_access',
  'chemgames_guest_preview',
  'chemgames_room_session',
  'chemgames_teacher_key',
  'chemgames_phong_v2',
]);
export const LEGACY_LOCAL_KEYS = Object.freeze([
  'chemgames_teacher_mode',
  'chemgames_scoped_access',
  'chemgames_guest_preview',
  'chemgames_room_session',
  'chemgames_teacher_key',
  'chemgames_phong_v2',
]);
export const STORAGE_GUEST_KEY = 'chemgames_guest_preview';

export const LEGACY_LINK_BLOCKED_MSG =
  'Link này không còn dùng được. Em xin thầy link và mã phòng mới nhé.';
export const ROOM_EXPIRED_MSG =
  'Mã phòng đã hết hạn. Em xin thầy mã mới nhé.';
export const MISSING_ROOM_KEYS_MSG =
  'Em mở đúng link thầy gửi cho phòng này nhé.';

// Bảng chữ cái 32 ký tự dễ đọc (loại bỏ hoàn toàn 0/O, 1/I để tránh nhầm lẫn)
export const ROOM_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const ROOM_GRADE_SLOTS = ['all', '8', '9', '10', '11', '12'];
const ROOM_GAME_SLOTS = ['home', ...GAMES.slice(0, 29).map((g) => g.id)];
export const CHO_LOP_12 = Object.freeze({
  ester_lipid: 22,
  carbohydrate: 23,
  amine_protein: 24,
  polymer: 25,
  pin_dien: 26,
  dien_phan: 27,
  kim_loai: 28,
  nhom_ia_iia: 29,
  phuc_chat: 17,
});
const CHO_LOP_12_BY_SLOT = Object.freeze(
  Object.fromEntries(Object.entries(CHO_LOP_12).map(([gameId, slot]) => [slot, gameId])),
);

// Bảng vị trí bit chương CỐ ĐỊNH (bit 0..7).
// Giá trị khối lớp 0..5: all, 8, 9, 10, 11, 12; giá trị 6: lớp 10 có chương Mở đầu (k10_c0); giá trị 7: lớp 7.
export const ROOM_CHAPTER_BIT_SLOTS = Object.freeze({
  7: Object.freeze(['k7_c1', 'k7_c2']),
  8: Object.freeze(['k8_c1', 'k8_c2']),
  9: Object.freeze(['k9_c6', 'k9_c7', 'k9_c8', 'k9_c9', 'k9_c10']),
  10: Object.freeze(['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7', 'k10_cd1']),
  11: Object.freeze(['k11_c1', 'k11_c2', 'k11_c3', 'k11_c4', 'k11_c5', 'k11_c6']),
  12: Object.freeze(['k12_c1', 'k12_c2', 'k12_c3', 'k12_c4', 'k12_c5', 'k12_c6', 'k12_c7', 'k12_c8']),
});
const ROOM_GRADE10_WITH_C0_SLOT = 6;
const ROOM_GRADE7_SLOT = 7;
const ROOM_GRADE10_C0_ID = 'k10_c0';

function safeStorageGet(storage, key) {
  try {
    if (!storage) return null;
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(storage, key, val) {
  try {
    if (!storage) return;
    storage.setItem(key, val);
  } catch {
    /* ignore */
  }
}

function safeStorageRemove(storage, key) {
  try {
    if (!storage) return;
    storage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function getDefaultStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function getDefaultLocalStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Xóa toàn bộ khóa phiên truy cập cũ khỏi sessionStorage và localStorage.
 */
export function cleanupLegacyAccessStorage(
  sessionStore = getDefaultStorage(),
  localStore = getDefaultLocalStorage(),
) {
  LEGACY_STORAGE_KEYS.forEach((k) => safeStorageRemove(sessionStore, k));
  LEGACY_LOCAL_KEYS.forEach((k) => safeStorageRemove(localStore, k));
}

export function sanitizeDisplayName(raw = '') {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 40)
    .trim();
}

export function titleCaseStudentName(raw = '') {
  const cleaned = sanitizeDisplayName(raw);
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) => {
      if (!word) return '';
      return word.charAt(0).toLocaleUpperCase('vi-VN') + word.slice(1).toLocaleLowerCase('vi-VN');
    })
    .join(' ');
}

export function formatVietnamExpiry(expiresAt) {
  if (!expiresAt || !Number.isFinite(Number(expiresAt))) return '';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(Number(expiresAt)));
  } catch {
    return new Date(Number(expiresAt)).toLocaleString('vi-VN');
  }
}

export function formatVietnamExpiryShort(expiresAt) {
  if (!expiresAt || !Number.isFinite(Number(expiresAt))) return '';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(Number(expiresAt)));
  } catch {
    return new Date(Number(expiresAt)).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }
}

export function resolveShareOrigin(origin) {
  const raw = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return PRODUCTION_PUBLIC_ORIGIN;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') {
      return PRODUCTION_PUBLIC_ORIGIN;
    }
    return parsed.origin;
  } catch {
    return trimmed;
  }
}

/**
 * Tạo chữ ký ngắn (giữ lại chỉ để tương thích import nội bộ nếu có; URL lock=1 đã ngừng nhận).
 */
export function generateSig(gameId, grade = '', exp = '') {
  const cleanGame = String(gameId || '').trim();
  const cleanGrade = grade && grade !== 'all' ? String(grade).trim() : '';
  const cleanExp = exp !== undefined && exp !== null && String(exp).trim() !== '' ? String(exp).trim() : '';
  const payload = cleanExp
    ? `${cleanGame}|${cleanGrade}|${cleanExp}|${TEACHER_SECRET}`
    : `${cleanGame}|${cleanGrade}|${TEACHER_SECRET}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i << 3);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(36).padStart(6, '0')}${h2.toString(36).padStart(6, '0')}`.slice(0, 12);
}

export function verifySig(gameId, grade = '', sig, exp = '') {
  if (!gameId || !sig) return false;
  return String(sig).trim() === generateSig(gameId, grade, exp);
}

export const SHARE_EXPIRY_OPTIONS = [
  { id: '12h', label: '12 giờ', hours: 12 },
  { id: '24h', label: '24 giờ', hours: 24 },
];

export function parseExpTimestampMs(rawExp) {
  if (rawExp === undefined || rawExp === null || String(rawExp).trim() === '') return null;
  const num = Number(String(rawExp).trim());
  if (!Number.isFinite(num) || num <= 0) return null;
  return num < 1e11 ? Math.floor(num * 1000) : Math.floor(num);
}

export function buildStudentShareUrl({
  gameId,
  grade = 'all',
  expiresInHours = null,
  exp = '',
  origin,
  pathname,
  nowMs,
} = {}) {
  const baseOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const basePath = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const params = new URLSearchParams();
  params.set('game', String(gameId));
  if (grade && grade !== 'all') {
    params.set('grade', String(grade));
  }

  let expToken = '';
  if (exp !== undefined && exp !== null && String(exp).trim() !== '') {
    expToken = String(exp).trim();
  } else if (typeof expiresInHours === 'number' && Number.isFinite(expiresInHours) && expiresInHours > 0) {
    const baseSec = Math.floor((nowMs ?? roomNow()) / 1000);
    expToken = String(baseSec + Math.round(expiresInHours * 3600));
  }

  if (expToken) {
    params.set('exp', expToken);
  }
  params.set('lock', '1');
  params.set('sig', generateSig(gameId, grade, expToken));
  return `${baseOrigin}${basePath}?${params.toString()}`;
}

export function buildAccessResult(overrides = {}) {
  return {
    isTeacher: false,
    isScopedStudent: false,
    isGuestPreview: false,
    isRoomStudent: false,
    isLocked: true,
    isExpired: false,
    joinRequested: false,
    teacherLoginRequested: false,
    legacyLinkBlocked: false,
    noticeMessage: '',
    prefillStudentName: '',
    roomKeys: '',
    allowedGame: null,
    allowedGrade: null,
    roomCode: null,
    roomChapterIds: [],
    expiresAt: null,
    studentName: '',
    needPin: false,
    ...overrides,
  };
}

export function normalizeRoomCodeInput(rawCode = '') {
  return normalizeRoomCode(rawCode);
}

/**
 * Ghép khối (3 bit), trò (5 bit dịch 3), chương (8 bit dịch 8) thành scope 16 bit.
 */
export function encodeRoomScope({
  grade = 'all',
  chapterIds = [],
  gameId = 'home',
} = {}) {
  const gameStr = !gameId ? 'home' : String(gameId);
  const isGrade12TabGame = Object.prototype.hasOwnProperty.call(CHO_LOP_12, gameStr);
  const gradeStr = isGrade12TabGame
    ? '12'
    : grade === null || grade === undefined || grade === ''
      ? 'all'
      : String(grade);
  const isGrade7 = gradeStr === '7';
  const gradeIdx = isGrade7 ? ROOM_GRADE7_SLOT : ROOM_GRADE_SLOTS.indexOf(gradeStr);
  let safeGradeIdx = gradeIdx >= 0 ? gradeIdx : 0;

  const gameIdx = isGrade12TabGame ? CHO_LOP_12[gameStr] : ROOM_GAME_SLOTS.indexOf(gameStr);
  const safeGameIdx = gameIdx >= 0 ? gameIdx : 0;

  let chapterMask = 0;
  if (safeGradeIdx > 0) {
    const gradeNum = isGrade7 ? 7 : Number(ROOM_GRADE_SLOTS[safeGradeIdx]);
    const bitSlots = ROOM_CHAPTER_BIT_SLOTS[gradeNum] || [];
    const wanted = new Set(Array.isArray(chapterIds) ? chapterIds : [chapterIds].filter(Boolean));
    if (gradeNum === 10 && wanted.has(ROOM_GRADE10_C0_ID)) {
      safeGradeIdx = ROOM_GRADE10_WITH_C0_SLOT;
    }
    bitSlots.forEach((chId, idx) => {
      if (wanted.has(chId)) {
        chapterMask |= 1 << idx;
      }
    });
  }

  return (
    (safeGradeIdx & 0x7) |
    ((safeGameIdx & 0x1F) << 3) |
    ((chapterMask & 0xFF) << 8)
  );
}

/**
 * Đọc scope 16 bit ra grade, gameId, chapterIds.
 */
export function decodeRoomScope(scope) {
  if (!Number.isInteger(scope) || scope < 0 || scope >= 1 << 16) {
    return { valid: false, error: 'Phạm vi phòng không hợp lệ.' };
  }

  const gradeIdx = scope & 0x7;
  const gameIdx = (scope >>> 3) & 0x1F;
  const chapterMask = (scope >>> 8) & 0xFF;

  const isGrade10WithC0 = gradeIdx === ROOM_GRADE10_WITH_C0_SLOT;
  const isGrade7 = gradeIdx === ROOM_GRADE7_SLOT;
  if ((!isGrade10WithC0 && !isGrade7 && gradeIdx >= ROOM_GRADE_SLOTS.length) || gameIdx >= ROOM_GAME_SLOTS.length) {
    return { valid: false, error: 'Mã phòng không khớp dữ liệu chương trình.' };
  }

  const grade = isGrade10WithC0 ? '10' : isGrade7 ? '7' : ROOM_GRADE_SLOTS[gradeIdx];
  const gameId =
    grade === '12' && Object.prototype.hasOwnProperty.call(CHO_LOP_12_BY_SLOT, gameIdx)
      ? CHO_LOP_12_BY_SLOT[gameIdx]
      : ROOM_GAME_SLOTS[gameIdx];

  const chapterIds = [];
  if (isGrade10WithC0) {
    chapterIds.push(ROOM_GRADE10_C0_ID);
  }
  if (grade !== 'all' && chapterMask > 0) {
    const bitSlots = ROOM_CHAPTER_BIT_SLOTS[Number(grade)] || [];
    for (let i = 0; i < 8; i += 1) {
      if ((chapterMask & (1 << i)) !== 0) {
        if (!bitSlots[i]) {
          return { valid: false, error: 'Mã chương không tồn tại ở khối lớp này.' };
        }
        chapterIds.push(bitSlots[i]);
      }
    }
  } else if (grade === 'all' && chapterMask > 0) {
    return { valid: false, error: 'Cấu hình phòng không hợp lệ.' };
  }

  return {
    valid: true,
    grade,
    gameId,
    chapterIds,
  };
}

/**
 * Tạo mã phòng 8 ký tự có hạn dùng (12 hoặc 24 giờ).
 */
export function createTimedRoomCode({
  grade = 'all',
  chapterIds = [],
  gameId = 'home',
  hours = 12,
  needPin = false,
  turn = 0,
  now = roomNow(),
} = {}) {
  const scope = encodeRoomScope({ grade, chapterIds, gameId });
  const { code, expiresAt } = createTimedCode({ scope, hours, needPin, turn, now });
  return {
    code,
    formattedCode: formatRoomCode(code),
    scope,
    hours,
    needPin: Boolean(needPin),
    turn,
    expiresAt,
  };
}

export function encodeRoomCode({
  grade = 'all',
  chapterIds = [],
  gameId = 'home',
  hours = 12,
  needPin = false,
  turn = 0,
  now = roomNow(),
} = {}) {
  return createTimedRoomCode({ grade, chapterIds, gameId, hours, needPin, turn, now }).code;
}

export function decodeRoomCode(rawCode = '', now = roomNow()) {
  const timed = readTimedCode(rawCode, now);
  if (!timed.ok) {
    return {
      valid: false,
      ok: false,
      expired: Boolean(timed.expired),
      expiresAt: timed.expiresAt || null,
      error: timed.error,
    };
  }
  const scopeRes = decodeRoomScope(timed.scope);
  if (!scopeRes.valid) {
    return {
      valid: false,
      ok: false,
      expired: false,
      expiresAt: null,
      error: 'Mã phòng chưa đúng. Em kiểm tra lại từng ký tự nhé.',
    };
  }
  return {
    valid: true,
    ok: true,
    code: timed.code,
    formattedCode: formatRoomCode(timed.code),
    scope: timed.scope,
    needPin: Boolean(timed.needPin),
    expiresAt: timed.expiresAt,
    grade: scopeRes.grade,
    chapterIds: scopeRes.chapterIds,
    gameId: scopeRes.gameId,
    guest: true,
  };
}

/**
 * Tạo link /join gửi học sinh. TUYỆT ĐỐI không gắn mã phòng hay mật khẩu vào link.
 * Nếu trang đang mở ở localhost hoặc 127.0.0.1 thì dùng https://chemgames-hub.vercel.app.
 */
export function buildRoomJoinUrl({
  studentName = '',
  keys = '',
  origin,
} = {}) {
  const baseOrigin = resolveShareOrigin(origin);
  const cleanStudent = sanitizeDisplayName(studentName);
  const cleanKeys = String(keys || '').trim().toUpperCase();
  const queryParts = [];
  if (cleanStudent) {
    queryParts.push(`ten=${encodeURIComponent(cleanStudent)}`);
  }
  if (cleanKeys) {
    queryParts.push(`k=${encodeURIComponent(cleanKeys)}`);
  }
  return queryParts.length > 0 ? `${baseOrigin}/join?${queryParts.join('&')}` : `${baseOrigin}/join`;
}

/**
 * Xác thực lại phiên phòng học sinh từ mã phòng (+ tên, mật khẩu và k từ link nếu needPin = true).
 */
export function verifyRoomSession({ code, name = '', pass = '', keys = '' } = {}, now = roomNow()) {
  const decoded = decodeRoomCode(code, now);
  if (!decoded.valid) {
    return {
      ok: false,
      expired: Boolean(decoded.expired),
      expiresAt: decoded.expiresAt || null,
      error: decoded.error,
    };
  }
  if (decoded.needPin) {
    const cleanKeys = String(keys || '').trim().toUpperCase();
    if (!cleanKeys) {
      return {
        ok: false,
        expired: false,
        missingKeys: true,
        needPin: true,
        error: MISSING_ROOM_KEYS_MSG,
      };
    }
    const validStudent = checkStudent({ room: decoded.code, name, pass, keys: cleanKeys });
    if (!validStudent) {
      return {
        ok: false,
        expired: false,
        needPin: true,
        error: 'Tên hoặc mật khẩu chưa đúng.',
      };
    }
  }
  return {
    ok: true,
    decoded,
    studentName: decoded.needPin ? sanitizeDisplayName(name) : '',
  };
}

/**
 * Xác định trạng thái truy cập từ URL + sessionStorage (khóa mới chemgames_phong_v3 và chemgames_teacher_session_v2).
 * Ngừng nhận mọi cách vào cũ: lock=1/sig/exp, ?code= (6 hoặc 8 ký tự), ?guest=1, ?preview=, ?key=.
 * Form đăng nhập giáo viên chỉ mở khi URL có ?giaovien=1.
 */
export function resolveAccessState(
  search,
  storage = getDefaultStorage(),
  nowMs = roomNow(),
  _previewKey = PREVIEW_SECRET,
  pathname,
  localStore = getDefaultLocalStorage(),
) {
  cleanupLegacyAccessStorage(storage, localStore);

  const rawSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  const rawPath =
    pathname !== undefined
      ? pathname
      : typeof window !== 'undefined'
        ? window.location.pathname
        : '';
  const params = new URLSearchParams(rawSearch || '');
  const prefillStudentName = sanitizeDisplayName(params.get('ten') || '');
  const urlKeys = String(params.get('k') || '').trim().toUpperCase();
  const isTeacherLoginUrl = params.get('giaovien') === '1';
  const isJoinRoute = /^\/join\/?$/i.test(String(rawPath || '').trim()) || params.has('k') || params.has('ten');

  // 1. Khóa mọi cách vào bằng link cũ (lock=1, sig, exp, code=, guest=, preview=, key=)
  const hasLegacyParam =
    params.get('lock') === '1' ||
    params.has('sig') ||
    params.has('exp') ||
    params.has('code') ||
    params.has('guest') ||
    params.has('preview') ||
    params.has('key');

  if (hasLegacyParam && params.get('teacher') !== '1') {
    safeStorageRemove(storage, STORAGE_ROOM_KEY);
    clearActiveRoomCode(storage);
    return buildAccessResult({
      isLocked: true,
      joinRequested: true,
      teacherLoginRequested: false,
      legacyLinkBlocked: true,
      noticeMessage: LEGACY_LINK_BLOCKED_MSG,
      prefillStudentName,
      roomKeys: urlKeys,
    });
  }

  // 2. Phiên giáo viên đã đăng nhập (khóa mới chemgames_teacher_session_v2)
  const storedTeacher = safeStorageGet(storage, STORAGE_TEACHER_KEY);
  if (storedTeacher === TEACHER_SECRET) {
    return buildAccessResult({ isTeacher: true, isLocked: false });
  }

  // 3. Nếu mở /?giaovien=1 thì hiện riêng form đăng nhập giáo viên
  if (isTeacherLoginUrl) {
    return buildAccessResult({
      isLocked: true,
      joinRequested: false,
      teacherLoginRequested: true,
    });
  }

  // 4. Khôi phục phiên phòng học sinh từ khóa mới chemgames_phong_v3 và kiểm tra lại từ đầu
  const storedRoomRaw = safeStorageGet(storage, STORAGE_ROOM_KEY);
  if (storedRoomRaw) {
    try {
      const parsed = JSON.parse(storedRoomRaw);
      const savedKeys = String(parsed?.keys || '').trim().toUpperCase();
      // Mở một link có k khác với phiên đang lưu thì bỏ phiên cũ và hỏi mã lại
      if (urlKeys && urlKeys !== savedKeys) {
        safeStorageRemove(storage, STORAGE_ROOM_KEY);
        clearActiveRoomCode(storage);
        return buildAccessResult({
          isLocked: true,
          joinRequested: true,
          prefillStudentName,
          roomKeys: urlKeys,
        });
      }
      if (parsed && parsed.code) {
        const verified = verifyRoomSession(
          {
            code: parsed.code,
            name: parsed.name || '',
            pass: parsed.pass || '',
            keys: savedKeys,
          },
          nowMs,
        );
        if (verified.ok) {
          const { decoded, studentName } = verified;
          persistActiveRoomCode(decoded.code, storage);
          return buildAccessResult({
            isRoomStudent: true,
            isGuestPreview: true,
            isLocked: false,
            allowedGame: decoded.gameId !== 'home' ? decoded.gameId : null,
            allowedGrade: decoded.grade !== 'all' ? String(decoded.grade) : null,
            roomCode: decoded.code,
            roomChapterIds: decoded.chapterIds,
            expiresAt: decoded.expiresAt,
            studentName,
            needPin: decoded.needPin,
            prefillStudentName: studentName || prefillStudentName,
            roomKeys: savedKeys,
          });
        }
        safeStorageRemove(storage, STORAGE_ROOM_KEY);
        clearActiveRoomCode(storage);
        if (verified.expired) {
          return buildAccessResult({
            isLocked: true,
            isExpired: true,
            joinRequested: true,
            noticeMessage: ROOM_EXPIRED_MSG,
            prefillStudentName: sanitizeDisplayName(parsed.name || '') || prefillStudentName,
            roomKeys: urlKeys || savedKeys,
          });
        }
      }
    } catch {
      safeStorageRemove(storage, STORAGE_ROOM_KEY);
    }
  }

  // 5. Mặc định: /join (hoặc có ?k=/ten=) hiện màn hình nhập mã phòng của học sinh;
  // link chính "/" không có tham số hiện form đăng nhập giáo viên.
  if (isJoinRoute) {
    return buildAccessResult({
      isLocked: true,
      joinRequested: true,
      teacherLoginRequested: false,
      prefillStudentName,
      roomKeys: urlKeys,
    });
  }

  return buildAccessResult({
    isLocked: true,
    joinRequested: false,
    teacherLoginRequested: true,
  });
}

export function formatStudentZaloReport({
  studentName = '',
  gameTitle = 'ChemGames Hub',
  gradeLabel = '',
  correctCount = 0,
  doneCount = 0,
  firstTryCorrectCount = null,
  correctedCount = null,
  wrongTopics = [],
} = {}) {
  const titlePart = gradeLabel ? `${gameTitle} (${gradeLabel})` : `${gameTitle}`;
  const cleanStudent = sanitizeDisplayName(studentName);
  const studentPart = cleanStudent ? ` | Học sinh: ${cleanStudent}` : '';
  const uniqueWrong = Array.from(
    new Set((wrongTopics || []).map((t) => String(t || '').trim()).filter(Boolean)),
  );
  const reviewPart =
    doneCount === 0
      ? 'Chưa hoàn thành câu nào'
      : uniqueWrong.length > 0
        ? `${uniqueWrong.slice(0, 6).join(', ')}${uniqueWrong.length > 6 ? '...' : ''}`
        : 'Không có (Hoàn thành tốt)';
  const detailPart =
    Number.isFinite(firstTryCorrectCount) && Number.isFinite(correctedCount)
      ? ` (Đúng ngay lần đầu: ${firstTryCorrectCount}, Đúng sau khi sửa: ${correctedCount})`
      : '';
  return `[ChemGames Hub] Báo cáo luyện tập${studentPart} | Trò chơi: ${titlePart} | Đúng: ${correctCount}/${doneCount} câu${detailPart} | Cần ôn lại: ${reviewPart}.`;
}

export function unlockWithTeacherCode(code, storage = getDefaultStorage()) {
  const cleaned = String(code || '').trim();
  if (cleaned === TEACHER_SECRET) {
    safeStorageSet(storage, STORAGE_TEACHER_KEY, cleaned);
    safeStorageRemove(storage, STORAGE_ROOM_KEY);
    cleanupLegacyAccessStorage(storage);
    return true;
  }
  return false;
}

export function unlockWithCredentials(username, password, storage = getDefaultStorage()) {
  const cleanUser = String(username || '').trim();
  const cleanPassVal = String(password || '');
  if (cleanUser === ADMIN_USER && cleanPassVal === ADMIN_PASS) {
    safeStorageSet(storage, STORAGE_TEACHER_KEY, TEACHER_SECRET);
    safeStorageRemove(storage, STORAGE_ROOM_KEY);
    cleanupLegacyAccessStorage(storage);
    return true;
  }
  return false;
}

/**
 * Mở khóa vào phòng bằng mã phòng 8 ký tự có hạn (+ tên, mật khẩu và k từ link nếu needPin = true).
 */
export function unlockWithRoomCode(
  rawCode,
  storage = getDefaultStorage(),
  options = {},
) {
  const {
    name = '',
    pass = '',
    pin = '',
    keys = '',
    now = roomNow(),
    fromLinkName = false,
  } = options || {};
  const rawPass = String(pass || pin || '').trim();
  const cleanKeys = String(keys || '').trim().toUpperCase();

  const decoded = decodeRoomCode(rawCode, now);
  if (!decoded.valid) {
    return {
      ok: false,
      expired: Boolean(decoded.expired),
      error: decoded.error || 'Mã phòng chưa đúng. Em kiểm tra lại từng ký tự nhé.',
    };
  }

  let finalName = '';
  let finalPass = '';
  let finalKeys = '';
  if (decoded.needPin) {
    if (!cleanKeys) {
      return {
        ok: false,
        missingKeys: true,
        needPin: true,
        code: decoded.code,
        expiresAt: decoded.expiresAt,
        error: MISSING_ROOM_KEYS_MSG,
      };
    }
    if (!cleanName(name) || !rawPass || !checkStudent({ room: decoded.code, name, pass: rawPass, keys: cleanKeys })) {
      return {
        ok: false,
        needPin: true,
        code: decoded.code,
        expiresAt: decoded.expiresAt,
        error: 'Tên hoặc mật khẩu chưa đúng.',
      };
    }
    finalName = fromLinkName ? sanitizeDisplayName(name) : titleCaseStudentName(name);
    finalPass = rawPass;
    finalKeys = cleanKeys;
  }

  const roomSession = {
    code: decoded.code,
    name: finalName,
    pass: finalPass,
    keys: finalKeys,
  };
  const prevRoomRaw = safeStorageGet(storage, STORAGE_ROOM_KEY);
  let prevCode = '';
  try {
    prevCode = prevRoomRaw ? String(JSON.parse(prevRoomRaw)?.code || '') : '';
  } catch {
    prevCode = '';
  }
  if (prevCode && prevCode !== decoded.code) {
    clearAllBaiLam(storage);
  }
  safeStorageSet(storage, STORAGE_ROOM_KEY, JSON.stringify(roomSession));
  persistActiveRoomCode(decoded.code, storage);
  safeStorageRemove(storage, STORAGE_TEACHER_KEY);
  cleanupLegacyAccessStorage(storage);

  return {
    ok: true,
    decoded,
    accessState: buildAccessResult({
      isRoomStudent: true,
      isGuestPreview: true,
      isLocked: false,
      allowedGame: decoded.gameId !== 'home' ? decoded.gameId : null,
      allowedGrade: decoded.grade !== 'all' ? String(decoded.grade) : null,
      roomCode: decoded.code,
      roomChapterIds: decoded.chapterIds,
      expiresAt: decoded.expiresAt,
      studentName: finalName,
      needPin: decoded.needPin,
      prefillStudentName: finalName,
      roomKeys: finalKeys,
    }),
  };
}

export function clearRoomSessionStorage(storage = getDefaultStorage()) {
  safeStorageRemove(storage, STORAGE_ROOM_KEY);
  clearActiveRoomCode(storage);
  clearAllBaiLam(storage);
}

export function logoutTeacherAccess(storage = getDefaultStorage()) {
  safeStorageRemove(storage, STORAGE_TEACHER_KEY);
  safeStorageRemove(storage, STORAGE_ROOM_KEY);
  cleanupLegacyAccessStorage(storage);
  clearActiveRoomCode(storage);
  clearAllBaiLam(storage);
}

/**
 * Thoát phiên truy cập hiện tại: xóa sessionStorage, đưa về /join và trả về màn hình nhập mã phòng.
 */
export function exitAccessSession(
  storage = getDefaultStorage(),
  win = typeof window !== 'undefined' ? window : null,
) {
  logoutTeacherAccess(storage);
  if (win && win.history && typeof win.history.replaceState === 'function') {
    const hash = win.location?.hash || '';
    win.history.replaceState(null, '', `/join${hash}`);
  }
  return buildAccessResult({ isLocked: true, joinRequested: true, teacherLoginRequested: false });
}
