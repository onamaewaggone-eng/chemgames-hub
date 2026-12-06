// ==================== BỘ CÔNG CỤ HÓA HỌC TRA CỨU NHANH (M & %, TÍNH TAN, DÃY HOẠT ĐỘNG, QUY ĐỔI ĐKC 24,79) ====================
import { ELEMENTS_BY_SYMBOL, parseFormula } from './chemEngine';

export const STANDARD_MOLAR_VOLUME_25C = 24.79; // L/mol (đkc 25 °C, 1 bar theo GDPT 2018)

const SUBSCRIPT_TO_ASCII = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

const COMMON_ELEMENTS_SET = new Set([
  'H', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl',
  'K', 'Ca', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Br', 'Ag', 'I', 'Ba', 'Pt', 'Au', 'Hg', 'Pb', 'Sn',
]);

function normalizeSubscriptsToAscii(raw = '') {
  return String(raw || '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/[₀-₉]/g, (ch) => SUBSCRIPT_TO_ASCII[ch] || ch)
    .replace(/[·•*]/g, '.');
}

function segmentLowercaseToken(chunk) {
  const n = chunk.length;
  const memo = new Array(n + 1).fill(undefined);

  function dp(idx) {
    if (idx === n) return { cost: 0, tokens: [] };
    if (memo[idx] !== undefined) return memo[idx];

    let best = null;
    for (const len of [2, 1]) {
      if (idx + len > n) continue;
      const slice = chunk.slice(idx, idx + len);
      const cand = slice[0].toUpperCase() + slice.slice(1).toLowerCase();
      if (!ELEMENTS_BY_SYMBOL[cand]) continue;
      const rest = dp(idx + len);
      if (!rest) continue;
      const stepCost = 1 + (COMMON_ELEMENTS_SET.has(cand) ? 0 : 3) + (len === 2 && COMMON_ELEMENTS_SET.has(cand) ? -0.25 : 0);
      const totalCost = stepCost + rest.cost;
      if (!best || totalCost < best.cost) {
        best = { cost: totalCost, tokens: [cand, ...rest.tokens] };
      }
    }
    memo[idx] = best;
    return best;
  }

  const solved = dp(0);
  return solved ? solved.tokens.join('') : chunk;
}

function normalizeLowercaseFormula(asciiFormula) {
  return asciiFormula.replace(/[a-zA-Z]+/g, (word) => {
    // Giữ nguyên nếu chunk hiện tại đã hợp lệ từng nguyên tố theo chữ hoa/thường
    if (/^([A-Z][a-z]?)+$/.test(word)) {
      let ok = true;
      const matches = word.match(/[A-Z][a-z]?/g) || [];
      for (const m of matches) {
        if (!ELEMENTS_BY_SYMBOL[m]) {
          ok = false;
          break;
        }
      }
      if (ok) return word;
    }
    return segmentLowercaseToken(word.toLowerCase());
  });
}

/**
 * Phân tích công thức hóa học (chấp nhận cả Unicode H₂SO₄, ASCII Fe2(SO4)3, hay chữ thường cuso4.5h2o)
 * để tính Phân tử khối M (g/mol) và thành phần % khối lượng từng nguyên tố.
 */
export function analyzeToolkitFormula(rawInput = '') {
  const ascii = normalizeSubscriptsToAscii(rawInput);
  if (!ascii) {
    return { valid: false, unicode: '', molarMass: 0, breakdown: [], error: 'Vui lòng nhập công thức hóa học.' };
  }

  let parsed = parseFormula(ascii);
  if (!parsed.valid) {
    const recovered = normalizeLowercaseFormula(ascii);
    parsed = parseFormula(recovered);
  }
  if (!parsed.valid) {
    return {
      valid: false,
      unicode: ascii,
      molarMass: 0,
      breakdown: [],
      error: parsed.error || 'Công thức hóa học chưa hợp lệ.',
    };
  }

  const breakdown = Object.entries(parsed.atoms).map(([symbol, count]) => {
    const elMeta = ELEMENTS_BY_SYMBOL[symbol] || { name: symbol, mass: 0 };
    const atomicMass = Number(elMeta.mass) || 0;
    const totalMass = Math.round(atomicMass * count * 1000) / 1000;
    const percent = parsed.molarMass > 0
      ? Math.round((totalMass / parsed.molarMass) * 10000) / 100
      : 0;
    return {
      symbol,
      name: elMeta.name || symbol,
      count,
      atomicMass,
      totalMass,
      percent,
    };
  });

  return {
    valid: true,
    unicode: parsed.unicode,
    molarMass: parsed.molarMass,
    atoms: parsed.atoms,
    breakdown,
  };
}

export const ACTIVITY_SERIES_METALS = [
  { sym: 'K', note: 'Kiềm — tác dụng mạnh với H₂O ở nhiệt độ thường' },
  { sym: 'Na', note: 'Kiềm — tác dụng mạnh với H₂O ở nhiệt độ thường' },
  { sym: 'Ca', note: 'Kiềm thổ — tác dụng với H₂O tạo Ca(OH)₂ + H₂' },
  { sym: 'Mg', note: 'Đứng trước Al — phản ứng với H₂O nóng & acid loãng' },
  { sym: 'Al', note: 'Kim loại mạnh — có màng Al₂O₃ bảo vệ' },
  { sym: 'Zn', note: 'Kim loại trung bình — khử H⁺ tạo H₂' },
  { sym: 'Fe', note: 'Tác dụng HCl tạo muối Fe(II); với HNO₃/H₂SO₄ đặc nóng lên Fe(III)' },
  { sym: 'Ni', note: 'Đứng trước H — tan trong HCl/H₂SO₄ loãng' },
  { sym: 'Sn', note: 'Đứng trước H — tạo muối Sn²⁺' },
  { sym: 'Pb', note: 'Đứng ngay trước H (PbSO₄ kết tủa cản trở H₂SO₄ loãng)' },
  { sym: '(H)', isRef: true, note: 'Mốc chuẩn — kim loại đứng trước (H) giải phóng khí H₂ từ HCl, H₂SO₄ loãng' },
  { sym: 'Cu', note: 'Đứng sau H — không tác dụng HCl, tan trong HNO₃ & H₂SO₄ đặc nóng' },
  { sym: 'Hg', note: 'Kim loại lỏng — đứng sau H' },
  { sym: 'Ag', note: 'Kim loại quý — không phản ứng HCl/H₂SO₄ loãng' },
  { sym: 'Pt', note: 'Kim loại quý trơ — chỉ tan trong nước cường toan' },
  { sym: 'Au', note: 'Kim loại quý nhất — không bị oxi hóa bởi acid thông thường' },
];

export const SOLUBILITY_ANIONS = ['OH⁻', 'Cl⁻', 'Br⁻', 'I⁻', 'NO₃⁻', 'SO₄²⁻', 'SO₃²⁻', 'CO₃²⁻', 'PO₄³⁻', 'S²⁻'];

// T = Tan, K = Không tan, I = Ít tan, - = Phân hủy hoặc không tồn tại
export const SOLUBILITY_ROWS = [
  { cation: 'Na⁺ / K⁺ / NH₄⁺', vals: ['T', 'T', 'T', 'T', 'T', 'T', 'T', 'T', 'T', 'T'] },
  { cation: 'Ba²⁺', vals: ['T', 'T', 'T', 'T', 'T', 'K', 'K', 'K', 'K', 'T'] },
  { cation: 'Ca²⁺', vals: ['I', 'T', 'T', 'T', 'T', 'I', 'K', 'K', 'K', '-'] },
  { cation: 'Mg²⁺', vals: ['K', 'T', 'T', 'T', 'T', 'T', 'I', 'K', 'K', '-'] },
  { cation: 'Al³⁺', vals: ['K', 'T', 'T', 'T', 'T', 'T', '-', '-', 'K', '-'] },
  { cation: 'Zn²⁺', vals: ['K', 'T', 'T', 'T', 'T', 'T', 'K', 'K', 'K', 'K'] },
  { cation: 'Fe²⁺', vals: ['K', 'T', 'T', 'T', 'T', 'T', 'K', 'K', 'K', 'K'] },
  { cation: 'Fe³⁺', vals: ['K', 'T', 'T', '-', 'T', 'T', '-', '-', 'K', '-'] },
  { cation: 'Cu²⁺', vals: ['K', 'T', 'T', '-', 'T', 'T', '-', 'K', 'K', 'K'] },
  { cation: 'Pb²⁺', vals: ['K', 'I', 'I', 'K', 'T', 'K', 'K', 'K', 'K', 'K'] },
  { cation: 'Ag⁺', vals: ['-', 'K', 'K', 'K', 'T', 'I', 'K', 'K', 'K', 'K'] },
];

export function calcStoichiometryFromInputs({ m, M, n, V }) {
  const numM = Number(M);
  const hasM = Number.isFinite(numM) && numM > 0;
  let solvedN = Number(n);
  if (!Number.isFinite(solvedN) || solvedN <= 0) {
    if (Number.isFinite(Number(m)) && Number(m) > 0 && hasM) {
      solvedN = Number(m) / numM;
    } else if (Number.isFinite(Number(V)) && Number(V) > 0) {
      solvedN = Number(V) / STANDARD_MOLAR_VOLUME_25C;
    } else {
      return null;
    }
  }
  const solvedMass = hasM ? Math.round(solvedN * numM * 10000) / 10000 : null;
  const solvedVolGas = Math.round(solvedN * STANDARD_MOLAR_VOLUME_25C * 10000) / 10000;
  return {
    n: Math.round(solvedN * 100000) / 100000,
    m: solvedMass,
    V: solvedVolGas,
  };
}
