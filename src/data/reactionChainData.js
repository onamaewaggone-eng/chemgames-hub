// ==================== DỮ LIỆU 12 CHUỖI CHUYỂN HÓA (KHTN 9) ====================
import lop9Chuoi from './lop9/chuoi.json';
import { getGrade9ChapterByLessonNum } from './grade9DrillExtra';

function seededShuffle(arr, seed) {
  const out = [...arr];
  let x = (seed * 9301 + 49297) % 233280;
  for (let i = out.length - 1; i > 0; i -= 1) {
    x = (x * 9301 + 49297) % 233280;
    const j = x % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const DATA_REACTION_CHAIN_GRADE_9 = lop9Chuoi.map((row, idx) => {
  const [id, lesson, difficulty, title, substances, arrows, distractors] = row;
  const bai = Number(String(lesson).replace('k9_b', ''));
  return {
    id,
    gameId: 'reaction_chain',
    grade: 9,
    chapterId: getGrade9ChapterByLessonNum(bai),
    lesson,
    difficulty: Number(difficulty) || 1,
    title,
    substances,
    arrows: arrows.map(([equation, condition]) => ({ equation, condition })),
    distractors,
    stepByStepHint: arrows.map((a, i) => `Mũi tên ${i + 1}: điều kiện ${a[1]}.`),
    coreExplanation: arrows.map((a) => `${a[0]} (${a[1]})`).join('; '),
    seed: idx + 13,
  };
});

/**
 * Tạo danh sách thẻ khay (các chất từ vị trí 1 trở đi + thẻ nhiễu) đã trộn ổn định.
 * Chất lặp lại (như 2 thẻ CuO ở ch_9_02) tạo 2 thẻ có id khác nhau nhưng cùng formula.
 */
export function buildChainTrayCards(chain) {
  const raw = [
    ...chain.substances.slice(1).map((formula, i) => ({
      id: `${chain.id}_need_${i}`,
      formula,
      isDistractor: false,
    })),
    ...chain.distractors.map((formula, i) => ({
      id: `${chain.id}_dist_${i}`,
      formula,
      isDistractor: true,
    })),
  ];
  return seededShuffle(raw, chain.seed || 7);
}

/**
 * Kiểm tra các thẻ đã đặt vào các ô 1..N-1 của chuỗi.
 * So sánh theo giá trị formula (nên 2 thẻ CuO trong ch_9_02 đổi chỗ cho nhau vẫn đúng).
 */
export function evaluateChainSlots(chain, placedBySlot, cardById) {
  const results = {};
  let allCorrect = true;
  for (let slotIdx = 1; slotIdx < chain.substances.length; slotIdx += 1) {
    const cardId = placedBySlot[slotIdx];
    const card = cardId ? cardById[cardId] : null;
    const expected = chain.substances[slotIdx];
    const ok = Boolean(card && card.formula === expected);
    results[slotIdx] = { ok, filled: Boolean(card), expected };
    if (!ok) allCorrect = false;
  }
  return { results, allCorrect };
}
