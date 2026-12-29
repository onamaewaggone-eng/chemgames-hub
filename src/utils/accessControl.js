// ==================== QUẢN LÝ PHÂN QUYỀN TRUY CẬP THEO URL (SCOPED ACCESS LINK & ROOM CODE 6 KÝ TỰ) ====================
import { GAMES } from '../data/constants';
import { CURRICULUM_TREE } from '../data/curriculumKNTT';
import { persistActiveRoomCode, clearActiveRoomCode } from './liveRoomSync';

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

const STORAGE_TEACHER_KEY = 'chemgames_teacher_key';
const STORAGE_SCOPED_KEY = 'chemgames_scoped_access';
export const STORAGE_GUEST_KEY = 'chemgames_guest_preview';
export const STORAGE_ROOM_KEY = 'chemgames_room_session';
const DISABLED_PREVIEW_VALUES = new Set(['false', 'off', 'disabled']);

// Bảng chữ cái 32 ký tự dễ đọc cho mã phòng 6 ký tự (loại bỏ hoàn toàn 0/O, 1/I để tránh nhầm lẫn)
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
const ROOM_CODE_SALT = 0x1A5C3927;

// Bảng vị trí bit chương CỐ ĐỊNH cho mã phòng 6 ký tự (bit 0..7).
// KHÔNG ĐƯỢC ĐỔI THỨ TỰ BẢNG NÀY — tách riêng khỏi thứ tự hiển thị CURRICULUM_TREE
// để bảo toàn 100% mã phòng 6 ký tự đã phát cho học sinh khi thêm/sắp xếp lại chương.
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

/**
 * Tạo chữ ký deterministic ngắn từ gameId + grade (+ exp nếu có) + secret
 * để ngăn học sinh tự sửa URL sang game, lớp hoặc gia hạn exp trái phép.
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
  { id: '24h', label: '24 giờ', hours: 24 },
  { id: '48h', label: '48 giờ', hours: 48 },
  { id: '7d', label: '7 ngày', hours: 168 },
  { id: 'unlimited', label: 'Không giới hạn', hours: null },
];

export function parseExpTimestampMs(rawExp) {
  if (rawExp === undefined || rawExp === null || String(rawExp).trim() === '') return null;
  const num = Number(String(rawExp).trim());
  if (!Number.isFinite(num) || num <= 0) return null;
  // Unix timestamp tính bằng giây (< 1e11) quy đổi sang milliseconds
  return num < 1e11 ? Math.floor(num * 1000) : Math.floor(num);
}

/**
 * Tạo đường dẫn giao bài khóa cứng phạm vi (tùy chọn gắn hạn dùng exp ký trong sig) cho học sinh.
 */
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
    const baseSec = Math.floor((nowMs ?? Date.now()) / 1000);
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
    allowedGame: null,
    allowedGrade: null,
    roomCode: null,
    roomChapterIds: [],
    expiresAt: null,
    ...overrides,
  };
}

function computeRoomChecksum13(payload17) {
  let h = (payload17 ^ 0x15A39) >>> 0;
  h = Math.imul(h ^ (h >>> 7), 0x45D9F3B) >>> 0;
  h = (h ^ (h >>> 16) ^ (h >>> 9)) >>> 0;
  return h & 0x1FFF;
}

export function normalizeRoomCodeInput(rawCode = '') {
  return String(rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '');
}

/**
 * Mã hóa cấu hình lớp/chương/game/guest=1 thành Mã phòng 6 ký tự (kiểu Kahoot), không chứa 0/O/1/I.
 */
export function encodeRoomCode({
  grade = 'all',
  chapterIds = [],
  gameId = 'home',
  guest = true,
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

  const guestBit = guest ? 1 : 0;
  const payload17 =
    (safeGradeIdx & 0x7) |
    ((safeGameIdx & 0x1F) << 3) |
    ((chapterMask & 0xFF) << 8) |
    ((guestBit & 0x1) << 16);

  const chk13 = computeRoomChecksum13(payload17);
  const scrambledLow = (payload17 ^ ((chk13 * 0x45D9) & 0x1FFFF)) & 0x1FFFF;
  const combined30 = (((chk13 << 17) >>> 0) | scrambledLow) >>> 0;
  const encoded30 = (combined30 ^ ROOM_CODE_SALT) & 0x3FFFFFFF;

  let code = '';
  let val = encoded30;
  for (let i = 0; i < 6; i += 1) {
    code = ROOM_CODE_ALPHABET[val & 0x1F] + code;
    val = val >>> 5;
  }
  return code;
}

/**
 * Giải mã & kiểm tra tính hợp lệ của Mã phòng 6 ký tự.
 */
export function decodeRoomCode(rawCode = '') {
  const clean = normalizeRoomCodeInput(rawCode);
  if (clean.length !== 6) {
    return { valid: false, error: 'Mã lớp phải gồm đúng 6 ký tự (chữ in hoa & số 2–9).' };
  }

  let encoded30 = 0;
  for (let i = 0; i < 6; i += 1) {
    const idx = ROOM_CODE_ALPHABET.indexOf(clean[i]);
    if (idx < 0) {
      return { valid: false, error: 'Mã lớp chứa ký tự không hợp lệ (tránh nhập 0, O, 1, I).' };
    }
    encoded30 = ((encoded30 << 5) | idx) >>> 0;
  }

  const combined30 = (encoded30 ^ ROOM_CODE_SALT) & 0x3FFFFFFF;
  const chk13 = (combined30 >>> 17) & 0x1FFF;
  const scrambledLow = combined30 & 0x1FFFF;
  const payload17 = (scrambledLow ^ ((chk13 * 0x45D9) & 0x1FFFF)) & 0x1FFFF;

  if (computeRoomChecksum13(payload17) !== chk13) {
    return { valid: false, error: 'Mã lớp chưa chính xác hoặc đã bị sai ký tự.' };
  }

  const gradeIdx = payload17 & 0x7;
  const gameIdx = (payload17 >>> 3) & 0x1F;
  const chapterMask = (payload17 >>> 8) & 0xFF;
  const guest = Boolean((payload17 >>> 16) & 0x1);

  const isGrade10WithC0 = gradeIdx === ROOM_GRADE10_WITH_C0_SLOT;
  const isGrade7 = gradeIdx === ROOM_GRADE7_SLOT;
  if ((!isGrade10WithC0 && !isGrade7 && gradeIdx >= ROOM_GRADE_SLOTS.length) || gameIdx >= ROOM_GAME_SLOTS.length) {
    return { valid: false, error: 'Mã lớp không khớp dữ liệu chương trình.' };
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
    return { valid: false, error: 'Cấu hình mã lớp không hợp lệ.' };
  }

  return {
    valid: true,
    code: clean,
    grade,
    chapterIds,
    gameId,
    guest,
  };
}

export function buildRoomJoinUrl({
  code,
  origin,
} = {}) {
  const cleanCode = normalizeRoomCodeInput(code);
  const baseOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  return `${baseOrigin}/join?code=${encodeURIComponent(cleanCode)}`;
}

function resolveGuestPreviewCheck(params, previewKey = PREVIEW_SECRET) {
  const configuredKey = String(previewKey || '').trim();
  if (DISABLED_PREVIEW_VALUES.has(configuredKey.toLowerCase())) {
    return { disabled: true, hasGuestParam: false, matched: false, expectedToken: null };
  }
  const urlGuest = params.get('guest');
  const urlPreview = params.get('preview');
  const hasGuestParam = urlGuest !== null || urlPreview !== null;
  if (configuredKey) {
    return {
      disabled: false,
      hasGuestParam,
      matched: urlPreview === configuredKey,
      expectedToken: configuredKey,
    };
  }
  return {
    disabled: false,
    hasGuestParam,
    matched: urlGuest === '1' || urlPreview === '1',
    expectedToken: 'default_guest_preview',
  };
}

/**
 * Xác định trạng thái truy cập từ URL + sessionStorage:
 * 1. isScopedStudent = true (có ?game=...&lock=1&sig=... hợp lệ và còn hạn exp nếu có)
 * 2. isTeacher = true (có ?key=<TEACHER_SECRET> hợp lệ hoặc đã đăng nhập qua sessionStorage)
 * 3. isGuestPreview = true (có ?guest=1 / ?preview=1 hoặc ?preview=<VITE_PREVIEW_KEY> hợp lệ, lưu tạm trong sessionStorage)
 * 4. isLocked = true (chưa đăng nhập, sai chữ ký hoặc link hết hạn với isExpired = true)
 */
export function resolveAccessState(
  search,
  storage = getDefaultStorage(),
  nowMs = Date.now(),
  previewKey = PREVIEW_SECRET,
  pathname,
) {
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
  const cleanPath = String(rawPath || '').toLowerCase().replace(/\/+$/, '');
  const isJoinRoute = cleanPath === '/join' || cleanPath.endsWith('/join') || params.get('join') === '1';
  const urlKey = params.get('key');
  const urlGame = params.get('game');
  const urlGrade = params.get('grade');
  const urlLock = params.get('lock');
  const urlSig = params.get('sig');
  const urlExp = params.get('exp');
  const urlCode = params.get('code');

  // 1. Ưu tiên kiểm tra link giao bài học sinh nếu URL có lock=1
  if (urlLock === '1') {
    if (urlGame && verifySig(urlGame, urlGrade || '', urlSig, urlExp || '')) {
      let expMs = null;
      if (urlExp !== null) {
        expMs = parseExpTimestampMs(urlExp);
        if (!expMs) {
          return buildAccessResult();
        }
        if (nowMs >= expMs) {
          safeStorageRemove(storage, STORAGE_SCOPED_KEY);
          return buildAccessResult({ isExpired: true, expiresAt: expMs });
        }
      }

      const normalizedGrade = urlGrade && urlGrade !== 'all' ? String(urlGrade) : null;
      const scoped = { allowedGame: urlGame, allowedGrade: normalizedGrade, expiresAt: expMs };
      safeStorageSet(storage, STORAGE_SCOPED_KEY, JSON.stringify(scoped));
      safeStorageRemove(storage, STORAGE_TEACHER_KEY);
      safeStorageRemove(storage, STORAGE_GUEST_KEY);
      safeStorageRemove(storage, STORAGE_ROOM_KEY);
      return buildAccessResult({
        isScopedStudent: true,
        isLocked: false,
        allowedGame: scoped.allowedGame,
        allowedGrade: scoped.allowedGrade,
        expiresAt: scoped.expiresAt,
      });
    }
    // Học sinh tự sửa tham số lock=1, exp hoặc sig sai -> khóa ngay
    return buildAccessResult();
  }

  // 2. Kiểm tra mã phòng 6 ký tự trên URL (/join?code=... hoặc ?code=...)
  if (urlCode !== null && String(urlCode).trim() !== '') {
    const decoded = decodeRoomCode(urlCode);
    if (decoded.valid) {
      const roomSession = {
        code: decoded.code,
        grade: decoded.grade,
        chapterIds: decoded.chapterIds,
        gameId: decoded.gameId,
        guest: decoded.guest,
      };
      safeStorageSet(storage, STORAGE_ROOM_KEY, JSON.stringify(roomSession));
      persistActiveRoomCode(decoded.code, storage);
      safeStorageRemove(storage, STORAGE_SCOPED_KEY);
      safeStorageRemove(storage, STORAGE_GUEST_KEY);
      return buildAccessResult({
        isRoomStudent: true,
        isGuestPreview: Boolean(decoded.guest),
        isLocked: false,
        allowedGame: decoded.gameId !== 'home' ? decoded.gameId : null,
        allowedGrade: decoded.grade !== 'all' ? String(decoded.grade) : null,
        roomCode: decoded.code,
        roomChapterIds: decoded.chapterIds,
      });
    }
    return buildAccessResult({ joinRequested: true });
  }

  // 3. Kiểm tra mã giáo viên từ URL hoặc sessionStorage
  if (urlKey !== null) {
    if (urlKey === TEACHER_SECRET) {
      safeStorageSet(storage, STORAGE_TEACHER_KEY, urlKey);
      safeStorageRemove(storage, STORAGE_SCOPED_KEY);
      safeStorageRemove(storage, STORAGE_GUEST_KEY);
      safeStorageRemove(storage, STORAGE_ROOM_KEY);
      return buildAccessResult({ isTeacher: true, isLocked: false });
    }
    return buildAccessResult();
  }

  const storedTeacher = safeStorageGet(storage, STORAGE_TEACHER_KEY);
  if (storedTeacher === TEACHER_SECRET) {
    return buildAccessResult({ isTeacher: true, isLocked: false });
  }

  // 4. Kiểm tra link xem thử công khai (?guest=1 / ?preview=1 hoặc ?preview=<VITE_PREVIEW_KEY>)
  const guestCheck = resolveGuestPreviewCheck(params, previewKey);
  if (guestCheck.hasGuestParam) {
    if (!guestCheck.disabled && guestCheck.matched) {
      safeStorageSet(storage, STORAGE_GUEST_KEY, guestCheck.expectedToken);
      safeStorageRemove(storage, STORAGE_SCOPED_KEY);
      safeStorageRemove(storage, STORAGE_ROOM_KEY);
      return buildAccessResult({ isGuestPreview: true, isLocked: false });
    }
    return buildAccessResult({ joinRequested: isJoinRoute });
  }

  // 5. Khôi phục phiên phòng 6 ký tự từ sessionStorage trong cùng tab (trừ khi vừa truy cập thẳng /join để nhập mã mới)
  const storedRoomRaw = safeStorageGet(storage, STORAGE_ROOM_KEY);
  if (storedRoomRaw && !isJoinRoute) {
    try {
      const parsed = JSON.parse(storedRoomRaw);
      if (parsed && parsed.code) {
        const verified = decodeRoomCode(parsed.code);
        if (verified.valid) {
          persistActiveRoomCode(verified.code, storage);
          return buildAccessResult({
            isRoomStudent: true,
            isGuestPreview: Boolean(verified.guest),
            isLocked: false,
            allowedGame: verified.gameId !== 'home' ? verified.gameId : null,
            allowedGrade: verified.grade !== 'all' ? String(verified.grade) : null,
            roomCode: verified.code,
            roomChapterIds: verified.chapterIds,
          });
        }
      }
    } catch {
      /* ignore */
    }
  }

  // 6. Khôi phục phiên xem thử từ sessionStorage trong cùng tab (refresh / chuyển trang giữ phiên, tab mới sạch sẽ bị khóa)
  const storedGuest = safeStorageGet(storage, STORAGE_GUEST_KEY);
  if (!guestCheck.disabled && storedGuest && storedGuest === guestCheck.expectedToken) {
    return buildAccessResult({ isGuestPreview: true, isLocked: false });
  }

  // 7. Khôi phục phiên học sinh đã mở link giao bài hợp lệ trước đó (nếu chưa hết hạn)
  const storedScopedRaw = safeStorageGet(storage, STORAGE_SCOPED_KEY);
  if (storedScopedRaw) {
    try {
      const parsed = JSON.parse(storedScopedRaw);
      if (parsed && parsed.allowedGame) {
        if (parsed.expiresAt && nowMs >= Number(parsed.expiresAt)) {
          safeStorageRemove(storage, STORAGE_SCOPED_KEY);
          return buildAccessResult({ isExpired: true, expiresAt: Number(parsed.expiresAt) });
        }
        return buildAccessResult({
          isScopedStudent: true,
          isLocked: false,
          allowedGame: parsed.allowedGame,
          allowedGrade: parsed.allowedGrade || null,
          expiresAt: parsed.expiresAt || null,
        });
      }
    } catch {
      /* ignore */
    }
  }

  // 8. Mặc định khóa truy cập khi không có key, preview, mã lớp hay link giao bài hợp lệ
  return buildAccessResult({ joinRequested: isJoinRoute });
}

/**
 * Tạo đoạn báo cáo ngắn gọn chuẩn để học sinh dán trực tiếp vào Zalo gửi giáo viên.
 */
export function formatStudentZaloReport({
  gameTitle = 'ChemGames Hub',
  gradeLabel = '',
  correctCount = 0,
  doneCount = 0,
  wrongTopics = [],
} = {}) {
  const titlePart = gradeLabel ? `${gameTitle} (${gradeLabel})` : `${gameTitle}`;
  const uniqueWrong = Array.from(
    new Set((wrongTopics || []).map((t) => String(t || '').trim()).filter(Boolean)),
  );
  const reviewPart =
    doneCount === 0
      ? 'Chưa hoàn thành câu nào'
      : uniqueWrong.length > 0
      ? `${uniqueWrong.slice(0, 6).join(', ')}${uniqueWrong.length > 6 ? '...' : ''}`
      : 'Không có (Hoàn thành tốt)';
  return `[ChemGames Hub] Báo cáo luyện tập | Trò chơi: ${titlePart} | Đúng: ${correctCount}/${doneCount} câu | Cần ôn lại: ${reviewPart}.`;
}

export function unlockWithTeacherCode(code, storage = getDefaultStorage()) {
  const cleaned = String(code || '').trim();
  if (cleaned === TEACHER_SECRET) {
    safeStorageSet(storage, STORAGE_TEACHER_KEY, cleaned);
    safeStorageRemove(storage, STORAGE_SCOPED_KEY);
    safeStorageRemove(storage, STORAGE_GUEST_KEY);
    safeStorageRemove(storage, STORAGE_ROOM_KEY);
    return true;
  }
  return false;
}

export function unlockWithCredentials(username, password, storage = getDefaultStorage()) {
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  if (cleanUser === ADMIN_USER && cleanPass === ADMIN_PASS) {
    safeStorageSet(storage, STORAGE_TEACHER_KEY, TEACHER_SECRET);
    safeStorageRemove(storage, STORAGE_SCOPED_KEY);
    safeStorageRemove(storage, STORAGE_GUEST_KEY);
    safeStorageRemove(storage, STORAGE_ROOM_KEY);
    return true;
  }
  return false;
}

/**
 * Mở khóa trực tiếp bằng Mã lớp 6 ký tự (ở chế độ học sinh/khách, không bật quyền giáo viên).
 */
export function unlockWithRoomCode(rawCode, storage = getDefaultStorage()) {
  const decoded = decodeRoomCode(rawCode);
  if (!decoded.valid) {
    return { ok: false, error: decoded.error || 'Mã lớp 6 ký tự chưa hợp lệ.' };
  }
  const roomSession = {
    code: decoded.code,
    grade: decoded.grade,
    chapterIds: decoded.chapterIds,
    gameId: decoded.gameId,
    guest: decoded.guest,
  };
  safeStorageSet(storage, STORAGE_ROOM_KEY, JSON.stringify(roomSession));
  persistActiveRoomCode(decoded.code, storage);
  safeStorageRemove(storage, STORAGE_TEACHER_KEY);
  safeStorageRemove(storage, STORAGE_SCOPED_KEY);
  safeStorageRemove(storage, STORAGE_GUEST_KEY);

  return {
    ok: true,
    decoded,
    accessState: buildAccessResult({
      isRoomStudent: true,
      isGuestPreview: Boolean(decoded.guest),
      isLocked: false,
      allowedGame: decoded.gameId !== 'home' ? decoded.gameId : null,
      allowedGrade: decoded.grade !== 'all' ? String(decoded.grade) : null,
      roomCode: decoded.code,
      roomChapterIds: decoded.chapterIds,
    }),
  };
}

export function logoutTeacherAccess(storage = getDefaultStorage()) {
  safeStorageRemove(storage, STORAGE_TEACHER_KEY);
  safeStorageRemove(storage, STORAGE_SCOPED_KEY);
  safeStorageRemove(storage, STORAGE_GUEST_KEY);
  safeStorageRemove(storage, STORAGE_ROOM_KEY);
  clearActiveRoomCode(storage);
}

/**
 * Thoát chế độ xem thử / phiên truy cập hiện tại: xóa sessionStorage, dọn query URL và trả về trạng thái khóa.
 */
export function exitAccessSession(
  storage = getDefaultStorage(),
  win = typeof window !== 'undefined' ? window : null,
) {
  logoutTeacherAccess(storage);
  if (win && win.history && typeof win.history.replaceState === 'function') {
    const rawPath = win.location?.pathname || '/';
    const cleanPath = rawPath.toLowerCase().endsWith('/join') ? '/' : rawPath;
    const hash = win.location?.hash || '';
    win.history.replaceState(null, '', `${cleanPath}${hash}`);
  }
  return buildAccessResult();
}
