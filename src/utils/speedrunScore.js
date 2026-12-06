// ==================== MÃ ĐIỂM SPEEDRUN (60s/90s) & BẢNG XẾP HẠNG LỚP TỪ CHAT ZALO / MEET ====================
import { formatScoreOnTenScale } from './csvExport';

const SCORE_CODE_REGEX = /SCORE-(ALL|K\d+)-(\d+(?:\.\d+)?)-(\d+)-(\d+)-(\d+)-(\d+)S-X(\d+)-([A-Z0-9]{4})/i;

export function getComboMultiplier(streak = 0) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  if (s >= 4) return 4;
  if (s === 3) return 3;
  if (s === 2) return 2;
  return 1;
}

export function calcSpeedrunQuestionPoints({
  isCorrect = false,
  nextStreak = 0,
  elapsedSinceLastSec = 5,
} = {}) {
  if (!isCorrect) return 0;
  const combo = getComboMultiplier(nextStreak);
  const base = 100 * combo;
  const sec = Number(elapsedSinceLastSec);
  const speedBonus = Number.isFinite(sec) && sec <= 3 ? 50 : Number.isFinite(sec) && sec <= 6 ? 25 : 0;
  return base + speedBonus;
}

function computeScoreChecksum4(payloadBody) {
  let h = 0x811C9DC5;
  for (let i = 0; i < payloadBody.length; i += 1) {
    h ^= payloadBody.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).toUpperCase().padStart(4, '0').slice(0, 4);
}

/**
 * Tạo mã điểm kết quả Speedrun gọn nhẹ có checksum 4 ký tự để học sinh gửi Zalo/Meet.
 * Ví dụ: SCORE-K10-9.5-1420-19-20-60S-X4-A7F3
 */
export function encodeSpeedrunScoreCode({
  grade = 'all',
  correctCount = 0,
  totalCount = 0,
  totalPoints = 0,
  durationSec = 60,
  maxCombo = 0,
} = {}) {
  const cleanGrade =
    grade && String(grade) !== 'all' ? `K${String(grade).replace(/[^0-9]/g, '') || 'ALL'}` : 'ALL';
  const safeTotal = Math.max(0, Math.floor(Number(totalCount) || 0));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(Number(correctCount) || 0)));
  const safePoints = Math.max(0, Math.floor(Number(totalPoints) || 0));
  const safeDuration = Math.max(1, Math.floor(Number(durationSec) || 60));
  const safeCombo = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const score10 = formatScoreOnTenScale(safeCorrect, safeTotal);

  const body = `SCORE-${cleanGrade}-${score10}-${safePoints}-${safeCorrect}-${safeTotal}-${safeDuration}S-X${safeCombo}`;
  const chk4 = computeScoreChecksum4(body);
  return `${body}-${chk4}`;
}

export function decodeSpeedrunScoreCode(rawInput = '') {
  const match = String(rawInput || '').trim().toUpperCase().match(SCORE_CODE_REGEX);
  if (!match) {
    return { valid: false, error: 'Không tìm thấy mã điểm hợp lệ (định dạng SCORE-K10-...)' };
  }
  const [fullCode, gradeTag, score10Str, pointsStr, correctStr, totalStr, durationStr, comboStr, chkStr] = match;
  const body = `SCORE-${gradeTag}-${score10Str}-${pointsStr}-${correctStr}-${totalStr}-${durationStr}S-X${comboStr}`;
  if (computeScoreChecksum4(body) !== chkStr) {
    return { valid: false, error: 'Mã điểm bị sửa hoặc sai ký tự kiểm tra.' };
  }

  const gradeNum = gradeTag === 'ALL' ? null : Number(gradeTag.slice(1));
  return {
    valid: true,
    code: fullCode,
    gradeTag,
    gradeLabel: gradeNum ? `Lớp ${gradeNum}` : 'Tất cả lớp',
    score10: Number(score10Str),
    score10Text: Number(score10Str).toFixed(1),
    totalPoints: Number(pointsStr),
    correctCount: Number(correctStr),
    totalCount: Number(totalStr),
    durationSec: Number(durationStr),
    maxCombo: Number(comboStr),
  };
}

function extractStudentNameFromLine(line, matchedCode, fallbackIndex) {
  const beforeCode = line.slice(0, line.toUpperCase().indexOf(matchedCode)).trim();
  const cleaned = beforeCode
    .replace(/\[ChemGames\s*Hub[^\]]*\]/gi, '')
    .replace(/[|:\-–—]+$/g, '')
    .replace(/^[|:\-–—]+/g, '')
    .trim();
  if (cleaned.length >= 2) {
    return cleaned;
  }
  return `Học sinh #${fallbackIndex}`;
}

/**
 * Bóc tách đoạn chat Zalo / Meet chứa nhiều mã điểm học sinh thành Bảng xếp hạng lớp + Podium Top 3.
 */
export function parseClassLeaderboardText(rawChatText = '') {
  const lines = String(rawChatText || '')
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const entries = [];
  let anonymousSeq = 1;

  for (const line of lines) {
    const decoded = decodeSpeedrunScoreCode(line);
    if (!decoded.valid) continue;
    const studentName = extractStudentNameFromLine(line, decoded.code, anonymousSeq);
    anonymousSeq += 1;

    entries.push({
      ...decoded,
      studentName,
      topicOrGame: `Thử thách Tốc độ (${decoded.durationSec}s · Combo x${decoded.maxCombo})`,
      completedAt: `${decoded.durationSec} giây`,
    });
  }

  entries.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.score10 !== a.score10) return b.score10 - a.score10;
    return a.durationSec - b.durationSec;
  });

  const avg10 =
    entries.length > 0
      ? Math.round((entries.reduce((acc, e) => acc + e.score10, 0) / entries.length) * 10) / 10
      : 0;

  return {
    entries,
    top3: entries.slice(0, 3),
    averageScore10: avg10.toFixed(1),
    count: entries.length,
  };
}
