// ==================== BỘ LÕI THUẬT TOÁN HÓA HỌC (CHEMENGINE v5.0) ====================
// Thuần JavaScript · Chuẩn chương trình GDPT 2018 (SGK Kết nối tri thức với cuộc sống 8–12)
// Tính toán chính xác bằng BigInt Rational Arithmetic · Chuẩn hóa Unicode từ input ASCII

/* ---------- 1. BẢNG NGUYÊN TỐ HÓA HỌC (Z = 1 → 118) & DỮ LIỆU TUẦN HOÀN (Z = 1 → 36) ---------- */

const SUB_TO_ASCII = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const ASCII_TO_SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const SUP_TO_ASCII = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };
const ASCII_TO_SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };

export const ELEMENTS_118 = [
  [1, 'H', 'Hydrogen', 1, 'IA', 1, 2.20, 53],
  [2, 'He', 'Helium', 4, 'VIIIA', 2, null, 31],
  [3, 'Li', 'Lithium', 7, 'IA', 1, 0.98, 167],
  [4, 'Be', 'Beryllium', 9, 'IIA', 2, 1.57, 112],
  [5, 'B', 'Boron', 11, 'IIIA', 3, 2.04, 87],
  [6, 'C', 'Carbon', 12, 'IVA', 4, 2.55, 67],
  [7, 'N', 'Nitrogen', 14, 'VA', 5, 3.04, 56],
  [8, 'O', 'Oxygen', 16, 'VIA', 6, 3.44, 48],
  [9, 'F', 'Fluorine', 19, 'VIIA', 7, 3.98, 42],
  [10, 'Ne', 'Neon', 20, 'VIIIA', 8, null, 38],
  [11, 'Na', 'Sodium', 23, 'IA', 1, 0.93, 190],
  [12, 'Mg', 'Magnesium', 24, 'IIA', 2, 1.31, 145],
  [13, 'Al', 'Aluminium', 27, 'IIIA', 3, 1.61, 118],
  [14, 'Si', 'Silicon', 28, 'IVA', 4, 1.90, 111],
  [15, 'P', 'Phosphorus', 31, 'VA', 5, 2.19, 98],
  [16, 'S', 'Sulfur', 32, 'VIA', 6, 2.58, 88],
  [17, 'Cl', 'Chlorine', 35.5, 'VIIA', 7, 3.16, 79],
  [18, 'Ar', 'Argon', 40, 'VIIIA', 8, null, 71],
  [19, 'K', 'Potassium', 39, 'IA', 1, 0.82, 243],
  [20, 'Ca', 'Calcium', 40, 'IIA', 2, 1.00, 194],
  [21, 'Sc', 'Scandium', 45, 'IIIB', 3, 1.36, 184],
  [22, 'Ti', 'Titanium', 48, 'IVB', 4, 1.54, 176],
  [23, 'V', 'Vanadium', 51, 'VB', 5, 1.63, 171],
  [24, 'Cr', 'Chromium', 52, 'VIB', 6, 1.66, 166],
  [25, 'Mn', 'Manganese', 55, 'VIIB', 7, 1.55, 161],
  [26, 'Fe', 'Iron', 56, 'VIIIB', 8, 1.83, 156],
  [27, 'Co', 'Cobalt', 59, 'VIIIB', 9, 1.88, 152],
  [28, 'Ni', 'Nickel', 59, 'VIIIB', 10, 1.91, 149],
  [29, 'Cu', 'Copper', 64, 'IB', 11, 1.90, 145],
  [30, 'Zn', 'Zinc', 65, 'IIB', 12, 1.65, 142],
  [31, 'Ga', 'Gallium', 70, 'IIIA', 3, 1.81, 136],
  [32, 'Ge', 'Germanium', 73, 'IVA', 4, 2.01, 125],
  [33, 'As', 'Arsenic', 75, 'VA', 5, 2.18, 114],
  [34, 'Se', 'Selenium', 79, 'VIA', 6, 2.55, 103],
  [35, 'Br', 'Bromine', 80, 'VIIA', 7, 2.96, 94],
  [36, 'Kr', 'Krypton', 84, 'VIIIA', 8, null, 88],
  [37, 'Rb', 'Rubidium', 85.5, 'IA', 1, 0.82, 265],
  [38, 'Sr', 'Strontium', 88, 'IIA', 2, 0.95, 219],
  [39, 'Y', 'Yttrium', 89, 'IIIB', 3, 1.22, 212],
  [40, 'Zr', 'Zirconium', 91, 'IVB', 4, 1.33, 206],
  [41, 'Nb', 'Niobium', 93, 'VB', 5, 1.60, 198],
  [42, 'Mo', 'Molybdenum', 96, 'VIB', 6, 2.16, 190],
  [43, 'Tc', 'Technetium', 98, 'VIIB', 7, 1.90, 183],
  [44, 'Ru', 'Ruthenium', 101, 'VIIIB', 8, 2.20, 178],
  [45, 'Rh', 'Rhodium', 103, 'VIIIB', 9, 2.28, 173],
  [46, 'Pd', 'Palladium', 106, 'VIIIB', 10, 2.20, 169],
  [47, 'Ag', 'Silver', 108, 'IB', 1, 1.93, 165],
  [48, 'Cd', 'Cadmium', 112, 'IIB', 2, 1.69, 161],
  [49, 'In', 'Indium', 115, 'IIIA', 3, 1.78, 156],
  [50, 'Sn', 'Tin', 119, 'IVA', 4, 1.96, 145],
  [51, 'Sb', 'Antimony', 122, 'VA', 5, 2.05, 133],
  [52, 'Te', 'Tellurium', 128, 'VIA', 6, 2.10, 123],
  [53, 'I', 'Iodine', 127, 'VIIA', 7, 2.66, 115],
  [54, 'Xe', 'Xenon', 131, 'VIIIA', 8, 2.60, 108],
  [55, 'Cs', 'Caesium', 133, 'IA', 1, 0.79, 298],
  [56, 'Ba', 'Barium', 137, 'IIA', 2, 0.89, 253],
  [57, 'La', 'Lanthanum', 139, 'IIIB', 3, 1.10, 195],
  [58, 'Ce', 'Cerium', 140, 'IIIB', 3, 1.12, 185],
  [59, 'Pr', 'Praseodymium', 141, 'IIIB', 3, 1.13, 247],
  [60, 'Nd', 'Neodymium', 144, 'IIIB', 3, 1.14, 206],
  [61, 'Pm', 'Promethium', 145, 'IIIB', 3, 1.13, 205],
  [62, 'Sm', 'Samarium', 150, 'IIIB', 3, 1.17, 238],
  [63, 'Eu', 'Europium', 152, 'IIIB', 3, 1.20, 231],
  [64, 'Gd', 'Gadolinium', 157, 'IIIB', 3, 1.20, 233],
  [65, 'Tb', 'Terbium', 159, 'IIIB', 3, 1.10, 225],
  [66, 'Dy', 'Dysprosium', 162.5, 'IIIB', 3, 1.22, 228],
  [67, 'Ho', 'Holmium', 165, 'IIIB', 3, 1.23, 226],
  [68, 'Er', 'Erbium', 167, 'IIIB', 3, 1.24, 226],
  [69, 'Tm', 'Thulium', 169, 'IIIB', 3, 1.25, 222],
  [70, 'Yb', 'Ytterbium', 173, 'IIIB', 3, 1.10, 222],
  [71, 'Lu', 'Lutetium', 175, 'IIIB', 3, 1.27, 217],
  [72, 'Hf', 'Hafnium', 178.5, 'IVB', 4, 1.30, 208],
  [73, 'Ta', 'Tantalum', 181, 'VB', 5, 1.50, 200],
  [74, 'W', 'Tungsten', 184, 'VIB', 6, 2.36, 193],
  [75, 'Re', 'Rhenium', 186, 'VIIB', 7, 1.90, 188],
  [76, 'Os', 'Osmium', 190, 'VIIIB', 8, 2.20, 185],
  [77, 'Ir', 'Iridium', 192, 'VIIIB', 9, 2.20, 180],
  [78, 'Pt', 'Platinum', 195, 'VIIIB', 10, 2.28, 177],
  [79, 'Au', 'Gold', 197, 'IB', 1, 2.54, 174],
  [80, 'Hg', 'Mercury', 201, 'IIB', 2, 2.00, 171],
  [81, 'Tl', 'Thallium', 204, 'IIIA', 3, 1.62, 156],
  [82, 'Pb', 'Lead', 207, 'IVA', 4, 2.33, 154],
  [83, 'Bi', 'Bismuth', 209, 'VA', 5, 2.02, 143],
  [84, 'Po', 'Polonium', 209, 'VIA', 6, 2.00, 135],
  [85, 'At', 'Astatine', 210, 'VIIA', 7, 2.20, 127],
  [86, 'Rn', 'Radon', 222, 'VIIIA', 8, null, 120],
  [87, 'Fr', 'Francium', 223, 'IA', 1, 0.70, 348],
  [88, 'Ra', 'Radium', 226, 'IIA', 2, 0.90, 283],
  [89, 'Ac', 'Actinium', 227, 'IIIB', 3, 1.10, 195],
  [90, 'Th', 'Thorium', 232, 'IIIB', 4, 1.30, 180],
  [91, 'Pa', 'Protactinium', 231, 'IIIB', 5, 1.50, 180],
  [92, 'U', 'Uranium', 238, 'IIIB', 6, 1.38, 175],
  [93, 'Np', 'Neptunium', 237, 'IIIB', 5, 1.36, 175],
  [94, 'Pu', 'Plutonium', 244, 'IIIB', 4, 1.28, 175],
  [95, 'Am', 'Americium', 243, 'IIIB', 3, 1.30, 175],
  [96, 'Cm', 'Curium', 247, 'IIIB', 3, 1.30, 176],
  [97, 'Bk', 'Berkelium', 247, 'IIIB', 3, 1.30, 176],
  [98, 'Cf', 'Californium', 251, 'IIIB', 3, 1.30, 176],
  [99, 'Es', 'Einsteinium', 252, 'IIIB', 3, 1.30, 176],
  [100, 'Fm', 'Fermium', 257, 'IIIB', 3, 1.30, 176],
  [101, 'Md', 'Mendelevium', 258, 'IIIB', 3, 1.30, 176],
  [102, 'No', 'Nobelium', 259, 'IIIB', 3, 1.30, 176],
  [103, 'Lr', 'Lawrencium', 262, 'IIIB', 3, 1.30, 176],
  [104, 'Rf', 'Rutherfordium', 267, 'IVB', 4, null, 157],
  [105, 'Db', 'Dubnium', 268, 'VB', 5, null, 149],
  [106, 'Sg', 'Seaborgium', 271, 'VIB', 6, null, 143],
  [107, 'Bh', 'Bohrium', 272, 'VIIB', 7, null, 141],
  [108, 'Hs', 'Hassium', 270, 'VIIIB', 8, null, 134],
  [109, 'Mt', 'Meitnerium', 276, 'VIIIB', 9, null, 129],
  [110, 'Ds', 'Darmstadtium', 281, 'VIIIB', 10, null, 128],
  [111, 'Rg', 'Roentgenium', 280, 'IB', 11, null, 121],
  [112, 'Cn', 'Copernicium', 285, 'IIB', 12, null, 122],
  [113, 'Nh', 'Nihonium', 284, 'IIIA', 3, null, 136],
  [114, 'Fl', 'Flerovium', 289, 'IVA', 4, null, 143],
  [115, 'Mc', 'Moscovium', 288, 'VA', 5, null, 162],
  [116, 'Lv', 'Livermorium', 293, 'VIA', 6, null, 175],
  [117, 'Ts', 'Tennessine', 294, 'VIIA', 7, null, 165],
  [118, 'Og', 'Oganesson', 294, 'VIIIA', 8, null, 157],
];

function getPeriodOfZ(z) {
  if (z <= 2) return 1;
  if (z <= 10) return 2;
  if (z <= 18) return 3;
  if (z <= 36) return 4;
  if (z <= 54) return 5;
  if (z <= 86) return 6;
  return 7;
}

export const ELEMENTS_BY_SYMBOL = Object.fromEntries(
  ELEMENTS_118.map(([Z, symbol, name, mass, group, valence, electronegativity, atomicRadius]) => [
    symbol,
    { Z, symbol, name, mass, period: getPeriodOfZ(Z), group, valence, electronegativity, atomicRadius },
  ]),
);

export const ELEMENTS_BY_Z = Object.fromEntries(
  ELEMENTS_118.map(([Z, symbol, name, mass, group, valence, electronegativity, atomicRadius]) => [
    Z,
    { Z, symbol, name, mass, period: getPeriodOfZ(Z), group, valence, electronegativity, atomicRadius },
  ]),
);

const PERIODIC_EXTRA_META = {
  H:  { character: 'Phi kim', highestOxide: 'H₂O', hydroxide: '—', acidBaseStrength: 'Trung tính', acidRank: 0, baseRank: 0, metalRank: 12 },
  He: { character: 'Khí hiếm', highestOxide: '—', hydroxide: '—', acidBaseStrength: 'Khí hiếm trơ', acidRank: null, baseRank: null, metalRank: null },
  Li: { character: 'Kim loại mạnh', highestOxide: 'Li₂O', hydroxide: 'LiOH', acidBaseStrength: 'Base mạnh', acidRank: 2, baseRank: 18, metalRank: 26 },
  Be: { character: 'Kim loại yếu', highestOxide: 'BeO', hydroxide: 'Be(OH)₂', acidBaseStrength: 'Lưỡng tính', acidRank: 4, baseRank: 11, metalRank: 21 },
  B:  { character: 'Á kim / Phi kim yếu', highestOxide: 'B₂O₃', hydroxide: 'H₃BO₃', acidBaseStrength: 'Acid yếu', acidRank: 6, baseRank: 5, metalRank: 13 },
  C:  { character: 'Phi kim', highestOxide: 'CO₂', hydroxide: 'H₂CO₃', acidBaseStrength: 'Acid yếu', acidRank: 8, baseRank: 3, metalRank: 8 },
  N:  { character: 'Phi kim mạnh', highestOxide: 'N₂O₅', hydroxide: 'HNO₃', acidBaseStrength: 'Acid mạnh', acidRank: 16, baseRank: 1, metalRank: 4 },
  O:  { character: 'Phi kim rất mạnh', highestOxide: 'OF₂ (ngoại lệ)', hydroxide: '—', acidBaseStrength: 'Phi kim rất mạnh', acidRank: 18, baseRank: 0, metalRank: 2 },
  F:  { character: 'Phi kim mạnh nhất', highestOxide: '—', hydroxide: '—', acidBaseStrength: 'Phi kim mạnh nhất', acidRank: 20, baseRank: 0, metalRank: 1 },
  Ne: { character: 'Khí hiếm', highestOxide: '—', hydroxide: '—', acidBaseStrength: 'Khí hiếm trơ', acidRank: null, baseRank: null, metalRank: null },
  Na: { character: 'Kim loại rất mạnh', highestOxide: 'Na₂O', hydroxide: 'NaOH', acidBaseStrength: 'Base mạnh', acidRank: 1, baseRank: 20, metalRank: 28 },
  Mg: { character: 'Kim loại mạnh', highestOxide: 'MgO', hydroxide: 'Mg(OH)₂', acidBaseStrength: 'Base trung bình', acidRank: 3, baseRank: 16, metalRank: 23 },
  Al: { character: 'Kim loại', highestOxide: 'Al₂O₃', hydroxide: 'Al(OH)₃', acidBaseStrength: 'Lưỡng tính', acidRank: 5, baseRank: 10, metalRank: 20 },
  Si: { character: 'Phi kim yếu', highestOxide: 'SiO₂', hydroxide: 'H₂SiO₃', acidBaseStrength: 'Acid rất yếu', acidRank: 7, baseRank: 4, metalRank: 15 },
  P:  { character: 'Phi kim', highestOxide: 'P₂O₅', hydroxide: 'H₃PO₄', acidBaseStrength: 'Acid trung bình', acidRank: 11, baseRank: 2, metalRank: 11 },
  S:  { character: 'Phi kim mạnh', highestOxide: 'SO₃', hydroxide: 'H₂SO₄', acidBaseStrength: 'Acid mạnh', acidRank: 17, baseRank: 1, metalRank: 7 },
  Cl: { character: 'Phi kim rất mạnh', highestOxide: 'Cl₂O₇', hydroxide: 'HClO₄', acidBaseStrength: 'Acid mạnh nhất', acidRank: 22, baseRank: 0, metalRank: 3 },
  Ar: { character: 'Khí hiếm', highestOxide: '—', hydroxide: '—', acidBaseStrength: 'Khí hiếm trơ', acidRank: null, baseRank: null, metalRank: null },
  K:  { character: 'Kim loại cực mạnh', highestOxide: 'K₂O', hydroxide: 'KOH', acidBaseStrength: 'Base rất mạnh', acidRank: 0, baseRank: 22, metalRank: 30 },
  Ca: { character: 'Kim loại rất mạnh', highestOxide: 'CaO', hydroxide: 'Ca(OH)₂', acidBaseStrength: 'Base mạnh', acidRank: 2, baseRank: 19, metalRank: 25 },
  Ga: { character: 'Kim loại', highestOxide: 'Ga₂O₃', hydroxide: 'Ga(OH)₃', acidBaseStrength: 'Lưỡng tính', acidRank: 5, baseRank: 10, metalRank: 18 },
  Ge: { character: 'Á kim', highestOxide: 'GeO₂', hydroxide: 'H₂GeO₃', acidBaseStrength: 'Lưỡng tính / Acid rất yếu', acidRank: 6, baseRank: 5, metalRank: 14 },
  As: { character: 'Phi kim yếu', highestOxide: 'As₂O₅', hydroxide: 'H₃AsO₄', acidBaseStrength: 'Acid yếu – TB', acidRank: 10, baseRank: 2, metalRank: 10 },
  Se: { character: 'Phi kim', highestOxide: 'SeO₃', hydroxide: 'H₂SeO₄', acidBaseStrength: 'Acid mạnh', acidRank: 15, baseRank: 1, metalRank: 6 },
  Br: { character: 'Phi kim mạnh', highestOxide: 'Br₂O₇', hydroxide: 'HBrO₄', acidBaseStrength: 'Acid rất mạnh', acidRank: 21, baseRank: 0, metalRank: 5 },
  Kr: { character: 'Khí hiếm', highestOxide: '—', hydroxide: '—', acidBaseStrength: 'Khí hiếm trơ', acidRank: null, baseRank: null, metalRank: null },
};

/* ---------- 2. CHUẨN HÓA UNICODE & FORMULA PARSER + MOLAR MASS ---------- */

function toAsciiDigits(str) {
  return str.replace(/[₀-₉]/g, (c) => SUB_TO_ASCII[c] || c);
}

function toSubscriptUnicode(numStr) {
  return String(numStr).replace(/[0-9]/g, (d) => ASCII_TO_SUB[d] || d);
}

function toSuperscriptUnicode(str) {
  return String(str).replace(/[0-9+-]/g, (ch) => ASCII_TO_SUP[ch] || ch);
}

/**
 * Chuẩn hóa điện tích cuối công thức (hỗ trợ cả ASCII và Unicode):
 * Trả về { coreStr, charge, chargeText } hoặc error.
 */
function splitFormulaCharge(rawTrimmed) {
  // 1. Đưa các ký tự chỉ số trên Unicode ở cuối về dạng ^...
  let s = rawTrimmed.replace(/[−–]/g, '-');
  const unicodeSupMatch = s.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])$/);
  if (unicodeSupMatch) {
    const asciiSup = unicodeSupMatch[1].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, (c) => SUP_TO_ASCII[c] || c);
    s = `${s.slice(0, s.length - unicodeSupMatch[1].length)}^${asciiSup}`;
  }
  s = toAsciiDigits(s);

  // 2. Có dấu ^ tường minh: ví dụ SO4^2-, Fe^3+, NH4^+, [Cu(NH3)4]^2+
  const caretIdx = s.lastIndexOf('^');
  if (caretIdx !== -1) {
    const core = s.slice(0, caretIdx);
    const chRaw = s.slice(caretIdx + 1).trim();
    if (!core || !chRaw) {
      return { error: 'Ký hiệu điện tích sau dấu ^ chưa đầy đủ (ví dụ: SO4^2-).' };
    }
    let charge = 0;
    let m = chRaw.match(/^(\d*)([+-])$/);
    if (m) {
      const mag = m[1] ? Number(m[1]) : 1;
      charge = m[2] === '+' ? mag : -mag;
    } else if ((m = chRaw.match(/^([+-])(\d*)$/))) {
      const mag = m[2] ? Number(m[2]) : 1;
      charge = m[1] === '+' ? mag : -mag;
    } else {
      return { error: `Điện tích "${chRaw}" không hợp lệ (ví dụ chuẩn: ^2-, ^3+, ^+).` };
    }
    if (!Number.isInteger(charge) || Math.abs(charge) > 12) {
      return { error: 'Giá trị điện tích ion vượt quá giới hạn cho phép.' };
    }
    const chargeText =
      charge === 0 ? '' : `${Math.abs(charge) === 1 ? '' : Math.abs(charge)}${charge > 0 ? '+' : '-'}`;
    return { coreStr: core, charge, chargeText };
  }

  // 3. Dạng không có ^: xử lý [Cu(NH3)4]2+, Fe3+, O2-, NH4+, MnO4-, Cl-, ...
  if (/[+-]$/.test(s)) {
    // 3a. Ngay sau ngoặc vuông/tròn: [Cu(NH3)4]2+, [Fe(CN)6]3-, [Ag(NH3)2]+
    const bracketCharge = s.match(/^(.*[\]\)])(\d*)([+-])$/);
    if (bracketCharge) {
      const mag = bracketCharge[2] ? Number(bracketCharge[2]) : 1;
      const charge = bracketCharge[3] === '+' ? mag : -mag;
      const chargeText = `${mag === 1 ? '' : mag}${bracketCharge[3]}`;
      return { coreStr: bracketCharge[1], charge, chargeText };
    }

    // 3b. Ion đơn nguyên tử dạng Fe3+, Fe2+, Cr3+, Cu+, Cu2+, O2-, S2-, N3-, Cl-, Na+
    const singleElIon = s.match(/^([A-Z][a-z]?)(\d*)([+-])$/);
    if (singleElIon && ELEMENTS_BY_SYMBOL[singleElIon[1]]) {
      const mag = singleElIon[2] ? Number(singleElIon[2]) : 1;
      const charge = singleElIon[3] === '+' ? mag : -mag;
      const chargeText = `${mag === 1 ? '' : mag}${singleElIon[3]}`;
      return { coreStr: singleElIon[1], charge, chargeText };
    }

    // 3c. Ion đa nguyên tử gõ không có ^: NH4+, NO3-, MnO4-, HCO3-, H2PO4-, CH3COO- -> dấu cuối chỉ điện tích ±1
    const polySign = s.slice(-1);
    const polyCore = s.slice(0, -1);
    if (!polyCore) return { error: 'Thiếu công thức chất trước dấu điện tích.' };
    const charge = polySign === '+' ? 1 : -1;
    return { coreStr: polyCore, charge, chargeText: polySign };
  }

  return { coreStr: s, charge: 0, chargeText: '' };
}

function parseCoreSegment(segment) {
  const atoms = {};
  let i = 0;
  const len = segment.length;

  function parseGroup(closingChar) {
    const local = {};
    let parsedAny = false;
    while (i < len) {
      const ch = segment[i];
      if (closingChar && ch === closingChar) {
        if (!parsedAny) {
          throw new Error('Ngoặc rỗng không hợp lệ trong công thức.');
        }
        i += 1;
        return local;
      }
      if (ch === ')' || ch === ']') {
        throw new Error(`Dấu đóng ngoặc "${ch}" không khớp.`);
      }
      if (ch === '(' || ch === '[') {
        i += 1;
        const inner = parseGroup(ch === '(' ? ')' : ']');
        let multStr = '';
        while (i < len && segment[i] >= '0' && segment[i] <= '9') {
          multStr += segment[i];
          i += 1;
        }
        const mult = multStr ? Number(multStr) : 1;
        if (!Number.isInteger(mult) || mult <= 0) {
          throw new Error('Chỉ số sau ngoặc phải là số nguyên dương.');
        }
        for (const [el, cnt] of Object.entries(inner)) {
          local[el] = (local[el] || 0) + cnt * mult;
        }
        parsedAny = true;
        continue;
      }
      if (ch >= 'A' && ch <= 'Z') {
        let sym = ch;
        i += 1;
        if (i < len && segment[i] >= 'a' && segment[i] <= 'z') {
          sym += segment[i];
          i += 1;
        }
        if (!ELEMENTS_BY_SYMBOL[sym]) {
          throw new Error(`Không nhận diện được ký hiệu nguyên tố "${sym}".`);
        }
        let cntStr = '';
        while (i < len && segment[i] >= '0' && segment[i] <= '9') {
          cntStr += segment[i];
          i += 1;
        }
        const cnt = cntStr ? Number(cntStr) : 1;
        if (!Number.isInteger(cnt) || cnt <= 0) {
          throw new Error(`Chỉ số của ${sym} phải là số nguyên dương.`);
        }
        local[sym] = (local[sym] || 0) + cnt;
        parsedAny = true;
        continue;
      }
      throw new Error(`Ký tự không hợp lệ "${ch}" trong công thức "${segment}".`);
    }
    if (closingChar) {
      throw new Error(`Thiếu dấu đóng ngoặc "${closingChar}".`);
    }
    if (!parsedAny) {
      throw new Error('Công thức không chứa nguyên tố nào.');
    }
    return local;
  }

  const res = parseGroup(null);
  for (const [k, v] of Object.entries(res)) {
    atoms[k] = (atoms[k] || 0) + v;
  }
  return atoms;
}

/**
 * Parse công thức hóa học bất kỳ (ngoặc ()/[] lồng nhau, tinh thể ngậm nước .5H2O, điện tích ion SO4^2-, Fe3+...)
 */
export function parseFormula(rawFormula) {
  if (typeof rawFormula !== 'string' || !rawFormula.trim()) {
    return { atoms: {}, charge: 0, molarMass: 0, valid: false, unicode: '', error: 'Vui lòng nhập công thức hóa học.' };
  }

  const cleaned = rawFormula.trim().replace(/\s+/g, '');
  const splitRes = splitFormulaCharge(cleaned);
  if (splitRes.error) {
    return { atoms: {}, charge: 0, molarMass: 0, valid: false, unicode: cleaned, error: splitRes.error };
  }

  const { coreStr, charge, chargeText } = splitRes;
  const parts = coreStr.replace(/[·•*]/g, '.').split('.');
  const totalAtoms = {};

  try {
    for (let idx = 0; idx < parts.length; idx++) {
      let part = parts[idx];
      if (!part) {
        throw new Error('Dấu chấm tinh thể ngậm nước không đúng vị trí.');
      }
      let segMult = 1;
      const multMatch = part.match(/^(\d+)([A-Z\[(].*)$/);
      if (multMatch) {
        segMult = Number(multMatch[1]);
        part = multMatch[2];
        if (!Number.isInteger(segMult) || segMult <= 0) {
          throw new Error('Hệ số tinh thể phải là số nguyên dương.');
        }
      }
      const partAtoms = parseCoreSegment(part);
      for (const [el, cnt] of Object.entries(partAtoms)) {
        totalAtoms[el] = (totalAtoms[el] || 0) + cnt * segMult;
      }
    }
  } catch (err) {
    return {
      atoms: {},
      charge: 0,
      molarMass: 0,
      valid: false,
      unicode: cleaned,
      error: err.message || 'Công thức hóa học không hợp lệ.',
    };
  }

  let molarMass = 0;
  for (const [el, cnt] of Object.entries(totalAtoms)) {
    molarMass += (ELEMENTS_BY_SYMBOL[el]?.mass || 0) * cnt;
  }
  molarMass = Math.round(molarMass * 1000) / 1000;

  // Tạo chuỗi Unicode chuẩn hóa
  const unicodeParts = parts.map((p) => {
    const m = p.match(/^(\d+)([A-Z\[(].*)$/);
    if (m) {
      const lead = m[1];
      const body = m[2].replace(/([A-Za-z\)\]])(\d+)/g, (_, prefix, digits) => `${prefix}${toSubscriptUnicode(digits)}`);
      return `${lead}${body}`;
    }
    return p.replace(/([A-Za-z\)\]])(\d+)/g, (_, prefix, digits) => `${prefix}${toSubscriptUnicode(digits)}`);
  });
  const unicode = `${unicodeParts.join('·')}${chargeText ? toSuperscriptUnicode(chargeText) : ''}`;

  return {
    atoms: totalAtoms,
    charge,
    molarMass,
    valid: true,
    unicode,
  };
}

/**
 * Tính phân tử khối M (g/mol) theo bảng nguyên tử khối KNTT. Trả về NaN nếu công thức lỗi.
 */
export function calcMolarMass(rawFormula) {
  const parsed = parseFormula(rawFormula);
  return parsed.valid ? parsed.molarMass : Number.NaN;
}

/**
 * Chuyển chuỗi công thức, phương trình, hoặc văn bản chứa công thức ASCII sang Unicode chuẩn (H₂SO₄, Fe³⁺, SO₄²⁻, CuSO₄·5H₂O, →).
 */
export function formatUnicodeFormula(input) {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  // 1. Khớp trọn vẹn công thức đơn lẻ
  const wholeParsed = parseFormula(trimmed);
  if (wholeParsed.valid) return wholeParsed.unicode;

  // 2. Phương trình phản ứng thuần túy (có ->, ⇌, = hoặc toàn bộ các vế là công thức hợp lệ)
  const hasArrow = /(?:->|<=>|<->|→|⇌|\s=\s)/.test(trimmed);
  const hasPlusSep = /\s+\+\s+/.test(trimmed);
  if (hasArrow || hasPlusSep) {
    let normalized = trimmed
      .replace(/<=>|<->/g, ' ⇌ ')
      .replace(/->/g, ' → ')
      .replace(/\s+=\s+/g, ' → ');
    const sides = normalized.split(/(→|⇌)/);
    const termsValid = sides.every((chunk) => {
      if (chunk === '→' || chunk === '⇌') return true;
      const terms = splitSideTerms(chunk);
      return terms.length > 0 && terms.every((t) => {
        const lead = t.match(/^(\d+)\s*([A-Z\[(].*)$/);
        return parseFormula(lead ? lead[2] : t).valid;
      });
    });
    if (hasArrow || termsValid) {
      return sides
        .map((chunk) => {
          if (chunk === '→' || chunk === '⇌') return ` ${chunk} `;
          const terms = splitSideTerms(chunk);
          if (!terms.length) return chunk.trim();
          return terms
            .map((t) => {
              const lead = t.match(/^(\d+)\s*([A-Z\[(].*)$/);
              const coeff = lead ? `${lead[1]} ` : '';
              const rawF = lead ? lead[2] : t;
              const parsed = parseFormula(rawF);
              return `${coeff}${parsed.valid ? parsed.unicode : rawF}`;
            })
            .join(' + ');
        })
        .join('')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
  }

  // 3. Văn bản hỗn hợp chứa công thức nhúng (VD: "So sánh Fe2+ và SO4^2- trong H2SO4")
  return trimmed
    .replace(/<->|<=>/g, '⇌')
    .replace(/->/g, '→')
    .replace(/(^|[\s(,;:"'])([A-Z\[][A-Za-z0-9()[\].*^+-]*)/g, (full, prefix, token) => {
      const mTrail = token.match(/^(.*?)([.,;:!?↓↑)]*)$/);
      let core = mTrail ? mTrail[1] : token;
      let trail = mTrail ? mTrail[2] : '';
      // Giữ ngoặc đóng thuộc công thức như Fe2(SO4)3
      while (trail.startsWith(')') && (core.split('(').length > core.split(')').length)) {
        core += ')';
        trail = trail.slice(1);
      }
      const looksChemical =
        /^[A-Z][a-z]?(\d+[+-]|[+-]|\^\d*[+-])$/.test(core) ||
        (/^[A-Z\[]/.test(core) && /\d|\^|\[|\./.test(core));
      if (!looksChemical) return full;
      const p = parseFormula(core);
      return p.valid ? `${prefix}${p.unicode}${trail}` : full;
    });
}

/* ---------- 3. BỘ GIẢI CÂN BẰNG PTHH (KHỬ GAUSS PHÂN SỐ BIGINT CHÍNH XÁC) ---------- */

function splitSideTerms(sideRaw) {
  const trimmed = (sideRaw || '').trim();
  if (!trimmed) return [];
  const terms = [];
  let buf = '';
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '+') {
      const prevChar = i > 0 ? trimmed[i - 1] : '';
      const nextRest = trimmed.slice(i + 1);
      const nextFirst = nextRest.trimStart()[0] || '';
      const isTrailingSpace = i + 1 >= trimmed.length || /\s/.test(trimmed[i + 1]);
      // Standalone "+" separator between space-separated tokens, OR tight "+" followed by new species [A-Z[(] or digit+species or second "+"
      if (buf.trim().length === 0) {
        // Standalone "+" after a charge token
        continue;
      }
      const followedByNewSpecies = /^[A-Z\[(]/.test(nextFirst) || /^\d+[A-Z\[(]/.test(nextRest.trimStart()) || nextFirst === '+';
      const looksLikeChargeEnd = (isTrailingSpace || followedByNewSpecies) && (/[0-9\]]$/.test(prevChar) || /[A-Za-z]$/.test(prevChar));

      if (/\s/.test(prevChar)) {
        // Space before "+" -> separator
        if (buf.trim()) terms.push(buf.trim());
        buf = '';
        continue;
      }
      if (isTrailingSpace && looksLikeChargeEnd) {
        // Part of ion charge like Fe3+ or NH4+ followed by space
        buf += ch;
        terms.push(buf.trim());
        buf = '';
        continue;
      }
      if (!isTrailingSpace && followedByNewSpecies) {
        // Tight typed like Fe2++SO4^2- (keep first + as charge) OR FeS2+O2 (split)
        if (nextRest[0] === '+') {
          buf += ch;
          terms.push(buf.trim());
          buf = '';
        } else {
          if (buf.trim()) terms.push(buf.trim());
          buf = '';
        }
        continue;
      }
      buf += ch;
    } else if (/\s/.test(ch)) {
      if (buf.trim()) {
        // Check if preceding non-space tokens wait for formula; whitespace ends a term cleanly
        terms.push(buf.trim());
        buf = '';
      }
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) terms.push(buf.trim());
  return terms;
}

function parseEquationSides(equationStr) {
  if (typeof equationStr !== 'string' || !equationStr.trim()) {
    return { valid: false, error: 'Vui lòng nhập phương trình hóa học.' };
  }
  const normalizedArrow = equationStr
    .replace(/<=>|<->|⇌/g, ' __ARROW__ ')
    .replace(/->|→/g, ' __ARROW__ ')
    .replace(/\s+=\s+/g, ' __ARROW__ ');
  let halves = normalizedArrow.split('__ARROW__');
  if (halves.length === 1 && equationStr.includes('=')) {
    halves = equationStr.split('=');
  }
  if (halves.length !== 2) {
    return { valid: false, error: 'Phương trình phải có đúng 1 dấu mũi tên (->, →, =) phân tách 2 vế.' };
  }

  const leftTokens = splitSideTerms(halves[0]);
  const rightTokens = splitSideTerms(halves[1]);
  if (leftTokens.length === 0 || rightTokens.length === 0) {
    return { valid: false, error: 'Cả hai vế phương trình phải có ít nhất 1 chất.' };
  }

  const mapToken = (tok) => {
    const stripped = tok.replace(/^(\d+)\s*([A-Z\[(].*)$/, '$2');
    const parsed = parseFormula(stripped);
    if (!parsed.valid) {
      return { valid: false, error: parsed.error || `Không hiểu công thức "${tok}".` };
    }
    return { valid: true, f: parsed.unicode, a: parsed.atoms, charge: parsed.charge, raw: stripped };
  };

  const reactants = [];
  for (const t of leftTokens) {
    const m = mapToken(t);
    if (!m.valid) return { valid: false, error: m.error };
    reactants.push({ f: m.f, a: m.a, charge: m.charge });
  }
  const products = [];
  for (const t of rightTokens) {
    const m = mapToken(t);
    if (!m.valid) return { valid: false, error: m.error };
    products.push({ f: m.f, a: m.a, charge: m.charge });
  }

  return { valid: true, reactants, products };
}

function absBig(x) {
  return x < 0n ? -x : x;
}

function gcdBig(a, b) {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function lcmBig(a, b) {
  const xa = absBig(a);
  const xb = absBig(b);
  if (xa === 0n || xb === 0n) return 0n;
  return (xa / gcdBig(xa, xb)) * xb;
}

function rat(n, d = 1n) {
  if (d === 0n) throw new Error('Division by zero in BigInt rational');
  if (n === 0n) return { n: 0n, d: 1n };
  const sign = d < 0n ? -1n : 1n;
  const sn = n * sign;
  const sd = d * sign;
  const g = gcdBig(sn, sd);
  return { n: sn / g, d: sd / g };
}

function ratSub(a, b) {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d);
}
function ratMul(a, b) {
  return rat(a.n * b.n, a.d * b.d);
}
function ratDiv(a, b) {
  return rat(a.n * b.d, a.d * b.n);
}

/**
 * Cân bằng PTHH bất kỳ (bao gồm Oxi hóa – Khử và PT ion rút gọn) bằng Khử Gauss phân số BigInt.
 */
export function balanceEquation(equationStr) {
  const parsed = parseEquationSides(equationStr);
  if (!parsed.valid) {
    return { valid: false, coeffs: [], reactants: [], products: [], error: parsed.error };
  }

  const { reactants, products } = parsed;
  const species = [...reactants, ...products];
  const nR = reactants.length;
  const m = species.length;

  const leftEls = new Set();
  const rightEls = new Set();
  reactants.forEach((r) => Object.keys(r.a).forEach((el) => leftEls.add(el)));
  products.forEach((p) => Object.keys(p.a).forEach((el) => rightEls.add(el)));

  for (const el of leftEls) {
    if (!rightEls.has(el)) {
      return { valid: false, coeffs: [], reactants, products, error: `Nguyên tố ${el} có ở vế trái nhưng thiếu ở vế phải.` };
    }
  }
  for (const el of rightEls) {
    if (!leftEls.has(el)) {
      return { valid: false, coeffs: [], reactants, products, error: `Nguyên tố ${el} có ở vế phải nhưng thiếu ở vế trái.` };
    }
  }

  const elements = Array.from(leftEls);
  const hasCharge = species.some((sp) => sp.charge !== 0);
  const matrix = elements.map((el) =>
    species.map((sp, col) => rat(BigInt((sp.a[el] || 0) * (col < nR ? 1 : -1)), 1n)),
  );
  if (hasCharge) {
    matrix.push(species.map((sp, col) => rat(BigInt(sp.charge * (col < nR ? 1 : -1)), 1n)));
  }

  // RREF over Q
  const numRows = matrix.length;
  let pivotRow = 0;
  const pivotCols = [];

  for (let col = 0; col < m && pivotRow < numRows; col++) {
    let sel = -1;
    for (let r = pivotRow; r < numRows; r++) {
      if (matrix[r][col].n !== 0n) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue;

    if (sel !== pivotRow) {
      const tmp = matrix[sel];
      matrix[sel] = matrix[pivotRow];
      matrix[pivotRow] = tmp;
    }

    const pivotVal = matrix[pivotRow][col];
    for (let c = col; c < m; c++) {
      matrix[pivotRow][c] = ratDiv(matrix[pivotRow][c], pivotVal);
    }

    for (let r = 0; r < numRows; r++) {
      if (r === pivotRow || matrix[r][col].n === 0n) continue;
      const factor = matrix[r][col];
      for (let c = col; c < m; c++) {
        matrix[r][c] = ratSub(matrix[r][c], ratMul(factor, matrix[pivotRow][c]));
      }
    }

    pivotCols.push(col);
    pivotRow += 1;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols = [];
  for (let c = 0; c < m; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  if (freeCols.length === 0) {
    return {
      valid: false,
      coeffs: [],
      reactants,
      products,
      error: 'Không tìm được bộ hệ số dương khác 0 — hãy kiểm tra lại công thức các chất hai vế.',
    };
  }
  if (freeCols.length > 1) {
    return {
      valid: false,
      coeffs: [],
      reactants,
      products,
      error: 'Phương trình chứa nhiều phản ứng độc lập song song — hãy tách riêng từng phương trình.',
    };
  }

  const freeCol = freeCols[0];
  const rationalSol = Array(m).fill(rat(0n, 1n));
  rationalSol[freeCol] = rat(1n, 1n);
  pivotCols.forEach((pCol, rIdx) => {
    const entry = matrix[rIdx][freeCol];
    rationalSol[pCol] = rat(-entry.n, entry.d);
  });

  // Đổi về số nguyên dương tối giản
  let commonDen = 1n;
  for (const q of rationalSol) {
    commonDen = lcmBig(commonDen, q.d);
  }
  let intSol = rationalSol.map((q) => (q.n * commonDen) / q.d);

  // Đảo dấu nếu nghiệm âm
  if (intSol[0] < 0n) {
    intSol = intSol.map((v) => -v);
  }
  if (intSol.some((v) => v <= 0n)) {
    return {
      valid: false,
      coeffs: [],
      reactants,
      products,
      error: 'Chiều phản ứng hoặc các chất sản phẩm/chất đầu không phù hợp (sinh hệ số ≤ 0).',
    };
  }

  let g = 0n;
  for (const v of intSol) {
    g = g === 0n ? v : gcdBig(g, v);
  }
  const coeffs = intSol.map((v) => Number(v / g));

  const formatSide = (list, offset) =>
    list.map((sp, i) => `${coeffs[offset + i] > 1 ? `${coeffs[offset + i]}` : ''}${sp.f}`).join(' + ');

  return {
    valid: true,
    coeffs,
    reactants,
    products,
    isIonic: hasCharge,
    formattedEquation: `${formatSide(reactants, 0)} → ${formatSide(products, nR)}`,
  };
}

/**
 * Kiểm tra bộ hệ số học sinh nhập cho một phương trình (kể cả phương trình tự do).
 */
export function validateUserBalance(equationStr, userCoeffs) {
  const solved = balanceEquation(equationStr);
  if (!solved.valid) {
    const parsedOnly = parseEquationSides(equationStr);
    if (!parsedOnly.valid) {
      return {
        ok: false,
        isBalanced: false,
        isSimplified: false,
        unbalancedElements: [],
        expectedCoeffs: [],
        feedback: parsedOnly.error || solved.error,
      };
    }
    return {
      ok: false,
      isBalanced: false,
      isSimplified: false,
      unbalancedElements: [],
      expectedCoeffs: [],
      feedback: solved.error,
    };
  }

  const { reactants, products, coeffs: expectedCoeffs, isIonic } = solved;
  const totalSpecies = reactants.length + products.length;
  // Ô hệ số bỏ trống ('', null, undefined) được hiểu là hệ số 1
  const safeCoeffs = Array.from({ length: totalSpecies }, (_, i) => {
    const raw = userCoeffs?.[i];
    if (raw === '' || raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
      return 1;
    }
    return Number(raw);
  });

  if (safeCoeffs.some((c) => !Number.isInteger(c) || c <= 0)) {
    return {
      ok: false,
      isBalanced: false,
      isSimplified: false,
      unbalancedElements: [],
      expectedCoeffs,
      feedback: 'Tất cả hệ số phải là số nguyên dương (≥ 1).',
    };
  }

  const els = new Set();
  const left = {};
  const right = {};
  let leftCharge = 0;
  let rightCharge = 0;

  reactants.forEach((r, i) => {
    leftCharge += (r.charge || 0) * safeCoeffs[i];
    Object.entries(r.a).forEach(([el, cnt]) => {
      els.add(el);
      left[el] = (left[el] || 0) + cnt * safeCoeffs[i];
    });
  });
  products.forEach((p, i) => {
    const c = safeCoeffs[reactants.length + i];
    rightCharge += (p.charge || 0) * c;
    Object.entries(p.a).forEach(([el, cnt]) => {
      els.add(el);
      right[el] = (right[el] || 0) + cnt * c;
    });
  });

  const unbalancedElements = [];
  for (const el of els) {
    const l = left[el] || 0;
    const r = right[el] || 0;
    if (l !== r) {
      unbalancedElements.push({ el, left: l, right: r });
    }
  }
  if (isIonic && leftCharge !== rightCharge) {
    unbalancedElements.push({ el: 'Điện tích', left: leftCharge, right: rightCharge });
  }

  if (unbalancedElements.length > 0) {
    const mismatchStr = unbalancedElements
      .map((b) => `${b.el} (Trái: ${b.left} ≠ Phải: ${b.right})`)
      .join(', ');
    return {
      ok: false,
      isBalanced: false,
      isSimplified: false,
      unbalancedElements,
      expectedCoeffs,
      feedback: `Mất cân bằng hai vế: ${mismatchStr}.`,
    };
  }

  let g = safeCoeffs[0];
  for (let i = 1; i < safeCoeffs.length; i++) {
    g = Number(gcdBig(BigInt(g), BigInt(safeCoeffs[i])));
  }

  if (g > 1) {
    const sum = safeCoeffs.reduce((s, v) => s + v, 0);
    return {
      ok: false,
      isBalanced: true,
      isSimplified: false,
      unbalancedElements: [],
      expectedCoeffs,
      feedback: `Các nguyên tố đã bằng nhau nhưng bộ hệ số chưa tối giản (tổng ${sum}, cùng chia hết cho ${g})! Hãy chia toàn bộ hệ số cho ${g}.`,
    };
  }

  return {
    ok: true,
    isBalanced: true,
    isSimplified: true,
    unbalancedElements: [],
    expectedCoeffs,
    feedback: `Chính xác! Bộ hệ số tối giản chuẩn: [${expectedCoeffs.join(', ')}].`,
  };
}

/* ---------- 4. CẤU HÌNH ELECTRON & Ô LƯỢNG TỬ CHO NGUYÊN TỬ + ION (Z = 1 → 36) ---------- */

export const AUFBAU_SUBSHELLS_36 = [
  { key: '1s', n: 1, label: '1s', boxes: 1, capacity: 2 },
  { key: '2s', n: 2, label: '2s', boxes: 1, capacity: 2 },
  { key: '2p', n: 2, label: '2p', boxes: 3, capacity: 6 },
  { key: '3s', n: 3, label: '3s', boxes: 1, capacity: 2 },
  { key: '3p', n: 3, label: '3p', boxes: 3, capacity: 6 },
  { key: '4s', n: 4, label: '4s', boxes: 1, capacity: 2 },
  { key: '3d', n: 3, label: '3d', boxes: 5, capacity: 10 },
  { key: '4p', n: 4, label: '4p', boxes: 3, capacity: 6 },
];

// Thứ tự viết cấu hình (theo lớp lượng tử chính n = 1, 2, 3, 4)
const SHELL_ORDER_KEYS = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];
// Thứ tự bứt electron tạo Cation (lớp ngoài cùng n lớn nhất trước -> phân lớp năng lượng cao trước)
const CATION_REMOVAL_KEYS = ['4p', '4s', '3d', '3p', '3s', '2p', '2s', '1s'];

function distributeHundBoxes(boxCount, count) {
  const arr = Array(boxCount).fill(0);
  let rem = Math.max(0, count);
  for (let i = 0; i < boxCount && rem > 0; i++) {
    arr[i] = 1;
    rem -= 1;
  }
  for (let i = 0; i < boxCount && rem > 0; i++) {
    arr[i] = 2;
    rem -= 1;
  }
  return arr;
}

/**
 * Tính cấu hình electron & sơ đồ ô lượng tử chuẩn cho mọi nguyên tử Z = 1..36 và ion (-3 đến +6).
 */
export function getElectronConfig(Z, charge = 0) {
  const zNum = Number(Z);
  const cNum = Number(charge) || 0;
  if (!Number.isInteger(zNum) || zNum < 1 || zNum > 36) {
    return { valid: false, error: 'Số hiệu nguyên tử Z phải là số nguyên trong khoảng 1 → 36.' };
  }
  if (!Number.isInteger(cNum) || cNum < -3 || cNum > 6) {
    return { valid: false, error: 'Điện tích ion phải là số nguyên trong khoảng −3 → +6.' };
  }
  const totalElectrons = zNum - cNum;
  if (totalElectrons <= 0 || totalElectrons > 36) {
    const chLabel = cNum > 0 ? `+${cNum}` : `${cNum}`;
    return {
      valid: false,
      error: `Tổ hợp không hợp lệ (Z = ${zNum}, điện tích ${chLabel} ⇒ ${totalElectrons} electron; cần 1 → 36 electron để phân bố vào ô lượng tử).`,
    };
  }

  const counts = Object.fromEntries(SHELL_ORDER_KEYS.map((k) => [k, 0]));

  if (cNum <= 0) {
    // Nguyên tử trung hòa hoặc Anion nhận thêm electron vào theo Aufbau
    if (cNum === 0 && zNum === 24) {
      Object.assign(counts, { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6, '3d': 5, '4s': 1 });
    } else if (cNum === 0 && zNum === 29) {
      Object.assign(counts, { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6, '3d': 10, '4s': 1 });
    } else {
      let rem = totalElectrons;
      for (const s of AUFBAU_SUBSHELLS_36) {
        if (rem <= 0) break;
        const take = Math.min(s.capacity, rem);
        counts[s.key] = take;
        rem -= take;
      }
    }
  } else {
    // Cation: xuất phát từ nguyên tử trung hòa Z, rồi bứt lần lượt từ 4p -> 4s -> 3d -> 3p -> ...
    if (zNum === 24) {
      Object.assign(counts, { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6, '3d': 5, '4s': 1 });
    } else if (zNum === 29) {
      Object.assign(counts, { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6, '3d': 10, '4s': 1 });
    } else {
      let rem = zNum;
      for (const s of AUFBAU_SUBSHELLS_36) {
        if (rem <= 0) break;
        const take = Math.min(s.capacity, rem);
        counts[s.key] = take;
        rem -= take;
      }
    }
    let toRemove = cNum;
    for (const k of CATION_REMOVAL_KEYS) {
      if (toRemove <= 0) break;
      const take = Math.min(counts[k], toRemove);
      counts[k] -= take;
      toRemove -= take;
    }
  }

  const boxes = {};
  for (const s of AUFBAU_SUBSHELLS_36) {
    boxes[s.key] = distributeHundBoxes(s.boxes, counts[s.key]);
  }

  const nonZeroKeys = SHELL_ORDER_KEYS.filter((k) => counts[k] > 0);
  const fullConfig = nonZeroKeys.length
    ? nonZeroKeys.map((k) => `${k}${toSuperscriptUnicode(counts[k])}`).join(' ')
    : '0';

  let shortConfig = fullConfig;
  if (totalElectrons > 18 || (cNum > 0 && zNum > 20 && totalElectrons >= 18)) {
    const tail = nonZeroKeys.filter((k) => ['3d', '4s', '4p'].includes(k));
    shortConfig = tail.length ? `[Ar] ${tail.map((k) => `${k}${toSuperscriptUnicode(counts[k])}`).join(' ')}` : '[Ar]';
  } else if (totalElectrons > 10) {
    const tail = nonZeroKeys.filter((k) => ['3s', '3p', '3d', '4s', '4p'].includes(k));
    shortConfig = tail.length ? `[Ne] ${tail.map((k) => `${k}${toSuperscriptUnicode(counts[k])}`).join(' ')}` : '[Ne]';
  } else if (totalElectrons > 2 && zNum > 2) {
    const tail = nonZeroKeys.filter((k) => ['2s', '2p'].includes(k));
    if (tail.length && totalElectrons < 10) {
      shortConfig = `[He] ${tail.map((k) => `${k}${toSuperscriptUnicode(counts[k])}`).join(' ')}`;
    }
  }

  // Số electron lớp ngoài cùng (n lớn nhất có chứa e)
  const maxN = nonZeroKeys.reduce((mx, k) => Math.max(mx, Number(k[0])), 0);
  const outerShellE = nonZeroKeys
    .filter((k) => Number(k[0]) === maxN)
    .reduce((sum, k) => sum + counts[k], 0);
  const unpairedE = Object.values(boxes).reduce(
    (sum, arr) => sum + arr.filter((v) => v === 1).length,
    0,
  );

  const elInfo = ELEMENTS_BY_Z[zNum];
  const chargeSup = cNum === 0 ? '' : toSuperscriptUnicode(`${Math.abs(cNum) === 1 ? '' : Math.abs(cNum)}${cNum > 0 ? '+' : '-'}`);
  const symbol = `${elInfo.symbol}${chargeSup}`;

  return {
    valid: true,
    z: zNum,
    charge: cNum,
    symbol,
    name: elInfo.name,
    totalElectrons,
    subshells: counts,
    boxes,
    fullConfig,
    shortConfig,
    outerShellE,
    outerMainShell: maxN,
    unpairedE,
    useCompactAr: zNum > 18 && totalElectrons >= 18 && counts['1s'] === 2 && counts['3p'] === 6,
  };
}

/**
 * Kiểm tra bài điền ô lượng tử của nguyên tử hoặc ion bất kỳ (Z = 1..36, charge = -3..+6).
 */
export function validateOrbitalFill(Z, charge = 0, userBoxes = {}, options = {}) {
  const target = getElectronConfig(Z, charge);
  if (!target.valid) {
    return { ok: false, trap: 'invalid', misconception: target.error, feedback: target.error };
  }

  const cNum = target.charge;
  const isIon = cNum !== 0;

  // Xác định chế độ lõi [Ar]: bật nếu options.compactAr === true hoặc không truyền 1s mà Z > 18
  const hasFullStart = (userBoxes['1s']?.[0] || 0) > 0;
  const compactAr = options.compactAr !== undefined
    ? Boolean(options.compactAr)
    : Boolean(!hasFullStart && target.useCompactAr && (userBoxes['3d'] || userBoxes['4s'] || userBoxes['4p']));

  const activeKeys = compactAr ? ['3d', '4s', '4p'] : AUFBAU_SUBSHELLS_36.map((s) => s.key);
  const placedSubSum = Object.fromEntries(AUFBAU_SUBSHELLS_36.map((s) => [s.key, 0]));
  let totalPlacedE = compactAr ? 18 : 0;

  for (const k of activeKeys) {
    const arr = Array.isArray(userBoxes[k]) ? userBoxes[k] : [];
    const subDef = AUFBAU_SUBSHELLS_36.find((s) => s.key === k);
    if (arr.some((v) => !Number.isInteger(v) || v < 0 || v > 2)) {
      const msg = 'Vi phạm Nguyên lý loại trừ Pauli: Mỗi orbital chỉ chứa tối đa 2 electron ngược chiều spin (0, 1 hoặc 2).';
      return { ok: false, trap: 'pauli', misconception: msg, feedback: msg, expectedConfig: target };
    }
    const s = arr.slice(0, subDef.boxes).reduce((a, b) => a + b, 0);
    placedSubSum[k] = s;
    totalPlacedE += s;
  }

  // 1. Bẫy điền theo nguyên tử trung hòa (Z electron) khi bài hỏi Ion
  if (isIon && totalPlacedE === target.z) {
    const absC = Math.abs(cNum);
    const act = cNum > 0 ? 'nhường' : 'nhận';
    const msg = `Bạn đang điền theo nguyên tử trung hòa (${target.z} electron). Đây là ion ${target.symbol}, cần ${act} ${absC} electron!`;
    return { ok: false, trap: 'neutral_atom_trap', misconception: msg, feedback: msg, expectedConfig: target };
  }

  // 2. Bẫy kinh điển với cation d-block (mất 3d trước 4s)
  if (isIon && target.z > 20 && totalPlacedE === target.totalElectrons && target.subshells['4s'] === 0 && placedSubSum['4s'] > 0) {
    const msg = 'Bẫy kinh điển! Khi tạo cation kim loại chuyển tiếp, nguyên tử luôn mất electron ở lớp ngoài cùng (4s) trước rồi mới đến phân lớp 3d.';
    return { ok: false, trap: '4s_before_3d', misconception: msg, feedback: msg, expectedConfig: target };
  }

  // 3. Quy tắc Hund trong từng phân lớp có nhiều ô (2p, 3p, 3d, 4p)
  for (const k of activeKeys) {
    const subDef = AUFBAU_SUBSHELLS_36.find((s) => s.key === k);
    if (subDef.boxes > 1) {
      const arr = Array.isArray(userBoxes[k]) ? userBoxes[k].slice(0, subDef.boxes) : Array(subDef.boxes).fill(0);
      if (arr.some((v) => v === 2) && arr.some((v) => v === 0)) {
        const msg = `Vi phạm Quy tắc Hund tại phân lớp ${subDef.label}: Phải rải electron độc thân (↑) vào hết các ô trống trước khi ghép đôi (↑↓)!`;
        return { ok: false, trap: 'hund', misconception: msg, feedback: msg, expectedConfig: target };
      }
    }
  }

  // 4. Kiểm tra tổng số electron
  if (totalPlacedE !== target.totalElectrons) {
    const msg = isIon
      ? `Sai tổng số electron: bạn điền ${totalPlacedE}e (Ion ${target.symbol} có Z = ${target.z}, cần ${target.totalElectrons}e).`
      : `Sai tổng số electron: bạn điền ${totalPlacedE}e (Nguyên tử ${target.symbol} có Z = ${target.z}e).`;
    return { ok: false, trap: 'electron_count', misconception: msg, feedback: msg, expectedConfig: target };
  }

  // 5. Đối chiếu từng phân lớp chuẩn (bao gồm Aufbau, ngoại lệ Cr/Cu, và ion)
  for (const k of activeKeys) {
    if (placedSubSum[k] !== target.subshells[k]) {
      const msg =
        !isIon && (target.z === 24 || target.z === 29)
          ? `Chú ý trường hợp đặc biệt Z = ${target.z} (${target.symbol}): cấu hình bền là ${target.shortConfig}!`
          : `Phân lớp ${k} chưa khớp chuẩn (${target.shortConfig}): hiện có ${placedSubSum[k]}e thay vì ${target.subshells[k]}e.`;
      return { ok: false, trap: 'subshell_mismatch', misconception: msg, feedback: msg, expectedConfig: target };
    }
  }

  return {
    ok: true,
    trap: null,
    misconception: null,
    feedback: `Chính xác! Sơ đồ ô lượng tử của ${target.symbol} đạt chuẩn (${target.shortConfig} · ${target.unpairedE}e độc thân).`,
    expectedConfig: target,
  };
}

/* ---------- 5. PHÂN TÍCH & CHẤM CÔNG THỨC LEWIS + ĐIỆN TÍCH HÌNH THỨC (FC) ---------- */

const DEFAULT_VALENCE_MAP = {
  H: 1, He: 2, Li: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8,
  Na: 1, Mg: 2, Al: 3, Si: 4, P: 5, S: 6, Cl: 7, Ar: 8,
  K: 1, Ca: 2, Ga: 3, Ge: 4, As: 5, Se: 6, Br: 7, Kr: 8,
  I: 7, Xe: 8, Sb: 5, Te: 6,
};

// Nguồn chuẩn giới hạn liên kết góp chung bình thường cho H và chu kỳ 2 (đồng bộ ATOM_LIMITS[el].normal)
const PERIOD2_AND_HALOGEN_NORMAL_LIMITS = {
  H: 1,
  Be: 2,
  B: 3,
  C: 4,
  N: 3,
  O: 2,
  F: 1,
  Cl: 1,
  Br: 1,
  I: 1,
};

// Danh sách ngoại lệ phân tử trung hòa có nguyên tử chu kỳ 2 bắt buộc mang điện tích hình thức FC ≠ 0
const NEUTRAL_PERIOD2_FC_EXCEPTIONS = new Set(['CO', 'O₃', 'NO₂', 'NO', 'N₂O', 'HNO₃']);

/**
 * Chuẩn hóa chuỗi công thức đầu vào về dạng khóa ASCII viết hoa chuẩn để tra bảng KNOWN_SKELETONS
 * (ví dụ: "CH₃OH" -> "CH3OH", "CH₂O" -> "CH2O", "NH₂OH" -> "NH2OH").
 */
function normalizeSkeletonKey(rawFormula) {
  return String(rawFormula ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/[₀-₉]/g, (ch) => String(ch.charCodeAt(0) - 0x2080));
}

/**
 * Bảng khung liên kết đã biết (KNOWN_SKELETONS) cho các phân tử nhiều tâm / dễ ghép nhầm H.
 * Mỗi mục khai báo tọa độ tương đối (dx, dy) quanh tâm (cx, cy) và danh sách cặp chỉ số nối liên kết khung.
 */
export const KNOWN_SKELETONS = {
  CH3OH: {
    atoms: [
      { el: 'C', dx: -55, dy: 0 },
      { el: 'O', dx: 55, dy: 0 },
      { el: 'H', dx: -55, dy: -88 },
      { el: 'H', dx: -143, dy: 0 },
      { el: 'H', dx: -55, dy: 88 },
      { el: 'H', dx: 140, dy: 0 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5]],
  },
  HCHO: {
    atoms: [
      { el: 'C', dx: -25, dy: 0 },
      { el: 'O', dx: 85, dy: 0 },
      { el: 'H', dx: -95, dy: -68 },
      { el: 'H', dx: -95, dy: 68 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  CH2O: {
    atoms: [
      { el: 'C', dx: -25, dy: 0 },
      { el: 'O', dx: 85, dy: 0 },
      { el: 'H', dx: -95, dy: -68 },
      { el: 'H', dx: -95, dy: 68 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  CH3F: {
    atoms: [
      { el: 'C', dx: -30, dy: 0 },
      { el: 'F', dx: 85, dy: 0 },
      { el: 'H', dx: -30, dy: -88 },
      { el: 'H', dx: -118, dy: 0 },
      { el: 'H', dx: -30, dy: 88 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  CH3Cl: {
    atoms: [
      { el: 'C', dx: -30, dy: 0 },
      { el: 'Cl', dx: 85, dy: 0 },
      { el: 'H', dx: -30, dy: -88 },
      { el: 'H', dx: -118, dy: 0 },
      { el: 'H', dx: -30, dy: 88 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  CH3Br: {
    atoms: [
      { el: 'C', dx: -30, dy: 0 },
      { el: 'Br', dx: 85, dy: 0 },
      { el: 'H', dx: -30, dy: -88 },
      { el: 'H', dx: -118, dy: 0 },
      { el: 'H', dx: -30, dy: 88 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  CH3I: {
    atoms: [
      { el: 'C', dx: -30, dy: 0 },
      { el: 'I', dx: 85, dy: 0 },
      { el: 'H', dx: -30, dy: -88 },
      { el: 'H', dx: -118, dy: 0 },
      { el: 'H', dx: -30, dy: 88 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  NH2OH: {
    atoms: [
      { el: 'N', dx: -55, dy: 0 },
      { el: 'O', dx: 55, dy: 0 },
      { el: 'H', dx: -120, dy: -65 },
      { el: 'H', dx: -120, dy: 65 },
      { el: 'H', dx: 140, dy: 0 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [1, 4]],
  },
  HCOOH: {
    atoms: [
      { el: 'C', dx: -20, dy: 10 },
      { el: 'O', dx: -20, dy: -88 },
      { el: 'O', dx: 82, dy: 25 },
      { el: 'H', dx: -112, dy: 35 },
      { el: 'H', dx: 168, dy: 25 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [2, 4]],
  },
  CH2O2: {
    atoms: [
      { el: 'C', dx: -20, dy: 10 },
      { el: 'O', dx: -20, dy: -88 },
      { el: 'O', dx: 82, dy: 25 },
      { el: 'H', dx: -112, dy: 35 },
      { el: 'H', dx: 168, dy: 25 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [2, 4]],
  },
  HOCN: {
    atoms: [
      { el: 'H', dx: -165, dy: 0 },
      { el: 'O', dx: -75, dy: 0 },
      { el: 'C', dx: 25, dy: 0 },
      { el: 'N', dx: 130, dy: 0 },
    ],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
  HNCO: {
    atoms: [
      { el: 'H', dx: -165, dy: 0 },
      { el: 'N', dx: -75, dy: 0 },
      { el: 'C', dx: 25, dy: 0 },
      { el: 'O', dx: 130, dy: 0 },
    ],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
  CH3NH2: {
    atoms: [
      { el: 'C', dx: -55, dy: 0 },
      { el: 'N', dx: 55, dy: 0 },
      { el: 'H', dx: -55, dy: -88 },
      { el: 'H', dx: -143, dy: 0 },
      { el: 'H', dx: -55, dy: 88 },
      { el: 'H', dx: 120, dy: -65 },
      { el: 'H', dx: 120, dy: 65 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6]],
  },
  H2O2: {
    atoms: [
      { el: 'O', dx: -55, dy: 0 },
      { el: 'O', dx: 55, dy: 0 },
      { el: 'H', dx: -140, dy: 0 },
      { el: 'H', dx: 140, dy: 0 },
    ],
    bonds: [[0, 1], [0, 2], [1, 3]],
  },
  N2H4: {
    atoms: [
      { el: 'N', dx: -55, dy: 0 },
      { el: 'N', dx: 55, dy: 0 },
      { el: 'H', dx: -120, dy: -65 },
      { el: 'H', dx: -120, dy: 65 },
      { el: 'H', dx: 120, dy: -65 },
      { el: 'H', dx: 120, dy: 65 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]],
  },
  HOCl: {
    atoms: [
      { el: 'H', dx: -110, dy: 0 },
      { el: 'O', dx: 0, dy: 0 },
      { el: 'Cl', dx: 110, dy: 0 },
    ],
    bonds: [[0, 1], [1, 2]],
  },
  HClO: {
    atoms: [
      { el: 'H', dx: -110, dy: 0 },
      { el: 'O', dx: 0, dy: 0 },
      { el: 'Cl', dx: 110, dy: 0 },
    ],
    bonds: [[0, 1], [1, 2]],
  },
  N2O: {
    atoms: [
      { el: 'N', dx: -110, dy: 0 },
      { el: 'N', dx: 0, dy: 0 },
      { el: 'O', dx: 110, dy: 0 },
    ],
    bonds: [[0, 1], [1, 2]],
  },
};

/**
 * Kiểm tra giới hạn bậc liên kết theo từng nguyên tố (Điều 1) & |FC| ≥ 2 trên chu kỳ 2 (Điều 2 & 5):
 * - H luôn ≤ 1
 * - F, Cl, Br, I tổng bậc liên kết ≤ 1, trừ khi Cl/Br/I chỉ nối với O hoặc F
 * - O tổng bậc liên kết ≤ 2, trừ khi mang điện tích dương hợp lệ (H₃O⁺ / ion dương, CO, O₃)
 * - Nguyên tử chu kỳ 2 (Z ≤ 10, có nối cộng hóa trị) không mang |FC| ≥ 2.
 */
function detectSkeletonBondAndFcIssues(atomDetails, nonIonicEdges, charge = 0, formula = '') {
  const issues = [];
  if (!Array.isArray(atomDetails) || atomDetails.length <= 1) return issues;

  const detailById = new Map(atomDetails.map((d) => [d.id, d]));
  const getCovNeighbors = (id) =>
    nonIonicEdges
      .filter((e) => e.from === id || e.to === id)
      .map((e) => detailById.get(e.from === id ? e.to : e.from))
      .filter(Boolean);

  for (const d of atomDetails) {
    if (d.ionicDegree > 0 && d.degree === 0) continue;

    if (d.el === 'H' && d.bondOrderSum > PERIOD2_AND_HALOGEN_NORMAL_LIMITS.H) {
      issues.push('Nguyên tử H vượt quá 1 liên kết đơn — khung liên kết có thể chưa đúng.');
      continue;
    }

    if (d.el === 'F' && d.bondOrderSum > PERIOD2_AND_HALOGEN_NORMAL_LIMITS.F) {
      issues.push('Nguyên tử F chỉ tạo tối đa 1 liên kết đơn — khung liên kết có thể chưa đúng.');
      continue;
    }

    if (
      (d.el === 'Cl' || d.el === 'Br' || d.el === 'I') &&
      d.bondOrderSum > PERIOD2_AND_HALOGEN_NORMAL_LIMITS[d.el]
    ) {
      const nbs = getCovNeighbors(d.id);
      const onlyOorF = nbs.length > 0 && nbs.every((nb) => nb.el === 'O' || nb.el === 'F');
      if (!onlyOorF) {
        issues.push(
          `Halogen ${d.el} chỉ có bậc liên kết > 1 khi mọi nguyên tử nối với nó đều là O hoặc F — khung liên kết có thể chưa đúng.`,
        );
        continue;
      }
    }

    if (d.el === 'O' && d.bondOrderSum > PERIOD2_AND_HALOGEN_NORMAL_LIMITS.O) {
      const allowedPositiveO = d.fc > 0 && (charge > 0 || formula === 'CO' || formula === 'O₃');
      if (!allowedPositiveO) {
        issues.push(
          `Nguyên tử O đang có tổng bậc liên kết ${d.bondOrderSum} (> 2) tạo phân cực điện tích hình thức không bền — khung liên kết có thể chưa đúng.`,
        );
        continue;
      }
    }

    if (d.z <= 10 && !isLewisMetalElement(d.el) && Math.abs(d.fc) >= 2) {
      issues.push(
        `Nguyên tử chu kỳ 2 (${d.el}) đang mang điện tích hình thức FC = ${d.fc > 0 ? `+${d.fc}` : d.fc} (|FC| ≥ 2) — khung liên kết có thể chưa đúng.`,
      );
    }
  }

  return issues;
}

function getValenceElectronsOf(el) {
  if (DEFAULT_VALENCE_MAP[el] !== undefined) return DEFAULT_VALENCE_MAP[el];
  return ELEMENTS_BY_SYMBOL[el]?.valence ?? 4;
}

function getElectronegativityOf(el) {
  return ELEMENTS_BY_SYMBOL[el]?.electronegativity ?? 2.0;
}

function getPreferredValenceBondNeed(el) {
  if (el === 'H' || el === 'F' || el === 'Cl' || el === 'Br' || el === 'I') return 1;
  if (el === 'O' || el === 'S' || el === 'Se') return 2;
  if (el === 'N' || el === 'P' || el === 'As') return 3;
  return 1;
}

/**
 * Phân tích công thức hóa học cho chế độ vẽ Công thức Lewis tự do:
 * Tính tổng electron hóa trị V = Σ(valence) − charge, chọn nguyên tử trung tâm và tạo khung gợi ý.
 */
export function analyzeLewisFormula(formulaStr) {
  const parsed = parseFormula(formulaStr);
  if (!parsed.valid) {
    return { valid: false, error: parsed.error };
  }

  const { atoms, charge, unicode } = parsed;
  const totalAtoms = Object.values(atoms).reduce((s, v) => s + v, 0);
  if (totalAtoms < 1 || totalAtoms > 24) {
    return { valid: false, error: 'Phân tử cần có từ 1 đến 24 nguyên tử để biểu diễn.' };
  }

  let totalValence = -charge;
  for (const [el, cnt] of Object.entries(atoms)) {
    totalValence += getValenceElectronsOf(el) * cnt;
  }

  const atomKeys = Object.keys(atoms);
  const nonTerminalCandidates = atomKeys.filter((el) => el !== 'H' && el !== 'F');
  const poolCentral = nonTerminalCandidates.length > 0 ? nonTerminalCandidates : atomKeys;

  // Nguyên tử trung tâm: ưu tiên nguyên tố phi kim không phải O ở oxoacid, độ âm điện nhỏ hơn
  poolCentral.sort((a, b) => {
    if (a === 'C' && b !== 'C') return -1;
    if (b === 'C' && a !== 'C') return 1;
    // Oxoacid/oxoanion: HnXOm -> chọn X thay vì O
    const countA = atoms[a];
    const countB = atoms[b];
    const enA = getElectronegativityOf(a);
    const enB = getElectronegativityOf(b);
    if (a === 'O' && b !== 'O' && countA >= countB) return 1;
    if (b === 'O' && a !== 'O' && countB >= countA) return -1;
    if (enA !== enB) return enA - enB;
    return countA - countB;
  });

  const centralElement = poolCentral[0];
  const octetRules = {};
  for (const el of atomKeys) {
    const z = ELEMENTS_BY_SYMBOL[el]?.Z || 10;
    if (el === 'H') {
      octetRules[el] = { min: 2, max: 2, rule: 'Duet (2e)' };
    } else if (el === 'Be') {
      octetRules[el] = { min: 4, max: 8, rule: 'Duet-4 hoặc Octet' };
    } else if (el === 'B' || el === 'Al') {
      octetRules[el] = { min: 6, max: 8, rule: '6e (thiếu octet) hoặc 8e' };
    } else if (z <= 10) {
      octetRules[el] = { min: totalValence % 2 === 1 && el === centralElement ? 7 : 8, max: 8, rule: 'Octet (tối đa 8e)' };
    } else {
      octetRules[el] = { min: 8, max: 14, rule: 'Octet / Mở rộng Octet (chu kỳ ≥ 3)' };
    }
  }

  // Tạo khung gợi ý vị trí các nguyên tử lên canvas
  const nodes = [];
  const edges = [];
  let seq = 1;
  const cx = 310;
  const cy = 215;

  const isOxoacid = Boolean(atoms.H && atoms.O && centralElement !== 'O' && centralElement !== 'H' && (ELEMENTS_BY_SYMBOL[centralElement]?.Z || 0) > 6 && !['C'].includes(centralElement));
  if (totalAtoms === 1) {
    nodes.push({ id: `sb_${seq++}`, el: atomKeys[0], x: cx, y: cy, loneE: totalValence, charge: charge ? `${charge > 0 ? '+' : ''}${charge}` : '' });
  } else if (totalAtoms === 2) {
    const list = [];
    for (const [el, cnt] of Object.entries(atoms)) {
      for (let k = 0; k < cnt; k++) list.push(el);
    }
    nodes.push({ id: `sb_${seq++}`, el: list[0], x: cx - 75, y: cy, loneE: 0, charge: '' });
    nodes.push({ id: `sb_${seq++}`, el: list[1], x: cx + 75, y: cy, loneE: 0, charge: '' });
  } else {
    nodes.push({ id: `sb_${seq++}`, el: centralElement, x: cx, y: cy, loneE: 0, charge: '' });
    const rest = [];
    for (const [el, cnt] of Object.entries(atoms)) {
      const kMax = el === centralElement ? cnt - 1 : cnt;
      for (let k = 0; k < kMax; k++) rest.push(el);
    }
    if (isOxoacid) {
      // Đặt H bên ngoài O trong oxoacid (vd HNO3, H2SO4)
      const nonH = rest.filter((e) => e !== 'H');
      const hQty = rest.length - nonH.length;
      const rad = 110;
      nonH.forEach((el, idx) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * idx) / nonH.length;
        const ox = Math.round(cx + Math.cos(ang) * rad);
        const oy = Math.round(cy + Math.sin(ang) * rad);
        nodes.push({ id: `sb_${seq++}`, el, x: ox, y: oy, loneE: 0, charge: '' });
        if (idx < hQty) {
          const hx = Math.round(ox + Math.cos(ang) * 75);
          const hy = Math.round(oy + Math.sin(ang) * 75);
          nodes.push({ id: `sb_${seq++}`, el: 'H', x: hx, y: hy, loneE: 0, charge: '' });
        }
      });
    } else {
      const rad = 120;
      rest.forEach((el, idx) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * idx) / rest.length;
        nodes.push({
          id: `sb_${seq++}`,
          el,
          x: Math.round(cx + Math.cos(ang) * rad),
          y: Math.round(cy + Math.sin(ang) * rad),
          loneE: 0,
          charge: '',
        });
      });
    }
  }

  return {
    valid: true,
    formula: unicode,
    atoms,
    charge,
    totalValence,
    centralElement,
    octetRules,
    scaffoldNodes: nodes,
    scaffoldEdges: edges,
  };
}

function getEdgeBondOrder(edgeType) {
  if (edgeType === 'double') return 2;
  if (edgeType === 'triple' || edgeType === 'double_dative') return 3;
  if (edgeType === 'ionic') return 0;
  return 1;
}

const LEWIS_METAL_SYMBOLS = new Set([
  'Li', 'Na', 'K', 'Rb', 'Cs', 'Fr',
  'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra',
  'Al', 'Ga', 'In', 'Tl', 'Sn', 'Pb', 'Bi',
  'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd',
  'La', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
]);

function isLewisMetalElement(el) {
  if (LEWIS_METAL_SYMBOLS.has(el)) return true;
  const grp = ELEMENTS_BY_SYMBOL[el]?.group || '';
  return grp.endsWith('B');
}

const TYPICAL_IONIC_CATION_VALENCE = {
  Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Fr: 1,
  Mg: 2, Ca: 2, Sr: 2, Ba: 2, Ra: 2,
  Al: 3,
};

const TYPICAL_IONIC_ANION_CHARGE = {
  F: -1, Cl: -1, Br: -1, I: -1,
  O: -2, S: -2, Se: -2, Te: -2,
  N: -3, P: -3, As: -3,
  H: -1,
};

/**
 * Nhận diện hợp chất ion hai nguyên tố điển hình (kim loại kiềm/kiềm thổ + phi kim, hoặc Al₂O₃ / AlF₃).
 * Giữ nguyên AlCl₃, BeCl₂ ở nhánh cộng hóa trị thiếu octet chuẩn SGK.
 */
function getBinaryIonicSpec(atoms, charge = 0) {
  if (charge !== 0) return null;
  const keys = Object.keys(atoms || {});
  if (keys.length !== 2) return null;

  let metalEl = null;
  let nonMetalEl = null;
  if (TYPICAL_IONIC_CATION_VALENCE[keys[0]] && TYPICAL_IONIC_ANION_CHARGE[keys[1]]) {
    metalEl = keys[0];
    nonMetalEl = keys[1];
  } else if (TYPICAL_IONIC_CATION_VALENCE[keys[1]] && TYPICAL_IONIC_ANION_CHARGE[keys[0]]) {
    metalEl = keys[1];
    nonMetalEl = keys[0];
  } else {
    return null;
  }

  // Giữ AlCl3, AlBr3, AlI3, AlH3 theo mô hình cộng hóa trị thiếu octet; Al chỉ dựng ion với O và F (vd Al2O3, AlF3)
  if (metalEl === 'Al' && nonMetalEl !== 'O' && nonMetalEl !== 'F') {
    return null;
  }

  const metalQty = atoms[metalEl];
  const nonMetalQty = atoms[nonMetalEl];
  const cationValence = TYPICAL_IONIC_CATION_VALENCE[metalEl];
  const anionCharge = TYPICAL_IONIC_ANION_CHARGE[nonMetalEl];
  if (metalQty * cationValence + nonMetalQty * anionCharge !== 0) {
    return null;
  }

  return {
    metalEl,
    metalQty,
    cationValence,
    metalCharge: `+${cationValence}`,
    nonMetalEl,
    nonMetalQty,
    anionCharge,
    nonMetalCharge: `${anionCharge}`,
    anionLoneE: nonMetalEl === 'H' ? 2 : 8,
  };
}

function buildBinaryIonicSolutionGraph(spec, cx = 310, cy = 215) {
  const { metalEl, metalQty, metalCharge, nonMetalEl, nonMetalQty, nonMetalCharge, anionLoneE } = spec;
  const nodes = [];
  const edges = [];
  let nSeq = 1;
  let eSeq = 1;

  const addM = (x, y) => {
    const id = `sb_sol_${nSeq++}`;
    nodes.push({ id, el: metalEl, x: Math.round(x), y: Math.round(y), loneE: 0, charge: metalCharge });
    return id;
  };
  const addX = (x, y) => {
    const id = `sb_sol_${nSeq++}`;
    nodes.push({ id, el: nonMetalEl, x: Math.round(x), y: Math.round(y), loneE: anionLoneE, charge: nonMetalCharge });
    return id;
  };
  const linkIonic = (from, to) => {
    edges.push({ id: `sb_sol_e_${eSeq++}`, from, to, type: 'ionic' });
  };

  if (metalQty === 1 && nonMetalQty === 1) {
    const m1 = addM(cx - 80, cy);
    const x1 = addX(cx + 80, cy);
    linkIonic(m1, x1);
  } else if (metalQty === 1 && nonMetalQty === 2) {
    const x1 = addX(cx - 145, cy);
    const m1 = addM(cx, cy);
    const x2 = addX(cx + 145, cy);
    linkIonic(m1, x1);
    linkIonic(m1, x2);
  } else if (metalQty === 2 && nonMetalQty === 1) {
    const m1 = addM(cx - 145, cy);
    const x1 = addX(cx, cy);
    const m2 = addM(cx + 145, cy);
    linkIonic(m1, x1);
    linkIonic(m2, x1);
  } else if (metalQty === 1 && nonMetalQty === 3) {
    const m1 = addM(cx, cy);
    for (let i = 0; i < 3; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / 3;
      const xi = addX(cx + Math.cos(ang) * 120, cy + Math.sin(ang) * 120);
      linkIonic(m1, xi);
    }
  } else if (metalQty === 3 && nonMetalQty === 1) {
    const x1 = addX(cx, cy);
    for (let i = 0; i < 3; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / 3;
      const mi = addM(cx + Math.cos(ang) * 120, cy + Math.sin(ang) * 120);
      linkIonic(mi, x1);
    }
  } else if (Math.abs(metalQty - nonMetalQty) <= 1) {
    // Chuỗi xen kẽ cation – anion liên thông (ví dụ Al₂O₃: O–Al–O–Al–O; Mg₃N₂: Mg–N–Mg–N–Mg)
    const total = metalQty + nonMetalQty;
    const startWithMetal = metalQty >= nonMetalQty;
    const stepX = Math.min(115, Math.round(460 / Math.max(1, total - 1)));
    const startX = cx - ((total - 1) * stepX) / 2;
    const chainIds = [];
    for (let i = 0; i < total; i++) {
      const isM = startWithMetal ? i % 2 === 0 : i % 2 === 1;
      const yOff = i % 2 === 0 ? -22 : 22;
      chainIds.push(isM ? addM(startX + i * stepX, cy + yOff) : addX(startX + i * stepX, cy + yOff));
      if (i > 0) {
        const prevIsM = startWithMetal ? (i - 1) % 2 === 0 : (i - 1) % 2 === 1;
        linkIonic(prevIsM ? chainIds[i - 1] : chainIds[i], prevIsM ? chainIds[i] : chainIds[i - 1]);
      }
    }
  } else {
    // Dự phòng lưỡng phân liên thông cho mọi tỉ lệ khác
    const mIds = [];
    const xIds = [];
    for (let i = 0; i < metalQty; i++) {
      mIds.push(addM(cx - 95, cy + (i - (metalQty - 1) / 2) * 90));
    }
    for (let j = 0; j < nonMetalQty; j++) {
      xIds.push(addX(cx + 95, cy + (j - (nonMetalQty - 1) / 2) * 90));
    }
    const maxLen = Math.max(mIds.length, xIds.length);
    for (let k = 0; k < maxLen; k++) {
      linkIonic(mIds[k % mIds.length], xIds[k % xIds.length]);
    }
  }

  return { nodes, edges };
}

/**
 * Chấm cấu trúc Lewis bất kỳ theo:
 * 1) Khớp thành phần nguyên tử
 * 2) Liên thông mạch phân tử / mạng ion
 * 3) Tổng số electron hóa trị V = Σ(valence) − charge
 * 4) Duet (H), Octet (chu kỳ 2 <= 8e), mở rộng Octet (chu kỳ 3+ như P, S, Xe...) và Cation kim loại (0e khi nối thuần ion)
 * 5) Điện tích hình thức FC = V_atom − loneElectrons − bondOrder và cảnh báo nếu có cách vẽ bền hơn.
 */
export function validateLewisStructure(formulaStr, userGraph = {}) {
  const analysis = analyzeLewisFormula(formulaStr);
  if (!analysis.valid) {
    return { ok: false, error: analysis.error, feedback: analysis.error, formalCharges: [] };
  }

  const nodes = Array.isArray(userGraph.nodes) ? userGraph.nodes : [];
  const edges = Array.isArray(userGraph.edges) ? userGraph.edges : [];
  const { atoms, charge, totalValence, octetRules, formula } = analysis;

  // 1. Kiểm tra số lượng từng loại nguyên tử
  const counts = {};
  for (const n of nodes) {
    counts[n.el] = (counts[n.el] || 0) + 1;
  }
  const expectedKeys = Object.keys(atoms);
  if (
    expectedKeys.length !== Object.keys(counts).length ||
    !expectedKeys.every((k) => counts[k] === atoms[k])
  ) {
    const needStr = expectedKeys.map((k) => `${atoms[k]} ${k}`).join(', ');
    return {
      ok: false,
      feedback: `Số lượng nguyên tử trên bảng chưa khớp ${formula}: cần ${needStr}.`,
      totalValence,
      formalCharges: [],
    };
  }

  // 2. Tính shell electron, tổng electron hóa trị và FC cho từng nguyên tử
  const ionicEdges = edges.filter((e) => e.type === 'ionic');
  const nonIonicEdges = edges.filter((e) => e.type !== 'ionic');
  const totalBondElectrons = nonIonicEdges.reduce((sum, e) => sum + getEdgeBondOrder(e.type) * 2, 0);
  const totalLoneElectrons = nodes.reduce((sum, n) => sum + (Number(n.loneE) || 0), 0);
  const totalDrawnElectrons = totalBondElectrons + totalLoneElectrons;

  // Kiểm tra tính liên thông nếu có > 1 nguyên tử
  if (nodes.length > 1) {
    const adj = new Map(nodes.map((n) => [n.id, []]));
    for (const e of edges) {
      if (adj.has(e.from) && adj.has(e.to)) {
        adj.get(e.from).push(e.to);
        adj.get(e.to).push(e.from);
      }
    }
    const visited = new Set([nodes[0].id]);
    const queue = [nodes[0].id];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    if (visited.size < nodes.length) {
      return {
        ok: false,
        feedback: `Còn nguyên tử chưa được nối liên kết trong ${formula} — hãy nối thành phân tử hoàn chỉnh.`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: [],
      };
    }
  }

  const atomDetails = nodes.map((n) => {
    const incident = nonIonicEdges.filter((e) => e.from === n.id || e.to === n.id);
    const incidentIonic = ionicEdges.filter((e) => e.from === n.id || e.to === n.id);
    const bondOrderSum = incident.reduce((s, e) => s + getEdgeBondOrder(e.type), 0);
    const loneE = Number(n.loneE) || 0;
    const shellE = bondOrderSum * 2 + loneE;
    const valE = getValenceElectronsOf(n.el);
    const fc = valE - loneE - bondOrderSum;
    return {
      id: n.id,
      el: n.el,
      degree: incident.length,
      ionicDegree: incidentIonic.length,
      bondOrderSum,
      loneE,
      shellE,
      fc,
      en: getElectronegativityOf(n.el),
      z: ELEMENTS_BY_SYMBOL[n.el]?.Z || 10,
    };
  });

  // Nếu công thức là hợp chất ion hai nguyên tố điển hình nhưng người dùng nối kim loại – phi kim bằng cạnh cộng hóa trị
  const binaryIonicSpec = getBinaryIonicSpec(atoms, charge);
  if (binaryIonicSpec && nonIonicEdges.length > 0) {
    const hasCovMetalNonMetal = nonIonicEdges.some((e) => {
      const a = nodes.find((n) => n.id === e.from);
      const b = nodes.find((n) => n.id === e.to);
      return a && b && isLewisMetalElement(a.el) !== isLewisMetalElement(b.el);
    });
    if (hasCovMetalNonMetal) {
      return {
        ok: false,
        feedback: `Nhắc nhẹ: Giữa kim loại ${binaryIonicSpec.metalEl} và phi kim ${binaryIonicSpec.nonMetalEl} trong ${formula} là liên kết ion — hãy thay gạch nối cộng hóa trị bằng công cụ Tia điện Ion (⚡)!`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: atomDetails,
      };
    }
  }

  // Kiểm tra cạnh ionic không nối sai giữa 2 nguyên tử cùng bản chất kim loại hoặc cùng dấu điện tích
  for (const ie of ionicEdges) {
    const a = atomDetails.find((d) => d.id === ie.from);
    const b = atomDetails.find((d) => d.id === ie.to);
    if (a && b && isLewisMetalElement(a.el) === isLewisMetalElement(b.el) && a.fc * b.fc >= 0) {
      return {
        ok: false,
        feedback: `Liên kết Ion (⚡) trong ${formula} chỉ nối giữa cation kim loại mang điện dương và anion mang điện âm — không nối trực tiếp ${a.el} với ${b.el}!`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: atomDetails,
      };
    }
  }

  if (totalDrawnElectrons !== totalValence) {
    const diff = totalValence - totalDrawnElectrons;
    return {
      ok: false,
      feedback:
        diff > 0
          ? `Thiếu electron hóa trị: mới vẽ ${totalDrawnElectrons}e, cần đủ ${totalValence}e (thiếu ${diff}e).`
          : `Thừa electron hóa trị: đang vẽ ${totalDrawnElectrons}e, vượt chuẩn ${totalValence}e (thừa ${-diff}e).`,
      totalValence,
      totalDrawnElectrons,
      formalCharges: atomDetails,
    };
  }

  // 3. Kiểm tra quy tắc Duet / Octet / Mở rộng Octet (chấp nhận shellE === 0 cho cation kim loại thuần liên kết ion)
  for (const d of atomDetails) {
    const isPureIonicMetal =
      isLewisMetalElement(d.el) &&
      d.degree === 0 &&
      (d.ionicDegree > 0 || (nodes.length === 1 && charge > 0));

    if (isPureIonicMetal) {
      if (d.shellE === 0) {
        continue;
      }
      return {
        ok: false,
        feedback: `Cation kim loại ${d.el} trong liên kết ion đã nhường hết electron hóa trị nên lớp ngoài hiển thị 0e (đang vẽ ${d.shellE}e)!`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: atomDetails,
      };
    }

    // Anion đơn nguyên tử nối thuần bằng cạnh ionic phải đạt đúng Octet 8e (hoặc Duet 2e với H⁻)
    if (!isLewisMetalElement(d.el) && d.degree === 0 && d.ionicDegree > 0) {
      const targetAnionShell = d.el === 'H' ? 2 : 8;
      const anionRuleLabel = d.el === 'H' ? 'Duet (2e)' : 'Octet (8e)';
      if (d.shellE !== targetAnionShell) {
        return {
          ok: false,
          feedback: `Anion ${d.el} đang có ${d.shellE}e — cần đạt đúng ${anionRuleLabel} trong hợp chất ion!`,
          totalValence,
          totalDrawnElectrons,
          formalCharges: atomDetails,
        };
      }
      continue;
    }

    const rule = octetRules[d.el] || { min: 8, max: 8, rule: 'Octet (8e)' };
    if (d.shellE > rule.max) {
      const periodMsg = d.z <= 10 ? ` (nguyên tố chu kỳ ≤ 2 tuyệt đối không vượt quá ${rule.max}e)` : '';
      return {
        ok: false,
        feedback: `Nguyên tử ${d.el} đang có ${d.shellE}e — vượt quá giới hạn ${rule.rule}${periodMsg}!`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: atomDetails,
      };
    }
    if (d.shellE < rule.min) {
      return {
        ok: false,
        feedback: `Nguyên tử ${d.el} mới có ${d.shellE}e — chưa đạt tối thiểu ${rule.rule}!`,
        totalValence,
        totalDrawnElectrons,
        formalCharges: atomDetails,
      };
    }
  }

  const sumFC = atomDetails.reduce((s, d) => s + d.fc, 0);
  if (sumFC !== charge) {
    return {
      ok: false,
      feedback: `Tổng điện tích hình thức ΣFC = ${sumFC} không khớp điện tích phân tử/ion (${charge}).`,
      totalValence,
      totalDrawnElectrons,
      formalCharges: atomDetails,
    };
  }

  // 4. Kiểm tra độ bền theo Điện tích hình thức (FC):
  // - Không đặt FC dương lên Fluorine (nguyên tố âm điện nhất) nếu có cách giữ FC = 0 (vd BF3)
  // - Phát hiện trường hợp còn cách vẽ nhiều FC = 0 hơn bằng cách chuyển cặp e hoặc mở rộng octet ở chu kỳ >= 3
  const fcWarnings = [];

  for (const d of atomDetails) {
    if (d.el === 'F' && d.fc > 0) {
      fcWarnings.push(`Fluorine (F) là nguyên tố có độ âm điện lớn nhất nên không mang FC dương (+${d.fc}).`);
    }
  }

  // Kiểm tra cặp liên kết liền kề có FC trái dấu mà nguyên tử dương có chu kỳ >= 3 (có thể tăng bậc liên kết để tối tiểu hóa |FC|)
  for (const e of nonIonicEdges) {
    const a = atomDetails.find((d) => d.id === e.from);
    const b = atomDetails.find((d) => d.id === e.to);
    if (!a || !b) continue;
    if (a.fc > 0 && b.fc < 0 && b.loneE >= 2 && a.z >= 13 && a.shellE + 2 <= 12) {
      fcWarnings.push(
        `Nguyên tử chu kỳ ≥ 3 (${a.el}) đang mang FC = +${a.fc} và nối với ${b.el} (FC = ${b.fc}) — có thể tăng thêm liên kết đôi (mở rộng octet) để tối tiểu hóa điện tích hình thức về 0.`,
      );
      break;
    }
    if (b.fc > 0 && a.fc < 0 && a.loneE >= 2 && b.z >= 13 && b.shellE + 2 <= 12) {
      fcWarnings.push(
        `Nguyên tử chu kỳ ≥ 3 (${b.el}) đang mang FC = +${b.fc} và nối với ${a.el} (FC = ${a.fc}) — có thể tăng thêm liên kết đôi (mở rộng octet) để tối tiểu hóa điện tích hình thức về 0.`,
      );
      break;
    }
  }

  // Phát hiện lỗi F mang FC dương là sai cấu trúc bền cơ bản (như BF3 có B=F)
  const hasPositiveFluorine = atomDetails.some((d) => d.el === 'F' && d.fc > 0);
  if (hasPositiveFluorine) {
    return {
      ok: false,
      isOptimalFC: false,
      feedback: fcWarnings[0] || 'Cấu trúc chưa bền: Fluorine không tạo nối đôi mang điện tích hình thức dương.',
      warning: fcWarnings[0],
      totalValence,
      totalDrawnElectrons,
      formalCharges: atomDetails,
    };
  }

  // Kiểm tra giới hạn liên kết theo nguyên tố (Điều 1) và |FC| ≥ 2 trên chu kỳ 2 (Điều 2 & 5)
  const skeletonIssues = detectSkeletonBondAndFcIssues(atomDetails, nonIonicEdges, charge, formula);
  for (const iss of skeletonIssues) {
    fcWarnings.push(iss);
  }

  // Kiểm tra dấu FC âm nằm trên nguyên tử âm điện yếu hơn một nguyên tử biên (trừ CO là bắt buộc)
  if (formula !== 'CO') {
    const negativeBadEn = nonIonicEdges.some((e) => {
      const a = atomDetails.find((d) => d.id === e.from);
      const b = atomDetails.find((d) => d.id === e.to);
      if (!a || !b) return false;
      return (a.fc < 0 && b.fc >= 0 && b.en - a.en > 0.45 && a.shellE === 8 && b.shellE === 8) ||
             (b.fc < 0 && a.fc >= 0 && a.en - b.en > 0.45 && b.shellE === 8 && a.shellE === 8);
    });
    if (negativeBadEn) {
      fcWarnings.push('Điện tích hình thức âm chưa nằm trên nguyên tử có độ âm điện lớn hơn (khung liên kết có thể chưa đúng).');
    }
  }

  const isOptimalFC = fcWarnings.length === 0;
  return {
    ok: true,
    isOptimalFC,
    warning: fcWarnings[0] || null,
    totalValence,
    totalDrawnElectrons,
    formalCharges: atomDetails,
    feedback: isOptimalFC
      ? `Chuẩn xác! Cấu trúc Lewis của ${formula} thỏa mãn tổng ${totalValence}e, Octet/mở rộng và có điện tích hình thức (FC tối ưu).`
      : `Thỏa mãn tổng ${totalValence}e và Octet cho ${formula}, tuy nhiên lưu ý: ${fcWarnings[0]}`,
  };
}

/**
 * Tự động sinh đáp án Lewis tối ưu (tổng V electron hóa trị, đạt Duet/Octet/mở rộng, hợp chất ion và tối tiểu hóa |FC|)
 * phục vụ nút "Đáp án mẫu" trong Sandbox khi giáo viên bật Chế độ Giáo viên.
 */
export function buildOptimalLewisSolution(formulaStr) {
  const analysis = analyzeLewisFormula(formulaStr);
  if (!analysis.valid) {
    return {
      ok: false,
      error: analysis.error || 'Công thức hóa học không hợp lệ.',
      nodes: [],
      edges: [],
    };
  }

  const { atoms, charge, totalValence, centralElement, octetRules, formula } = analysis;
  const totalAtoms = Object.values(atoms).reduce((s, v) => s + v, 0);
  if (totalValence < 0) {
    return { ok: false, formula, error: `Công thức ${formula} có số electron hóa trị âm.`, nodes: [], edges: [] };
  }

  const cx = 310;
  const cy = 215;

  // Nhánh 1: Hợp chất ion hai nguyên tố điển hình (kim loại kiềm/kiềm thổ + phi kim, và Al₂O₃ / AlF₃)
  const binaryIonicSpec = getBinaryIonicSpec(atoms, charge);
  if (binaryIonicSpec) {
    const { nodes: ionicNodes, edges: ionicEdges } = buildBinaryIonicSolutionGraph(binaryIonicSpec, cx, cy);
    const ionicCheck = validateLewisStructure(formulaStr, { nodes: ionicNodes, edges: ionicEdges });
    if (!ionicCheck.ok) {
      return {
        ok: false,
        formula,
        error: `Chưa dựng được đáp án mẫu tự động cho hợp chất ion ${formula}.`,
        nodes: [],
        edges: [],
      };
    }
    return {
      ok: true,
      formula,
      nodes: ionicNodes,
      edges: ionicEdges,
      formalCharges: ionicCheck.formalCharges || [],
      isOptimalFC: Boolean(ionicCheck.isOptimalFC),
      feedback: ionicCheck.feedback,
    };
  }

  const skeletonKey = normalizeSkeletonKey(formulaStr);
  const knownSkeleton = KNOWN_SKELETONS[skeletonKey] || KNOWN_SKELETONS[normalizeSkeletonKey(formula)] || null;

  // Nhánh 2: Khung nhiều tâm không nằm trong KNOWN_SKELETONS
  const carbonCount = atoms.C || 0;
  const isSimpleC2Hydrocarbon =
    carbonCount === 2 &&
    charge === 0 &&
    Object.keys(atoms).every((k) => k === 'C' || k === 'H') &&
    (atoms.H === 2 || atoms.H === 4 || atoms.H === 6);

  if (!knownSkeleton && carbonCount >= 2 && !isSimpleC2Hydrocarbon) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
    };
  }

  const solNodes = [];
  const rawEdges = []; // { fromIdx, toIdx, order }
  let seq = 1;

  const nonHList = [];
  let hCount = 0;
  for (const [el, cnt] of Object.entries(atoms)) {
    for (let k = 0; k < cnt; k++) {
      if (el === 'H') hCount += 1;
      else nonHList.push(el);
    }
  }

  // Từ chối sớm các phân tử nhiều tâm nặng đồng/dị nguyên tử phức tạp không có trong KNOWN_SKELETONS (vd N₂O₄, N₂O₅...)
  const multiCenterHeavyCount = Object.entries(atoms).reduce((sum, [el, cnt]) => {
    if (el === 'H' || el === 'F' || el === 'O') return sum;
    if ((el === 'Cl' || el === 'Br' || el === 'I') && el !== centralElement) return sum;
    return sum + cnt;
  }, 0);

  if (
    !knownSkeleton &&
    totalAtoms > 3 &&
    multiCenterHeavyCount >= 2 &&
    !isSimpleC2Hydrocarbon
  ) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
    };
  }

  const isOxoacid = Boolean(
    !knownSkeleton &&
      atoms.H &&
      atoms.O &&
      centralElement !== 'O' &&
      centralElement !== 'H' &&
      (centralElement !== 'C' || (atoms.O || 0) >= 3),
  );

  if (knownSkeleton) {
    // Kiểm tra nhanh thành phần nguyên tử khớp công thức đã phân tích
    const skCounts = {};
    for (const a of knownSkeleton.atoms) {
      skCounts[a.el] = (skCounts[a.el] || 0) + 1;
    }
    const sameAtoms =
      Object.keys(atoms).length === Object.keys(skCounts).length &&
      Object.keys(atoms).every((k) => atoms[k] === skCounts[k]);
    if (!sameAtoms) {
      return {
        ok: false,
        formula,
        error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
        nodes: [],
        edges: [],
      };
    }
    for (const a of knownSkeleton.atoms) {
      solNodes.push({
        id: `sb_sol_${seq++}`,
        el: a.el,
        x: Math.round(cx + a.dx),
        y: Math.round(cy + a.dy),
        loneE: 0,
        charge: '',
      });
    }
    for (const [fromIdx, toIdx] of knownSkeleton.bonds) {
      rawEdges.push({ fromIdx, toIdx, order: 1 });
    }
  } else if (totalAtoms === 1) {
    solNodes.push({
      id: `sb_sol_${seq++}`,
      el: nonHList[0] || 'H',
      x: cx,
      y: cy,
      loneE: totalValence,
      charge: '',
    });
  } else if (totalAtoms === 2) {
    const pair = [];
    for (const [el, cnt] of Object.entries(atoms)) {
      for (let k = 0; k < cnt; k++) pair.push(el);
    }
    // Đặt nguyên tử độ âm điện thấp hơn bên trái để ưu tiên lấp e tự do đúng chuẩn CO, HCl, ...
    pair.sort((a, b) => getElectronegativityOf(a) - getElectronegativityOf(b));
    solNodes.push({ id: `sb_sol_${seq++}`, el: pair[0], x: cx - 75, y: cy, loneE: 0, charge: '' });
    solNodes.push({ id: `sb_sol_${seq++}`, el: pair[1], x: cx + 75, y: cy, loneE: 0, charge: '' });
    rawEdges.push({ fromIdx: 0, toIdx: 1, order: 1 });
  } else if (nonHList.length === 2 && nonHList[0] === nonHList[1] && hCount >= 2 && !isOxoacid) {
    // Khung 2 tâm ĐỒNG HẠT NHÂN đối xứng (C₂H₂, C₂H₄, C₂H₆, N₂H₂, Si₂H₆...)
    solNodes.push({ id: `sb_sol_${seq++}`, el: nonHList[0], x: cx - 65, y: cy, loneE: 0, charge: '' });
    solNodes.push({ id: `sb_sol_${seq++}`, el: nonHList[1], x: cx + 65, y: cy, loneE: 0, charge: '' });
    rawEdges.push({ fromIdx: 0, toIdx: 1, order: 1 });
    const leftH = Math.ceil(hCount / 2);
    const rightH = hCount - leftH;
    const placeAround = (centerIdx, cx0, count, baseAngle, spread) => {
      for (let i = 0; i < count; i++) {
        const ang = count === 1 ? baseAngle : baseAngle - spread / 2 + (spread * i) / (count - 1);
        const hx = Math.round(cx0 + Math.cos(ang) * 88);
        const hy = Math.round(cy + Math.sin(ang) * 88);
        const hIdx = solNodes.length;
        solNodes.push({ id: `sb_sol_${seq++}`, el: 'H', x: hx, y: hy, loneE: 0, charge: '' });
        rawEdges.push({ fromIdx: centerIdx, toIdx: hIdx, order: 1 });
      }
    };
    placeAround(0, cx - 65, leftH, Math.PI, (Math.PI * 2) / 3);
    placeAround(1, cx + 65, rightH, 0, (Math.PI * 2) / 3);
  } else {
    // Khung 1 tâm chính (nối với O/phối tử, hoặc oxoacid H-O-X)
    solNodes.push({ id: `sb_sol_${seq++}`, el: centralElement, x: cx, y: cy, loneE: 0, charge: '' });
    const rest = [];
    for (const [el, cnt] of Object.entries(atoms)) {
      const kMax = el === centralElement ? cnt - 1 : cnt;
      for (let k = 0; k < kMax; k++) rest.push(el);
    }

    if (isOxoacid) {
      const nonH = rest.filter((e) => e !== 'H');
      const hRem = rest.length - nonH.length;
      const oIndices = [];
      const rad = 108;
      nonH.forEach((el, idx) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * idx) / nonH.length;
        const nIdx = solNodes.length;
        solNodes.push({
          id: `sb_sol_${seq++}`,
          el,
          x: Math.round(cx + Math.cos(ang) * rad),
          y: Math.round(cy + Math.sin(ang) * rad),
          loneE: 0,
          charge: '',
        });
        rawEdges.push({ fromIdx: 0, toIdx: nIdx, order: 1 });
        if (el === 'O') oIndices.push({ idx: nIdx, ang });
      });
      for (let h = 0; h < hRem; h++) {
        const host = oIndices[h % Math.max(1, oIndices.length)];
        const hostNode = host ? solNodes[host.idx] : solNodes[0];
        const ang = host ? host.ang : (-Math.PI / 2 + h * 0.8);
        const hIdx = solNodes.length;
        solNodes.push({
          id: `sb_sol_${seq++}`,
          el: 'H',
          x: Math.round(hostNode.x + Math.cos(ang) * 78),
          y: Math.round(hostNode.y + Math.sin(ang) * 78),
          loneE: 0,
          charge: '',
        });
        rawEdges.push({ fromIdx: host ? host.idx : 0, toIdx: hIdx, order: 1 });
      }
    } else if (totalAtoms === 3) {
      solNodes.push({ id: `sb_sol_${seq++}`, el: rest[0], x: cx - 115, y: cy, loneE: 0, charge: '' });
      solNodes.push({ id: `sb_sol_${seq++}`, el: rest[1], x: cx + 115, y: cy, loneE: 0, charge: '' });
      rawEdges.push({ fromIdx: 0, toIdx: 1, order: 1 });
      rawEdges.push({ fromIdx: 0, toIdx: 2, order: 1 });
    } else {
      const rad = 118;
      rest.forEach((el, idx) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * idx) / rest.length;
        const nIdx = solNodes.length;
        solNodes.push({
          id: `sb_sol_${seq++}`,
          el,
          x: Math.round(cx + Math.cos(ang) * rad),
          y: Math.round(cy + Math.sin(ang) * rad),
          loneE: 0,
          charge: '',
        });
        rawEdges.push({ fromIdx: 0, toIdx: nIdx, order: 1 });
      });
    }
  }

  const getBondSum = (idx) => rawEdges.reduce((s, e) => (e.fromIdx === idx || e.toIdx === idx ? s + e.order : s), 0);
  const getDegree = (idx) => rawEdges.reduce((s, e) => (e.fromIdx === idx || e.toIdx === idx ? s + 1 : s), 0);
  const getShellE = (idx) => getBondSum(idx) * 2 + solNodes[idx].loneE;
  const getFC = (idx) => getValenceElectronsOf(solNodes[idx].el) - solNodes[idx].loneE - getBondSum(idx);
  const getZ = (idx) => ELEMENTS_BY_SYMBOL[solNodes[idx].el]?.Z || 10;
  const getNeighborElements = (idx) =>
    rawEdges
      .filter((e) => e.fromIdx === idx || e.toIdx === idx)
      .map((e) => solNodes[e.fromIdx === idx ? e.toIdx : e.fromIdx]?.el)
      .filter(Boolean);

  // Kiểm tra Điều 1 trước khi tăng bậc liên kết giữa hai nguyên tử idxA và idxB
  const canAcceptAdditionalBondOrder = (idx) => {
    const el = solNodes[idx].el;
    const nextOrder = getBondSum(idx) + 1;
    if (el === 'H' || el === 'F') return nextOrder <= 1;
    if (el === 'Cl' || el === 'Br' || el === 'I') {
      if (nextOrder <= 1) return true;
      const nbs = getNeighborElements(idx);
      return nbs.length > 0 && nbs.every((nbEl) => nbEl === 'O' || nbEl === 'F');
    }
    if (el === 'O') {
      if (nextOrder <= 2) return true;
      return nextOrder === 3 && (charge > 0 || formula === 'CO' || formula === 'O₃');
    }
    return true;
  };

  // Kiểm tra Điều 1 ngay trên khung liên kết đơn ban đầu (vd nguyên tử H/F/Cl nối quá số cạnh cho phép)
  for (let i = 0; i < solNodes.length; i++) {
    const el = solNodes[i].el;
    const bSum = getBondSum(i);
    if ((el === 'H' || el === 'F') && bSum > 1) {
      return {
        ok: false,
        formula,
        error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
        nodes: [],
        edges: [],
      };
    }
    if ((el === 'Cl' || el === 'Br' || el === 'I') && bSum > 1) {
      const nbs = getNeighborElements(i);
      if (!(nbs.length > 0 && nbs.every((nbEl) => nbEl === 'O' || nbEl === 'F'))) {
        return {
          ok: false,
          formula,
          error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
          nodes: [],
          edges: [],
        };
      }
    }
  }

  let remE = totalValence - rawEdges.length * 2;
  if (remE < 0) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
    };
  }

  // Bước A: Lấp đủ Octet (8e) / Duet (2e) cho các nguyên tử biên (ưu tiên độ âm điện cao hơn trước)
  const termIndices = solNodes
    .map((n, i) => ({ n, i, deg: getDegree(i), en: getElectronegativityOf(n.el) }))
    .filter((item) => item.deg === 1 && (totalAtoms > 2 || item.i === 1))
    .sort((a, b) => b.en - a.en)
    .map((x) => x.i);

  for (const ti of termIndices) {
    if (remE <= 0) break;
    const el = solNodes[ti].el;
    const targetShell = el === 'H' ? 2 : 8;
    const need = Math.max(0, targetShell - getShellE(ti));
    const pairs = Math.min(Math.floor(remE / 2), Math.floor(need / 2));
    if (pairs > 0) {
      solNodes[ti].loneE += pairs * 2;
      remE -= pairs * 2;
    }
  }

  // Bước B: Lấp electron còn lại cho các nguyên tử bên trong (ưu tiên độ âm điện cao hơn trước đến đủ 8e)
  if (remE > 0) {
    const internalIndices = solNodes
      .map((n, i) => ({ n, i, en: getElectronegativityOf(n.el) }))
      .filter((item) => !termIndices.includes(item.i) && item.n.el !== 'H')
      .sort((a, b) => b.en - a.en)
      .map((x) => x.i);

    for (const ii of internalIndices) {
      if (remE <= 0) break;
      const cap = Math.max(0, 8 - getShellE(ii));
      const take = Math.min(remE, cap);
      if (take > 0) {
        solNodes[ii].loneE += take;
        remE -= take;
      }
    }

    // Nếu vẫn còn dư electron (phân tử mở rộng Octet như XeF₄, XeF₂, ClF₃, IF₅...), đặt lên tâm chu kỳ ≥ 3
    if (remE > 0) {
      const hyperIdx = solNodes.findIndex((n) => (ELEMENTS_BY_SYMBOL[n.el]?.Z || 0) >= 13);
      const targetIdx = hyperIdx >= 0 ? hyperIdx : 0;
      solNodes[targetIdx].loneE += remE;
      remE = 0;
    }
  }

  // Bước C: Nếu nguyên tử nào thiếu electron so với min (Octet), rút cặp e tự do từ lân cận hợp lệ (tuân thủ Điều 1)
  for (let guard = 0; guard < 16; guard++) {
    let changed = false;
    for (let i = 0; i < solNodes.length; i++) {
      const rule = octetRules[solNodes[i].el] || { min: 8, max: 8 };
      if (getShellE(i) < rule.min && canAcceptAdditionalBondOrder(i)) {
        const adjEdges = rawEdges
          .filter((e) => (e.fromIdx === i || e.toIdx === i) && e.order < 3)
          .map((e) => {
            const nbIdx = e.fromIdx === i ? e.toIdx : e.fromIdx;
            return {
              e,
              nbIdx,
              fc: getFC(nbIdx),
              en: getElectronegativityOf(solNodes[nbIdx].el),
              lone: solNodes[nbIdx].loneE,
            };
          })
          .filter(
            (cand) =>
              cand.lone >= 2 &&
              solNodes[cand.nbIdx].el !== 'F' &&
              solNodes[cand.nbIdx].el !== 'H' &&
              canAcceptAdditionalBondOrder(cand.nbIdx),
          )
          .sort((a, b) => a.fc - b.fc || a.en - b.en);
        if (adjEdges.length > 0) {
          const pick = adjEdges[0];
          solNodes[pick.nbIdx].loneE -= 2;
          pick.e.order += 1;
          changed = true;
          break;
        }
      }
    }
    if (!changed) break;
  }

  // Bước D: Tối tiểu hóa điện tích hình thức trên nguyên tử chu kỳ ≥ 3 (Z ≥ 13, vd P ≤ 10e, S ≤ 12e, Cl/Br/I ≤ 14e)
  for (let guard = 0; guard < 16; guard++) {
    let improved = false;
    for (const e of rawEdges) {
      if (e.order >= 3) continue;
      const pairs = [
        [e.fromIdx, e.toIdx],
        [e.toIdx, e.fromIdx],
      ];
      for (const [cen, lig] of pairs) {
        const maxExpand = Math.min(14, Math.max(12, getValenceElectronsOf(solNodes[cen].el) * 2));
        if (
          getFC(cen) > 0 &&
          getFC(lig) < 0 &&
          solNodes[lig].loneE >= 2 &&
          getZ(cen) >= 13 &&
          getShellE(cen) + 2 <= maxExpand &&
          canAcceptAdditionalBondOrder(cen) &&
          canAcceptAdditionalBondOrder(lig)
        ) {
          solNodes[lig].loneE -= 2;
          e.order += 1;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
    if (!improved) break;
  }

  const solEdges = rawEdges.map((e, idx) => ({
    id: `sb_sol_e_${idx + 1}`,
    from: solNodes[e.fromIdx].id,
    to: solNodes[e.toIdx].id,
    type: e.order === 3 ? 'triple' : e.order === 2 ? 'double' : 'single',
  }));

  const check = validateLewisStructure(formulaStr, { nodes: solNodes, edges: solEdges });
  if (!check.ok) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
      formalCharges: [],
      isOptimalFC: false,
    };
  }

  // Điều 1 & Điều 2: Loại ứng viên vi phạm giới hạn bậc liên kết hoặc có |FC| ≥ 2 trên nguyên tử chu kỳ 2
  const postIssues = detectSkeletonBondAndFcIssues(check.formalCharges || [], solEdges, charge, formula);
  if (postIssues.length > 0) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
      formalCharges: [],
      isOptimalFC: false,
    };
  }

  // Điều 2: Với phân tử trung hòa (charge === 0), nếu vẫn còn FC ≠ 0 trên nguyên tử chu kỳ 2 ngoài danh sách ngoại lệ -> từ chối
  if (
    charge === 0 &&
    !NEUTRAL_PERIOD2_FC_EXCEPTIONS.has(formula) &&
    (check.formalCharges || []).some((d) => d.z <= 10 && d.fc !== 0)
  ) {
    return {
      ok: false,
      formula,
      error: `Chưa dựng được đáp án mẫu tự động cho công thức này (khung nhiều tâm: ${formula}).`,
      nodes: [],
      edges: [],
      formalCharges: [],
      isOptimalFC: false,
    };
  }

  return {
    ok: true,
    formula,
    nodes: solNodes,
    edges: solEdges,
    formalCharges: check.formalCharges || [],
    isOptimalFC: Boolean(check.isOptimalFC),
    feedback: check.feedback,
  };
}

/* ---------- 6. BỘ GIẢI LAI HÓA & VSEPR (analyzeVsepr) ---------- */

const VSEPR_TABLE = {
  '2_0': {
    hybridization: 'sp',
    geometry: 'Thẳng (Linear)',
    angle: '180°',
    vseprKey: 'BeCl2',
    examples: 'BeCl₂, CO₂, C₂H₂, HCN',
    explanation: '2 vùng electron đẩy nhau về 2 phía đối diện góc 180° tạo phân tử dạng thẳng.',
  },
  '3_0': {
    hybridization: 'sp²',
    geometry: 'Tam giác phẳng (Trigonal planar)',
    angle: '120°',
    vseprKey: 'BF3',
    examples: 'BF₃, SO₃, NO₃⁻, C₂H₄',
    explanation: '3 cặp electron liên kết phân bố đối xứng trên một mặt phẳng với góc liên kết đúng 120°.',
  },
  '3_1': {
    hybridization: 'sp²',
    geometry: 'Chữ V / Gấp khúc (Bent)',
    angle: '~119° (< 120°)',
    vseprKey: 'SO2',
    examples: 'SO₂, O₃, NO₂⁻',
    explanation: '1 cặp electron tự do chiếm khoảng không gian lớn hơn, ép nhẹ 2 nhánh liên kết xuống dưới 120°.',
  },
  '4_0': {
    hybridization: 'sp³',
    geometry: 'Tứ diện đều (Tetrahedral)',
    angle: '109,5°',
    vseprKey: 'CH4',
    examples: 'CH₄, NH₄⁺, CCl₄, SO₄²⁻',
    explanation: '4 vùng liên kết hướng về 4 đỉnh của hình tứ diện đều với góc đặc trưng 109,5°.',
  },
  '4_1': {
    hybridization: 'sp³',
    geometry: 'Chóp tam giác (Trigonal pyramidal)',
    angle: '107°',
    vseprKey: 'NH3',
    examples: 'NH₃, PH₃, H₃O⁺',
    explanation: '1 cặp electron tự do đẩy 3 cặp liên kết ép góc liên kết từ 109,5° xuống còn 107°.',
  },
  '4_2': {
    hybridization: 'sp³',
    geometry: 'Chữ V / Gấp khúc (Bent)',
    angle: '104,5°',
    vseprKey: 'H2O',
    examples: 'H₂O, H₂S, OF₂',
    explanation: '2 cặp electron tự do tạo lực đẩy LP–LP > LP–BP > BP–BP, ép góc liên kết mạnh xuống còn 104,5°.',
  },
  '5_0': {
    hybridization: 'sp³d',
    geometry: 'Lưỡng chóp tam giác (Trigonal bipyramidal)',
    angle: '90° và 120°',
    vseprKey: 'PCl5',
    examples: 'PCl₅, PF₅',
    explanation: '5 cặp electron liên kết: 3 vị trí xích đạo tạo góc 120° và 2 vị trí trục vuông góc 90°.',
  },
  '5_1': {
    hybridization: 'sp³d',
    geometry: 'Cầu bập bênh (Seesaw)',
    angle: '< 90° và < 120°',
    vseprKey: 'SF4',
    examples: 'SF₄',
    explanation: 'Cặp electron tự do nằm ở mặt phẳng xích đạo để giảm lực đẩy, làm 4 liên kết còn lại dạng bập bênh.',
  },
  '5_2': {
    hybridization: 'sp³d',
    geometry: 'Chữ T (T-shaped)',
    angle: '< 90°',
    vseprKey: 'ClF3',
    examples: 'ClF₃, BrF₃',
    explanation: '2 cặp electron tự do chiếm 2 đỉnh xích đạo, để lại 3 liên kết tạo hình chữ T.',
  },
  '5_3': {
    hybridization: 'sp³d',
    geometry: 'Thẳng (Linear)',
    angle: '180°',
    vseprKey: 'XeF2',
    examples: 'XeF₂, I₃⁻',
    explanation: '3 cặp electron tự do chia đều mặt phẳng xích đạo 120° nên 2 nguyên tử biên nằm thẳng hàng 180°.',
  },
  '6_0': {
    hybridization: 'sp³d²',
    geometry: 'Bát diện đều (Octahedral)',
    angle: '90°',
    vseprKey: 'SF6',
    examples: 'SF₆, [Fe(CN)₆]³⁻',
    explanation: '6 vùng electron hướng về 6 đỉnh bát diện đều đối xứng hoàn toàn, các góc kề đều bằng 90°.',
  },
  '6_1': {
    hybridization: 'sp³d²',
    geometry: 'Chóp vuông (Square pyramidal)',
    angle: '< 90° (~85°)',
    vseprKey: 'BrF5',
    examples: 'BrF₅, IF₅',
    explanation: '1 cặp electron tự do chiếm một đỉnh trục, đẩy nhẹ 4 liên kết mặt đáy lên tạo hình chóp vuông.',
  },
  '6_2': {
    hybridization: 'sp³d²',
    geometry: 'Vuông phẳng (Square planar)',
    angle: '90°',
    vseprKey: 'XeF4',
    examples: 'XeF₄, [Pt(NH₃)₂Cl₂]',
    explanation: '2 cặp electron tự do nằm đối diện nhau trên trục (180°), 4 phối tử nằm trên mặt phẳng vuông góc 90°.',
  },
};

/**
 * Bộ giải Lai hóa & Hình học phân tử VSEPR:
 * - Gọi bằng analyzeVsepr(m, n) (m nhánh σ, n cặp e tự do)
 * - Hoặc gọi bằng analyzeVsepr('NH3') / analyzeVsepr('XeF4') / analyzeVsepr('SO4^2-')
 */
export function analyzeVsepr(inputOrM, maybeN = 0) {
  let m = 0;
  let n = 0;
  let formulaLabel = '';
  let centralElement = 'A';

  if (typeof inputOrM === 'string') {
    const analysis = analyzeLewisFormula(inputOrM);
    if (!analysis.valid) {
      return { valid: false, error: analysis.error };
    }
    const { atoms, charge, centralElement: cen, formula } = analysis;
    formulaLabel = formula;
    centralElement = cen;
    const totalAtoms = Object.values(atoms).reduce((s, v) => s + v, 0);
    if (totalAtoms < 2) {
      return { valid: false, error: 'Cần phân tử hoặc ion có từ 2 nguyên tử trở lên.' };
    }
    if (totalAtoms === 2) {
      return {
        valid: false,
        error: `Phân tử ${formula} chỉ có 2 nguyên tử (m = 1) nên không dùng lai hóa trung tâm VSEPR phức tạp — hãy nhập phân tử có ≥ 3 nguyên tử (VD: BeCl₂, BF₃, CH₄, NH₃, H₂O, SO₂, PCl₅, SF₆, XeF₄).`,
      };
    }

    // Xử lý đặc biệt ethene/ethyne/carbonyl đơn giản nếu người dùng gõ công thức
    if (formula === 'C₂H₄' || formula === 'C₂H₂') {
      const isDouble = formula === 'C₂H₄';
      m = isDouble ? 3 : 2;
      n = 0;
    } else {
      m = totalAtoms - 1;
      const ligNeed = Object.entries(atoms).reduce((sum, [el, cnt]) => {
        const qty = el === cen ? cnt - 1 : cnt;
        return sum + qty * getPreferredValenceBondNeed(el);
      }, 0);
      const centerAvail = getValenceElectronsOf(cen) - charge;
      n = Math.floor(Math.max(0, centerAvail - ligNeed) / 2);
    }
  } else {
    m = Number(inputOrM);
    n = Number(maybeN) || 0;
  }

  if (!Number.isInteger(m) || m < 1 || m > 6 || !Number.isInteger(n) || n < 0 || n > 4) {
    return { valid: false, error: 'Số nhóm liên kết σ (m: 1..6) hoặc cặp e tự do (n: 0..4) không hợp lệ (m = 0 không tạo hình học VSEPR).' };
  }

  const stericNumber = m + n;
  if (stericNumber < 2 || stericNumber > 6) {
    return {
      valid: false,
      error: `Số nhóm không gian SN = m + n = ${stericNumber} nằm ngoài phạm vi lai hóa s–p–d chuẩn (2 ≤ SN ≤ 6).`,
    };
  }
  const entry = VSEPR_TABLE[`${stericNumber}_${n}`];
  if (!entry) {
    return { valid: false, error: `Chưa hỗ trợ tổ hợp AX${toSubscriptUnicode(m)}${n > 0 ? `E${n > 1 ? toSubscriptUnicode(n) : ''}` : ''} (SN = ${stericNumber}).` };
  }

  const notation = `AX${toSubscriptUnicode(m)}${n > 0 ? `E${n > 1 ? toSubscriptUnicode(n) : ''}` : ''}`;
  return {
    valid: true,
    formula: formulaLabel || notation,
    centralElement,
    bondingDomains: m,
    lonePairs: n,
    stericNumber,
    notation,
    ...entry,
  };
}

/* ---------- 7. DỮ LIỆU & CHẤM QUY LUẬT TUẦN HOÀN MỞ RỘNG (Z = 1 → 36) ---------- */

export const PERIODIC_DATA_36 = Object.fromEntries(
  ELEMENTS_118.slice(0, 36).map(([Z, symbol, name, , group, , electronegativity, atomicRadius]) => {
    const cfg = getElectronConfig(Z, 0);
    const extra = PERIODIC_EXTRA_META[symbol] || {
      character: group.endsWith('B') ? 'Kim loại chuyển tiếp' : 'Kim loại',
      highestOxide: '—',
      hydroxide: '—',
      acidBaseStrength: 'Kim loại chuyển tiếp',
      acidRank: null,
      baseRank: null,
      metalRank: 19,
    };
    return [
      symbol,
      {
        Z,
        symbol,
        name,
        period: getPeriodOfZ(Z),
        group,
        electronConfig: cfg.fullConfig,
        shortConfig: cfg.shortConfig,
        electronegativity,
        atomicRadius,
        ...extra,
      },
    ];
  }),
);

export function getPeriodicElement(symbolOrZ) {
  if (typeof symbolOrZ === 'number') {
    const info = ELEMENTS_BY_Z[symbolOrZ];
    return info ? PERIODIC_DATA_36[info.symbol] || null : null;
  }
  if (typeof symbolOrZ === 'string') {
    const key = symbolOrZ.trim();
    return PERIODIC_DATA_36[key] || Object.values(PERIODIC_DATA_36).find((e) => e.symbol.toLowerCase() === key.toLowerCase()) || null;
  }
  return null;
}

export function getMetricValueForElement(el, property) {
  if (!el) return null;
  const p = String(property || 'electronegativity').toLowerCase();
  if (p === 'electronegativity' || p === 'χ' || p === 'chi') return el.electronegativity;
  if (p === 'atomicradius' || p === 'atomic_radius' || p === 'radius' || p === 'r') return el.atomicRadius;
  if (p === 'acid_strength' || p === 'acid') return el.acidRank;
  if (p === 'base_strength' || p === 'base') return el.baseRank;
  if (p === 'metallic' || p === 'metal' || p === 'metal_nonmetal' || p === 'character') return el.metalRank;
  if (p === 'nonmetallic' || p === 'nonmetal') return el.metalRank !== null ? 100 - el.metalRank : null;
  if (p === 'z') return el.Z;
  return el.electronegativity;
}

export function isPeriodicElementEligible(symbolOrZ, property) {
  const el = getPeriodicElement(symbolOrZ);
  if (!el) return false;
  const val = getMetricValueForElement(el, property);
  return val !== null && val !== undefined;
}

/**
 * Xếp & chấm thứ tự biến thiên tuần hoàn dựa trên bảng số liệu thực nghiệm Z = 1 → 36.
 * Xử lý sạch: khí hiếm không có độ âm điện, các nguyên tố có cùng chỉ số (=), cặp chéo góc.
 */
export function validatePeriodicOrder(symbols = [], property = 'electronegativity', direction = 'asc', userOrder = []) {
  const dir = direction === 'desc' ? 'desc' : 'asc';
  const elements = symbols.map((s) => getPeriodicElement(s)).filter(Boolean);
  const comparable = [];
  const excluded = [];

  for (const el of elements) {
    const val = getMetricValueForElement(el, property);
    if (val === null || val === undefined) {
      excluded.push(el.symbol);
    } else {
      comparable.push({ el, val });
    }
  }

  const sorted = [...comparable].sort((a, b) => {
    if (a.val !== b.val) return dir === 'asc' ? a.val - b.val : b.val - a.val;
    return a.el.Z - b.el.Z;
  });
  const expectedOrder = sorted.map((x) => x.el.symbol);

  // Phát hiện các nhóm đồng giá trị (ties)
  const valMap = new Map(comparable.map((x) => [x.el.symbol, x.val]));
  const ties = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].val === sorted[i + 1].val) {
      ties.push([sorted[i].el.symbol, sorted[i + 1].el.symbol]);
    }
  }

  if (comparable.length < 2) {
    return {
      ok: false,
      expectedOrder,
      excluded,
      ties,
      feedback: excluded.length > 0
        ? `Cần ít nhất 2 nguyên tố có số liệu hợp lệ để so sánh (không xét đại lượng này cho: ${excluded.join(', ')}).`
        : 'Vui lòng chọn ít nhất 2 nguyên tố có số liệu để so sánh.',
    };
  }

  if (!Array.isArray(userOrder) || userOrder.length === 0) {
    return {
      ok: false,
      expectedOrder,
      excluded,
      ties,
      feedback: excluded.length > 0
        ? `Lưu ý: ${excluded.join(', ')} là khí hiếm không xét đại lượng này.`
        : 'Chưa chọn đủ thứ tự nguyên tố.',
    };
  }

  const cleanUser = userOrder.filter((s) => valMap.has(s));
  if (cleanUser.length !== expectedOrder.length) {
    return {
      ok: false,
      expectedOrder,
      excluded,
      ties,
      feedback: `Số lượng nguyên tố cần xếp là ${expectedOrder.length} (đã bỏ qua ${excluded.join(', ') || 'không có'} nếu không có số liệu).`,
    };
  }

  // Kiểm tra đơn điệu (cho phép hai nguyên tố đồng giá trị đổi chỗ cho nhau)
  let ok = true;
  for (let i = 0; i < cleanUser.length - 1; i++) {
    const v1 = valMap.get(cleanUser[i]);
    const v2 = valMap.get(cleanUser[i + 1]);
    if (dir === 'asc' && v1 > v2) {
      ok = false;
      break;
    }
    if (dir === 'desc' && v1 < v2) {
      ok = false;
      break;
    }
  }

  const sign = dir === 'asc' ? ' < ' : ' > ';
  if (!ok) {
    const reversedOk = expectedOrder.every((_, i) => cleanUser[cleanUser.length - 1 - i] === expectedOrder[i]);
    return {
      ok: false,
      expectedOrder,
      excluded,
      ties,
      isReversed: reversedOk,
      feedback: reversedOk
        ? `Bạn đang xếp ngược chiều (${dir === 'asc' ? 'Tăng dần' : 'Giảm dần'})! Thứ tự chuẩn: ${expectedOrder.join(sign)}.`
        : `Chưa đúng quy luật — Thứ tự chuẩn theo số liệu thực nghiệm: ${expectedOrder.join(sign)}.`,
    };
  }

  return {
    ok: true,
    expectedOrder,
    excluded,
    ties,
    feedback: `Chính xác tuyệt đối theo số liệu thực nghiệm: ${cleanUser.join(sign)}${excluded.length ? ` (đã loại ${excluded.join(', ')})` : ''}.`,
  };
}
