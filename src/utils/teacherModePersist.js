/**
 * Helper lưu trữ trạng thái Chế độ Giáo viên (/?teacher=1) bằng localStorage
 * Tách riêng khỏi accessControl.js để giữ sạch quy chuẩn không nhúng localStorage trong accessControl.js.
 */

export const LEGACY_TEACHER_MODE_STORAGE_KEY = 'chemgames_teacher_mode';
export const TEACHER_MODE_STORAGE_KEY = 'chemgames_teacher_mode_v2';

function getSafeWindow(win) {
  if (win) return win;
  return typeof window !== 'undefined' ? window : null;
}

/**
 * Kiểm tra URL hiện tại có yêu cầu kích hoạt Chế độ Giáo viên (/?teacher=1 hoặc pathname /teacher=1) không.
 * Nếu người dùng lỡ gõ pathname `/teacher=1`, tự động chuẩn hóa sang `/?teacher=1` (giữ nguyên query params khác).
 */
export function detectAndNormalizeTeacherUrl(win = undefined) {
  const w = getSafeWindow(win);
  if (!w?.location) return false;
  try {
    const params = new URLSearchParams(w.location.search || '');
    const hasQueryTeacher = params.get('teacher') === '1';
    const rawPath = String(w.location.pathname || '/');
    const pathMatches = /\/teacher=1\/?$/i.test(rawPath);

    if (pathMatches) {
      const normalizedPath = rawPath.replace(/\/teacher=1\/?$/i, '') || '/';
      params.set('teacher', '1');
      const qs = params.toString();
      const nextUrl = `${normalizedPath}${qs ? `?${qs}` : ''}${w.location.hash || ''}`;
      if (typeof w.history?.replaceState === 'function') {
        w.history.replaceState(null, '', nextUrl);
      }
      return true;
    }

    return hasQueryTeacher;
  } catch {
    return false;
  }
}

export function readPersistedTeacherMode(win = undefined) {
  const w = getSafeWindow(win);
  try {
    w?.localStorage?.removeItem(LEGACY_TEACHER_MODE_STORAGE_KEY);
    return w?.localStorage?.getItem(TEACHER_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writePersistedTeacherMode(enabled, win = undefined) {
  const w = getSafeWindow(win);
  try {
    if (!w?.localStorage) return;
    w.localStorage.removeItem(LEGACY_TEACHER_MODE_STORAGE_KEY);
    if (enabled) {
      w.localStorage.setItem(TEACHER_MODE_STORAGE_KEY, '1');
    } else {
      w.localStorage.removeItem(TEACHER_MODE_STORAGE_KEY);
    }
  } catch {
    /* ignore storage quota / private mode */
  }
}

/**
 * Xóa tham số `teacher` (và `key`) khỏi URL hiện tại, chuẩn hóa pathname nếu có `/teacher=1`,
 * nhưng giữ nguyên toàn bộ tham số khác (như `?grade=10&game=lewis&tab=...`).
 */
export function stripTeacherParamFromUrl(win = undefined) {
  const w = getSafeWindow(win);
  if (!w?.location) return '';
  try {
    const params = new URLSearchParams(w.location.search || '');
    params.delete('teacher');
    params.delete('key');
    const rawPath = String(w.location.pathname || '/');
    const normalizedPath = /\/teacher=1\/?$/i.test(rawPath)
      ? rawPath.replace(/\/teacher=1\/?$/i, '') || '/'
      : rawPath;
    const qs = params.toString();
    const nextUrl = `${normalizedPath}${qs ? `?${qs}` : ''}${w.location.hash || ''}`;
    if (typeof w.history?.replaceState === 'function') {
      w.history.replaceState(null, '', nextUrl);
    }
    return nextUrl;
  } catch {
    return '';
  }
}
