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
    const atoms = r.a || r.atoms || countFormulaAtoms(r.f || r.formula);
    for (const [el, cnt] of Object.entries(atoms)) {
      left[el] = (left[el] || 0) + cnt * c;
    }
  });
  products.forEach((p, idx) => {
    const c = Number(coeffs[rLen + idx]) || 0;
    const atoms = p.a || p.atoms || countFormulaAtoms(p.f || p.formula);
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
 * Tách một phương trình chuỗi "A + B → C + D" thành reactants/products dạng { f, a }
 * khớp hoàn toàn cấu trúc của bal_8_1 trong BalanceGame.
 */
export function convertCompactBalanceRows(rows = [], { grade, chapterByLesson, chapterLabelById = {} }) {
  return (rows || []).map((row) => {
    const [id, lesson, eqStr, coeffs, hint, explanation] = row;
    const [lhsRaw = '', rhsRaw = ''] = String(eqStr || '').split(/\s*(?:→|⇌|->|=)\s*/);
    const parseSide = (sideStr) =>
      sideStr
        .split(/\s*\+\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((f) => ({
          f,
          a: countFormulaAtoms(f),
        }));

    const reactants = parseSide(lhsRaw);
    const products = parseSide(rhsRaw);
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(lesson) : chapterByLesson[lesson] || '';

    return {
      id,
      gameId: 'balance',
      grade,
      chapterId,
      chapter: chapterLabelById[chapterId] || '',
      lesson,
      isRedox: false,
      title: `${eqStr}`,
      reactants,
      products,
      answerCoeffs: coeffs,
      stepByStepHint: Array.isArray(hint) ? hint : [String(hint || '')].filter(Boolean),
      coreExplanation: String(explanation || ''),
    };
  });
}

/**
 * Chuyển đổi mảng bài toán bước rút gọn (lop8/tinhtoan.json, lop9/tinhtoan.json) sang chuẩn DATA_MOLE (mode: 'step').
 */
export function convertCompactMoleStepRows(rows = [], { grade, chapterByLesson, topicForRow }) {
  return (rows || []).map((row) => {
    const [
      id, lesson, difficulty, title, question, answer, unit, tolerance, options, rawSteps, misconception,
    ] = row;
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(lesson) : chapterByLesson[lesson] || '';
    const topicMeta = typeof topicForRow === 'function' ? topicForRow(row) : { id: `g${grade}_stoich`, name: 'Tính toán Hóa học' };
    const steps = (rawSteps || []).map((st, idx) => {
      const [label, formula, expected, stepUnit] = st;
      const isLast = idx === rawSteps.length - 1;
      const expNum = Number(expected);
      const stepTol = isLast
        ? Number(tolerance)
        : Math.max(0.01, Math.min(0.1, Math.abs(expNum) * 0.02 || 0.05));
      return {
        label: `Bước ${idx + 1}: ${label}`,
        formula: String(formula || ''),
        hint: `Thực hiện phép tính: ${formula}.`,
        expected: expNum,
        unit: String(stepUnit ?? ''),
        tolerance: stepTol,
      };
    });

    return {
      id,
      gameId: 'mole',
      grade,
      chapterId,
      lesson,
      topicId: topicMeta.id,
      topicName: topicMeta.name,
      difficulty: Number(difficulty) || 2,
      mode: 'step',
      title,
      question,
      answer: Number(answer),
      unit: String(unit ?? ''),
      tolerance: Number(tolerance),
      options,
      correctIndex: 0,
      steps,
      stepByStepHint: steps.map((s) => `${s.label}: ${s.formula}`),
      coreExplanation: `${steps.map((s) => `${s.label} (${s.formula} = ${String(s.expected).replace('.', ',')} ${s.unit})`).join('; ')}.`,
      misconception: String(misconception || ''),
    };
  });
}

const DEFAULT_LAB_DISTRACTORS = [
  'Tạo kết tủa xanh lam',
  'Có kết tủa vàng đậm',
  'Dung dịch hóa tím đậm',
  'Có lớp bạc sáng bám thành ống',
  'Sủi bọt khí mùi trứng thối',
  'Tạo kết tủa nâu đỏ',
];

/**
 * Chuyển đổi mảng bài nhận biết rút gọn (lop8/nhanbiet.json, lop9/nhanbiet.json) sang chuẩn LabGame.
 */
export function convertCompactLabRows(rows = [], { grade, chapterByLesson }) {
  return (rows || []).map((row) => {
    const [id, lesson, title, prompt, reagents, correctReagent, rawTubes, explanation] = row;
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(lesson) : chapterByLesson[lesson] || '';
    const tubes = (rawTubes || []).map((t) => {
      const [substance, phenom, liquid, precip, gas, extraFlag] = t;
      const hasMirror = Boolean(extraFlag === 'mirror' || extraFlag === true || /tráng bạc|lớp bạc/i.test(phenom));
      const floatingOil = Boolean(
        extraFlag === 'oil' ||
        /nổi thành lớp|nổi lên trên mặt nước|tách lớp/i.test(phenom) ||
        /dầu ăn/i.test(substance),
      );
      const isCoagulation = /đông tụ/i.test(phenom) || /lòng trắng trứng/i.test(substance);
      const isInsolubleSolid = /không tan/i.test(phenom) && !/kết tủa/i.test(phenom) && !floatingOil;
      const badge = hasMirror
        ? 'Lớp bạc sáng'
        : floatingOil
          ? 'Tách lớp nổi'
          : isCoagulation
            ? 'Đông tụ'
            : isInsolubleSolid
              ? 'Chất rắn không tan'
              : precip && gas
                ? 'Kết tủa + Khí'
                : precip
                  ? 'Có kết tủa'
                  : gas
                    ? 'Có bọt khí'
                    : /đỏ/i.test(phenom)
                      ? 'Đổi đỏ'
                      : /xanh/i.test(phenom)
                        ? 'Đổi xanh'
                        : /mất màu/i.test(phenom)
                          ? 'Mất màu'
                          : 'Không hiện tượng';
      return {
        substance,
        correctPhenom: phenom,
        visual: {
          liquid: floatingOil ? '#EDF4FA' : (liquid || '#F8FAFC'),
          precip: precip || null,
          gas: Boolean(gas),
          mirror: grade === 8 ? false : hasMirror,
          floatingOil,
          badge,
        },
      };
    });

    const corePhenoms = tubes.map((t) => t.correctPhenom);
    const normCore = corePhenoms.map((p) => p.toLowerCase());
    const distractor =
      DEFAULT_LAB_DISTRACTORS.find(
        (d) =>
          !normCore.some((p) => p.includes(d.toLowerCase().slice(0, 10)) || d.toLowerCase().includes(p.slice(0, 10))),
      ) || 'Xuất hiện kết tủa tím đậm';

    return {
      id,
      gameId: 'lab',
      grade,
      chapterId,
      lesson,
      difficulty: 2,
      title,
      prompt,
      reagents,
      correctReagent,
      tubes,
      phenomPool: [...corePhenoms, distractor],
      stepByStepHint: [
        `Chọn thuốc thử "${correctReagent}" để tạo hiện tượng khác nhau ở cả ${tubes.length} ống nghiệm.`,
        explanation,
      ],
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
