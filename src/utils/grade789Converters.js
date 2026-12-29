// ==================== HÀM DÙNG CHUNG CHO DỮ LIỆU LỚP 7, 8, 9 ====================
// Một hàm chuyển câu trắc nghiệm, một hàm tách phương trình & đếm nguyên tử (dùng chung cho cả 3 lớp).

const SUBSCRIPT_TO_DIGIT = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

export function normalizeFormulaSubscripts(raw = '') {
  return String(raw || '').replace(/[₀-₉]/g, (ch) => SUBSCRIPT_TO_DIGIT[ch] || ch);
}

/**
 * Đếm số nguyên tử từng nguyên tố trong một công thức hóa học có chỉ số viết dưới
 * và hỗ trợ ngoặc đơn/ngoặc lồng (vd: Ca₃(PO₄)₂, Al₂(SO₄)₃, (NH₂)₂CO, (C₁₇H₃₅COO)₃C₃H₅).
 */
export function countFormulaAtoms(formula = '') {
  const clean = normalizeFormulaSubscripts(String(formula || '').trim())
    .replace(/^[0-9]+/, '')
    .replace(/\s+/g, '');

  // Hỗ trợ tinh thể ngậm nước dạng CuSO4·5H2O nếu có
  if (clean.includes('·') || clean.includes('•')) {
    const parts = clean.split(/[·•]/);
    const total = {};
    for (const part of parts) {
      const m = part.match(/^(\d+)(.+)$/);
      const mult = m ? Number(m[1]) : 1;
      const body = m ? m[2] : part;
      const sub = countFormulaAtoms(body);
      for (const [el, cnt] of Object.entries(sub)) {
        total[el] = (total[el] || 0) + cnt * mult;
      }
    }
    return total;
  }

  let i = 0;
  const len = clean.length;

  function parseGroup() {
    const map = {};
    while (i < len) {
      const ch = clean[i];
      if (ch === ')' || ch === ']') {
        i += 1;
        break;
      }
      if (ch === '(' || ch === '[') {
        i += 1;
        const inner = parseGroup();
        let numStr = '';
        while (i < len && /[0-9]/.test(clean[i])) {
          numStr += clean[i];
          i += 1;
        }
        const mult = numStr ? Number(numStr) : 1;
        for (const [el, cnt] of Object.entries(inner)) {
          map[el] = (map[el] || 0) + cnt * mult;
        }
        continue;
      }
      if (/[A-Z]/.test(ch)) {
        let sym = ch;
        i += 1;
        while (i < len && /[a-z]/.test(clean[i])) {
          sym += clean[i];
          i += 1;
        }
        let numStr = '';
        while (i < len && /[0-9]/.test(clean[i])) {
          numStr += clean[i];
          i += 1;
        }
        const cnt = numStr ? Number(numStr) : 1;
        map[sym] = (map[sym] || 0) + cnt;
        continue;
      }
      i += 1;
    }
    return map;
  }

  return parseGroup();
}

/**
 * Kiểm tra bảo toàn nguyên tố của một phương trình với mảng hệ số cho trước.
 */
export function verifyEquationConservation(reactants = [], products = [], coeffs = []) {
  const rLen = reactants.length;
  const pLen = products.length;
  if (!Array.isArray(coeffs) || coeffs.length !== rLen + pLen) {
    return { ok: false, left: {}, right: {}, reason: 'Số hệ số không khớp số chất.' };
  }
  const left = {};
  const right = {};
  reactants.forEach((r, idx) => {
    const c = Number(coeffs[idx]) || 0;
    const atoms = r.atoms || countFormulaAtoms(r.formula);
    for (const [el, cnt] of Object.entries(atoms)) {
      left[el] = (left[el] || 0) + cnt * c;
    }
  });
  products.forEach((p, idx) => {
    const c = Number(coeffs[rLen + idx]) || 0;
    const atoms = p.atoms || countFormulaAtoms(p.formula);
    for (const [el, cnt] of Object.entries(atoms)) {
      right[el] = (right[el] || 0) + cnt * c;
    }
  });
  const allEls = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const el of allEls) {
    if ((left[el] || 0) !== (right[el] || 0)) {
      return { ok: false, left, right, reason: `Nguyên tố ${el} chưa cân bằng (${left[el] || 0} ≠ ${right[el] || 0}).` };
    }
  }
  return { ok: true, left, right };
}

/**
 * Tách một phương trình chuỗi "A + B → C + D" thành reactants, products, atoms và tạo item chuẩn cho BalanceGame.
 */
export function convertCompactBalanceRows(rows = [], { grade, chapterByLesson }) {
  return (rows || []).map((row) => {
    const [id, lesson, eqStr, coeffs, hint, explanation] = row;
    const [lhsRaw = '', rhsRaw = ''] = String(eqStr || '').split(/\s*(?:→|⇌|->|=)\s*/);
    const parseSide = (sideStr) =>
      sideStr
        .split(/\s*\+\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((formula) => ({
          formula,
          atoms: countFormulaAtoms(formula),
        }));

    const reactants = parseSide(lhsRaw);
    const products = parseSide(rhsRaw);
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(lesson) : chapterByLesson[lesson] || '';

    return {
      id,
      gameId: 'balance',
      grade,
      chapterId,
      lesson,
      type: 'non_redox',
      isRedox: false,
      title: `${eqStr}`,
      reactants,
      products,
      coeffs,
      stepByStepHint: Array.isArray(hint) ? hint : [String(hint || '')].filter(Boolean),
      coreExplanation: String(explanation || ''),
    };
  });
}

/**
 * Chuyển đổi mảng câu trắc nghiệm rút gọn từ lop7/lop8/lop9 sang định dạng chuẩn của DrillGame.
 * Dạng đầu vào: [id, bai, difficulty, title, q, options, ans, stepByStepHint, coreExplanation, misconception, visual?]
 */
export function convertCompactDrillRows(rows = [], { grade, chapterByLesson, lessonTitles = {} }) {
  return (rows || []).map((row) => {
    const [
      id,
      bai,
      difficulty,
      title,
      q,
      options,
      ans,
      stepByStepHint,
      coreExplanation,
      misconception,
      visual,
    ] = row;
    const lesson = `k${grade}_b${bai}`;
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(bai) : chapterByLesson[bai];
    const topic = lessonTitles[bai] || `Bài ${bai}`;

    const item = {
      id,
      gameId: 'drill',
      grade,
      chapterId,
      lesson,
      difficulty: Number(difficulty) || 1,
      title,
      q,
      options,
      ans: Number(ans),
      stepByStepHint: Array.isArray(stepByStepHint) ? stepByStepHint : [String(stepByStepHint || '')].filter(Boolean),
      coreExplanation: String(coreExplanation || ''),
      misconception: String(misconception || ''),
      topic,
    };
    if (visual) {
      item.visual = visual;
    }
    return item;
  });
}
