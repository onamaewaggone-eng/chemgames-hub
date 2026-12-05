// ==================== QUẢN LÝ PHÂN QUYỀN TRUY CẬP THEO URL (SCOPED ACCESS LINK) ====================

export const TEACHER_SECRET =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_TEACHER_KEY) ||
  'congtienchem2026';

export const ADMIN_USER =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ADMIN_USER) ||
  'congtien99';

export const ADMIN_PASS =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ADMIN_PASS) ||
  'Tien@1999';

const STORAGE_TEACHER_KEY = 'chemgames_teacher_key';
const STORAGE_SCOPED_KEY = 'chemgames_scoped_access';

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

/**
 * Xác định trạng thái truy cập từ URL + sessionStorage:
 * 1. isTeacher = true (có ?key=<TEACHER_SECRET> hợp lệ hoặc đã đăng nhập qua sessionStorage)
 * 2. isScopedStudent = true (có ?game=...&lock=1&sig=... hợp lệ và còn hạn exp nếu có)
 * 3. isLocked = true (chưa đăng nhập, sai chữ ký hoặc link hết hạn với isExpired = true)
 */
export function resolveAccessState(search, storage = getDefaultStorage(), nowMs = Date.now()) {
  const rawSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
      ? window.location.search
      : '';
  const params = new URLSearchParams(rawSearch || '');
  const urlKey = params.get('key');
  const urlGame = params.get('game');
  const urlGrade = params.get('grade');
  const urlLock = params.get('lock');
  const urlSig = params.get('sig');
  const urlExp = params.get('exp');

  // 1. Ưu tiên kiểm tra link giao bài học sinh nếu URL có lock=1
  if (urlLock === '1') {
    if (urlGame && verifySig(urlGame, urlGrade || '', urlSig, urlExp || '')) {
      let expMs = null;
      if (urlExp !== null) {
        expMs = parseExpTimestampMs(urlExp);
        if (!expMs) {
          return {
            isTeacher: false,
            isScopedStudent: false,
            isLocked: true,
            isExpired: false,
            allowedGame: null,
            allowedGrade: null,
            expiresAt: null,
          };
        }
        if (nowMs >= expMs) {
          safeStorageRemove(storage, STORAGE_SCOPED_KEY);
          return {
            isTeacher: false,
            isScopedStudent: false,
            isLocked: true,
            isExpired: true,
            allowedGame: null,
            allowedGrade: null,
            expiresAt: expMs,
          };
        }
      }

      const normalizedGrade = urlGrade && urlGrade !== 'all' ? String(urlGrade) : null;
      const scoped = { allowedGame: urlGame, allowedGrade: normalizedGrade, expiresAt: expMs };
      safeStorageSet(storage, STORAGE_SCOPED_KEY, JSON.stringify(scoped));
      safeStorageRemove(storage, STORAGE_TEACHER_KEY);
      return {
        isTeacher: false,
        isScopedStudent: true,
        isLocked: false,
        isExpired: false,
        allowedGame: scoped.allowedGame,
        allowedGrade: scoped.allowedGrade,
        expiresAt: scoped.expiresAt,
      };
    }
    // Học sinh tự sửa tham số lock=1, exp hoặc sig sai -> khóa ngay
    return {
      isTeacher: false,
      isScopedStudent: false,
      isLocked: true,
      isExpired: false,
      allowedGame: null,
      allowedGrade: null,
      expiresAt: null,
    };
  }

  // 2. Kiểm tra mã giáo viên từ URL hoặc sessionStorage
  if (urlKey !== null) {
    if (urlKey === TEACHER_SECRET) {
      safeStorageSet(storage, STORAGE_TEACHER_KEY, urlKey);
      safeStorageRemove(storage, STORAGE_SCOPED_KEY);
      return {
        isTeacher: true,
        isScopedStudent: false,
        isLocked: false,
        isExpired: false,
        allowedGame: null,
        allowedGrade: null,
        expiresAt: null,
      };
    }
    return {
      isTeacher: false,
      isScopedStudent: false,
      isLocked: true,
      isExpired: false,
      allowedGame: null,
      allowedGrade: null,
      expiresAt: null,
    };
  }

  const storedTeacher = safeStorageGet(storage, STORAGE_TEACHER_KEY);
  if (storedTeacher === TEACHER_SECRET) {
    return {
      isTeacher: true,
      isScopedStudent: false,
      isLocked: false,
      isExpired: false,
      allowedGame: null,
      allowedGrade: null,
      expiresAt: null,
    };
  }

  // 3. Khôi phục phiên học sinh đã mở link giao bài hợp lệ trước đó (nếu chưa hết hạn)
  const storedScopedRaw = safeStorageGet(storage, STORAGE_SCOPED_KEY);
  if (storedScopedRaw) {
    try {
      const parsed = JSON.parse(storedScopedRaw);
      if (parsed && parsed.allowedGame) {
        if (parsed.expiresAt && nowMs >= Number(parsed.expiresAt)) {
          safeStorageRemove(storage, STORAGE_SCOPED_KEY);
          return {
            isTeacher: false,
            isScopedStudent: false,
            isLocked: true,
            isExpired: true,
            allowedGame: null,
            allowedGrade: null,
            expiresAt: Number(parsed.expiresAt),
          };
        }
        return {
          isTeacher: false,
          isScopedStudent: true,
          isLocked: false,
          isExpired: false,
          allowedGame: parsed.allowedGame,
          allowedGrade: parsed.allowedGrade || null,
          expiresAt: parsed.expiresAt || null,
        };
      }
    } catch {
      /* ignore */
    }
  }

  // 4. Mặc định khóa truy cập khi không có key hoặc link giao bài hợp lệ
  return {
    isTeacher: false,
    isScopedStudent: false,
    isLocked: true,
    isExpired: false,
    allowedGame: null,
    allowedGrade: null,
    expiresAt: null,
  };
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
      : 'Không có (Hoàn thành tốt!)';
  return `[ChemGames Hub] Báo cáo luyện tập | Trò chơi: ${titlePart} | Đúng: ${correctCount}/${doneCount} câu | Cần ôn lại: ${reviewPart}.`;
}

export function unlockWithTeacherCode(code, storage = getDefaultStorage()) {
  const cleaned = String(code || '').trim();
  if (cleaned === TEACHER_SECRET) {
    safeStorageSet(storage, STORAGE_TEACHER_KEY, cleaned);
    safeStorageRemove(storage, STORAGE_SCOPED_KEY);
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
    return true;
  }
  return false;
}

export function logoutTeacherAccess(storage = getDefaultStorage()) {
  safeStorageRemove(storage, STORAGE_TEACHER_KEY);
  safeStorageRemove(storage, STORAGE_SCOPED_KEY);
}
