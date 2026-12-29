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
    xp: 0,
    wrongItems: {}, // { [itemId]: { wrongCount, consecutiveCorrect, lastWrongAt } }
    solvedIds: [],
    topicStats: {}, // { [chapterKey]: { label, grade, chapterId, correct, total } }
    daily: {
      dateStr: null,
      correctToday: 0,
      maxComboToday: 0,
      wrongReviewedToday: 0,
    },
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

  const topicStats = {};
  if (raw.topicStats && typeof raw.topicStats === 'object') {
    for (const [k, st] of Object.entries(raw.topicStats)) {
      if (!k || !st || typeof st !== 'object') continue;
      const total = Math.max(0, Math.floor(Number(st.total) || 0));
      const correct = Math.max(0, Math.min(total, Math.floor(Number(st.correct) || 0)));
      if (total > 0) {
        topicStats[String(k)] = {
          label: String(st.label || k),
          grade: Number(st.grade) || 10,
          chapterId: String(st.chapterId || ''),
          correct,
          total,
        };
      }
    }
  }

  const rawDaily = raw.daily && typeof raw.daily === 'object' ? raw.daily : {};
  const streak = Math.max(0, Math.floor(Number(raw.streak) || 0));
  const bestStreak = Math.max(streak, Math.floor(Number(raw.bestStreak) || 0));

  return {
    v: 1,
    streak,
    bestStreak,
    lastStudyDate: typeof raw.lastStudyDate === 'string' && raw.lastStudyDate ? raw.lastStudyDate : null,
    totalCorrect: Math.max(0, Math.floor(Number(raw.totalCorrect) || 0)),
    xp: Math.max(0, Math.floor(Number(raw.xp) || 0)),
    wrongItems,
    solvedIds,
    topicStats,
    daily: {
      dateStr: typeof rawDaily.dateStr === 'string' && rawDaily.dateStr ? rawDaily.dateStr : null,
      correctToday: Math.max(0, Math.floor(Number(rawDaily.correctToday) || 0)),
      maxComboToday: Math.max(0, Math.floor(Number(rawDaily.maxComboToday) || 0)),
      wrongReviewedToday: Math.max(0, Math.floor(Number(rawDaily.wrongReviewedToday) || 0)),
    },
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
  {
    itemId = '',
    isCorrect = false,
    grade = null,
    chapterId = '',
    chapterLabel = '',
    comboCount = 0,
    nowMs = Date.now(),
    dateStr = getTodayDateStr(nowMs),
    enableScoring = true,
  } = {},
) {
  const base = normalizeProgress(prevProgress);
  const cleanId = String(itemId || '').trim();
  const nextWrong = { ...base.wrongItems };
  const solvedSet = new Set(base.solvedIds);
  const nextTopicStats = { ...base.topicStats };

  // Reset daily counters khi sang ngày mới
  const sameDay = base.daily?.dateStr === dateStr;
  let correctToday = sameDay ? base.daily.correctToday : 0;
  let maxComboToday = sameDay ? base.daily.maxComboToday : 0;
  let wrongReviewedToday = sameDay ? base.daily.wrongReviewedToday : 0;
  let nextXp = base.xp || 0;

  // Cập nhật chuỗi ngày học (Daily Streak) — chỉ ghi khi bật tính điểm
  let nextStreak = base.streak;
  let nextBestStreak = base.bestStreak;
  let nextLastStudyDate = base.lastStudyDate;
  if (enableScoring) {
    if (!base.lastStudyDate) {
      nextStreak = 1;
    } else if (base.lastStudyDate === dateStr) {
      nextStreak = Math.max(1, base.streak);
    } else if (isYesterdayStr(base.lastStudyDate, dateStr)) {
      nextStreak = base.streak + 1;
    } else {
      nextStreak = 1;
    }
    nextBestStreak = Math.max(base.bestStreak, nextStreak);
    nextLastStudyDate = dateStr;
  }
  let nextTotalCorrect = base.totalCorrect;

  if (isCorrect) {
    if (enableScoring) {
      correctToday += 1;
      maxComboToday = Math.max(maxComboToday, Number(comboCount) || 1);
      nextXp += 10;
    }
  }

  // Ghi nhận thống kê theo từng Chương/Chuyên đề cho Phân tích năng lực
  if (grade && chapterId) {
    const tKey = `${grade}::${chapterId}`;
    const prevTopic = nextTopicStats[tKey];
    nextTopicStats[tKey] = {
      label: chapterLabel || prevTopic?.label || chapterId,
      grade: Number(grade),
      chapterId: String(chapterId),
      total: (prevTopic?.total || 0) + 1,
      correct: (prevTopic?.correct || 0) + (isCorrect ? 1 : 0),
    };
  }

  if (cleanId) {
    if (isCorrect) {
      nextTotalCorrect += 1;
      solvedSet.add(cleanId);
      if (nextWrong[cleanId]) {
        if (enableScoring) {
          wrongReviewedToday += 1;
          nextXp += 15;
        }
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
    lastStudyDate: nextLastStudyDate,
    totalCorrect: nextTotalCorrect,
    xp: nextXp,
    wrongItems: nextWrong,
    solvedIds: Array.from(solvedSet),
    topicStats: nextTopicStats,
    daily: enableScoring
      ? {
          dateStr,
          correctToday,
          maxComboToday,
          wrongReviewedToday,
        }
      : base.daily,
  };
}

export const CHEM_RANKS = [
  { minXp: 600, title: 'Bậc thầy Hóa học', badge: 'IV' },
  { minXp: 300, title: 'Chuyên gia Phản ứng', badge: 'III' },
  { minXp: 100, title: 'Học giả Nguyên tử', badge: 'II' },
  { minXp: 0, title: 'Tân binh Phòng Lab', badge: 'I' },
];

export function getChemRank(xp = 0) {
  const numXp = Math.max(0, Math.floor(Number(xp) || 0));
  return CHEM_RANKS.find((r) => numXp >= r.minXp) || CHEM_RANKS[CHEM_RANKS.length - 1];
}

/**
 * Tự động tạo 3 Nhiệm vụ hằng ngày kèm tiến độ & XP thưởng.
 */
export function computeDailyQuests(progress, dateStr = getTodayDateStr()) {
  const p = normalizeProgress(progress);
  const isToday = p.daily?.dateStr === dateStr;
  const correctToday = isToday ? p.daily.correctToday : 0;
  const maxComboToday = isToday ? p.daily.maxComboToday : 0;
  const wrongReviewedToday = isToday ? p.daily.wrongReviewedToday : 0;

  return [
    {
      id: 'quest_correct_10',
      title: 'Đạt 10 câu đúng trong ngày',
      current: Math.min(10, correctToday),
      target: 10,
      xpReward: 50,
      completed: correctToday >= 10,
    },
    {
      id: 'quest_combo_5',
      title: 'Chuỗi 5 câu đúng liên tiếp',
      current: Math.min(5, maxComboToday),
      target: 5,
      xpReward: 40,
      completed: maxComboToday >= 5,
    },
    {
      id: 'quest_review_3',
      title: 'Ôn lại 3 câu hay sai',
      current: Math.min(3, wrongReviewedToday),
      target: 3,
      xpReward: 60,
      completed: wrongReviewedToday >= 3,
    },
  ];
}

/**
 * Thống kê tỷ lệ % làm đúng theo từng chuyên đề/chương; gắn nhãn "Cần củng cố" nếu < 60%.
 */
export function computeTopicAnalytics(progress) {
  const p = normalizeProgress(progress);
  return Object.entries(p.topicStats || {})
    .map(([key, st]) => {
      const accuracyPct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      return {
        key,
        grade: st.grade,
        chapterId: st.chapterId,
        label: st.label,
        correct: st.correct,
        total: st.total,
        accuracyPct,
        needsReview: accuracyPct < 60,
      };
    })
    .sort((a, b) => a.accuracyPct - b.accuracyPct);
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
  const topicEntries = Object.entries(p.topicStats || {}).map(([k, st]) => [
    k,
    st.label,
    st.grade,
    st.chapterId,
    st.correct,
    st.total,
  ]);
  const compact = [
    1,
    p.streak,
    p.bestStreak,
    p.lastStudyDate || '',
    p.totalCorrect,
    Object.entries(p.wrongItems).map(([id, entry]) => [id, entry.wrongCount, entry.consecutiveCorrect]),
    p.solvedIds,
    topicEntries,
    p.xp || 0,
  ];
  const encodedBody = toBase64UrlUtf8(JSON.stringify(compact));
  const chk = computeBackupHash(encodedBody);
  return `${BACKUP_PREFIX}${encodedBody}.${chk}`;
}

/**
 * Khôi phục tiến độ từ mã sao lưu ẩn danh (tương thích ngược 100% với mã CGV5- cũ 7 phần tử).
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
    return { ok: false, error: 'Mã sao lưu bị sai hoặc thiếu ký tự – không thể giải mã.' };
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
    const topicStats = {};
    for (const tRow of Array.isArray(parsed[7]) ? parsed[7] : []) {
      if (Array.isArray(tRow) && tRow[0]) {
        topicStats[String(tRow[0])] = {
          label: String(tRow[1] || tRow[0]),
          grade: Number(tRow[2]) || 10,
          chapterId: String(tRow[3] || ''),
          correct: Math.max(0, Number(tRow[4]) || 0),
          total: Math.max(0, Number(tRow[5]) || 0),
        };
      }
    }
    const progress = normalizeProgress({
      v: 1,
      streak: parsed[1],
      bestStreak: parsed[2],
      lastStudyDate: parsed[3] || null,
      totalCorrect: parsed[4],
      xp: Number(parsed[8]) || 0,
      wrongItems,
      solvedIds: Array.isArray(parsed[6]) ? parsed[6] : [],
      topicStats,
    });
    return { ok: true, progress };
  } catch {
    return { ok: false, error: 'Không thể đọc dữ liệu từ mã sao lưu này.' };
  }
}
