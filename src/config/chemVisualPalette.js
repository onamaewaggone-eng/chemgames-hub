// ==================== BỘ BẢNG MÀU NGUYÊN TỬ, ION & HÌNH HỌC DÙNG CHUNG (SVG 2D & CANVAS 3D) ====================
// Đồng bộ 100% với file chuẩn hinh-mau.html (ATOM, ION, CO, HALOGEN, MAUTHUY).
// Nguyên tố chưa có trong bảng mẫu giữ màu chính của hệ thống 3D cũ kèm vùng sáng (lt) và vùng tối (dk).

export const RAD = Math.PI / 180;

// lt: vùng sáng, c: màu chính, dk: vùng tối, tx: màu chữ, cov: bán kính cộng hóa trị (pm)
export const ATOM_PALETTE = {
  // 20 nguyên tố chuẩn từ file mẫu hinh-mau.html
  H:  { lt: '#FFFFFF', c: '#E3E9F1', dk: '#94A3B8', tx: '#1B263B', cov: 31,  name: 'Hydrogen (H)' },
  Be: { lt: '#E9F5C8', c: '#A9C94A', dk: '#5F7A1C', tx: '#1B263B', cov: 96,  name: 'Beryllium (Be)' },
  B:  { lt: '#FFDCE0', c: '#F08C98', dk: '#A8404F', tx: '#1B263B', cov: 84,  name: 'Boron (B)' },
  C:  { lt: '#A9B4C4', c: '#56637A', dk: '#2B3648', tx: '#FFFFFF', cov: 76,  name: 'Carbon (C)' },
  N:  { lt: '#A9C4FF', c: '#3566DB', dk: '#1B3A94', tx: '#FFFFFF', cov: 71,  name: 'Nitrogen (N)' },
  O:  { lt: '#FFB3AB', c: '#D93A32', dk: '#8E1A17', tx: '#FFFFFF', cov: 66,  name: 'Oxygen (O)' },
  F:  { lt: '#B5F0E6', c: '#1F9E8F', dk: '#0D5F56', tx: '#FFFFFF', cov: 57,  name: 'Fluorine (F)' },
  Na: { lt: '#D9CCFF', c: '#7C5CE0', dk: '#472F9C', tx: '#FFFFFF', cov: 166, name: 'Sodium (Na)' },
  Mg: { lt: '#FBD0E6', c: '#C94F8E', dk: '#85275A', tx: '#FFFFFF', cov: 141, name: 'Magnesium (Mg)' },
  S:  { lt: '#FFF0A8', c: '#E3B21C', dk: '#94700A', tx: '#1B263B', cov: 105, name: 'Sulfur (S)' },
  Cl: { lt: '#B4EBBF', c: '#2B9348', dk: '#155C2A', tx: '#FFFFFF', cov: 102, name: 'Chlorine (Cl)' },
  Li: { lt: '#D8D2F5', c: '#8E7FD0', dk: '#56489A', tx: '#1B263B', cov: 128, name: 'Lithium (Li)' },
  Al: { lt: '#E6EAF0', c: '#A3AEBF', dk: '#5F6B7E', tx: '#1B263B', cov: 121, name: 'Aluminium (Al)' },
  Si: { lt: '#EFE0C6', c: '#BFA06A', dk: '#7A6030', tx: '#1B263B', cov: 111, name: 'Silicon (Si)' },
  P:  { lt: '#FFD9AE', c: '#E5852B', dk: '#914B0C', tx: '#1B263B', cov: 107, name: 'Phosphorus (P)' },
  Ca: { lt: '#DDE8BE', c: '#7A9440', dk: '#48591F', tx: '#FFFFFF', cov: 176, name: 'Calcium (Ca)' },
  Cu: { lt: '#FBCFB2', c: '#C96F3B', dk: '#7D3C17', tx: '#1B263B', cov: 132, name: 'Copper (Cu)' },
  Zn: { lt: '#DCE6EC', c: '#8499A8', dk: '#4A5D6B', tx: '#1B263B', cov: 122, name: 'Zinc (Zn)' },
  Br: { lt: '#E9B59B', c: '#9C4221', dk: '#5C2210', tx: '#FFFFFF', cov: 120, name: 'Bromine (Br)' },
  I:  { lt: '#D5A9EA', c: '#7B2C9E', dk: '#481560', tx: '#FFFFFF', cov: 139, name: 'Iodine (I)' },

  // Các nguyên tố ngoài bảng mẫu: giữ màu 3D đang dùng, thêm lt và dk theo cùng cách
  K:  { lt: '#DDD6FE', c: '#7C3AED', dk: '#4C1D95', tx: '#FFFFFF', cov: 203, name: 'Potassium (K)' },
  Fe: { lt: '#FDE68A', c: '#D97706', dk: '#92400E', tx: '#FFFFFF', cov: 132, name: 'Iron (Fe)' },
  Co: { lt: '#BFDBFE', c: '#1D4ED8', dk: '#1E3A8A', tx: '#FFFFFF', cov: 126, name: 'Cobalt (Co)' },
  Pt: { lt: '#CBD5E1', c: '#475569', dk: '#1E293B', tx: '#FFFFFF', cov: 136, name: 'Platinum (Pt)' },
  Ag: { lt: '#F1F5F9', c: '#94A3B8', dk: '#475569', tx: '#1B263B', cov: 145, name: 'Silver (Ag)' },
  LP: { lt: '#FEF9C3', c: '#F2C230', dk: '#B98A0C', tx: '#1B263B', cov: 44,  name: 'Cặp electron tự do' },
  so: { lt: '#FFFFFF', c: '#FFF1F1', dk: '#F08A8A', tx: '#B01010', cov: 31,  name: 'Số thứ tự liên kết hydrogen' },

  // Khí hiếm & một số nguyên tố nhóm A dùng trong biểu đồ so sánh lớp 10
  He: { lt: '#E0F2FE', c: '#7DD3FC', dk: '#0284C7', tx: '#1B263B', cov: 28,  name: 'Helium (He)' },
  Ne: { lt: '#E0E7FF', c: '#818CF8', dk: '#3730A3', tx: '#FFFFFF', cov: 58,  name: 'Neon (Ne)' },
  Ar: { lt: '#CFFAFE', c: '#22D3EE', dk: '#0E7490', tx: '#1B263B', cov: 106, name: 'Argon (Ar)' },
  Kr: { lt: '#E0F2FE', c: '#38BDF8', dk: '#0369A1', tx: '#1B263B', cov: 116, name: 'Krypton (Kr)' },
  Xe: { lt: '#DBEAFE', c: '#60A5FA', dk: '#1D4ED8', tx: '#FFFFFF', cov: 140, name: 'Xenon (Xe)' },
  Rb: { lt: '#E9D5FF', c: '#9333EA', dk: '#581C87', tx: '#FFFFFF', cov: 220, name: 'Rubidium (Rb)' },
  Cs: { lt: '#DDD6FE', c: '#6D28D9', dk: '#3B0764', tx: '#FFFFFF', cov: 244, name: 'Caesium (Cs)' },
  Sr: { lt: '#ECFCCB', c: '#65A30D', dk: '#3F6212', tx: '#FFFFFF', cov: 195, name: 'Strontium (Sr)' },
  Ba: { lt: '#D9F99D', c: '#4D7C0F', dk: '#365314', tx: '#FFFFFF', cov: 215, name: 'Barium (Ba)' },
  Cr: { lt: '#E2E8F0', c: '#64748B', dk: '#334155', tx: '#FFFFFF', cov: 139, name: 'Chromium (Cr)' },
  Mn: { lt: '#F5D0FE', c: '#A855F7', dk: '#6B21A8', tx: '#FFFFFF', cov: 139, name: 'Manganese (Mn)' },
  Ni: { lt: '#DCFCE7', c: '#4ADE80', dk: '#166534', tx: '#1B263B', cov: 124, name: 'Nickel (Ni)' },
  Se: { lt: '#FED7AA', c: '#EA580C', dk: '#9A3412', tx: '#FFFFFF', cov: 120, name: 'Selenium (Se)' },
  Te: { lt: '#FDE68A', c: '#CA8A04', dk: '#713F12', tx: '#FFFFFF', cov: 138, name: 'Tellurium (Te)' },
  As: { lt: '#E9D5FF', c: '#A855F7', dk: '#6B21A8', tx: '#FFFFFF', cov: 119, name: 'Arsenic (As)' },
  Sb: { lt: '#E2E8F0', c: '#64748B', dk: '#334155', tx: '#FFFFFF', cov: 139, name: 'Antimony (Sb)' },
  Ge: { lt: '#CCFBF1', c: '#0D9488', dk: '#115E59', tx: '#FFFFFF', cov: 120, name: 'Germanium (Ge)' },
  Sn: { lt: '#E2E8F0', c: '#64748B', dk: '#334155', tx: '#FFFFFF', cov: 139, name: 'Tin (Sn)' },
};

// Bán kính ion (pm) từ file mẫu: cation luôn nhỏ hơn nguyên tử, anion luôn lớn hơn nguyên tử
export const ION_RADII_PM = {
  'Na+': 102,  'Na⁺': 102,
  'Mg2+': 72,  'Mg²⁺': 72,
  'K+': 138,   'K⁺': 138,
  'Ca2+': 100, 'Ca²⁺': 100,
  'F-': 133,   'F⁻': 133,
  'Cl-': 181,  'Cl⁻': 181,
  'O2-': 140,  'O²⁻': 140,
  'N3-': 146,  'N³⁻': 146,
  'Al3+': 54,  'Al³⁺': 54,
  'Li+': 76,   'Li⁺': 76,
  'Br-': 196,  'Br⁻': 196,
  'I-': 220,   'I⁻': 220,
  'S2-': 184,  'S²⁻': 184,
  'Cu2+': 73,  'Cu²⁺': 73,
  'Zn2+': 74,  'Zn²⁺': 74,
};

// Quy ước nét chuẩn toàn bộ lớp 10 (2D, 3D, bảng vẽ, chú giải) theo hinh-mau-2.js:
// - Liên kết hydrogen (hb): ĐỎ, nét đứt, dày
// - Lực van der Waals (vdw): XANH DƯƠNG, nét đứt, mảnh hơn rõ rệt
// - Đường dựng hình không gian (khung): TÍM, nét đứt, mảnh nhất (không phải liên kết)
export const LUC = {
  hb: { mau: '#D61F1F', day: 4.5, dut: '8 6' },
  vdw: { mau: '#1D4ED8', day: 2.4, dut: '5 5' },
  khung: { mau: '#7C5CBF', day: 2, dut: '6 6' },
};

// Bộ màu nét & nhấn theo file mẫu hinh-mau.html, hinh-mau-2.js và designTokens.js
export const CHEM_INK = {
  navy: '#1B263B',
  phu: '#475569',
  cam: '#C93C1B',
  xanh: '#1D4ED8',
  la: '#047857',
  vang: '#F2C230',
  e: '#C93C1B',
  kinh: '#64748B',
  hBond: LUC.hb.mau,
  vdw: LUC.vdw.mau,
  khung: LUC.khung.mau,
  tubeRackBg: '#DDE6F0',
};

// Bảng màu hiện tượng Halogen & ống nghiệm dùng chung
export const HALOGEN_PALETTE = {
  AgCl: '#FFFFFF',
  AgBr: '#F4E7A6',
  AgI: '#E6B422',
  nuoc: '#EDF4FA',
  Br2: '#C8641B',
  I2: '#8E3FB0',
  hexane: '#F6F8FB',
};

// Bảng màu thùy orbital và mây π cho nền sáng (MAUTHUY từ hinh-mau.html)
export const ORBITAL_LOBE_PALETTE = {
  x: ['rgba(214,228,255,.85)', 'rgba(59,120,231,.5)', '#1D4ED8'],  // mây π₁ xanh dương / thùy p dấu dương
  c: ['rgba(255,226,206,.85)', 'rgba(232,116,59,.5)', '#B4481A'],  // mây π₂ cam / thùy p dấu âm
  v: ['rgba(255,240,170,.95)', 'rgba(226,170,20,.6)', '#B98A0C'],  // cặp electron tự do vàng
  l: ['rgba(205,243,226,.85)', 'rgba(11,143,99,.45)', '#0B7A55'],  // AO lai hóa xanh lá
  n: ['rgba(120,165,240,.10)', 'rgba(59,120,231,.20)', '#5B86D6'], // đám mây van der Waals 1
  m: ['rgba(240,170,125,.10)', 'rgba(232,116,59,.20)', '#D08A5E'], // đám mây van der Waals 2
};

// Các góc liên kết chuẩn (độ) — luôn tính bằng hàm từ số độ, không gõ tọa độ tay
export const STANDARD_BOND_ANGLES_DEG = {
  H2O: 104.5,
  NH3: 107,
  CH4: 109.47,
  BF3: 120,
  CO2: 180,
  SO2: 119.5,
  H3O_PLUS: 113,
};

/**
 * Chuẩn hóa ký hiệu nguyên tố từ nhãn nguyên tử hoặc ion (VD: 'Na⁺' -> 'Na', 'Cl-' -> 'Cl').
 */
export function normalizeElementSymbol(raw = 'C') {
  const s = String(raw || '').trim();
  if (ATOM_PALETTE[s]) return s;
  const match = s.match(/^([A-Z][a-z]?)/);
  if (match && ATOM_PALETTE[match[1]]) return match[1];
  return 'C';
}

export function getAtomStyle(element = 'C') {
  const sym = normalizeElementSymbol(element);
  return ATOM_PALETTE[sym] || ATOM_PALETTE.C;
}

export function getIonRadiusPm(ionSymbol) {
  if (!ionSymbol) return null;
  const s = String(ionSymbol).trim();
  if (ION_RADII_PM[s] !== undefined) return ION_RADII_PM[s];
  // Chuẩn hóa chỉ số trên Unicode sang ASCII
  const ascii = s
    .replace(/⁰/g, '0').replace(/¹/g, '1').replace(/²/g, '2').replace(/³/g, '3')
    .replace(/⁺/g, '+').replace(/⁻/g, '-').replace(/−/g, '-');
  return ION_RADII_PM[ascii] ?? null;
}

/**
 * Bán kính quả cầu 3D tỉ lệ theo bán kính cộng hóa trị (R3 trong file mẫu).
 */
export function getAtomRadius3D(element = 'C') {
  const a = getAtomStyle(element);
  return 0.17 + (a.cov || 76) / 330;
}

// ==================== HÀM HÌNH HỌC 2D & 3D TÍNH TỪ SỐ ĐỘ ====================

/**
 * Tính tọa độ [x, y] từ tâm, khoảng cách và góc (độ, 0° hướng sang phải, 90° hướng xuống trong hệ SVG).
 */
export function polarPoint2D(cx, cy, dist, angleDeg) {
  const rad = angleDeg * RAD;
  return [cx + dist * Math.cos(rad), cy + dist * Math.sin(rad)];
}

/**
 * Tính tọa độ 2 nguyên tử nối với tâm theo đúng góc liên kết angleDeg (VD: H2O = 104.5°, CO2 = 180°).
 * bisectorDeg là hướng phân giác của hai liên kết (độ, theo trục SVG: 90° là hướng xuống dưới).
 */
export function computeBentCoords2D(cx, cy, dist, angleDeg, bisectorDeg = 90) {
  const half = angleDeg / 2;
  return [
    polarPoint2D(cx, cy, dist, bisectorDeg - half),
    polarPoint2D(cx, cy, dist, bisectorDeg + half),
  ];
}

/**
 * Tính tọa độ n đỉnh đều quanh tâm (VD: BF3 n=3 cho đúng góc 120°).
 */
export function computeRegularPolygon2D(cx, cy, dist, count = 3, startDeg = -90) {
  const step = 360 / count;
  return Array.from({ length: count }, (_, i) => polarPoint2D(cx, cy, dist, startDeg + i * step));
}

/**
 * Đo góc (độ) giữa hai đoạn p1-center và p2-center trên mặt phẳng 2D.
 */
export function measureAngle2D(p1, center, p2) {
  const ux = p1[0] - center[0];
  const uy = p1[1] - center[1];
  const vx = p2[0] - center[0];
  const vy = p2[1] - center[1];
  const denom = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (!denom) return 0;
  const cos = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / denom));
  return Math.acos(cos) / RAD;
}

/**
 * Đo góc (độ) giữa hai vectơ 3D (p1 - center) và (p2 - center).
 */
export function measureAngle3D(p1, center, p2) {
  const u = [p1[0] - center[0], p1[1] - center[1], p1[2] - center[2]];
  const v = [p2[0] - center[0], p2[1] - center[1], p2[2] - center[2]];
  const denom = Math.hypot(...u) * Math.hypot(...v);
  if (!denom) return 0;
  const cos = Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / denom));
  return Math.acos(cos) / RAD;
}

// Các hàm dựng hình học 3D chuẩn từ file mẫu hinh-mau.html (D3, chop, nhan, quanh, cong, dung, phang, T4, T3, gocDo)
export const D3 = (deg, dist = 1) => [dist * Math.sin(deg * RAD), dist * Math.cos(deg * RAD), 0];

export function chop3D(angleDeg, n = 3) {
  const s = Math.sqrt((1 - Math.cos(angleDeg * RAD)) / (1 - Math.cos((2 * Math.PI) / n)));
  const c = -Math.sqrt(Math.max(0, 1 - s * s));
  return Array.from({ length: n }, (_, i) => [
    s * Math.cos((2 * Math.PI * i) / n),
    c,
    s * Math.sin((2 * Math.PI * i) / n),
  ]);
}

export const scaleVec3D = (v, k) => v.map((t) => t * k);
export const addVec3D = (a, v, k = 1) => a.map((t, i) => t + v[i] * k);

export function rotateAroundAxis3D(u, angleDeg, spinDeg = 0) {
  const L = Math.hypot(...u) || 1;
  const n = u.map((t) => t / L);
  const p = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const e = cross(n, p);
  const le = Math.hypot(...e) || 1;
  const e1 = e.map((t) => t / le);
  const e2 = cross(n, e1);
  const s = Math.sin(angleDeg * RAD);
  const c = Math.cos(angleDeg * RAD);
  return n.map((t, i) => t * c + s * (Math.cos(spinDeg * RAD) * e1[i] + Math.sin(spinDeg * RAD) * e2[i]));
}

export const T4_DIRS = [[0, 1, 0], ...chop3D(109.47)];
export const T3_DIRS = [90, 210, 330].map((g) => [Math.cos(g * RAD), Math.sin(g * RAD), 0]);

export function buildScene3D(builderFn, caption = '', extra = {}) {
  const a = [];
  const b = [];
  const g = {
    a,
    b,
    at: (i) => a[i].slice(1, 4),
    huong: (i, j) => addVec3D(g.at(j), g.at(i), -1),
    them(el, i, v, d, bac = 1, nhan, r) {
      const L = v ? Math.hypot(...v) || 1 : 1;
      const p = i === null ? (v || [0, 0, 0]) : addVec3D(g.at(i), v, d / L);
      a.push([el, ...p, r, nhan]);
      if (i !== null && bac !== null) b.push([i, a.length - 1, bac]);
      return a.length - 1;
    },
    ch3(i, prev, spin = 0) {
      [0, 120, 240].forEach((q) =>
        g.them('H', i, rotateAroundAxis3D(g.huong(i, prev), 109.47, q + spin), 1.1),
      );
    },
  };
  builderFn(g);
  if (a.length > 0) {
    const center = [1, 2, 3].map(
      (k) => (Math.max(...a.map((t) => t[k])) + Math.min(...a.map((t) => t[k]))) / 2,
    );
    a.forEach((t) => center.forEach((u, k) => { t[k + 1] -= u; }));
  }
  return { a, b, y: caption, ...extra };
}

export const planarBranches3D = (g, i, j, spin = 0) =>
  [90, 270].map((q) => rotateAroundAxis3D(g.huong(i, j), 120, q + spin));

/**
 * Đo góc liên kết từ mô hình scene3D { a: [[el, x, y, z, ...], ...] } (hàm gocDo trong file mẫu).
 */
export function gocDo(model, i, j, k) {
  const atoms = model?.a || model?.atoms || [];
  const getPos = (idx) => {
    const entry = atoms[idx];
    if (Array.isArray(entry)) return [entry[1], entry[2], entry[3]];
    if (entry?.pos) return entry.pos;
    return [0, 0, 0];
  };
  return measureAngle3D(getPos(i), getPos(j), getPos(k));
}
