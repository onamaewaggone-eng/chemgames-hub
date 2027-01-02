// Quản lý lớp học và danh sách học sinh tự gõ mật khẩu (lưu cục bộ trên máy giáo viên).
import {
  MAX_STUDENTS,
  cleanName,
  passError,
  studentToken,
  buildKeys,
  randomPass,
  parseStudentList,
  duplicateNames,
} from './matKhauHocSinh.js';
import {
  buildRoomJoinUrl,
  createTimedRoomCode,
  formatRoomCode,
  formatVietnamExpiry,
} from './accessControl.js';
import { formatPhamViLabel } from './phamVi.js';
import { roomNow } from './gioMayChu.js';

export const CLASSES_STORAGE_KEY = 'chemgames_lop_v1';
export const LEGACY_GRADE_STUDENTS_KEY = 'chemgames_ds_hs_theo_khoi_v1';
export const LAST_CLASS_ID_KEY = 'chemgames_lop_chon_cuoi_v1';
export const ACTIVE_ROOMS_STORAGE_KEY = 'chemgames_phong_dang_mo';
export const ROOM_TURN_STORAGE_KEY = 'chemgames_room_turn_v1';

let idSeq = 0;
export function makeLocalId(prefix = 'id') {
  idSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${idSeq.toString(36)}`;
}

function getLocalStore(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeClassRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const students = Array.isArray(raw.students)
    ? raw.students
        .slice(0, MAX_STUDENTS)
        .map((s) => ({
          id: String(s?.id || makeLocalId('hs')),
          name: String(s?.name ?? ''),
          pass: String(s?.pass ?? ''),
        }))
    : [];
  const gradeStr = String(raw.grade ?? '10');
  const validGrade = ['all', '7', '8', '9', '10', '11', '12'].includes(gradeStr) ? gradeStr : '10';
  return {
    id: String(raw.id || makeLocalId('lop')),
    name: String(raw.name || (validGrade === 'all' ? 'Tất cả khối' : `Lớp ${validGrade}`)),
    grade: validGrade,
    students,
  };
}

/**
 * Tải danh sách lớp từ chemgames_lop_v1.
 * Lần đầu mở (chưa có chemgames_lop_v1): tự chuyển danh sách cũ ở chemgames_ds_hs_theo_khoi_v1
 * sang các lớp mới và cấp mật khẩu bằng randomPass, giữ nguyên khóa cũ.
 */
export function loadClasses(storage) {
  const store = getLocalStore(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(CLASSES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalizeClassRecord).filter(Boolean) : [];
    }

    // Chuyển dữ liệu cũ lần đầu, không xóa khóa cũ
    const legacyRaw = store.getItem(LEGACY_GRADE_STUDENTS_KEY);
    const migrated = [];
    if (legacyRaw) {
      const legacyMap = JSON.parse(legacyRaw);
      if (legacyMap && typeof legacyMap === 'object') {
        for (const [gradeKey, text] of Object.entries(legacyMap)) {
          const parsedRows = parseStudentList(text);
          if (parsedRows.length === 0) continue;
          const validGrade = ['all', '7', '8', '9', '10', '11', '12'].includes(String(gradeKey))
            ? String(gradeKey)
            : '10';
          migrated.push({
            id: makeLocalId('lop'),
            name: validGrade === 'all' ? 'Tất cả khối' : `Lớp ${validGrade}`,
            grade: validGrade,
            students: parsedRows.slice(0, MAX_STUDENTS).map((r) => ({
              id: makeLocalId('hs'),
              name: r.name,
              pass: r.pass || randomPass(),
            })),
          });
        }
      }
    }
    store.setItem(CLASSES_STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return [];
  }
}

export function saveClasses(classes, storage) {
  const store = getLocalStore(storage);
  const clean = (Array.isArray(classes) ? classes : []).map(normalizeClassRecord).filter(Boolean);
  try {
    store?.setItem(CLASSES_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    /* ignore */
  }
  return clean;
}

export function loadLastSelectedClassId(storage) {
  const store = getLocalStore(storage);
  try {
    return store?.getItem(LAST_CLASS_ID_KEY) || '';
  } catch {
    return '';
  }
}

export function saveLastSelectedClassId(classId, storage) {
  const store = getLocalStore(storage);
  try {
    if (!store) return;
    if (classId) store.setItem(LAST_CLASS_ID_KEY, String(classId));
    else store.removeItem(LAST_CLASS_ID_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Tải mọi phòng còn hạn (kể cả phòng đã ẩn) để kiểm tra trùng mã giữa các em / các lớp.
 */
export function loadAllUnexpiredRooms(nowMs = roomNow(), storage) {
  const store = getLocalStore(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(ACTIVE_ROOMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter((r) => {
      if (!r || !r.code || Number(r.expiresAt) <= nowMs) return false;
      if (r.needPin && r.version !== 2) return false;
      return true;
    });
    if (valid.length !== parsed.length) {
      store.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

/**
 * Tải danh sách phòng đang mở (không gồm phòng đã ẩn): tự xóa phòng hết hạn và phòng bản cũ.
 */
export function loadActiveRooms(nowMs = roomNow(), storage) {
  return loadAllUnexpiredRooms(nowMs, storage).filter((r) => !r.hidden);
}

export function saveActiveRooms(rooms, nowMs = roomNow(), storage) {
  const store = getLocalStore(storage);
  const incoming = (Array.isArray(rooms) ? rooms : []).filter((r) => {
    if (!r || !r.code || Number(r.expiresAt) <= nowMs) return false;
    if (r.needPin && r.version !== 2) return false;
    return true;
  });
  const incomingCodes = new Set(incoming.map((r) => r.code));
  const preservedHidden = loadAllUnexpiredRooms(nowMs, storage).filter(
    (r) => r.hidden && !incomingCodes.has(r.code),
  );
  const combined = [...incoming, ...preservedHidden];
  try {
    store?.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(combined));
  } catch {
    /* ignore */
  }
  return incoming.filter((r) => !r.hidden);
}

/**
 * Ẩn phòng khỏi danh sách hiển thị nhưng vẫn giữ bản ghi (hidden: true) đến khi hết hạn
 * để tránh tạo trùng mã phòng cho em khác hoặc lớp khác.
 */
export function hideActiveRoom(roomCode, nowMs = roomNow(), storage) {
  const store = getLocalStore(storage);
  const all = loadAllUnexpiredRooms(nowMs, storage).map((r) =>
    r.code === roomCode ? { ...r, hidden: true } : r,
  );
  try {
    store?.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
  return all.filter((r) => !r.hidden);
}

/**
 * Tạo mã phòng có hạn không trùng với bất kỳ phòng còn hạn nào của em khác hoặc lớp khác
 * (kể cả phòng đã ẩn). Trùng thì tăng lượt (0..7); hết cả 8 lượt thì lùi hạn thêm nửa giờ rồi tính lại.
 */
export function createUniqueTimedRoomCode({
  grade = 'all',
  chapterIds = [],
  gameId = 'home',
  hours = 12,
  needPin = false,
  ownerKey = '',
  startTurn = 0,
  now = roomNow(),
  existingRooms = null,
  storage,
} = {}) {
  const allRooms = Array.isArray(existingRooms) ? existingRooms : loadAllUnexpiredRooms(now, storage);
  const otherCodes = new Set(
    allRooms
      .filter((r) => {
        if (!r || !r.code || Number(r.expiresAt) <= now) return false;
        if (ownerKey && r.ownerKey && r.ownerKey === ownerKey) return false;
        return true;
      })
      .map((r) => r.code),
  );

  const HALF_HOUR_MS = 30 * 60 * 1000;
  const maxShiftSteps = Math.max(1, Math.floor((hours * 60) / 30) - 1);
  const baseTurn = ((Number(startTurn) || 0) % 8 + 8) % 8;

  for (let shift = 0; shift <= maxShiftSteps; shift += 1) {
    const effectiveNow = now - shift * HALF_HOUR_MS;
    for (let offset = 0; offset < 8; offset += 1) {
      const turn = (baseTurn + offset) % 8;
      const candidate = createTimedRoomCode({
        grade,
        chapterIds,
        gameId,
        hours,
        needPin,
        turn,
        now: effectiveNow,
      });
      if (candidate.expiresAt > now && !otherCodes.has(candidate.code)) {
        return candidate;
      }
    }
  }

  return createTimedRoomCode({
    grade,
    chapterIds,
    gameId,
    hours,
    needPin,
    turn: baseTurn,
    now,
  });
}

export function readNextRoomTurn(increment = false, storage) {
  const store = getLocalStore(storage);
  try {
    if (!store) return 0;
    const cur = Number(store.getItem(ROOM_TURN_STORAGE_KEY));
    const safeCur = Number.isInteger(cur) && cur >= 0 ? cur % 8 : 0;
    if (!increment) return safeCur;
    const next = (safeCur + 1) % 8;
    store.setItem(ROOM_TURN_STORAGE_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function validateClassStudents(students = []) {
  const list = Array.isArray(students) ? students : [];
  const dupFlags = duplicateNames(list);
  const passErrors = list.map((s) => passError(s?.pass ?? ''));
  const emptyNameFlags = list.map((s) => !cleanName(s?.name ?? ''));
  const hasDuplicate = dupFlags.some(Boolean);
  const hasPassError = passErrors.some(Boolean);
  const hasEmptyName = emptyNameFlags.some(Boolean);
  const tooMany = list.length > MAX_STUDENTS;
  return {
    valid: list.length > 0 && !hasDuplicate && !hasPassError && !hasEmptyName && !tooMany,
    dupFlags,
    passErrors,
    emptyNameFlags,
    hasDuplicate,
    hasPassError,
    hasEmptyName,
    tooMany,
  };
}

export function formatClassCopyText(students = []) {
  return (Array.isArray(students) ? students : [])
    .filter((s) => cleanName(s?.name))
    .map((s) => `${String(s.name).trim()}: ${String(s.pass || '').trim()}`)
    .join('\n');
}

export function buildPersonalRoomMessage({ roomCode, expiresAt, student, grade = 'all', chapterIds = [], origin } = {}) {
  const expStr = formatVietnamExpiry(expiresAt);
  const key = studentToken({ room: roomCode, name: student.name, pass: student.pass });
  const personalUrl = buildRoomJoinUrl({ studentName: student.name, keys: key, origin });
  const scopeText = formatPhamViLabel({ grade, chapterIds });
  return [
    `Xin chào ${student.name}`,
    `Phạm vi: ${scopeText}`,
    `Link vào bài: ${personalUrl}`,
    `Mã phòng: ${formatRoomCode(roomCode)}`,
    `Mật khẩu: ${student.pass}`,
    `Hạn dùng: ${expStr}`,
  ].join('\n');
}

export function buildGroupRoomMessage({ roomCode, expiresAt, grade, chapterIds = [], needPin, students = [], origin } = {}) {
  const expStr = formatVietnamExpiry(expiresAt);
  const scopeText = formatPhamViLabel({ grade, chapterIds });
  if (!needPin) {
    const url = buildRoomJoinUrl({ origin });
    return [
      `Mời các em vào làm bài (${scopeText})`,
      `Link vào phòng: ${url}`,
      `Mã phòng: ${formatRoomCode(roomCode)}`,
      `Hạn dùng: ${expStr}`,
    ].join('\n');
  }
  const cleanStudents = students.filter((s) => cleanName(s?.name) && !passError(s?.pass));
  if (cleanStudents.length === 1) {
    return buildPersonalRoomMessage({ roomCode, expiresAt, student: cleanStudents[0], grade, chapterIds, origin });
  }
  const keys = buildKeys({ room: roomCode, students: cleanStudents });
  const groupUrl = buildRoomJoinUrl({ keys, origin });
  return [
    `Mời các em vào làm bài (${scopeText})`,
    `Link vào phòng: ${groupUrl}`,
    `Mã phòng: ${formatRoomCode(roomCode)}`,
    'Mật khẩu: thầy gửi riêng cho từng em',
    `Hạn dùng: ${expStr}`,
  ].join('\n');
}
