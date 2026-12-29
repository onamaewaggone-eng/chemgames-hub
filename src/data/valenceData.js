// ==================== DỮ LIỆU 31 HỢP CHẤT CHO TRÒ "GHÉP HÓA TRỊ" (KHTN 7 & 8) ====================

export const ROMAN_VALENCE = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const SUB_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const POLYATOMIC_GROUPS = new Set(['OH', 'NO₃', 'SO₄', 'CO₃', 'PO₄', 'NH₄']);

export function toSubscript(n) {
  if (!n || n <= 1) return '';
  return String(n)
    .split('')
    .map((d) => SUB_DIGITS[Number(d)] ?? d)
    .join('');
}

export function gcd(a, b) {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

/**
 * Tính công thức hóa học tối giản từ hóa trị bằng bội chung nhỏ nhất,
 * tự thêm ngoặc đơn nếu nhóm nguyên tử có chỉ số >= 2.
 */
export function computeValenceFormula({ a, valA, b, valB, isPolyA, isPolyB }) {
  const polyA = isPolyA ?? POLYATOMIC_GROUPS.has(a);
  const polyB = isPolyB ?? POLYATOMIC_GROUPS.has(b);
  const common = lcm(valA, valB);
  const idxA = common / valA;
  const idxB = common / valB;

  const partA = idxA >= 2 && polyA ? `(${a})${toSubscript(idxA)}` : `${a}${toSubscript(idxA)}`;
  const partB = idxB >= 2 && polyB ? `(${b})${toSubscript(idxB)}` : `${b}${toSubscript(idxB)}`;

  return {
    idxA,
    idxB,
    lcmVal: common,
    formula: `${partA}${partB}`,
    hasParentheses: (idxA >= 2 && polyA) || (idxB >= 2 && polyB),
  };
}

/**
 * Kiểm tra trạng thái ghép mảnh của học sinh theo đúng mục 4.4.
 */
export function validateValenceBuild({ item, countA, countB }) {
  const cA = Number(countA) || 0;
  const cB = Number(countB) || 0;
  if (cA <= 0 || cB <= 0) {
    return {
      ok: false,
      code: 'empty',
      msg: 'Hãy đặt ít nhất 1 mảnh ở mỗi bên để nối các móc hóa trị.',
    };
  }
  const hooksA = cA * item.valA;
  const hooksB = cB * item.valB;
  if (hooksA !== hooksB) {
    const diff = Math.abs(hooksA - hooksB);
    const surplusSide = hooksA > hooksB ? item.a : item.b;
    return {
      ok: false,
      code: 'unbalanced',
      surplusSide,
      surplusHooks: diff,
      msg: `Bên ${surplusSide} còn thừa ${diff} móc chưa nối (${item.a}: ${hooksA} móc, ${item.b}: ${hooksB} móc).`,
    };
  }

  const g = gcd(cA, cB);
  if (g > 1) {
    return {
      ok: false,
      code: 'not_simplified',
      divisor: g,
      msg: `Số móc đã cân bằng nhưng chỉ số chưa tối giản. Chia cả hai chỉ số cho ${g}.`,
    };
  }

  const eqText = `${cA} × ${ROMAN_VALENCE[item.valA]} = ${cB} × ${ROMAN_VALENCE[item.valB]}`;
  return {
    ok: true,
    code: 'ok',
    eqText,
    msg: `Đúng. ${eqText} → ${item.formula} (${item.name}).`,
  };
}

// 31 hợp chất theo đúng bảng mục 4.2
const RAW_VALENCE_COMPOUNDS = [
  ['Na', 1, 'O', 2, 'Na₂O', 'sodium oxide'],
  ['Mg', 2, 'O', 2, 'MgO', 'magnesium oxide'],
  ['Al', 3, 'O', 2, 'Al₂O₃', 'aluminium oxide'],
  ['Cu', 2, 'O', 2, 'CuO', 'copper(II) oxide'],
  ['Fe', 3, 'O', 2, 'Fe₂O₃', 'iron(III) oxide'],
  ['C', 4, 'O', 2, 'CO₂', 'carbon dioxide'],
  ['S', 4, 'O', 2, 'SO₂', 'sulfur dioxide'],
  ['S', 6, 'O', 2, 'SO₃', 'sulfur trioxide'],
  ['H', 1, 'Cl', 1, 'HCl', 'hydrogen chloride'],
  ['H', 1, 'S', 2, 'H₂S', 'hydrogen sulfide'],
  ['N', 3, 'H', 1, 'NH₃', 'ammonia'],
  ['C', 4, 'H', 1, 'CH₄', 'methane'],
  ['K', 1, 'Cl', 1, 'KCl', 'potassium chloride'],
  ['Ca', 2, 'Cl', 1, 'CaCl₂', 'calcium chloride'],
  ['Al', 3, 'Cl', 1, 'AlCl₃', 'aluminium chloride'],
  ['Fe', 2, 'Cl', 1, 'FeCl₂', 'iron(II) chloride'],
  ['Fe', 3, 'Cl', 1, 'FeCl₃', 'iron(III) chloride'],
  ['Na', 1, 'S', 2, 'Na₂S', 'sodium sulfide'],
  ['Na', 1, 'OH', 1, 'NaOH', 'sodium hydroxide'],
  ['Ca', 2, 'OH', 1, 'Ca(OH)₂', 'calcium hydroxide'],
  ['Cu', 2, 'OH', 1, 'Cu(OH)₂', 'copper(II) hydroxide'],
  ['Al', 3, 'OH', 1, 'Al(OH)₃', 'aluminium hydroxide'],
  ['K', 1, 'NO₃', 1, 'KNO₃', 'potassium nitrate'],
  ['Ca', 2, 'NO₃', 1, 'Ca(NO₃)₂', 'calcium nitrate'],
  ['Na', 1, 'SO₄', 2, 'Na₂SO₄', 'sodium sulfate'],
  ['Ca', 2, 'SO₄', 2, 'CaSO₄', 'calcium sulfate'],
  ['Al', 3, 'SO₄', 2, 'Al₂(SO₄)₃', 'aluminium sulfate'],
  ['Na', 1, 'CO₃', 2, 'Na₂CO₃', 'sodium carbonate'],
  ['Ca', 2, 'CO₃', 2, 'CaCO₃', 'calcium carbonate'],
  ['Na', 1, 'PO₄', 3, 'Na₃PO₄', 'sodium phosphate'],
  ['Ca', 2, 'PO₄', 3, 'Ca₃(PO₄)₂', 'calcium phosphate'],
];

export const VALENCE_COMPOUNDS = RAW_VALENCE_COMPOUNDS.map(([a, valA, b, valB, formula, name], idx) => {
  const isPolyA = POLYATOMIC_GROUPS.has(a);
  const isPolyB = POLYATOMIC_GROUPS.has(b);
  const computed = computeValenceFormula({ a, valA, b, valB, isPolyA, isPolyB });
  const level = computed.hasParentheses ? 'hard' : (isPolyA || isPolyB) ? 'medium' : 'easy';
  const difficulty = level === 'easy' ? 1 : level === 'medium' ? 2 : 3;
  return {
    id: `val_7_${String(idx + 1).padStart(2, '0')}`,
    gameId: 'valence',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b7',
    difficulty,
    level,
    a,
    valA,
    b,
    valB,
    isPolyA,
    isPolyB,
    idxA: computed.idxA,
    idxB: computed.idxB,
    formula,
    name,
    title: `Ghép công thức ${name} (${a} hóa trị ${ROMAN_VALENCE[valA]} và ${b} hóa trị ${ROMAN_VALENCE[valB]})`,
    stepByStepHint: [
      `${a} có hóa trị ${ROMAN_VALENCE[valA]} (${valA} móc), ${b} có hóa trị ${ROMAN_VALENCE[valB]} (${valB} móc).`,
      `Tìm bội chung nhỏ nhất của ${valA} và ${valB} là ${computed.lcmVal}, rồi chia cho từng hóa trị để được chỉ số tối giản.`,
    ],
    coreExplanation: `Theo quy tắc hóa trị: ${computed.idxA} × ${ROMAN_VALENCE[valA]} = ${computed.idxB} × ${ROMAN_VALENCE[valB]} (= ${computed.lcmVal}). Công thức hóa học là ${formula} (${name}).`,
  };
});

export const DATA_VALENCE_GRADE_7 = VALENCE_COMPOUNDS;
