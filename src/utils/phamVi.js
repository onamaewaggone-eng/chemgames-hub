// ==================== PHẠM VI HIỂN THỊ THEO KHỐI VÀ CHƯƠNG (PHẦN 1) ====================
import { getChaptersByGrade } from '../data/curriculumKNTT';

const ROMAN_TO_NUM = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
};

/**
 * Chuyển chuỗi chương (ví dụ "Chương I", "Chương 4", "Mở đầu", "Chuyên đề 1", "k10_c4")
 * sang mã chương chuẩn (chapterId) của khối tương ứng.
 */
export function resolveChapterIdFromLabel(grade, rawChapter) {
  if (rawChapter === null || rawChapter === undefined) return '';
  const text = String(rawChapter).trim();
  if (!text) return '';
  if (/^k\d+_(c\d+|cd\d+)$/i.test(text)) return text.toLowerCase();

  const gradeNum = Number(grade);
  if (!Number.isFinite(gradeNum)) return '';
  const chapters = getChaptersByGrade(gradeNum);
  if (!chapters.length) return '';

  const lower = text.toLowerCase();
  if (lower.includes('mở đầu') || lower === 'mo dau') {
    const intro = chapters.find((c) => c.id.endsWith('_c0'));
    return intro ? intro.id : '';
  }
  if (lower.includes('chuyên đề') || lower.includes('chuyen de')) {
    const cd = chapters.find((c) => c.id.includes('_cd'));
    return cd ? cd.id : '';
  }

  // Khớp trực tiếp theo code hoặc label
  const exact = chapters.find(
    (c) =>
      String(c.code || '').toLowerCase() === lower ||
      String(c.label || '').toLowerCase() === lower,
  );
  if (exact) return exact.id;

  // Tách số Ả Rập hoặc số La Mã sau chữ "Chương" / "Ch."
  const numMatch = text.match(/(?:chương|ch\.?)\s*(\d+)/i) || text.match(/^(\d+)$/);
  if (numMatch) {
    const n = Number(numMatch[1]);
    const byId = chapters.find((c) => c.id === `k${gradeNum}_c${n}`);
    if (byId) return byId.id;
  }

  const romanMatch = text.match(/(?:chương|ch\.?)\s*([IVX]+)\b/i) || text.match(/^([IVX]+)$/i);
  if (romanMatch) {
    const n = ROMAN_TO_NUM[romanMatch[1].toUpperCase()];
    if (n) {
      const byId = chapters.find((c) => c.id === `k${gradeNum}_c${n}`);
      if (byId) return byId.id;
    }
  }

  return '';
}

/**
 * Tạo đối tượng phạm vi chuẩn dùng chung toàn ứng dụng.
 * Với học sinh: phạm vi chỉ lấy từ mã phòng đã kiểm tra, không bao giờ mở rộng bởi tin đồng bộ hay bộ lọc.
 */
export function taoPhamVi({
  isTeacher = false,
  grade = 'all',
  chapterIds = [],
} = {}) {
  const gradeStr = grade === null || grade === undefined || grade === '' ? 'all' : String(grade);
  const allAllowed = Boolean(isTeacher || gradeStr === 'all');
  const gradeNum = allAllowed ? null : Number(gradeStr);
  const cleanChapters = Array.isArray(chapterIds)
    ? Array.from(new Set(chapterIds.map((c) => String(c || '').trim()).filter(Boolean)))
    : [];
  const allowedChapters = allAllowed || cleanChapters.length === 0 ? null : cleanChapters;
  return {
    allAllowed,
    isTeacher: Boolean(isTeacher),
    grade: allAllowed ? 'all' : String(gradeNum),
    gradeNum,
    chapterIds: allowedChapters ? [...allowedChapters] : [],
    allowedChapters,
  };
}

/**
 * Hàm dùng chung duy nhất trả lời: khối này, chương này có được xem không?
 * - Nếu không gắn chương (chapterId/chapterIds/chuong đều trống): xét theo khối.
 * - Nếu gắn chương: phải đúng khối VÀ thuộc danh sách chương được giao (nếu phòng có lọc chương).
 */
export function duocXemPhamVi(
  phamVi,
  { grade = null, grades = null, chapterId = null, chapterIds = null, chuong = null } = {},
) {
  if (!phamVi || phamVi.allAllowed) return true;
  const targetGrade = phamVi.gradeNum;
  if (!Number.isFinite(targetGrade)) return true;

  // 1. Kiểm tra khối lớp
  if (Array.isArray(grades) && grades.length > 0) {
    const numGrades = grades.map(Number).filter(Number.isFinite);
    if (numGrades.length > 0 && !numGrades.includes(targetGrade)) return false;
  } else if (grade !== null && grade !== undefined && grade !== '' && String(grade) !== 'all') {
    if (Number(grade) !== targetGrade) return false;
  }

  // 2. Kiểm tra chương (nếu phòng có lọc theo danh sách chương cụ thể)
  if (!Array.isArray(phamVi.allowedChapters) || phamVi.allowedChapters.length === 0) {
    return true;
  }

  const resolvedIds = [];
  if (chapterId) {
    const id = resolveChapterIdFromLabel(targetGrade, chapterId) || String(chapterId).trim();
    if (id) resolvedIds.push(id);
  }
  if (Array.isArray(chapterIds)) {
    for (const cid of chapterIds) {
      const id = resolveChapterIdFromLabel(targetGrade, cid) || String(cid || '').trim();
      if (id) resolvedIds.push(id);
    }
  }
  if (chuong) {
    const id = resolveChapterIdFromLabel(targetGrade, chuong);
    if (id) resolvedIds.push(id);
  }

  // Phần không gắn chương thì theo khối
  if (resolvedIds.length === 0) return true;

  return resolvedIds.some((id) => phamVi.allowedChapters.includes(id));
}

export function isSpecialTopicChapterId(chapterId = '') {
  return String(chapterId || '').includes('_cd');
}

/**
 * Tính danh sách chương cho chế độ "Từ đầu đến chương này" (1A.1 & 1A.2).
 * - Chuyên đề không nằm trong "từ đầu đến": bấm Chuyên đề thì chỉ xem chuyên đề đó.
 * - Với lớp 10: gồm cả Mở đầu (k10_c0) trừ khi excludeIntro = true (trò không có câu Mở đầu).
 */
export function computeChaptersUpTo(grade, chapterId, { excludeIntro = false } = {}) {
  const gradeNum = Number(grade);
  const targetId = String(chapterId || '').trim();
  if (!Number.isFinite(gradeNum) || !targetId) return [];
  const chapters = getChaptersByGrade(gradeNum);
  if (!chapters.length) return [];

  if (isSpecialTopicChapterId(targetId)) {
    return chapters.some((c) => c.id === targetId) ? [targetId] : [];
  }

  const regular = chapters.filter((c) => !isSpecialTopicChapterId(c.id));
  const idx = regular.findIndex((c) => c.id === targetId);
  if (idx < 0) return [];

  return regular
    .slice(0, idx + 1)
    .map((c) => c.id)
    .filter((id) => !(excludeIntro && id === 'k10_c0'));
}

function shortChapterToken(ch) {
  const code = String(ch?.code || ch?.id || '').trim();
  return code.replace(/^Chương\s+/i, '');
}

/**
 * Tạo chuỗi mô tả ngắn phạm vi học sinh xem được (1A.3 & 1B.5):
 * - Khối "all": "Lớp 7 đến 12"
 * - Chọn tất cả chương của khối: "Lớp 10, tất cả chương"
 * - Chọn một hoặc nhiều chương: "Lớp 10, chương 1 đến 4", "Lớp 10, Mở đầu và chương 1 đến 4", "Lớp 10, chương 4"
 */
export function formatPhamViLabel({ grade = 'all', chapterIds = [] } = {}) {
  if (!grade || String(grade) === 'all') return 'Lớp 7 đến 12';
  const gradeNum = Number(grade);
  if (!Number.isFinite(gradeNum)) return 'Lớp 7 đến 12';

  const clean = Array.isArray(chapterIds)
    ? Array.from(new Set(chapterIds.map((c) => String(c || '').trim()).filter(Boolean)))
    : [];
  if (clean.length === 0) return `Lớp ${gradeNum}, tất cả chương`;

  const allChapters = getChaptersByGrade(gradeNum);
  const selected = allChapters.filter((c) => clean.includes(c.id));
  if (selected.length === 0) return `Lớp ${gradeNum}, tất cả chương`;

  const hasIntro = selected.some((c) => c.id === 'k10_c0');
  const specials = selected.filter((c) => isSpecialTopicChapterId(c.id));
  const regulars = selected.filter((c) => c.id !== 'k10_c0' && !isSpecialTopicChapterId(c.id));
  const allRegulars = allChapters.filter((c) => c.id !== 'k10_c0' && !isSpecialTopicChapterId(c.id));

  const parts = [];
  if (hasIntro && regulars.length === 0 && specials.length === 0) {
    parts.push('Mở đầu');
  }

  if (regulars.length > 0) {
    // Kiểm tra xem các chương thường có liền mạch trong danh sách gốc không
    const indices = regulars.map((c) => allRegulars.findIndex((x) => x.id === c.id)).filter((i) => i >= 0);
    const isContiguous =
      indices.length >= 2 && indices.every((val, idx) => idx === 0 || val === indices[idx - 1] + 1);
    const chPhrase = isContiguous
      ? `chương ${shortChapterToken(regulars[0])} đến ${shortChapterToken(regulars[regulars.length - 1])}`
      : regulars.length === 1
        ? `chương ${shortChapterToken(regulars[0])}`
        : `chương ${regulars.map(shortChapterToken).join(', ')}`;
    if (hasIntro) {
      parts.push(`Mở đầu và ${chPhrase}`);
    } else {
      parts.push(chPhrase);
    }
  } else if (hasIntro && specials.length > 0) {
    parts.push('Mở đầu');
  }

  for (const sp of specials) {
    parts.push(sp.code || 'Chuyên đề');
  }

  return `Lớp ${gradeNum}, ${parts.join(', ')}`;
}

/**
 * Lọc gói tin đồng bộ điều hướng ở máy học sinh theo đúng phạm vi của mã phòng.
 * Không bao giờ đổi khối lớp hay bộ lọc chương.
 * Trả về { apply: false } nếu trò hoặc câu nằm ngoài phạm vi phòng (học sinh ở nguyên chỗ đang làm).
 */
export function resolveStudentNavSync({
  navPacket,
  allowedItems = [],
  allowedGame = null,
  allData = [],
  validGameIds = null,
} = {}) {
  if (!navPacket || typeof navPacket !== 'object') return { apply: false };
  const targetGame = String(navPacket.gameId || '').trim();
  const targetQId = navPacket.questionId ? String(navPacket.questionId).trim() : '';

  if (targetGame === 'home') {
    if (allowedGame && allowedGame !== 'home') return { apply: false };
    return { apply: true, gameId: 'home', questionId: null };
  }

  if (!targetGame) return { apply: false };
  if (validGameIds && !validGameIds.has(targetGame)) return { apply: false };
  if (allowedGame && allowedGame !== 'home' && targetGame !== allowedGame) {
    return { apply: false };
  }

  const gameItemsInScope = allowedItems.filter((it) => it && it.gameId === targetGame);
  if (gameItemsInScope.length === 0) return { apply: false };

  if (targetQId) {
    const inScopeItem = gameItemsInScope.find((it) => it.id === targetQId);
    if (inScopeItem) {
      return { apply: true, gameId: targetGame, questionId: inScopeItem.id };
    }
    const existsInAllData = allData.some((it) => it && it.id === targetQId);
    if (existsInAllData) {
      return { apply: false };
    }
    return { apply: true, gameId: targetGame, questionId: null };
  }

  return { apply: true, gameId: targetGame, questionId: null };
}

/**
 * Kiểm tra bài giáo viên đang mở trên màn hình có nằm trong phạm vi của phòng đang kết nối hay không.
 */
export function isTeacherViewInRoomScope({
  roomGrade = 'all',
  roomChapterIds = [],
  roomGameId = 'home',
  activeGame = 'home',
  liveQuestionId = null,
  allData = [],
} = {}) {
  if (!activeGame || activeGame === 'home') return true;
  if (roomGameId && roomGameId !== 'home' && activeGame !== roomGameId) {
    return false;
  }
  const roomScope = taoPhamVi({
    isTeacher: false,
    grade: roomGrade,
    chapterIds: roomChapterIds,
  });
  if (roomScope.allAllowed) return true;
  if (liveQuestionId) {
    const qObj = allData.find((it) => it && it.id === liveQuestionId);
    if (qObj) {
      return duocXemPhamVi(roomScope, { grade: qObj.grade, chapterId: qObj.chapterId });
    }
  }
  return allData.some(
    (it) =>
      it &&
      it.gameId === activeGame &&
      duocXemPhamVi(roomScope, { grade: it.grade, chapterId: it.chapterId }),
  );
}
