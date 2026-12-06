// ==================== TIẾN ĐỘ HỌC SINH, ÔN TẬP CÂU SAI (SPACED REPETITION) & MÃ KHÔI PHỤC ẨN DANH ====================

export const STORAGE_PROGRESS_KEY = 'chemgames_student_progress_v1';
const BACKUP_PREFIX = 'CGV5-';

function getLocalStorageSafe(explicitStorage) {
  if (explicitStorage !== undefined) return explicitStorage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getTodayDateStr(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isYesterdayStr(prevDateStr, todayStr) {
  if (!prevDateStr || !todayStr) return false;
  const p = new Date(`${prevDateStr}T00:00:00Z`);
  const t = new Date(`${todayStr}T00:00:00Z`);
  if (Number.isNaN(p.getTime()) || Number.isNaN(t.getTime())) return false;
  const diffDays = Math.round((t.getTime() - p.getTime()) / (24 * 3600 * 1000));
  return diffDays === 1;
}

export function createEmptyProgress() {
  return {
    v: 1,
    streak: 0,
    bestStreak: 0,
    lastStudyDate: null,
    totalCorrect: 0,
    wrongItems: {}, // { [itemId]: { wrongCount, consecutiveCorrect, lastWrongAt } }
    solvedIds: [],
  };
}

export function normalizeProgress(raw) {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== 'object') return base;

  const wrongItems = {};
  if (raw.wrongItems && typeof raw.wrongItems === 'object') {
    for (const [id, entry] of Object.entries(raw.wrongItems)) {
      if (!id || !entry || typeof entry !== 'object') continue;
      const wrongCount = Math.max(1, Math.floor(Number(entry.wrongCount) || 1));
      const consecutiveCorrect = Math.max(0, Math.min(1, Math.floor(Number(entry.consecutiveCorrect) || 0)));
      wrongItems[String(id)] = {
        wrongCount,
        consecutiveCorrect,
        lastWrongAt: Number(entry.lastWrongAt) || 0,
      };
    }
  }

  const solvedIds = Array.from(
    new Set((Array.isArray(raw.solvedIds) ? raw.solvedIds : []).map((x) => String(x || '').trim()).filter(Boolean)),
  );

  const streak = Math.max(0, Math.floor(Number(raw.streak) || 0));
  const bestStreak = Math.max(streak, Math.floor(Number(raw.bestStreak) || 0));

  return {
    v: 1,
    streak,
    bestStreak,
    lastStudyDate: typeof raw.lastStudyDate === 'string' && raw.lastStudyDate ? raw.lastStudyDate : null,
    totalCorrect: Math.max(0, Math.floor(Number(raw.totalCorrect) || 0)),
    wrongItems,
    solvedIds,
  };
}

export function loadStudentProgress(storage) {
  const target = getLocalStorageSafe(storage);
  if (!target) return createEmptyProgress();
  try {
    const raw = target.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return createEmptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

export function saveStudentProgress(progress, storage) {
  const normalized = normalizeProgress(progress);
  const target = getLocalStorageSafe(storage);
  if (!target) return normalized;
  try {
    target.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(normalized));
  } catch {
    /* ignore */
  }
  return normalized;
}

/**
 * Ghi nhận kết quả một câu trả lời:
 * - Nếu sai: đưa vào wrongItems với consecutiveCorrect = 0.
 * - Nếu đúng: tăng totalCorrect, thêm vào solvedIds; nếu câu đó đang nằm trong wrongItems thì tăng consecutiveCorrect,
 *   khi consecutiveCorrect >= 2 sẽ TỰ ĐỘNG GỠ khỏi wrongItems (Spaced Repetition).
 * - Cập nhật chuỗi ngày học (streak) hằng ngày.
 */
export function recordStudentAttempt(
  prevProgress,
  { itemId = '', isCorrect = false, nowMs = Date.now(), dateStr = getTodayDateStr(nowMs) } = {},
) {
  const base = normalizeProgress(prevProgress);
  const cleanId = String(itemId || '').trim();
  const nextWrong = { ...base.wrongItems };
  const solvedSet = new Set(base.solvedIds);

  // Cập nhật chuỗi ngày học (Daily Streak)
  let nextStreak = base.streak;
  if (!base.lastStudyDate) {
    nextStreak = 1;
  } else if (base.lastStudyDate === dateStr) {
    nextStreak = Math.max(1, base.streak);
  } else if (isYesterdayStr(base.lastStudyDate, dateStr)) {
    nextStreak = base.streak + 1;
  } else {
    nextStreak = 1;
  }
  const nextBestStreak = Math.max(base.bestStreak, nextStreak);
  let nextTotalCorrect = base.totalCorrect;

  if (cleanId) {
    if (isCorrect) {
      nextTotalCorrect += 1;
      solvedSet.add(cleanId);
      if (nextWrong[cleanId]) {
        const nextConsecutive = (nextWrong[cleanId].consecutiveCorrect || 0) + 1;
        if (nextConsecutive >= 2) {
          delete nextWrong[cleanId];
        } else {
          nextWrong[cleanId] = {
            ...nextWrong[cleanId],
            consecutiveCorrect: nextConsecutive,
          };
        }
      }
    } else {
      const prevEntry = nextWrong[cleanId];
      nextWrong[cleanId] = {
        wrongCount: (prevEntry?.wrongCount || 0) + 1,
        consecutiveCorrect: 0,
        lastWrongAt: nowMs,
      };
    }
  } else if (isCorrect) {
    nextTotalCorrect += 1;
  }

  return {
    v: 1,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    lastStudyDate: dateStr,
    totalCorrect: nextTotalCorrect,
    wrongItems: nextWrong,
    solvedIds: Array.from(solvedSet),
  };
}

export function getWrongItemIds(progress) {
  const p = normalizeProgress(progress);
  return Object.keys(p.wrongItems);
}

/**
 * Tính các huy hiệu chương đã mở khóa dựa trên số câu đã giải đúng trong từng (grade, chapterId).
 */
export function computeChapterBadges(solvedIds = [], allData = [], curriculumTree = {}) {
  const solvedSet = new Set(solvedIds || []);
  const totalsByChapter = new Map();
  const solvedByChapter = new Map();

  for (const item of allData || []) {
    if (!item?.chapterId || !item?.grade) continue;
    const key = `${item.grade}::${item.chapterId}`;
    totalsByChapter.set(key, (totalsByChapter.get(key) || 0) + 1);
    if (solvedSet.has(item.id)) {
      solvedByChapter.set(key, (solvedByChapter.get(key) || 0) + 1);
    }
  }

  const badges = [];
  for (const [gradeKey, tree] of Object.entries(curriculumTree || {})) {
    for (const ch of tree?.chapters || []) {
      const key = `${gradeKey}::${ch.id}`;
      const total = totalsByChapter.get(key) || 0;
      const solved = solvedByChapter.get(key) || 0;
      if (total > 0 && solved >= Math.min(3, total)) {
        badges.push({
          key,
          grade: Number(gradeKey),
          chapterId: ch.id,
          label: ch.label || ch.title,
          solved,
          total,
          mastered: solved >= total,
        });
      }
    }
  }
  return badges;
}

function toBase64UrlUtf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64UrlUtf8(b64u) {
  const padded = `${b64u.replace(/-/g, '+').replace(/_/g, '/')}${'==='.slice((b64u.length + 3) % 4)}`;
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function computeBackupHash(payloadStr) {
  let h1 = 0x811C9DC5;
  for (let i = 0; i < payloadStr.length; i += 1) {
    h1 ^= payloadStr.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193) >>> 0;
  }
  return h1.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
}

/**
 * Xuất chuỗi mã khôi phục tiến độ ẩn danh ngắn gọn.
 */
export function encodeProgressBackup(progress) {
  const p = normalizeProgress(progress);
  const compact = [
    1,
    p.streak,
    p.bestStreak,
    p.lastStudyDate || '',
    p.totalCorrect,
    Object.entries(p.wrongItems).map(([id, entry]) => [id, entry.wrongCount, entry.consecutiveCorrect]),
    p.solvedIds,
  ];
  const encodedBody = toBase64UrlUtf8(JSON.stringify(compact));
  const chk = computeBackupHash(encodedBody);
  return `${BACKUP_PREFIX}${encodedBody}.${chk}`;
}

/**
 * Khôi phục tiến độ từ mã sao lưu ẩn danh.
 */
export function decodeProgressBackup(rawCode = '') {
  const clean = String(rawCode || '').trim();
  if (!clean.startsWith(BACKUP_PREFIX)) {
    return { ok: false, error: 'Mã sao lưu không hợp lệ (cần bắt đầu bằng CGV5-).' };
  }
  const rest = clean.slice(BACKUP_PREFIX.length);
  const dotIdx = rest.lastIndexOf('.');
  if (dotIdx <= 0) {
    return { ok: false, error: 'Định dạng mã sao lưu bị thiếu phần kiểm tra toàn vẹn.' };
  }
  const encodedBody = rest.slice(0, dotIdx);
  const chk = rest.slice(dotIdx + 1).toUpperCase();
  if (computeBackupHash(encodedBody) !== chk) {
    return { ok: false, error: 'Mã sao lưu bị sai hoặc thiếu ký tự — không thể giải mã.' };
  }

  try {
    const parsed = JSON.parse(fromBase64UrlUtf8(encodedBody));
    if (!Array.isArray(parsed) || parsed[0] !== 1) {
      return { ok: false, error: 'Phiên bản mã sao lưu không tương thích.' };
    }
    const wrongItems = {};
    for (const row of Array.isArray(parsed[5]) ? parsed[5] : []) {
      if (Array.isArray(row) && row[0]) {
        wrongItems[String(row[0])] = {
          wrongCount: Math.max(1, Number(row[1]) || 1),
          consecutiveCorrect: Math.max(0, Math.min(1, Number(row[2]) || 0)),
          lastWrongAt: Date.now(),
        };
      }
    }
    const progress = normalizeProgress({
      v: 1,
      streak: parsed[1],
      bestStreak: parsed[2],
      lastStudyDate: parsed[3] || null,
      totalCorrect: parsed[4],
      wrongItems,
      solvedIds: Array.isArray(parsed[6]) ? parsed[6] : [],
    });
    return { ok: true, progress };
  } catch {
    return { ok: false, error: 'Không thể đọc dữ liệu từ mã sao lưu này.' };
  }
}
