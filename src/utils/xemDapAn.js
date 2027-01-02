// Quy tắc chung hiển thị đáp án, lời giải và lọc gợi ý cho học sinh (PHẦN 2 - GOP-4).
import { hienSo } from './dapSo.js';

/**
 * Quyết định duy nhất trên toàn ứng dụng: có được vẽ đáp án và lời giải ra màn hình hay không.
 * - Giáo viên: luôn được xem.
 * - Học sinh (vào bằng mã phòng): chỉ được xem khi câu hiện tại đã làm đúng.
 */
export function duocXemDapAn({ laGiaoVien = false, daDung = false } = {}) {
  return Boolean(laGiaoVien || daDung);
}

/**
 * Tạo danh sách chuỗi đại diện cho đáp án của câu hỏi để phát hiện lộ đáp án trong gợi ý / chỗ hay nhầm.
 */
function extractAnswerTokens(item) {
  if (!item || typeof item !== 'object') return [];
  const tokens = [];

  if (typeof item.answer === 'number' && Number.isFinite(item.answer)) {
    const raw = String(item.answer);
    const vn = hienSo(item.answer);
    const dot = raw.replace(',', '.');
    tokens.push(vn, raw, dot);
    if (vn.startsWith('−')) tokens.push(vn.slice(1));
  } else if (typeof item.answer === 'string' && item.answer.trim()) {
    tokens.push(item.answer.trim());
  }

  if (Array.isArray(item.options)) {
    const idx =
      typeof item.correctIndex === 'number'
        ? item.correctIndex
        : typeof item.ans === 'number'
          ? item.ans
          : 0;
    const rightOpt = item.options[idx];
    if (typeof rightOpt === 'string' && rightOpt.trim()) {
      tokens.push(rightOpt.trim());
    }
  }

  if (Array.isArray(item.altAnswers)) {
    for (const a of item.altAnswers) {
      if (typeof a === 'string' && a.trim()) tokens.push(a.trim());
    }
  }

  if (typeof item.expected === 'number' && Number.isFinite(item.expected)) {
    tokens.push(hienSo(item.expected), String(item.expected));
  }

  return Array.from(new Set(tokens.filter((t) => t && t.length >= 1)));
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsToken(text, token) {
  const hay = String(text || '').toLowerCase();
  const needle = String(token || '').trim().toLowerCase();
  if (!hay || !needle) return false;
  // Số ngắn 1-2 chữ số: khớp theo ranh giới số để tránh false-positive vào chỉ số công thức hay chữ thường
  if (/^[−-]?\d{1,2}$/.test(needle)) {
    const re = new RegExp(`(^|[^\\d.,])${escapeRegExp(needle)}([^\\d.,]|$)`);
    return re.test(hay);
  }
  return hay.includes(needle);
}

/**
 * Chuẩn hóa một dòng gợi ý cho học sinh: chỉ giữ hướng làm / công thức chưa thay số,
 * cắt phần thay số và kết quả cuối; nếu không cắt chắc chắn được thì trả về câu hướng dẫn chung.
 */
const FALLBACK_HINT = 'Em viết công thức liên hệ trước, rồi thay số.';

export function lamSachDongGoiY(line, item = null) {
  const raw = String(line ?? '').trim();
  if (!raw) return '';

  const answerTokens = extractAnswerTokens(item);

  // Phát hiện dấu hiệu kết quả tính toán / thay số (ví dụ "= 35,4846 ≈ 35,48 amu" hoặc "= (2 × 100) / 500 = 0,4 M")
  const hasCalcEquals = /[=≈⇒→]\s*[\(\[]?\s*[+−-]?\d/.test(raw);
  let cleaned = raw;

  if (hasCalcEquals) {
    // Tách trước dấu = / ≈ / ⇒ đầu tiên có số theo sau
    const match = raw.match(/^(.*?)\s*[=≈⇒→]\s*[\(\[]?\s*[+−-]?\d/);
    const prefix = match ? match[1].trim() : '';
    // Chỉ giữ phần trước nếu nó là công thức chữ đầy đủ (có dấu = / phép toán giữa chữ, không thay số)
    const prefixHasAnswer = answerTokens.some((tok) => containsToken(prefix, tok));
    const hasSymbolicFormula = /=/.test(prefix) && /[a-zA-ZÀ-ỹ]/.test(prefix);
    const looksLikeCleanFormula =
      prefix.length >= 6 &&
      hasSymbolicFormula &&
      !prefixHasAnswer &&
      !/[+−×÷*/]\s*\d/.test(prefix);
    if (looksLikeCleanFormula) {
      cleaned = prefix.replace(/[:;,.\-–\s]+$/, '').trim();
      if (cleaned.length < 6) return FALLBACK_HINT;
    } else {
      return FALLBACK_HINT;
    }
  }

  // Nếu vẫn chứa phép tính bằng số cụ thể (vd "2 × 100 / 500") -> không để lộ
  if (/\d\s*[×÷*/+−-]\s*\d/.test(cleaned)) {
    const formulaOnly = cleaned.replace(/\s*\([^)]*\d[^)]*\)\s*/g, ' ').trim();
    if (/\d\s*[×÷*/+−-]\s*\d/.test(formulaOnly) || formulaOnly.length < 8) {
      return FALLBACK_HINT;
    }
    cleaned = formulaOnly;
  }

  // Nếu vẫn chứa đáp số cuối hoặc lựa chọn đúng -> không để lộ
  for (const tok of answerTokens) {
    // Bỏ qua các token số quá ngắn (1 chữ số) nếu xuất hiện trong đề bài gốc (vd hóa trị, số lớp)
    const qText = String(item?.q || item?.question || item?.prompt || '').toLowerCase();
    const isTinyInPrompt = /^[−-]?\d$/.test(tok) && qText.includes(tok.toLowerCase());
    if (!isTinyInPrompt && containsToken(cleaned, tok)) {
      return FALLBACK_HINT;
    }
  }

  // Nếu còn các cụm "đáp án", "kết quả là", "vậy chọn" -> ẩn bằng câu hướng dẫn chung
  if (/(?:đáp án|chọn\s+[A-D]\b|kết quả là|đáp số là)/i.test(cleaned)) {
    return FALLBACK_HINT;
  }

  return cleaned;
}

/**
 * Làm sạch dòng công thức của một bước nhỏ (ví dụ "n = m / M = 11,2 / 56" -> "n = m / M") cho học sinh.
 */
export function lamSachCongThucBuoc(formula, { laGiaoVien = false } = {}) {
  const raw = String(formula ?? '').trim();
  if (!raw || laGiaoVien) return raw;
  const cut = raw.replace(/\s*[=≈⇒→]\s*[\(\[]?\s*[+−-]?\d.*$/, '').trim();
  if (cut.length >= 3 && /[a-zA-ZÀ-ỹ]/.test(cut) && !/\d\s*[×÷*/+−-]\s*\d/.test(cut)) {
    return cut;
  }
  return '';
}

/**
 * Lọc danh sách gợi ý cho học sinh theo mục C:
 * - Giáo viên: giữ nguyên gợi ý gốc.
 * - Học sinh: nếu câu có `steps` (như trò Tính toán Hóa học / bài tập có bước giải) thì dùng tên các bước (không thay số/kết quả);
 *   ngược lại làm sạch từng dòng gợi ý để không lộ kết quả cuối.
 */
export function locGoiYChoHocSinh(item, rawHints, { laGiaoVien = false } = {}) {
  const hints = Array.isArray(rawHints)
    ? rawHints.filter(Boolean).map(String)
    : rawHints
      ? [String(rawHints)]
      : [];

  if (laGiaoVien) return hints;

  // Nếu câu có danh sách bước nhỏ (vd MoleGame hoặc Grade11ExerciseView) -> dùng tên các bước để chỉ hướng làm, không lộ số
  if (item && Array.isArray(item.steps) && item.steps.length > 0) {
    const stepGuides = item.steps
      .map((st, idx) => {
        const rawLabel = String(st?.label || st?.hoi || '').trim();
        if (!rawLabel) return '';
        let safeLabel = rawLabel
          .replace(/,\s*M\s+là\s+[^,;.]+$/i, '')
          .replace(/\s*[=≈⇒→]\s*[\(\[]?\s*[+−-]?\d.*$/, '')
          .trim();
        if (/=/.test(rawLabel) && /hết/i.test(rawLabel)) {
          safeLabel = 'So sánh tỉ lệ số mol để tìm chất hết';
        }
        if (!safeLabel || safeLabel.length < 4) return '';
        const hasPrefix = /^bước\s*\d+/i.test(safeLabel);
        return hasPrefix ? safeLabel : `Bước ${idx + 1}: ${safeLabel}`;
      })
      .filter(Boolean);
    if (stepGuides.length > 0) return stepGuides;
  }

  const out = [];
  for (const line of hints) {
    const safe = lamSachDongGoiY(line, item);
    if (!safe) continue;
    if (safe === FALLBACK_HINT && out.includes(FALLBACK_HINT)) continue;
    out.push(safe);
  }
  return out.length > 0 ? out : [FALLBACK_HINT];
}

/**
 * Kiểm tra câu "chỗ hay nhầm" (misconception) có an toàn để hiện cho học sinh khi đang làm sai hay không.
 * Không chắc thì trả về false để ẩn cho đến khi học sinh làm đúng.
 */
export function coTheHienBayHayNham(text, item = null, { laGiaoVien = false } = {}) {
  if (laGiaoVien) return true;
  const raw = String(text ?? '').trim();
  if (!raw) return false;

  // Nếu nhắc tới đáp án, chọn A/B/C/D, hoặc có phép tính ra số -> ẩn
  if (/(?:đáp án|đáp số|chọn\s+[A-D]\b|kết quả|phải là|đúng là)/i.test(raw)) return false;
  if (/[=≈⇒]\s*[+−-]?\d/.test(raw)) return false;

  const tokens = extractAnswerTokens(item);
  for (const tok of tokens) {
    if (tok.length >= 2 && containsToken(raw, tok)) return false;
  }
  return true;
}
