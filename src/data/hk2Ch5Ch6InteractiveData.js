// ==================== DỮ LIỆU & HÀM LÕI TƯƠNG TÁC CHƯƠNG 5 & CHƯƠNG 6 (HÓA 10 KNTT) ====================
// Quy chuẩn: Thuần Hóa học — 100% Unicode (Δ_rH°₂₉₈, Δ_fH°₂₉₈, E_b, E_a, v̄, γ, °C, kJ/mol),
// TUYỆT ĐỐI 0% LaTeX, 0% mã màu HEX, 0% class CSS.

/**
 * Chuẩn hóa số thập phân người học nhập (hỗ trợ dấu âm '-', '−', '–', dấu '+', dấu phẩy ',' và khoảng trắng).
 */
export function parseChemNumber(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  if (typeof raw !== 'string') return Number.NaN;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : Number.NaN;
}

/**
 * Định dạng số tiếng Việt chuẩn Unicode (dấu trừ Unicode '−' và dấu phẩy ',').
 */
export function formatChemNumber(val, maxDecimals = 2, showPlus = false) {
  if (!Number.isFinite(val)) return '—';
  const rounded = Math.round(val * Math.pow(10, maxDecimals)) / Math.pow(10, maxDecimals);
  const absStr = Math.abs(rounded)
    .toFixed(maxDecimals)
    .replace(/\.?0+$/, '')
    .replace('.', ',');
  if (rounded < 0) return `−${absStr}`;
  if (rounded > 0 && showPlus) return `+${absStr}`;
  return absStr;
}

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

// =================================================================================================
// PHẦN 1 — CHƯƠNG 5: NĂNG LƯỢNG HÓA HỌC (4 PHẢN ỨNG KINH ĐIỂN + BẪY Δ_fH°₂₉₈ vs E_b)
// =================================================================================================

export const ENTHALPY_REACTIONS = [
  {
    id: 'ch4_combust',
    shortLabel: 'Đốt cháy CH₄',
    categoryTag: 'Tỏa nhiệt mạnh',
    equation: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)',
    reactantsFormula: 'CH₄(g) + 2O₂(g)',
    productsFormula: 'CO₂(g) + 2H₂O(g)',
    freeAtomsLabel: 'C(g) + 4H(g) + 4O(g)',
    hasNonGas: false,
    nonGasWarning: null,
    reactantDfH: [
      { id: 'r1', label: 'CH₄(g)', coeff: 1, val: -74.6 },
      { id: 'r2', label: 'O₂(g) (đơn chất bền)', coeff: 2, val: 0 },
    ],
    productDfH: [
      { id: 'p1', label: 'CO₂(g)', coeff: 1, val: -393.5 },
      { id: 'p2', label: 'H₂O(g)', coeff: 2, val: -241.8 },
    ],
    reactantEb: [
      { id: 'eb_r1', label: 'C–H (trong CH₄)', count: 4, val: 414 },
      { id: 'eb_r2', label: 'O=O (trong 2O₂)', count: 2, val: 498 },
    ],
    productEb: [
      { id: 'eb_p1', label: 'C=O (trong CO₂)', count: 2, val: 799 },
      { id: 'eb_p2', label: 'O–H (trong 2H₂O)', count: 4, val: 464 },
    ],
    note: 'Đốt cháy khí thiên nhiên (CH₄) giải phóng lượng nhiệt rất lớn (ΔrH°₂₉₈ ≈ −802,5 kJ với hơi nước hoặc −890,5 kJ với nước lỏng), dùng làm nhiên liệu đun nấu và phát điện.',
  },
  {
    id: 'hcl_synth',
    shortLabel: 'Tổng hợp HCl',
    categoryTag: 'Tỏa nhiệt',
    equation: 'H₂(g) + Cl₂(g) → 2HCl(g)',
    reactantsFormula: 'H₂(g) + Cl₂(g)',
    productsFormula: '2HCl(g)',
    freeAtomsLabel: '2H(g) + 2Cl(g)',
    hasNonGas: false,
    nonGasWarning: null,
    reactantDfH: [
      { id: 'r1', label: 'H₂(g) (đơn chất bền)', coeff: 1, val: 0 },
      { id: 'r2', label: 'Cl₂(g) (đơn chất bền)', coeff: 1, val: 0 },
    ],
    productDfH: [
      { id: 'p1', label: 'HCl(g)', coeff: 2, val: -92.3 },
    ],
    reactantEb: [
      { id: 'eb_r1', label: 'H–H (trong H₂)', count: 1, val: 436 },
      { id: 'eb_r2', label: 'Cl–Cl (trong Cl₂)', count: 1, val: 243 },
    ],
    productEb: [
      { id: 'eb_p1', label: 'H–Cl (trong 2HCl)', count: 2, val: 432 },
    ],
    note: 'Cả H₂(g) và Cl₂(g) đều là đơn chất bền (ΔfH°₂₉₈ = 0). Năng lượng tỏa ra khi tạo 2 liên kết H–Cl (864 kJ) lớn hơn năng lượng phá vỡ H–H và Cl–Cl (679 kJ) nên ΔrH°₂₉₈ = −185 kJ < 0.',
  },
  {
    id: 'caco3_decomp',
    shortLabel: 'Nung CaCO₃ (s)',
    categoryTag: 'Thu nhiệt · Có chất rắn',
    equation: 'CaCO₃(s) → CaO(s) + CO₂(g)',
    reactantsFormula: 'CaCO₃(s)',
    productsFormula: 'CaO(s) + CO₂(g)',
    freeAtomsLabel: 'Không áp dụng Eb cho tinh thể rắn (s)',
    hasNonGas: true,
    nonGasWarning:
      'Có chất rắn (s) nên chỉ dùng ΔfH°₂₉₈, KHÔNG dùng công thức năng lượng liên kết Eb!',
    reactantDfH: [
      { id: 'r1', label: 'CaCO₃(s)', coeff: 1, val: -1206.9 },
    ],
    productDfH: [
      { id: 'p1', label: 'CaO(s)', coeff: 1, val: -635.1 },
      { id: 'p2', label: 'CO₂(g)', coeff: 1, val: -393.5 },
    ],
    reactantEb: [],
    productEb: [],
    note: 'Nung đá vôi cần cung cấp nhiệt liên tục (ΔrH°₂₉₈ = +178,3 kJ > 0). Vì CaCO₃(s) và CaO(s) là chất rắn tinh thể ion nên tuyệt đối không áp dụng công thức Eb.',
  },
  {
    id: 'no_synth',
    shortLabel: 'Tổng hợp NO',
    categoryTag: 'Thu nhiệt (khí)',
    equation: 'N₂(g) + O₂(g) → 2NO(g)',
    reactantsFormula: 'N₂(g) + O₂(g)',
    productsFormula: '2NO(g)',
    freeAtomsLabel: '2N(g) + 2O(g)',
    hasNonGas: false,
    nonGasWarning: null,
    reactantDfH: [
      { id: 'r1', label: 'N₂(g) (đơn chất bền)', coeff: 1, val: 0 },
      { id: 'r2', label: 'O₂(g) (đơn chất bền)', coeff: 1, val: 0 },
    ],
    productDfH: [
      { id: 'p1', label: 'NO(g)', coeff: 2, val: 90.3 },
    ],
    reactantEb: [
      { id: 'eb_r1', label: 'N≡N (trong N₂)', count: 1, val: 945 },
      { id: 'eb_r2', label: 'O=O (trong O₂)', count: 1, val: 498 },
    ],
    productEb: [
      { id: 'eb_p1', label: 'N=O (trong 2NO)', count: 2, val: 631 },
    ],
    note: 'Liên kết ba N≡N rất bền (945 kJ/mol) nên cần thu nhiều năng lượng mới phá vỡ được; phản ứng thu nhiệt mạnh (ΔrH°₂₉₈ > 0), chỉ xảy ra khi có tia sét hoặc nhiệt độ rất cao (~3000 °C).',
  },
];

/**
 * Tạo biến thể trạng thái nước (g) hoặc (l) cho phản ứng Đốt cháy CH₄.
 * Khi chọn 'l' (2H₂O(l)): ΔfH°(H₂O(l)) = −285,8 kJ/mol, ΔrH° = −890,5 kJ và tự động khóa con đường Eb (có chất lỏng).
 */
export function buildCh4WaterVariant(baseReaction, waterState = 'g') {
  if (!baseReaction || baseReaction.id !== 'ch4_combust' || waterState !== 'l') {
    return baseReaction;
  }
  return {
    ...baseReaction,
    waterState: 'l',
    equation: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)',
    productsFormula: 'CO₂(g) + 2H₂O(l)',
    hasNonGas: true,
    nonGasWarning:
      'Có chất lỏng H₂O(l) nên chỉ dùng ΔfH°₂₉₈, KHÔNG dùng công thức năng lượng liên kết Eb!',
    productDfH: [
      { id: 'p1', label: 'CO₂(g)', coeff: 1, val: -393.5 },
      { id: 'p2', label: 'H₂O(l)', coeff: 2, val: -285.8 },
    ],
    note: 'Khi nước sinh ra ở thể lỏng H₂O(l) (ΔfH° = −285,8 kJ/mol), lượng nhiệt tỏa ra lớn hơn (ΔrH°₂₉₈ = −890,5 kJ) và không áp dụng được công thức Eb vì có chất lỏng (l).',
  };
}

/**
 * Tính biến thiên enthalpy chuẩn Δ_rH°₂₉₈ cho một phản ứng theo 1 trong 2 phương pháp:
 * - 'dfh': Δ_rH°₂₉₈ = ΣΔ_fH°₂₉₈(sản phẩm) − ΣΔ_fH°₂₉₈(chất đầu)  [Sau − Trước]
 * - 'eb' : Δ_rH°₂₉₈ = ΣE_b(chất đầu) − ΣE_b(sản phẩm)              [Trước − Sau]
 */
export function computeReactionEnthalpy(reaction, method = 'dfh') {
  if (!reaction) {
    return { blockedByNonGas: false, method, sumBefore: 0, sumAfter: 0, deltaH: 0, thermalType: 'exo' };
  }

  if (method === 'eb' && reaction.hasNonGas) {
    return {
      blockedByNonGas: true,
      method: 'eb',
      warning:
        reaction.nonGasWarning ||
        'Có chất rắn (s) hoặc lỏng (l) nên chỉ dùng ΔfH°₂₉₈, KHÔNG dùng công thức năng lượng liên kết Eb!',
      sumBefore: null,
      sumAfter: null,
      deltaH: null,
      thermalType: null,
    };
  }

  if (method === 'eb') {
    const sumBefore = round1(
      (reaction.reactantEb || []).reduce((acc, item) => acc + Number(item.count || 0) * Number(item.val || 0), 0),
    );
    const sumAfter = round1(
      (reaction.productEb || []).reduce((acc, item) => acc + Number(item.count || 0) * Number(item.val || 0), 0),
    );
    const deltaH = round1(sumBefore - sumAfter);
    return {
      blockedByNonGas: false,
      method: 'eb',
      sumBefore,
      sumAfter,
      deltaH,
      thermalType: deltaH < 0 ? 'exo' : 'endo',
    };
  }

  // Mặc định: method === 'dfh' (Sau − Trước)
  const sumBefore = round1(
    (reaction.reactantDfH || []).reduce((acc, item) => acc + Number(item.coeff || 0) * Number(item.val || 0), 0),
  );
  const sumAfter = round1(
    (reaction.productDfH || []).reduce((acc, item) => acc + Number(item.coeff || 0) * Number(item.val || 0), 0),
  );
  const deltaH = round1(sumAfter - sumBefore);
  return {
    blockedByNonGas: false,
    method: 'dfh',
    sumBefore,
    sumAfter,
    deltaH,
    thermalType: deltaH < 0 ? 'exo' : 'endo',
  };
}

/**
 * Chấm bài luyện tập bắt bẫy ngược dấu Chương 5.
 * payload: { method: 'dfh' | 'eb', sumBeforeInput, sumAfterInput, deltaHInput, thermalType: 'exo' | 'endo' }
 */
export function evaluateEnthalpyAttempt(reaction, payload = {}) {
  const method = payload.method || 'dfh';
  const expected = computeReactionEnthalpy(reaction, method);

  if (expected.blockedByNonGas) {
    return {
      ok: false,
      blockedByNonGas: true,
      expected,
      msg:
        expected.warning ||
        'Bẫy điều kiện thể khí! Phản ứng có chất rắn (s) hoặc lỏng (l) nên KHÔNG được áp dụng công thức Eb — hãy chuyển sang tính theo ΔfH°₂₉₈.',
    };
  }

  const userBefore = parseChemNumber(payload.sumBeforeInput);
  const userAfter = parseChemNumber(payload.sumAfterInput);
  const userDelta = parseChemNumber(payload.deltaHInput);
  const userType = payload.thermalType;

  if (
    Number.isNaN(userBefore) ||
    Number.isNaN(userAfter) ||
    Number.isNaN(userDelta) ||
    (userType !== 'exo' && userType !== 'endo')
  ) {
    return {
      ok: false,
      incomplete: true,
      expected,
      msg: 'Hãy điền đủ 3 ô số (Σ Trước, Σ Sau, ΔrH°₂₉₈) và chọn Tỏa nhiệt hoặc Thu nhiệt trước khi kiểm tra.',
    };
  }

  const tol = 0.6;
  const beforeOk = Math.abs(userBefore - expected.sumBefore) <= tol;
  const afterOk = Math.abs(userAfter - expected.sumAfter) <= tol;
  const deltaOk = Math.abs(userDelta - expected.deltaH) <= tol;
  const typeOk = userType === expected.thermalType;

  if (beforeOk && afterOk && deltaOk && typeOk) {
    const formulaLabel =
      method === 'dfh'
        ? 'ΔrH°₂₉₈ = ΣΔfH°(Sau) − ΣΔfH°(Trước)'
        : 'ΔrH°₂₉₈ = ΣEb(Trước) − ΣEb(Sau)';
    return {
      ok: true,
      expected,
      msg: `Chính xác tuyệt đối! Áp dụng đúng ${formulaLabel} = ${formatChemNumber(expected.deltaH, 1, true)} kJ (${expected.thermalType === 'exo' ? 'Phản ứng tỏa nhiệt' : 'Phản ứng thu nhiệt'}).`,
    };
  }

  // Bắt bẫy ngược dấu: trị tuyệt đối khớp nhưng ngược dấu
  const isOppositeSign =
    Math.abs(expected.deltaH) > 0.5 && Math.abs(userDelta + expected.deltaH) <= tol;

  if (isOppositeSign) {
    const detail =
      method === 'dfh'
        ? 'Với ΔfH°₂₉₈ phải lấy (Sản phẩm − Chất đầu = Sau − Trước), bạn đang trừ ngược thành (Trước − Sau)!'
        : 'Với năng lượng liên kết Eb phải lấy (Chất đầu − Sản phẩm = Trước − Sau), bạn đang trừ ngược thành (Sau − Trước)!';
    return {
      ok: false,
      oppositeSignTrap: true,
      expected,
      msg: `Bẫy ngược dấu! Bạn đang lấy nhầm chiều (Trước − Sau thay vì Sau − Trước hoặc ngược lại). ${detail}`,
    };
  }

  const wrongParts = [];
  if (!beforeOk) {
    wrongParts.push(`Σ Trước đúng là ${formatChemNumber(expected.sumBefore, 1)} kJ`);
  }
  if (!afterOk) {
    wrongParts.push(`Σ Sau đúng là ${formatChemNumber(expected.sumAfter, 1)} kJ`);
  }
  if (!deltaOk) {
    wrongParts.push(`ΔrH°₂₉₈ đúng là ${formatChemNumber(expected.deltaH, 1, true)} kJ`);
  }
  if (!typeOk) {
    wrongParts.push(
      expected.thermalType === 'exo'
        ? 'ΔrH°₂₉₈ < 0 là phản ứng Tỏa nhiệt'
        : 'ΔrH°₂₉₈ > 0 là phản ứng Thu nhiệt',
    );
  }

  return {
    ok: false,
    expected,
    msg: `Chưa chính xác: ${wrongParts.join(' · ')}.`,
  };
}

// =================================================================================================
// PHẦN 2 — CHƯƠNG 6: THUYẾT VA CHẠM (2 CHẾ ĐỘ & 5 YẾU TỐ), VAN'T HOFF & ĐỊNH LUẬT TÁC DỤNG KHỐI LƯỢNG
// =================================================================================================

export const ENTHALPY_DFH_AXIS = {
  minKJ: -1300,
  maxKJ: 250,
};

/**
 * Quy đổi giá trị ΣΔfH° (kJ) sang tọa độ y trên trục chung duy nhất cho mọi phản ứng (2.4).
 * Đảm bảo chiều dài mũi tên ΔrH° tỉ lệ chính xác với độ lớn |ΔrH°| (vd CH4 / HCl ≈ 4,35 lần).
 */
export function computeEnthalpyAxisLayout(sumBefore, sumAfter, { topY = 38, bottomY = 278 } = {}) {
  const minVal = ENTHALPY_DFH_AXIS.minKJ;
  const maxVal = ENTHALPY_DFH_AXIS.maxKJ;
  const spanVal = maxVal - minVal;
  const spanY = bottomY - topY;
  const mapY = (val) => {
    const clamped = Math.max(minVal, Math.min(maxVal, Number(val) || 0));
    return round2(topY + ((maxVal - clamped) / spanVal) * spanY);
  };
  const yZero = mapY(0);
  const yReactant = mapY(sumBefore);
  const yProduct = mapY(sumAfter);
  const arrowLength = round2(Math.abs(yProduct - yReactant));
  const isCloseLevels = arrowLength < 44;
  return {
    minKJ: minVal,
    maxKJ: maxVal,
    topY,
    bottomY,
    yZero,
    yReactant,
    yProduct,
    arrowLength,
    isCloseLevels,
    mapY,
  };
}

/**
 * Quy đổi sơ đồ năng lượng liên kết Eb trên trục riêng: mốc 0 là các nguyên tử tự do ở trên cùng (2.4).
 * Mũi tên lên (phá liên kết, thu +sumBreak) và mũi tên xuống (tạo liên kết, tỏa -sumForm) đúng tỉ lệ.
 */
export function computeEbAxisLayout(sumBreak, sumForm, { topY = 44, bottomY = 264 } = {}) {
  const b = Math.max(0, Number(sumBreak) || 0);
  const f = Math.max(0, Number(sumForm) || 0);
  const maxDrop = Math.max(b, f, 100);
  const spanY = bottomY - topY;
  const yFreeAtoms = topY;
  const yReactants = round2(topY + (b / maxDrop) * spanY);
  const yProducts = round2(topY + (f / maxDrop) * spanY);
  return {
    yFreeAtoms,
    yReactants,
    yProducts,
    breakArrowLen: round2(yReactants - yFreeAtoms),
    formArrowLen: round2(yProducts - yFreeAtoms),
    deltaArrowLen: round2(Math.abs(yProducts - yReactants)),
  };
}

/**
 * Hàm mũ chuẩn cho đồ thị thể tích khí theo thời gian V(t) = Vmax · (1 − e^(−k·t)) (2.5).
 * Độ dốc lớn nhất tại t = 0, lượng khí sinh ra trong các khoảng thời gian bằng nhau giảm dần.
 */
export function sampleGasVolumeCurve({ vMax = 100, k = 0.6, tMax = 10, steps = 40 } = {}) {
  const safeSteps = Math.max(2, Math.floor(steps));
  const pts = [];
  for (let i = 0; i <= safeSteps; i++) {
    const t = (i / safeSteps) * tMax;
    const v = vMax * (1 - Math.exp(-k * t));
    pts.push({ t: round2(t), v: round2(v) });
  }
  return pts;
}

export const KINETICS_SIM_DEFAULTS = {
  t0C: 20,
  catalystFactor: 4, // số minh họa
  powderSurfaceFactor: 3, // số minh họa
};

/**
 * Hàm thuần tính hệ số tốc độ phản ứng so với mức ban đầu theo đúng lý thuyết SGK KNTT (2.1):
 * - Chế độ "Khí + khí" ('gas_gas'): C(A) × P² × 2^((T − T0)/10) × hệ_số_xúc_tác
 * - Chế độ "Rắn + dung dịch" ('solid_solution'): C × hệ_số_bề_mặt × 2^((T − T0)/10) (áp suất không ảnh hưởng)
 */
export function computeKineticsRateFactor({
  mode = 'gas_gas',
  concFactor = 1,
  pressureFactor = 1,
  tempC = 20,
  t0C = KINETICS_SIM_DEFAULTS.t0C,
  catalystOn = false,
  catalystFactor = KINETICS_SIM_DEFAULTS.catalystFactor,
  surfaceMode = 'block',
  surfaceFactor = KINETICS_SIM_DEFAULTS.powderSurfaceFactor,
} = {}) {
  const safeC = Math.max(0.5, Math.min(4, Number(concFactor) || 1));
  const safeP = Math.max(1, Math.min(3, Number(pressureFactor) || 1));
  const safeT = Math.max(20, Math.min(80, Number(tempC) || t0C));
  const vantHoffTerm = Math.pow(2, (safeT - t0C) / 10);

  if (mode === 'solid_solution') {
    const sTerm = surfaceMode === 'powder' ? surfaceFactor : 1;
    return round2(safeC * sTerm * vantHoffTerm);
  }

  // Chế độ 'gas_gas': v = k · C(A) · C(B) => C(A) × P² × 2^((T - T0)/10) × catalyst
  const catTerm = catalystOn ? catalystFactor : 1;
  return round2(safeC * safeP * safeP * vantHoffTerm * catTerm);
}

/**
 * Tính các thông số vật lý – động học cho buồng mô phỏng va chạm hiệu quả (hỗ trợ cả 2 chế độ 2.1 và tương thích ngược).
 */
export function computeCollisionMetrics({
  mode = 'legacy',
  conc = 1,
  pressure = 1,
  tempC = 20,
  t0C = KINETICS_SIM_DEFAULTS.t0C,
  surfaceMode = 'block',
  hasCatalyst = false,
} = {}) {
  const safeConc = Math.max(1, Math.min(3, Number(conc) || 1));
  const safePressure = Math.max(1, Math.min(3, Number(pressure) || 1));
  const safeTemp = Math.max(20, Math.min(80, Number(tempC) || 20));
  const isPowder = surfaceMode === 'powder';
  const cat = Boolean(hasCatalyst);

  // Rào năng lượng hoạt hóa (kJ/mol) — Xúc tác hạ trực tiếp đỉnh Ea, giữ nguyên ΔrH°298
  const eaNoCatalyst = 78;
  const eaBarrier = mode === 'solid_solution' ? eaNoCatalyst : cat ? 44 : eaNoCatalyst;
  const deltaH = -45;

  // Vận tốc chuyển động trực quan trên Canvas theo T
  const speedMultiplier = 0.75 + ((safeTemp - 20) / 60) * 1.65;
  const surfaceFactor = isPowder ? KINETICS_SIM_DEFAULTS.powderSurfaceFactor : 1.0;
  const catalystFactor = cat ? KINETICS_SIM_DEFAULTS.catalystFactor : 1.0;

  // Tỉ lệ hạt đủ năng lượng (E ≥ Ea): CHỈ tăng theo T hoặc Xúc tác, không vượt 100% (số minh họa)
  const tempNorm = (safeTemp - 20) / 60; // 0..1
  const effectiveCat = mode === 'solid_solution' ? false : cat;
  const rawFraction = effectiveCat
    ? 0.34 + tempNorm * 0.54
    : 0.1 + tempNorm * 0.38;
  const effectiveFraction = Math.min(0.95, round2(rawFraction));

  let rateFactor;
  if (mode === 'gas_gas' || mode === 'solid_solution') {
    rateFactor = computeKineticsRateFactor({
      mode,
      concFactor: safeConc,
      pressureFactor: safePressure,
      tempC: safeTemp,
      t0C,
      catalystOn: effectiveCat,
      surfaceMode: isPowder ? 'powder' : 'block',
    });
  } else {
    // Tương thích ngược cho test gọi không truyền mode
    const vantHoffTerm = Math.pow(2, (safeTemp - t0C) / 10);
    rateFactor = round2(safeConc * safePressure * safePressure * vantHoffTerm * surfaceFactor * catalystFactor);
  }

  const baseRatePerSec = 2.0;
  const effectiveRatePerSec = round1(baseRatePerSec * rateFactor);
  const totalCollisionsPerSec = round1(effectiveRatePerSec / Math.max(0.05, effectiveFraction));

  return {
    mode,
    conc: safeConc,
    pressure: safePressure,
    tempC: safeTemp,
    t0C,
    surfaceMode: isPowder ? 'powder' : 'block',
    hasCatalyst: effectiveCat,
    eaNoCatalyst,
    eaBarrier,
    deltaH,
    speedMultiplier: round2(speedMultiplier),
    surfaceFactor,
    catalystFactor,
    rateFactor,
    effectiveFraction,
    effectivePercent: Math.min(100, Math.round(effectiveFraction * 100)),
    totalCollisionsPerSec,
    effectiveRatePerSec,
  };
}

// -------- 2A. Hệ số nhiệt độ Van't Hoff --------

export const VANT_HOFF_PRESETS = [
  {
    id: 'vh_rate_up',
    shortLabel: 'Tăng tốc độ (20 → 50 °C)',
    title: 'Tính tỉ số tốc độ v₂ / v₁ khi tăng nhiệt độ',
    prompt:
      'Một phản ứng có hệ số nhiệt độ Van\'t Hoff γ = 2. Khi tăng nhiệt độ từ T₁ = 20 °C lên T₂ = 50 °C thì tốc độ phản ứng tăng lên bao nhiêu lần?',
    mode: 'rate_ratio',
    gamma: 2,
    t1Temp: 20,
    t2Temp: 50,
    t1Time: 60,
    timeUnit: 'phút',
  },
  {
    id: 'vh_time_cook',
    shortLabel: 'Thời gian nấu (81 phút → ?)',
    title: 'Tính thời gian hoàn thành t₂ khi tăng nhiệt độ',
    prompt:
      'Một phản ứng ở T₁ = 20 °C hoàn thành sau t₁ = 81 phút. Biết hệ số nhiệt độ Van\'t Hoff γ = 3. Nếu thực hiện ở T₂ = 50 °C thì thời gian hoàn thành phản ứng t₂ là bao nhiêu phút?',
    mode: 'time_t2',
    gamma: 3,
    t1Temp: 20,
    t2Temp: 50,
    t1Time: 81,
    timeUnit: 'phút',
  },
  {
    id: 'vh_time_cooling',
    shortLabel: 'Bảo quản lạnh (30 → 10 °C)',
    title: 'Tính thời gian bảo quản t₂ khi hạ nhiệt độ',
    prompt:
      'Thực phẩm để ngoài ở T₁ = 30 °C bị ôi sau t₁ = 6 giờ. Biết hệ số nhiệt độ γ = 2. Khi bảo quản trong tủ mát ở T₂ = 10 °C thì sau bao nhiêu giờ thực phẩm mới bị ôi?',
    mode: 'time_t2',
    gamma: 2,
    t1Temp: 30,
    t2Temp: 10,
    t1Time: 6,
    timeUnit: 'giờ',
  },
];

/**
 * Tính kết quả công thức Van't Hoff:
 * v₂ / v₁ = t₁ / t₂ = γ^((T₂ − T₁) / 10)
 */
export function computeVantHoff({
  gamma = 2,
  t1Temp = 20,
  t2Temp = 50,
  mode = 'rate_ratio',
  t1Time = 60,
} = {}) {
  const g = Number(gamma);
  const T1 = Number(t1Temp);
  const T2 = Number(t2Temp);
  const t1 = Number(t1Time);

  if (!Number.isFinite(g) || g <= 0 || !Number.isFinite(T1) || !Number.isFinite(T2)) {
    return { valid: false, error: 'Thông số γ, T₁, T₂ không hợp lệ.' };
  }

  const exponent = round2((T2 - T1) / 10);
  const rateFactor = Math.pow(g, exponent);
  const rateFactorRounded = round2(rateFactor);

  if (mode === 'time_t2') {
    if (!Number.isFinite(t1) || t1 <= 0) {
      return { valid: false, error: 'Thời gian ban đầu t₁ phải lớn hơn 0.' };
    }
    const t2 = t1 / rateFactor;
    const trapWrongT2 = t1 * rateFactor;
    return {
      valid: true,
      mode: 'time_t2',
      gamma: g,
      t1Temp: T1,
      t2Temp: T2,
      t1Time: t1,
      exponent,
      rateFactor: rateFactorRounded,
      answer: round2(t2),
      trapWrongT2: round2(trapWrongT2),
    };
  }

  return {
    valid: true,
    mode: 'rate_ratio',
    gamma: g,
    t1Temp: T1,
    t2Temp: T2,
    exponent,
    rateFactor: rateFactorRounded,
    answer: rateFactorRounded,
    trapWrongT2: null,
  };
}

/**
 * Chấm bài luyện tập Van't Hoff & bắt bẫy ngược tỉ lệ thời gian.
 */
export function evaluateVantHoffAttempt(params, userAnswerRaw) {
  const calc = computeVantHoff(params);
  if (!calc.valid) {
    return { ok: false, incomplete: true, calc, msg: calc.error };
  }

  const userVal = parseChemNumber(userAnswerRaw);
  if (Number.isNaN(userVal)) {
    return {
      ok: false,
      incomplete: true,
      calc,
      msg: 'Hãy nhập một giá trị số hợp lệ trước khi bấm Kiểm tra.',
    };
  }

  const tol = Math.max(0.05, Math.abs(calc.answer) * 0.015);
  if (Math.abs(userVal - calc.answer) <= tol) {
    const unit = calc.mode === 'time_t2' ? ` ${params.timeUnit || 'phút'}` : ' lần';
    return {
      ok: true,
      calc,
      msg: `Chính xác! Kết quả là ${formatChemNumber(calc.answer, 2)}${unit} (v₂/v₁ = γⁿ = ${formatChemNumber(calc.rateFactor, 2)} lần, với γ = ${formatChemNumber(calc.gamma, 2)} và n = ${formatChemNumber(calc.exponent, 2)}).`,
    };
  }

  // Bắt bẫy ngược tỉ lệ thời gian (t₂ = t₁ × γ^(ΔT/10) thay vì chia)
  if (
    calc.mode === 'time_t2' &&
    Math.abs(calc.t2Temp - calc.t1Temp) >= 1 &&
    calc.trapWrongT2 !== null &&
    Math.abs(userVal - calc.trapWrongT2) <= Math.max(0.1, Math.abs(calc.trapWrongT2) * 0.02)
  ) {
    const dirNote =
      calc.t2Temp > calc.t1Temp
        ? 'Nhiệt độ tăng làm tốc độ tăng nên thời gian hoàn thành phản ứng phải GIẢM (chia cho γⁿ với n = (T₂ − T₁)/10, không được nhân)!'
        : 'Nhiệt độ giảm làm tốc độ chậm đi nên thời gian phản ứng phải TĂNG lên (t₂ = t₁ / γⁿ với n = (T₂ − T₁)/10)!';
    return {
      ok: false,
      inverseTimeTrap: true,
      calc,
      msg: `Bẫy ngược tỉ lệ thời gian! ${dirNote}`,
    };
  }

  const unit = calc.mode === 'time_t2' ? ` ${params.timeUnit || 'phút'}` : ' lần';
  return {
    ok: false,
    calc,
    msg: `Chưa đúng (bạn nhập ${formatChemNumber(userVal, 2)}). Đáp án chuẩn: ${formatChemNumber(calc.answer, 2)}${unit}.`,
  };
}

// -------- 2B. Định luật tác dụng khối lượng --------

export const MASS_ACTION_PRESETS = [
  {
    id: 'ma_no_o2',
    shortLabel: '2NO(g) + O₂(g) → 2NO₂(g)',
    equation: '2NO(g) + O₂(g) → 2NO₂(g)',
    scenarioText:
      'Nén hỗn hợp khí để thể tích bình phản ứng giảm đi 3 lần (áp suất tăng 3 lần, nhiệt độ không đổi). Hỏi tốc độ phản ứng tăng lên bao nhiêu lần?',
    reactants: [
      { id: 'r1', formula: 'NO', phase: 'g', coeff: 2, concFactor: 1 },
      { id: 'r2', formula: 'O₂', phase: 'g', coeff: 1, concFactor: 1 },
    ],
    pressureFactor: 3,
    explanation:
      'Cả NO(g) và O₂(g) đều ở thể khí nên biểu thức v = k·C(NO)²·C(O₂). Khi nén thể tích giảm 3 lần thì nồng độ mỗi khí tăng 3 lần ⇒ v tăng 3² × 3¹ = 27 lần.',
  },
  {
    id: 'ma_carbon_solid',
    shortLabel: 'C(s) + O₂(g) → CO₂(g) (Bẫy rắn)',
    equation: 'C(s) + O₂(g) → CO₂(g)',
    scenarioText:
      'Tăng lượng than C(s) lên 3 lần đồng thời tăng nồng độ khí O₂(g) lên 2 lần (ở cùng nhiệt độ, giữ nguyên diện tích bề mặt riêng). Hỏi tốc độ phản ứng thay đổi bao nhiêu lần?',
    reactants: [
      { id: 'r1', formula: 'C', phase: 's', coeff: 1, concFactor: 3 },
      { id: 'r2', formula: 'O₂', phase: 'g', coeff: 1, concFactor: 2 },
    ],
    pressureFactor: 1,
    explanation:
      'Bẫy chất rắn (s)! Nồng độ chất rắn nguyên chất C(s) coi như không đổi nên KHÔNG đưa vào biểu thức định luật tác dụng khối lượng: v = k·C(O₂). Do đó v chỉ tăng 2¹ = 2 lần.',
  },
  {
    id: 'ma_n2_h2',
    shortLabel: 'N₂(g) + 3H₂(g) → 2NH₃(g)',
    equation: 'N₂(g) + 3H₂(g) → 2NH₃(g)',
    scenarioText:
      'Nén bình phản ứng để thể tích giảm đi 2 lần (nhiệt độ không đổi). Hỏi tốc độ phản ứng thuận tăng lên bao nhiêu lần?',
    reactants: [
      { id: 'r1', formula: 'N₂', phase: 'g', coeff: 1, concFactor: 1 },
      { id: 'r2', formula: 'H₂', phase: 'g', coeff: 3, concFactor: 1 },
    ],
    pressureFactor: 2,
    explanation:
      'Biểu thức tốc độ: v = k·C(N₂)·C(H₂)³. Khi nén thể tích giảm 2 lần thì C(N₂) và C(H₂) đều tăng 2 lần ⇒ v tăng 2¹ × 2³ = 16 lần.',
  },
];

const SUPERSCRIPT_DIGITS = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵' };

function toSup(n) {
  if (n === 1) return '';
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] || ch)
    .join('');
}

/**
 * Tính hệ số tăng tốc độ theo Định luật tác dụng khối lượng v = k·Π C_i^(a_i).
 * Tự động BỎ QUA chất rắn (s) và chất lỏng nguyên chất (l).
 */
export function computeMassActionFactor(config) {
  const reactants = config?.reactants || [];
  const pFactor = Math.max(0.1, Number(config?.pressureFactor) || 1);

  const activeReactants = [];
  const ignoredSolids = [];
  let correctFactor = 1;
  let trapFactorWithSolid = 1;

  for (const r of reactants) {
    const coeff = Math.max(1, Number(r.coeff) || 1);
    const cFactor = Math.max(0.1, Number(r.concFactor) || 1);
    const effectiveRatio = r.phase === 'g' ? cFactor * pFactor : cFactor;
    const term = Math.pow(effectiveRatio, coeff);

    trapFactorWithSolid *= term;
    if (r.phase === 's' || r.phase === 'l') {
      ignoredSolids.push(r);
    } else {
      activeReactants.push(r);
      correctFactor *= term;
    }
  }

  const exprParts = activeReactants.map((r) => `C(${r.formula})${toSup(Number(r.coeff) || 1)}`);
  const rateLawText = exprParts.length ? `v = k·${exprParts.join('·')}` : 'v = k';

  return {
    activeIds: activeReactants.map((r) => r.id),
    ignoredSolidIds: ignoredSolids.map((r) => r.id),
    hasSolidTrap: ignoredSolids.length > 0,
    rateLawText,
    correctFactor: round2(correctFactor),
    trapFactorWithSolid: round2(trapFactorWithSolid),
  };
}

/**
 * Chấm bài Định luật tác dụng khối lượng:
 * payload: { selectedIds?: string[], factorInput }
 */
export function evaluateMassActionAttempt(config, payload = {}) {
  const calc = computeMassActionFactor(config);
  const userFactor = parseChemNumber(payload.factorInput);
  const selectedIds = Array.isArray(payload.selectedIds) ? payload.selectedIds : null;

  if (Number.isNaN(userFactor)) {
    return {
      ok: false,
      incomplete: true,
      calc,
      msg: 'Hãy nhập số lần thay đổi tốc độ phản ứng trước khi bấm Kiểm tra.',
    };
  }

  // Kiểm tra xem học sinh có tick nhầm chất rắn (s) vào biểu thức v hay không
  const tickedSolid =
    selectedIds !== null && calc.ignoredSolidIds.some((sid) => selectedIds.includes(sid));
  const missingActive =
    selectedIds !== null && calc.activeIds.some((aid) => !selectedIds.includes(aid));

  const tol = Math.max(0.05, Math.abs(calc.correctFactor) * 0.015);
  const factorOk = Math.abs(userFactor - calc.correctFactor) <= tol;

  const multipliedBySolid =
    calc.hasSolidTrap &&
    Math.abs(calc.trapFactorWithSolid - calc.correctFactor) > 0.05 &&
    Math.abs(userFactor - calc.trapFactorWithSolid) <= tol;

  if (tickedSolid || multipliedBySolid) {
    return {
      ok: false,
      includedSolidTrap: true,
      calc,
      msg: `Bẫy chất rắn (s)! Không đưa chất rắn/lỏng nguyên chất vào biểu thức định luật tác dụng khối lượng. Biểu thức đúng là ${calc.rateLawText} ⇒ tốc độ chỉ thay đổi ${formatChemNumber(calc.correctFactor, 2)} lần.`,
    };
  }

  if (missingActive) {
    return {
      ok: false,
      calc,
      msg: `Bạn chọn thiếu chất khí/dung dịch trong biểu thức tốc độ. Biểu thức đúng: ${calc.rateLawText}.`,
    };
  }

  if (factorOk) {
    return {
      ok: true,
      calc,
      msg: `Chính xác! Biểu thức ${calc.rateLawText} ⇒ tốc độ phản ứng thay đổi ${formatChemNumber(calc.correctFactor, 2)} lần.`,
    };
  }

  return {
    ok: false,
    calc,
    msg: `Chưa chính xác (bạn nhập ${formatChemNumber(userFactor, 2)} lần). Với ${calc.rateLawText}, đáp án chuẩn là ${formatChemNumber(calc.correctFactor, 2)} lần.`,
  };
}
