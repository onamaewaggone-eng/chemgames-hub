// ==================== BỘ PHÂN TÍCH CÔNG THỨC -> ĐỒ THỊ CTCT (HÓA HỌC 10–12) ====================
// Thuần JavaScript · 100% Unicode · 0% LaTeX · 0% nội dung nâng cao ngoài phạm vi cơ bản.

const SUB_TO_ASCII = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

const ASCII_TO_SUB = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
};

const STANDARD_VALENCE = {
  H: 1,
  C: 4,
  N: 3,
  O: 2,
  F: 1,
  Cl: 1,
  Br: 1,
  S: 2,
  P: 3,
};

const OCTET_LONE_PAIRS = {
  O: 2,
  N: 1,
  F: 3,
  Cl: 3,
  Br: 3,
  S: 2,
  P: 1,
};

export function toUnicodeFormula(raw) {
  return String(raw || '')
    .trim()
    .replace(/([A-Za-z)\]])(\d+)/g, (_, prefix, digits) => {
      const sub = digits.replace(/\d/g, (d) => ASCII_TO_SUB[d] || d);
      return `${prefix}${sub}`;
    })
    .replace(/-/g, '–')
    .replace(/#/g, '≡');
}

function normalizeInputFormula(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  // Nếu giáo viên gõ kiểu "Propanoic acid (C2H5COOH)" -> tách phần trong ngoặc nếu giống công thức
  const parenMatch = s.match(/\(([^()]{2,})\)\s*$/);
  if (parenMatch) {
    const inside = parenMatch[1].trim();
    if (/^[A-Za-z0-9₀-₉=\-–—−≡#()]+$/.test(inside) && /[A-Z]/.test(inside)) {
      s = inside;
    }
  }
  return s
    .replace(/[₀-₉]/g, (c) => SUB_TO_ASCII[c] || c)
    .replace(/[–—−]/g, '-')
    .replace(/≡/g, '#')
    .replace(/\s+/g, '');
}

/**
 * Chọn các góc đặt cặp e riêng (••) xa các liên kết nhất để không bao giờ đè lên nét gạch liên kết.
 */
function pickOptimalLonePairAngles(atom, allAtoms, bonds, count) {
  if (!count || count <= 0) return [];
  const bondAngles = bonds
    .filter((b) => b.from === atom.id || b.to === atom.id)
    .map((b) => {
      const otherId = b.from === atom.id ? b.to : b.from;
      const other = allAtoms.find((a) => a.id === otherId);
      if (!other) return null;
      return Math.atan2(other.y - atom.y, other.x - atom.x);
    })
    .filter((a) => a !== null)
    .sort((a, b) => a - b);

  if (bondAngles.length === 0) {
    return [-90, 90, 0, 180].slice(0, count);
  }

  // Nếu chỉ có 1 liên kết (O=, F–, Cl–, Br–) -> trải đều đối xứng phía đối diện
  if (bondAngles.length === 1) {
    const opp = bondAngles[0] + Math.PI;
    const oppDeg = Math.round((opp * 180) / Math.PI);
    if (count === 1) return [oppDeg];
    if (count === 2) return [oppDeg - 45, oppDeg + 45];
    return [oppDeg - 85, oppDeg, oppDeg + 85].slice(0, count);
  }

  // Tìm các khoảng trống góc lớn nhất giữa các liên kết
  const gaps = [];
  for (let i = 0; i < bondAngles.length; i += 1) {
    const start = bondAngles[i];
    const end = i < bondAngles.length - 1 ? bondAngles[i + 1] : bondAngles[0] + Math.PI * 2;
    const size = end - start;
    if (size > 0.1) gaps.push({ start, size, count: 0 });
  }
  if (gaps.length === 0) return [-90, 90, 0, 180].slice(0, count);

  for (let k = 0; k < count; k += 1) {
    let best = gaps[0];
    let bestScore = -1;
    for (const g of gaps) {
      const score = g.size / (g.count + 1);
      if (score > bestScore) {
        bestScore = score;
        best = g;
      }
    }
    best.count += 1;
  }

  const angles = [];
  for (const g of gaps) {
    for (let i = 1; i <= g.count; i += 1) {
      const rad = g.start + (g.size * i) / (g.count + 1);
      angles.push(Math.round((rad * 180) / Math.PI));
    }
  }
  return angles.slice(0, count);
}

/**
 * Tự động căn giữa tọa độ và tính viewBox vừa khung cho mọi kích thước phân tử (ngắn lẫn dài).
 */
export function computeFittedViewBox(atoms = [], minW = 504, minH = 264) {
  if (!atoms.length) return `0 0 ${minW} ${minH}`;
  const xs = atoms.map((a) => a.x);
  const ys = atoms.map((a) => a.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const padX = 64;
  const padY = 56;
  const contentW = maxX - minX + padX * 2;
  const contentH = maxY - minY + padY * 2;
  const vw = Math.max(minW, Math.ceil(contentW / 24) * 24);
  const vh = Math.max(minH, Math.ceil(contentH / 24) * 24);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const vx = Math.round(cx - vw / 2);
  const vy = Math.round(cy - vh / 2);
  return `${vx} ${vy} ${vw} ${vh}`;
}

function finalizeGraph(rawAtoms, rawBonds, explicitLonePairs = null, options = {}) {
  const { snapToGrid = true } = options;
  // Căn giữa quanh tâm (252, 132); giữ nguyên tọa độ lục giác đều nếu snapToGrid = false
  const xs = rawAtoms.map((a) => a.x);
  const ys = rawAtoms.map((a) => a.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const dx = snapToGrid ? Math.round((252 - cx) / 24) * 24 : 252 - cx;
  const dy = snapToGrid ? Math.round((132 - cy) / 24) * 24 : 132 - cy;

  const atoms = rawAtoms.map((a) => ({
    ...a,
    x: snapToGrid ? Math.round((a.x + dx) / 24) * 24 : Math.round(a.x + dx),
    y: snapToGrid ? Math.round((a.y + dy) / 24) * 24 : Math.round(a.y + dy),
  }));
  const bonds = rawBonds.map((b) => ({ ...b }));

  let lonePairs = [];
  if (Array.isArray(explicitLonePairs)) {
    lonePairs = explicitLonePairs.map((lp) => ({ ...lp }));
  } else {
    let lpIdx = 1;
    for (const atom of atoms) {
      const lpCount = OCTET_LONE_PAIRS[atom.el] || 0;
      if (lpCount <= 0) continue;
      const angles = pickOptimalLonePairAngles(atom, atoms, bonds, lpCount);
      for (const angleDeg of angles) {
        lonePairs.push({ id: `lp${lpIdx++}`, atomId: atom.id, angleDeg });
      }
    }
  }

  return {
    atoms,
    bonds,
    lonePairs,
    viewBox: computeFittedViewBox(atoms),
  };
}

/* ==================== TẦNG A: TỪ ĐIỂN VÔ CƠ & PHÂN TỬ NHỎ ĐẶC THÙ ==================== */

function buildInorganicOrSpecial(norm) {
  const key = norm.toUpperCase();

  // Phân tử 2 nguyên tử đồng hạch & dị hạch
  const diatomicMap = {
    H2: ['H', 'H', 1, 'H–H'],
    F2: ['F', 'F', 1, 'F–F'],
    CL2: ['Cl', 'Cl', 1, 'Cl–Cl'],
    BR2: ['Br', 'Br', 1, 'Br–Br'],
    O2: ['O', 'O', 2, 'O=O'],
    N2: ['N', 'N', 3, 'N≡N'],
    HF: ['H', 'F', 1, 'H–F'],
    HCL: ['H', 'Cl', 1, 'H–Cl'],
    HBR: ['H', 'Br', 1, 'H–Br'],
  };
  if (diatomicMap[key]) {
    const [e1, e2, order, hint] = diatomicMap[key];
    const atoms = [
      { id: 'a1', el: e1, x: 192, y: 144 },
      { id: 'a2', el: e2, x: 312, y: 144 },
    ];
    const bonds = [{ id: 'b1', from: 'a1', to: 'a2', order }];
    return { graph: finalizeGraph(atoms, bonds), condensedHint: hint };
  }

  if (key === 'H2O' || key === 'H2S') {
    const center = key === 'H2O' ? 'O' : 'S';
    const atoms = [
      { id: 'a1', el: center, x: 240, y: 120 },
      { id: 'a2', el: 'H', x: 168, y: 192 },
      { id: 'a3', el: 'H', x: 312, y: 192 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a1', to: 'a3', order: 1 },
    ];
    return { graph: finalizeGraph(atoms, bonds), condensedHint: `H–${center}–H` };
  }

  if (key === 'NH3' || key === 'PH3') {
    const center = key === 'NH3' ? 'N' : 'P';
    const atoms = [
      { id: 'a1', el: center, x: 240, y: 120 },
      { id: 'a2', el: 'H', x: 168, y: 192 },
      { id: 'a3', el: 'H', x: 240, y: 216 },
      { id: 'a4', el: 'H', x: 312, y: 192 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a1', to: 'a3', order: 1 },
      { id: 'b3', from: 'a1', to: 'a4', order: 1 },
    ];
    return {
      graph: finalizeGraph(atoms, bonds, [{ id: 'lp1', atomId: 'a1', angleDeg: -90 }]),
      condensedHint: `${center}H₃`,
    };
  }

  if (key === 'CO2' || key === 'CS2') {
    const side = key === 'CO2' ? 'O' : 'S';
    const atoms = [
      { id: 'a1', el: side, x: 144, y: 144 },
      { id: 'a2', el: 'C', x: 240, y: 144 },
      { id: 'a3', el: side, x: 336, y: 144 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 2 },
      { id: 'b2', from: 'a2', to: 'a3', order: 2 },
    ];
    return { graph: finalizeGraph(atoms, bonds), condensedHint: `${side}=C=${side}` };
  }

  if (key === 'SO2') {
    // Chuẩn SGK Hóa 10 KNTT: O=S→O (1 nối đôi + 1 cho-nhận đơn = 2σ, 1π; S có 1 cặp, O(=) có 2 cặp, O(→) có 3 cặp)
    const atoms = [
      { id: 'a1', el: 'O', x: 144, y: 168 },
      { id: 'a2', el: 'S', x: 240, y: 120 },
      { id: 'a3', el: 'O', x: 336, y: 168 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 2 },
      { id: 'b2', from: 'a2', to: 'a3', order: 1 },
    ];
    const lps = [
      { id: 'lp1', atomId: 'a2', angleDeg: -90 },
      { id: 'lp2', atomId: 'a1', angleDeg: 135 },
      { id: 'lp3', atomId: 'a1', angleDeg: -135 },
      { id: 'lp4', atomId: 'a3', angleDeg: -45 },
      { id: 'lp5', atomId: 'a3', angleDeg: 45 },
      { id: 'lp6', atomId: 'a3', angleDeg: 135 },
    ];
    return { graph: finalizeGraph(atoms, bonds, lps), condensedHint: 'O=S→O' };
  }

  if (key === 'HCN' || key === 'H-C#N') {
    const atoms = [
      { id: 'a1', el: 'H', x: 144, y: 144 },
      { id: 'a2', el: 'C', x: 240, y: 144 },
      { id: 'a3', el: 'N', x: 336, y: 144 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a2', to: 'a3', order: 3 },
    ];
    return {
      graph: finalizeGraph(atoms, bonds, [{ id: 'lp1', atomId: 'a3', angleDeg: 0 }]),
      condensedHint: 'H–C≡N',
    };
  }

  if (key === 'HNO3') {
    // Chuẩn SGK Hóa 10 KNTT: H–O–N(=O)→O (4σ, 1π, 7 cặp e riêng)
    const atoms = [
      { id: 'a1', el: 'H', x: 96, y: 144 },
      { id: 'a2', el: 'O', x: 168, y: 144 },
      { id: 'a3', el: 'N', x: 264, y: 144 },
      { id: 'a4', el: 'O', x: 264, y: 72 },
      { id: 'a5', el: 'O', x: 360, y: 144 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a2', to: 'a3', order: 1 },
      { id: 'b3', from: 'a3', to: 'a4', order: 2 },
      { id: 'b4', from: 'a3', to: 'a5', order: 1 },
    ];
    const lps = [
      { id: 'lp1', atomId: 'a2', angleDeg: -90 },
      { id: 'lp2', atomId: 'a2', angleDeg: 90 },
      { id: 'lp3', atomId: 'a4', angleDeg: -135 },
      { id: 'lp4', atomId: 'a4', angleDeg: -45 },
      { id: 'lp5', atomId: 'a5', angleDeg: -90 },
      { id: 'lp6', atomId: 'a5', angleDeg: 0 },
      { id: 'lp7', atomId: 'a5', angleDeg: 90 },
    ];
    return { graph: finalizeGraph(atoms, bonds, lps), condensedHint: 'H–O–N(=O)→O' };
  }

  if (key === 'HCHO' || key === 'CH2O') {
    const atoms = [
      { id: 'a1', el: 'H', x: 168, y: 192 },
      { id: 'a2', el: 'C', x: 240, y: 144 },
      { id: 'a3', el: 'H', x: 312, y: 192 },
      { id: 'a4', el: 'O', x: 240, y: 72 },
    ];
    const bonds = [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a2', to: 'a3', order: 1 },
      { id: 'b3', from: 'a2', to: 'a4', order: 2 },
    ];
    return { graph: finalizeGraph(atoms, bonds), condensedHint: 'H–CH=O' };
  }

  // Dẫn xuất methane 1C (CH4, CH3Cl, CH2Cl2, CHCl3, CCl4, CH3F, CF4, CH3Br, CBr4...)
  const halo1C = norm.match(/^C(H(\d)?)?(F|Cl|Br)?(\d)?$/);
  if (halo1C) {
    const hPart = halo1C[1];
    const hCount = hPart ? (halo1C[2] ? Number(halo1C[2]) : 1) : 0;
    const xEl = halo1C[3] || '';
    const xCount = xEl ? (halo1C[4] ? Number(halo1C[4]) : 1) : 0;
    if (hCount + xCount === 4) {
      const subs = [...Array(hCount).fill('H'), ...Array(xCount).fill(xEl)];
      const offsets = [
        [0, -72],
        [-72, 0],
        [72, 0],
        [0, 72],
      ];
      const atoms = [{ id: 'a1', el: 'C', x: 240, y: 144 }];
      const bonds = [];
      subs.forEach((el, idx) => {
        const id = `a${idx + 2}`;
        atoms.push({ id, el, x: 240 + offsets[idx][0], y: 144 + offsets[idx][1] });
        bonds.push({ id: `b${idx + 1}`, from: 'a1', to: id, order: 1 });
      });
      return { graph: finalizeGraph(atoms, bonds), condensedHint: toUnicodeFormula(norm) };
    }
  }

  return null;
}

/* ==================== TẦNG B: BUNG CÔNG THỨC PHÂN TỬ & GỐC ALKYL VIẾT GỘP ==================== */

function expandShorthandOrganic(norm) {
  // 1. Hydrocarbon phân tử thuần phổ biến (CH4..C6H14, C2H4, C3H6, C2H2, C3H4)
  const hcMatch = norm.match(/^C(\d+)H(\d+)$/);
  if (hcMatch) {
    const c = Number(hcMatch[1]);
    const h = Number(hcMatch[2]);
    if (c >= 2 && c <= 6 && h === 2 * c + 2) {
      const parts = ['CH3'];
      for (let i = 0; i < c - 2; i += 1) parts.push('CH2');
      parts.push('CH3');
      return parts.join('-');
    }
    if (c === 2 && h === 4) return 'CH2=CH2';
    if (c === 3 && h === 6) return 'CH2=CH-CH3';
    if (c === 4 && h === 8) return 'CH3-CH=CH-CH3';
    if (c === 2 && h === 2) return 'CH#CH';
    if (c === 3 && h === 4) return 'CH3-C#CH';
  }

  // 2. Bung các gốc viết gộp C2H5, C3H7, C4H9 ở bất kỳ vị trí nào (đầu chuỗi, sau O, sau COO...)
  let expanded = norm;
  expanded = expanded.replace(/C2H5/g, 'CH3-CH2');
  expanded = expanded.replace(/C3H7/g, 'CH3-CH2-CH2');
  expanded = expanded.replace(/C4H9/g, 'CH3-CH2-CH2-CH2');

  // Chỉnh trường hợp sau O hoặc COO như CH3COOCH3-CH2 -> CH3-COO-CH2-CH3 (gốc ethyl ở cuối ester/ether!)
  // Nếu nguyên chuỗi ban đầu kết thúc bằng C2H5 sau O/COO/NH, thứ tự đúng là -CH2-CH3
  if (/(COO|O|NH)C2H5$/.test(norm)) {
    expanded = norm
      .replace(/(COO|O|NH)C2H5$/, '$1-CH2-CH3')
      .replace(/C2H5/g, 'CH3-CH2')
      .replace(/C3H7/g, 'CH3-CH2-CH2');
  } else if (/(COO|O|NH)C3H7$/.test(norm)) {
    expanded = norm
      .replace(/(COO|O|NH)C3H7$/, '$1-CH2-CH2-CH3')
      .replace(/C2H5/g, 'CH3-CH2');
  }

  // Xử lý HCOOH / HCOO-...
  expanded = expanded.replace(/^HCOOH$/, 'H-COOH');
  expanded = expanded.replace(/^HCOO(?=[-A-Za-z])/, 'H-COO-');

  return expanded;
}

/* ==================== TẦNG C: TOKENIZER & GRAPH BUILDER HỮU CƠ ==================== */

const TOKEN_PATTERNS = [
  { re: /^COOH/, kind: 'COOH' },
  { re: /^COO/, kind: 'COO' },
  { re: /^CHO/, kind: 'CHO' },
  { re: /^CO(?=(?:-|$|CH|C))/, kind: 'CO' },
  { re: /^CH3/, kind: 'CH', hCount: 3 },
  { re: /^CH2/, kind: 'CH', hCount: 2 },
  { re: /^CH(?![a-z])/, kind: 'CH', hCount: 1 },
  { re: /^NH2/, kind: 'NH', hCount: 2 },
  { re: /^NH(?![a-z])/, kind: 'NH', hCount: 1 },
  { re: /^OH/, kind: 'OH' },
  { re: /^SH/, kind: 'SH' },
  { re: /^CN/, kind: 'CN' },
  { re: /^Cl/, kind: 'HAL', el: 'Cl' },
  { re: /^Br/, kind: 'HAL', el: 'Br' },
  { re: /^F(?![a-z])/, kind: 'HAL', el: 'F' },
  { re: /^O(?![a-z])/, kind: 'O' },
  { re: /^N(?![a-z])/, kind: 'N' },
  { re: /^S(?![a-z])/, kind: 'S' },
  { re: /^C(?![a-z])/, kind: 'CH', hCount: 0 },
  { re: /^H(?![a-z])/, kind: 'H' },
];

function tokenizeOrganicChain(expr) {
  const tokens = [];
  let i = 0;
  let pendingOrder = 1;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '-') {
      pendingOrder = 1;
      i += 1;
      continue;
    }
    if (ch === '=') {
      pendingOrder = 2;
      i += 1;
      continue;
    }
    if (ch === '#') {
      pendingOrder = 3;
      i += 1;
      continue;
    }
    // Nhánh đơn trong ngoặc: (CH3), (OH), (Cl), (Br), (F), (NH2), (=O)
    if (ch === '(') {
      const closeIdx = expr.indexOf(')', i + 1);
      if (closeIdx < 0 || tokens.length === 0) return null;
      const inner = expr.slice(i + 1, closeIdx);
      const lastTok = tokens[tokens.length - 1];
      lastTok.branches = lastTok.branches || [];
      if (inner === '=O') {
        lastTok.branches.push({ kind: 'DBL_O' });
      } else if (inner === 'CH3') {
        lastTok.branches.push({ kind: 'METHYL' });
      } else if (inner === 'OH') {
        lastTok.branches.push({ kind: 'OH' });
      } else if (inner === 'NH2') {
        lastTok.branches.push({ kind: 'NH2' });
      } else if (['F', 'Cl', 'Br'].includes(inner)) {
        lastTok.branches.push({ kind: 'HAL', el: inner });
      } else {
        return null;
      }
      i = closeIdx + 1;
      continue;
    }

    const slice = expr.slice(i);
    let matched = null;
    for (const pat of TOKEN_PATTERNS) {
      const m = slice.match(pat.re);
      if (m) {
        matched = { ...pat, raw: m[0], bondOrder: tokens.length === 0 ? 0 : pendingOrder };
        i += m[0].length;
        pendingOrder = 1;
        break;
      }
    }
    if (!matched) return null;
    tokens.push(matched);
  }

  return tokens.length > 0 ? tokens : null;
}

function buildOrganicGraphFromTokens(tokens, options = {}) {
  const {
    seedAtoms = [],
    seedBonds = [],
    initialPrevId = null,
    startX = 96,
    baseY = 144,
    snapToGrid = true,
  } = options;

  const atoms = seedAtoms.map((a) => ({ ...a }));
  const bonds = seedBonds.map((b) => ({ ...b }));
  let aSeq = atoms.length + 1;
  let bSeq = bonds.length + 1;
  const addAtom = (el, x, y) => {
    const id = `a${aSeq++}`;
    atoms.push({ id, el, x, y });
    return id;
  };
  const addBond = (from, to, order = 1) => {
    bonds.push({ id: `b${bSeq++}`, from, to, order });
  };

  const stepX = 96;
  let curX = startX;
  let prevId = initialPrevId;

  for (let idx = 0; idx < tokens.length; idx += 1) {
    const tok = tokens[idx];
    const hasLeftBond = idx > 0 || Boolean(initialPrevId);
    const isOpenLeft = !hasLeftBond;
    const isLast = idx === tokens.length - 1;
    let mainId = null;

    if (tok.kind === 'CH') {
      mainId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, mainId, tok.bondOrder || 1);

      const hPositions = [];
      if (isOpenLeft && tok.hCount === 3) {
        hPositions.push([curX - 72, baseY], [curX, baseY - 72], [curX, baseY + 72]);
      } else if (isLast && tok.hCount === 3) {
        hPositions.push([curX, baseY - 72], [curX + 72, baseY], [curX, baseY + 72]);
      } else if (isOpenLeft && tok.hCount === 2) {
        hPositions.push([curX - 48, baseY - 72], [curX - 48, baseY + 72]);
      } else if (isLast && tok.hCount === 2) {
        hPositions.push([curX + 48, baseY - 72], [curX + 48, baseY + 72]);
      } else if (tok.hCount === 2) {
        hPositions.push([curX, baseY - 72], [curX, baseY + 72]);
      } else if (tok.hCount === 1) {
        if (isOpenLeft) hPositions.push([curX - 72, baseY]);
        else if (isLast) hPositions.push([curX + 72, baseY]);
        else hPositions.push([curX, baseY - 72]);
      }
      for (const [hx, hy] of hPositions) {
        const hid = addAtom('H', hx, hy);
        addBond(mainId, hid, 1);
      }

      // Gắn nhánh nếu có
      const branches = tok.branches || [];
      branches.forEach((br, bIdx) => {
        const dirY = bIdx % 2 === 0 ? 72 : -72;
        // Nếu phía trên đã có H thì ưu tiên gắn nhánh xuống dưới
        const yOccupiedTop = hPositions.some(([, hy]) => hy < baseY);
        const by = yOccupiedTop && bIdx === 0 ? baseY + 72 : baseY + dirY;
        if (br.kind === 'DBL_O') {
          const oid = addAtom('O', curX, baseY - 72);
          addBond(mainId, oid, 2);
        } else if (br.kind === 'HAL') {
          const xid = addAtom(br.el, curX, by);
          addBond(mainId, xid, 1);
        } else if (br.kind === 'OH') {
          const oid = addAtom('O', curX, by);
          addBond(mainId, oid, 1);
          const hid = addAtom('H', curX + 72, by);
          addBond(oid, hid, 1);
        } else if (br.kind === 'NH2') {
          const nid = addAtom('N', curX, by);
          addBond(mainId, nid, 1);
          addBond(nid, addAtom('H', curX - 48, by + (by > baseY ? 48 : -48)), 1);
          addBond(nid, addAtom('H', curX + 48, by + (by > baseY ? 48 : -48)), 1);
        } else if (br.kind === 'METHYL') {
          const cid = addAtom('C', curX, by);
          addBond(mainId, cid, 1);
          const sign = by > baseY ? 1 : -1;
          addBond(cid, addAtom('H', curX - 48, by + sign * 48), 1);
          addBond(cid, addAtom('H', curX, by + sign * 72), 1);
          addBond(cid, addAtom('H', curX + 48, by + sign * 48), 1);
        }
      });

      prevId = mainId;
      curX += stepX;
    } else if (tok.kind === 'COOH') {
      const cId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, cId, tok.bondOrder || 1);
      const oTop = addAtom('O', curX, baseY - 72);
      addBond(cId, oTop, 2);
      const oSide = addAtom('O', curX + stepX, baseY);
      addBond(cId, oSide, 1);
      const hEnd = addAtom('H', curX + stepX + 72, baseY);
      addBond(oSide, hEnd, 1);
      prevId = oSide;
      curX += stepX * 2;
    } else if (tok.kind === 'COO') {
      const cId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, cId, tok.bondOrder || 1);
      const oTop = addAtom('O', curX, baseY - 72);
      addBond(cId, oTop, 2);
      const oSide = addAtom('O', curX + stepX, baseY);
      addBond(cId, oSide, 1);
      prevId = oSide;
      curX += stepX * 2;
    } else if (tok.kind === 'CHO') {
      const cId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, cId, tok.bondOrder || 1);
      const oTop = addAtom('O', curX, baseY - 72);
      addBond(cId, oTop, 2);
      const hEnd = addAtom('H', curX + 72, baseY);
      addBond(cId, hEnd, 1);
      prevId = cId;
      curX += stepX;
    } else if (tok.kind === 'CO') {
      const cId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, cId, tok.bondOrder || 1);
      const oTop = addAtom('O', curX, baseY - 72);
      addBond(cId, oTop, 2);
      prevId = cId;
      curX += stepX;
    } else if (tok.kind === 'OH' || tok.kind === 'SH') {
      const heavy = tok.kind === 'OH' ? 'O' : 'S';
      const oId = addAtom(heavy, curX, baseY);
      if (prevId) addBond(prevId, oId, tok.bondOrder || 1);
      const hId = addAtom('H', curX + 72, baseY);
      addBond(oId, hId, 1);
      prevId = oId;
      curX += stepX;
    } else if (tok.kind === 'O' || tok.kind === 'S') {
      const oId = addAtom(tok.kind, curX, baseY);
      if (prevId) addBond(prevId, oId, tok.bondOrder || 1);
      prevId = oId;
      curX += stepX;
    } else if (tok.kind === 'NH') {
      const nId = addAtom('N', curX, baseY);
      if (prevId) addBond(prevId, nId, tok.bondOrder || 1);
      if (tok.hCount === 2) {
        addBond(nId, addAtom('H', curX, baseY - 72), 1);
        addBond(nId, addAtom('H', isLast ? curX + 72 : curX, isLast ? baseY : baseY + 72), 1);
      } else if (tok.hCount === 1) {
        addBond(nId, addAtom('H', curX, baseY - 72), 1);
      }
      prevId = nId;
      curX += stepX;
    } else if (tok.kind === 'CN') {
      const cId = addAtom('C', curX, baseY);
      if (prevId) addBond(prevId, cId, tok.bondOrder || 1);
      const nId = addAtom('N', curX + stepX, baseY);
      addBond(cId, nId, 3);
      prevId = nId;
      curX += stepX * 2;
    } else if (tok.kind === 'HAL') {
      const xId = addAtom(tok.el, curX, baseY);
      if (prevId) addBond(prevId, xId, tok.bondOrder || 1);
      prevId = xId;
      curX += stepX;
    } else if (tok.kind === 'H') {
      const hId = addAtom('H', curX, baseY);
      if (prevId) addBond(prevId, hId, tok.bondOrder || 1);
      prevId = hId;
      curX += stepX;
    } else if (tok.kind === 'N') {
      const nId = addAtom('N', curX, baseY);
      if (prevId) addBond(prevId, nId, tok.bondOrder || 1);
      prevId = nId;
      curX += stepX;
    } else {
      return null;
    }
  }

  // Kiểm tra bảo toàn hóa trị chuẩn & liên thông
  if (atoms.length < 2 || bonds.length < 1) return null;
  const orderSum = new Map(atoms.map((a) => [a.id, 0]));
  for (const b of bonds) {
    orderSum.set(b.from, (orderSum.get(b.from) || 0) + (b.order || 1));
    orderSum.set(b.to, (orderSum.get(b.to) || 0) + (b.order || 1));
  }
  for (const a of atoms) {
    const expected = STANDARD_VALENCE[a.el];
    if (!expected || orderSum.get(a.id) !== expected) {
      return null;
    }
  }

  return finalizeGraph(atoms, bonds, null, { snapToGrid });
}

/* ==================== TẦNG D: VÒNG BENZENE (C₆H₆) & DẪN XUẤT PHENYL (C₆H₅–X) ==================== */

function buildBenzeneOrPhenylGraph(norm) {
  const isPureBenzene = norm.toUpperCase() === 'C6H6';
  const phenylMatch = !isPureBenzene ? norm.match(/^C6H5-?(.+)$/) : null;
  if (!isPureBenzene && !phenylMatch) return null;

  const ringCx = 168;
  const baseY = 144;
  const rRing = 72;
  const rH = 136;

  // 6 đỉnh carbon lục giác đều (C1 ở góc 0° bên phải nằm đúng trục ngang baseY)
  const seedAtoms = [];
  const seedBonds = [];
  let aSeq = 1;
  let bSeq = 1;
  const cIds = [];

  for (let k = 0; k < 6; k += 1) {
    const rad = (k * 60 * Math.PI) / 180;
    const id = `a${aSeq++}`;
    cIds.push(id);
    seedAtoms.push({
      id,
      el: 'C',
      x: ringCx + Math.round(rRing * Math.cos(rad)),
      y: baseY + Math.round(rRing * Math.sin(rad)),
    });
  }

  // 6 liên kết vòng Kekulé xen kẽ đôi – đơn (3 liên kết đôi + 3 liên kết đơn)
  for (let k = 0; k < 6; k += 1) {
    const next = (k + 1) % 6;
    seedBonds.push({
      id: `b${bSeq++}`,
      from: cIds[k],
      to: cIds[next],
      order: k % 2 === 0 ? 2 : 1,
    });
  }

  // Gắn 5 nguyên tử H tỏa đều ra ngoài ở C2..C6 (góc 60°, 120°, 180°, 240°, 300°)
  for (let k = 1; k < 6; k += 1) {
    const rad = (k * 60 * Math.PI) / 180;
    const hId = `a${aSeq++}`;
    seedAtoms.push({
      id: hId,
      el: 'H',
      x: ringCx + Math.round(rH * Math.cos(rad)),
      y: baseY + Math.round(rH * Math.sin(rad)),
    });
    seedBonds.push({ id: `b${bSeq++}`, from: cIds[k], to: hId, order: 1 });
  }

  if (isPureBenzene) {
    const h1Id = `a${aSeq++}`;
    seedAtoms.push({ id: h1Id, el: 'H', x: ringCx + rH, y: baseY });
    seedBonds.push({ id: `b${bSeq++}`, from: cIds[0], to: h1Id, order: 1 });
    return {
      graph: finalizeGraph(seedAtoms, seedBonds, null, { snapToGrid: false }),
      condensedHint: 'C₆H₆ (Vòng benzene)',
    };
  }

  let rawTail = phenylMatch[1];
  const wrapped = rawTail.match(/^\(([^()]+)\)$/);
  if (wrapped) rawTail = wrapped[1];

  let expandedTail = rawTail;
  if (rawTail === 'C2H5') {
    expandedTail = 'CH2-CH3';
  } else if (rawTail === 'C3H7') {
    expandedTail = 'CH2-CH2-CH3';
  } else if (rawTail === 'C4H9') {
    expandedTail = 'CH2-CH2-CH2-CH3';
  } else {
    expandedTail = expandShorthandOrganic(rawTail);
  }

  const tokens = tokenizeOrganicChain(expandedTail);
  if (!tokens) return null;

  const built = buildOrganicGraphFromTokens(tokens, {
    seedAtoms,
    seedBonds,
    initialPrevId: cIds[0],
    startX: ringCx + rRing + 96,
    baseY,
    snapToGrid: false,
  });
  if (!built) return null;

  return {
    graph: built,
    condensedHint: `C₆H₅–${toUnicodeFormula(expandedTail)}`,
  };
}

/**
 * Phân tích công thức hữu cơ/vô cơ phổ thông thành đồ thị CTCT chuẩn (kèm cặp e riêng & viewBox).
 */
export function parseFormulaToGraph(rawInput) {
  const trimmed = String(rawInput || '').trim();
  const norm = normalizeInputFormula(trimmed);
  if (!norm) {
    return {
      ok: false,
      error: 'Hãy nhập công thức (ví dụ: C₂H₅COOH, CH₃–CH=CH–CH₃, NH₃...) trước khi bấm Tự vẽ CTCT!',
    };
  }

  // 1. Thử từ điển vô cơ & dẫn xuất 1C
  const special = buildInorganicOrSpecial(norm);
  if (special) {
    const unicodeDisplay = toUnicodeFormula(trimmed);
    return {
      ok: true,
      graph: special.graph,
      displayTitle: unicodeDisplay,
      condensedHint: special.condensedHint,
    };
  }

  // 2. Thử vòng benzene (C₆H₆) & dẫn xuất thế 1 lần (C₆H₅–X)
  const aromatic = buildBenzeneOrPhenylGraph(norm);
  if (aromatic) {
    return {
      ok: true,
      graph: aromatic.graph,
      displayTitle: toUnicodeFormula(trimmed),
      condensedHint: aromatic.condensedHint,
    };
  }

  // 3. Bung công thức phân tử / gốc alkyl gộp -> tokenize -> dựng đồ thị
  const expanded = expandShorthandOrganic(norm);
  const tokens = tokenizeOrganicChain(expanded);
  if (tokens) {
    const built = buildOrganicGraphFromTokens(tokens);
    if (built) {
      return {
        ok: true,
        graph: built,
        displayTitle: toUnicodeFormula(trimmed),
        condensedHint: toUnicodeFormula(expanded),
      };
    }
  }

  return {
    ok: false,
    error: 'Chưa nhận diện tự động công thức này — bạn có thể vẽ nhanh bằng cột công cụ bên trái',
  };
}
