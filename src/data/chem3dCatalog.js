// ==================== THƯ VIỆN MÔ HÌNH 3D & MÔ PHỎNG THÍ NGHIỆM PHỦ TOÀN BỘ LỚP 8–12 (SGK KNTT) ====================
// Chuẩn bảng nguyên tử dùng chung (ATOM_PALETTE từ chemVisualPalette.js) · 100% Unicode Hóa học · 0 LaTeX
import {
  ATOM_PALETTE,
  D3,
  RAD,
  T3_DIRS,
  T4_DIRS,
  buildScene3D,
  chop3D,
  getAtomRadius3D,
  planarBranches3D,
  rotateAroundAxis3D,
  scaleVec3D,
} from '../config/chemVisualPalette';

// Bảng màu orbital nền sáng đồng bộ MAUTHUY trong hinh-mau.html (không dùng tên màu tiếng Anh hay mã hex hiển thị)
export const SCIENTIFIC_ORBITAL_PALETTE = {
  stageBgInner: '#FFFFFF',
  stageBgMid: '#F3F7FC',
  stageBgOuter: '#D5E0EE',
  gridStroke: 'rgba(148, 163, 184, 0.16)',
  sigma: {
    core: '#CDF3E2',
    start: '#0B8F63',
    end: '#0B7A55',
    stroke: '#0B7A55',
    label: 'Khung liên kết σ & Orbital lai hóa (xanh lá)',
  },
  pi1: {
    core: '#D6E4FF',
    start: '#3B78E7',
    end: '#1D4ED8',
    stroke: '#1D4ED8',
    alpha: 0.5,
    label: 'Orbital p thuần & Mây liên kết π₁ (xanh dương)',
  },
  pi2: {
    core: '#FFE2CE',
    start: '#E8743B',
    end: '#B4481A',
    stroke: '#B4481A',
    alpha: 0.5,
    label: 'Orbital p thuần & Mây liên kết π₂ (cam)',
  },
  lonePair: {
    core: '#FFF0AA',
    start: '#F2C230',
    end: '#CA8A04',
    stroke: '#B98A0C',
    dot: '#6B4E05',
    dotRing: '#6B4E05',
    label: 'Cặp electron tự do (vàng)',
  },
  angleArc: '#1D4ED8',
  planeFill: 'rgba(11, 143, 99, 0.08)',
};

export const HYBRID_QUICK_PRESETS = [
  {
    group: 'sp',
    label: 'sp (180°)',
    items: [
      { id: 'hyb_sp_becl2', short: 'BeCl₂' },
      { id: 'hyb_sp_c2h2', short: 'C₂H₂' },
      { id: 'hyb_sp_co2', short: 'CO₂' },
    ],
  },
  {
    group: 'sp²',
    label: 'sp² (120°)',
    items: [
      { id: 'hyb_sp2_bf3', short: 'BF₃' },
      { id: 'hyb_sp2_c2h4', short: 'C₂H₄' },
      { id: 'hyb_sp2_c6h6', short: 'C₆H₆' },
      { id: 'hyb_sp2_so2', short: 'SO₂' },
    ],
  },
  {
    group: 'sp³',
    label: 'sp³ (109,5°–104,5°)',
    items: [
      { id: 'hyb_sp3_ch4', short: 'CH₄' },
      { id: 'hyb_sp3_nh3', short: 'NH₃' },
      { id: 'hyb_sp3_h2o', short: 'H₂O' },
    ],
  },
];

export const CPK_COLORS = Object.fromEntries(
  Object.entries(ATOM_PALETTE).map(([el, meta]) => [
    el,
    {
      hex: meta.c,
      lt: meta.lt,
      dk: meta.dk,
      tx: meta.tx,
      cov: meta.cov,
      border: meta.dk,
      radius: Number(getAtomRadius3D(el).toFixed(3)),
      name: meta.name || el,
    },
  ]),
);

export const CHEM_3D_CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'molecule', label: 'Phân tử & Tinh thể' },
  { id: 'orbital_hyb', label: 'AO · Lai hóa · Xen phủ' },
  { id: 'organic_coord', label: 'Hữu cơ CPK & Phức chất' },
  { id: 'sim_lab', label: 'Thí nghiệm & Động học' },
];

// Helper chuyển đổi mô hình buildScene3D sang mảng atoms / bonds chuẩn của catalog
function sceneToAtomsBonds(scene, notes = []) {
  const orderMap = { 1: 'single', 2: 'double', 3: 'triple', 0: 'ionic', '-1': 'hbond', '-2': 'vdw', '-3': 'khung' };
  const atoms = scene.a.map(([el, x, y, z, r, label], idx) => ({
    el,
    pos: [Number(x.toFixed(4)), Number(y.toFixed(4)), Number(z.toFixed(4))],
    ...(r !== undefined ? { r } : {}),
    ...(label !== undefined ? { label } : {}),
    note: notes[idx] || (label ? `${label} (${el})` : `Nguyên tử ${el}`),
  }));
  const bonds = scene.b.map(([a, b, bac]) => ({
    a,
    b,
    order: typeof bac === 'string' ? bac : (orderMap[String(bac)] || 'single'),
  }));
  return { atoms, bonds };
}

function makeDiatomic(el1, el2, dist, order = 1, notes = []) {
  return sceneToAtomsBonds(
    buildScene3D((g) => {
      g.them(el1, null);
      g.them(el2, 0, [1, 0, 0], dist, order);
    }),
    notes,
  );
}

function makeHybridLobes(dirs, length = 1.25) {
  return dirs.map((v) => {
    const L = Math.hypot(v[0], v[1], v[2]) || 1;
    return [[0, 0, 0], [v[0] * (length / L), v[1] * (length / L), v[2] * (length / L)], 0.3, 'l'];
  });
}

// Mạng tinh thể NaCl 3×3×3 đầy đủ từ luoiNaCl() trong hinh-mau.html: Cl⁻ (181 pm) lớn hơn Na⁺ (102 pm), mỗi ion tâm có 6 ion trái dấu
function buildNaClLattice3x3() {
  const atoms = [];
  const bonds = [];
  const idxMap = new Map();
  for (let x = -1; x < 2; x += 1) {
    for (let y = -1; y < 2; y += 1) {
      for (let z = -1; z < 2; z += 1) {
        const idx = atoms.length;
        idxMap.set(`${x},${y},${z}`, idx);
        const isCl = Math.abs(x + y + z) % 2 === 1;
        atoms.push({
          el: isCl ? 'Cl' : 'Na',
          pos: [Number((x * 1.1).toFixed(4)), Number((y * 1.1).toFixed(4)), Number((z * 1.1).toFixed(4))],
          r: Number((((isCl ? 181 : 102) / 181) * 0.47).toFixed(4)),
          label: isCl ? 'Cl⁻' : 'Na⁺',
          note: isCl
            ? 'Anion Cl⁻ (r = 181 pm) – lớn hơn Na⁺, bao quanh bởi 6 cation Na⁺'
            : 'Cation Na⁺ (r = 102 pm) – nhỏ hơn Cl⁻, bao quanh bởi 6 anion Cl⁻',
        });
      }
    }
  }
  for (const [key, idx] of idxMap.entries()) {
    const [x, y, z] = key.split(',').map(Number);
    for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      const nb = idxMap.get(`${x + dx},${y + dy},${z + dz}`);
      if (nb !== undefined) bonds.push({ a: idx, b: nb, order: 'ionic' });
    }
  }
  return { atoms, bonds };
}

// Helper dựng mạng tinh thể kim loại 3D gọn sắc nét (Lớp 8, 9, 12)
function buildCubicLatticeAtoms(elA, elB, spacing = 1.15) {
  const atoms = [];
  const bonds = [];
  const idxMap = new Map();
  const coords = [-1, 0, 1];
  for (const ix of coords) {
    for (const iy of coords) {
      for (const iz of coords) {
        if (Math.abs(ix) + Math.abs(iy) + Math.abs(iz) > 2) continue;
        const parity = Math.abs(ix + iy + iz) % 2;
        const el = elB ? (parity === 0 ? elA : elB) : elA;
        const idx = atoms.length;
        idxMap.set(`${ix},${iy},${iz}`, idx);
        atoms.push({
          el,
          pos: [ix * spacing, iy * spacing, iz * spacing],
          note: elB
            ? `${el === elA ? `${elA}⁺ (Cation)` : `${elB}⁻ (Anion)`} – phối trí 6 chiều trong ô mạng lập phương tâm mặt`
            : `Ion dương ${el} nằm tại nút mạng tinh thể kim loại, bao quanh bởi biển electron tự do`,
        });
      }
    }
  }
  for (const [key, idx] of idxMap.entries()) {
    const [ix, iy, iz] = key.split(',').map(Number);
    for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      const nb = idxMap.get(`${ix + dx},${iy + dy},${iz + dz}`);
      if (nb !== undefined) {
        bonds.push({ a: idx, b: nb, order: elB ? 'ionic' : 'metallic' });
      }
    }
  }
  return { atoms, bonds };
}

// Helper hai H của phân tử nước nhận liên kết H từ hướng u (góc H-O-H = 104,5°)
function attachWaterReceivers(g, oIdx, u) {
  [60.75, -60.75].forEach((q) => g.them('H', oIdx, rotateAroundAxis3D(u, 115, q), 1));
}

// Helper dựng ô cơ sở lập phương tâm khối (BCC: 8 đỉnh + 1 tâm khối = 9 nguyên tử; 12 cạnh nét đứt tím 'khung')
function buildBccUnitCell(el, half = 1.25) {
  const atoms = [];
  const corners = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const idx = atoms.length;
        corners.push({ idx, sx, sy, sz });
        atoms.push({
          el,
          pos: [sx * half, sy * half, sz * half],
          note: `Nguyên tử ${el} tại đỉnh ô cơ sở lập phương tâm khối (BCC)`,
        });
      }
    }
  }
  // 1 nguyên tử ở tâm khối (0, 0, 0)
  atoms.push({
    el,
    pos: [0, 0, 0],
    note: `Nguyên tử ${el} tại tâm khối ô cơ sở lập phương tâm khối (BCC)`,
  });

  // 12 cạnh ô cơ sở nét đứt tím (đường dựng hình, không phải liên kết)
  const bonds = [];
  for (let i = 0; i < corners.length; i += 1) {
    for (let j = i + 1; j < corners.length; j += 1) {
      const a = corners[i];
      const b = corners[j];
      const diff = (a.sx !== b.sx ? 1 : 0) + (a.sy !== b.sy ? 1 : 0) + (a.sz !== b.sz ? 1 : 0);
      if (diff === 1) {
        bonds.push({ a: a.idx, b: b.idx, order: 'khung' });
      }
    }
  }
  return { atoms, bonds };
}

// Helper dựng ô cơ sở lập phương tâm mặt (FCC: 8 đỉnh + 6 tâm mặt = 14 nguyên tử; 12 cạnh nét đứt tím 'khung')
function buildFccUnitCell(el, half = 1.35) {
  const atoms = [];
  const corners = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const idx = atoms.length;
        corners.push({ idx, sx, sy, sz });
        atoms.push({
          el,
          pos: [sx * half, sy * half, sz * half],
          note: `Nguyên tử ${el} tại đỉnh ô cơ sở lập phương tâm mặt (FCC)`,
        });
      }
    }
  }
  // 6 nguyên tử ở tâm 6 mặt
  const faces = [
    [half, 0, 0], [-half, 0, 0],
    [0, half, 0], [0, -half, 0],
    [0, 0, half], [0, 0, -half],
  ];
  for (const pos of faces) {
    atoms.push({
      el,
      pos,
      note: `Nguyên tử ${el} tại tâm mặt ô cơ sở lập phương tâm mặt (FCC)`,
    });
  }

  // 12 cạnh ô cơ sở nét đứt tím (đường dựng hình, không phải liên kết)
  const bonds = [];
  for (let i = 0; i < corners.length; i += 1) {
    for (let j = i + 1; j < corners.length; j += 1) {
      const a = corners[i];
      const b = corners[j];
      const diff = (a.sx !== b.sx ? 1 : 0) + (a.sy !== b.sy ? 1 : 0) + (a.sz !== b.sz ? 1 : 0);
      if (diff === 1) {
        bonds.push({ a: a.idx, b: b.idx, order: 'khung' });
      }
    }
  }
  return { atoms, bonds };
}

// Các hình học 3D chuẩn lớp 10 từ NHOM3D trong hinh-mau.html
const NACL_LATTICE = buildNaClLattice3x3();
const FE_LATTICE = buildBccUnitCell('Fe', 1.25);
const CU_LATTICE = buildFccUnitCell('Cu', 1.35);
const AL_LATTICE = buildFccUnitCell('Al', 1.35);

const H2SO4_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('S', null);
    [T4_DIRS[1], T4_DIRS[2]].forEach((v) => g.them('O', 0, v, 1.45, 2));
    [T4_DIRS[3], T4_DIRS[0]].forEach((v, k) => {
      const o = g.them('O', 0, v, 1.6);
      g.them('H', o, rotateAroundAxis3D(g.huong(o, 0), 109, k ? 20 : 150), 1);
    });
  }),
  [
    'Sulfur S⁺⁶ trung tâm tứ diện',
    'Oxygen liên kết đôi S=O thứ nhất',
    'Oxygen liên kết đôi S=O thứ hai',
    'Oxygen trong nhóm –OH thứ nhất',
    'Proton H⁺ nhóm –OH thứ nhất',
    'Oxygen trong nhóm –OH thứ hai',
    'Proton H⁺ nhóm –OH thứ hai',
  ],
);

const HNO3_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('N', null);
    g.them('O', 0, D3(60), 1.25, 2);
    g.them('O', 0, D3(-60), 1.25, 1);
    const o = g.them('O', 0, D3(180), 1.42);
    g.them('H', o, D3(105), 1);
  }),
  [
    'Nitrogen trung tâm N⁺⁵ đồng phẳng với 3 O (~120°)',
    'Oxygen liên kết đôi N=O',
    'Oxygen liên kết cho–nhận N→O',
    'Oxygen nhóm –OH',
    'Nguyên tử H phân li tạo H⁺',
  ],
);

// NaOH & CaCO3: hợp chất ion — vẽ ion kim loại tách rời, có dấu điện tích, KHÔNG vẽ thanh liên kết CHT nối với kim loại
const NAOH_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('Na', null, null, 0, null, 'Na⁺', 0.36);
    const o = g.them('O', 0, [1, 0, 0], 2.1, null, 'O⁻', 0.48);
    g.them('H', o, [1, 0.35, 0], 1, 1);
  }),
  [
    'Cation Na⁺ tách rời (liên kết ion với OH⁻)',
    'Oxygen mang điện âm trong anion OH⁻',
    'Hydrogen liên kết cộng hóa trị với O trong OH⁻',
  ],
);

const CACO3_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('Ca', null, null, 0, null, 'Ca²⁺', 0.42);
    const c = g.them('C', 0, [1, 0, 0], 2.9, null);
    g.them('O', c, [1, 0, 0], 1.32, 2);
    g.them('O', c, D3(-30), 1.32, 1, 'O⁻', 0.42);
    g.them('O', c, D3(210), 1.32, 1, 'O⁻', 0.42);
  }),
  [
    'Cation Ca²⁺ tách rời (liên kết ion với CO₃²⁻)',
    'Carbon trung tâm của anion CO₃²⁻ phẳng (120°)',
    'Oxygen liên kết đôi C=O trong CO₃²⁻',
    'Oxygen mang điện âm O⁻ trong CO₃²⁻',
    'Oxygen mang điện âm O⁻ trong CO₃²⁻',
  ],
);

const HYB_C2H4_RAW = buildScene3D((g) => {
  g.them('C', null);
  g.them('C', 0, [1, 0, 0], 1.5, 1);
  [0, 1].forEach((i) =>
    [60, -60].forEach((t) =>
      g.them('H', i, [(i ? 1 : -1) * Math.cos(t * RAD), 0, Math.sin(t * RAD)], 1.15),
    ),
  );
});
const HYB_C2H4_SCENE = sceneToAtomsBonds(HYB_C2H4_RAW, [
  'C1 lai hóa sp² (khung σ đồng phẳng xz, 120°)',
  'C2 lai hóa sp² (khung σ đồng phẳng xz, 120°)',
  'H đồng phẳng (góc 120°)',
  'H đồng phẳng (góc 120°)',
  'H đồng phẳng (góc 120°)',
  'H đồng phẳng (góc 120°)',
]);

const HYB_C2H2_RAW = buildScene3D((g) => {
  g.them('H', null);
  const c = g.them('C', 0, [1, 0, 0], 1.15);
  const d = g.them('C', c, [1, 0, 0], 1.5);
  g.them('H', d, [1, 0, 0], 1.15);
});
const HYB_C2H2_SCENE = sceneToAtomsBonds(HYB_C2H2_RAW, [
  'H thẳng hàng dọc trục x (180°)',
  'C1 lai hóa sp (1σ + π₁ + π₂)',
  'C2 lai hóa sp (1σ + π₁ + π₂)',
  'H thẳng hàng dọc trục x (180°)',
]);

const HYB_C6H6_RING = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 60 * RAD), Math.sin(i * 60 * RAD)]);
const HYB_C6H6_ATOMS = [
  ...HYB_C6H6_RING.map((p, i) => ({
    el: 'C',
    pos: [Number((p[0] * 1.45).toFixed(4)), 0, Number((p[1] * 1.45).toFixed(4))],
    note: `C${i + 1} lai hóa sp² (120°) nằm trong mặt phẳng xz`,
  })),
  ...HYB_C6H6_RING.map((p, i) => ({
    el: 'H',
    pos: [Number((p[0] * 2.6).toFixed(4)), 0, Number((p[1] * 2.6).toFixed(4))],
    note: `H${i + 1} đồng phẳng 120°`,
  })),
];
const HYB_C6H6_BONDS = HYB_C6H6_RING.flatMap((_, i) => [
  { a: i, b: (i + 1) % 6, order: 'single' },
  { a: i, b: i + 6, order: 'single' },
]);

// Mạng nước 3D chuẩn hinh-mau-2.js mục 12: phân tử H2O trung tâm, 4 liên kết hydrogen đỏ đánh số 1–4, 6 cạnh tím nét đứt (-3) nối 4 O ngoài thành tứ diện
const HBOND_H2O_SCENE = (() => {
  const L = 2.7;
  const m = buildScene3D((g) => {
    g.them('O', null);
    const h = [D3(180 - 52.25), D3(180 + 52.25)];
    const n = [[0, 0.61, 0.79], [0, 0.61, -0.79]];
    h.forEach((v) => {
      const k = g.them('H', 0, v, 1.1);
      const q = g.them('O', k, v, L, -1);
      // 2 nguyên tử H của phân tử nước nhận liên kết H (góc H-O-H = 104,5°)
      [60.75, -60.75].forEach((ang) => g.them('H', q, rotateAroundAxis3D(scaleVec3D(v, -1), 115, ang), 1.1));
    });
    n.forEach((v, i) => {
      const k = g.them('H', 0, v, L, -1);
      const q = g.them('O', k, v, 1.1);
      g.them('H', q, rotateAroundAxis3D(scaleVec3D(v, -1), 104.5, i ? 60 : 120), 1.1);
    });
  });

  m.a.forEach((t) => {
    t[4] = t[0] === 'O' ? 0.6 : 0.43;
  });

  // Chèn 4 hạt đánh số 1..4 giữa 4 liên kết hydrogen
  let num = 0;
  m.b.filter((b) => b[2] < 0).forEach(([i, j]) => {
    const p = m.a[i];
    const q = m.a[j];
    const u = p[0] === 'O' ? 0.56 : 0.44;
    m.a.push([
      'so',
      p[1] + (q[1] - p[1]) * u,
      p[2] + (q[2] - p[2]) * u,
      p[3] + (q[3] - p[3]) * u,
      0.42,
      String(++num),
    ]);
    const s = m.a.length - 1;
    m.b.push([i, s, -1], [s, j, -1]);
  });
  const dau = m.a.length - 4;
  m.b = m.b.filter(([i, j, b]) => b > 0 || i >= dau || j >= dau);

  // 6 cạnh dựng hình tím (-3) nối đôi một 4 nguyên tử O ngoài thành hình tứ diện (không đi vào O trung tâm)
  const dinh = m.a.flatMap((t, i) => (t[0] === 'O' && i ? [i] : []));
  dinh.forEach((p, i) => {
    dinh.slice(i + 1).forEach((q) => m.b.push([p, q, -3]));
  });

  // Xoay cả mẫu để một đỉnh O hướng thẳng lên (+y), nhìn ra ngay hình chóp
  const d = [1, 2, 3].map((k) => m.a[dinh[2]][k] - m.a[0][k]);
  const D = Math.hypot(...d) || 1;
  const [x, y, z] = d.map((t) => t / D);
  const goc = m.a[0].slice(1, 4);
  m.a.forEach((t) => {
    const [a, b, c] = [1, 2, 3].map((k) => t[k] - goc[k - 1]);
    const kVal = (a * -z + c * x) / (1 + y);
    const e = a * x + b * y + c * z;
    t[1] = a * y - b * x + z * -kVal;
    t[2] = e;
    t[3] = c * y - b * z + x * kVal;
  });

  return sceneToAtomsBonds(m, ['Oxygen phân tử nước trung tâm (nối 4 liên kết hydrogen tứ diện)']);
})();

const HBOND_HF_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    let f = g.them('F', null);
    [32, -32, 32].forEach((t) => {
      const v = [Math.cos(t * RAD), Math.sin(t * RAD), 0];
      const h = g.them('H', f, v, 0.95);
      f = g.them('F', h, v, 1.6, -1);
    });
    g.them('H', f, [Math.cos(-32 * RAD), Math.sin(-32 * RAD), 0], 0.95);
  }),
  ['Fluorine 1 trong chuỗi zig-zag (góc F–F–F = 116°)'],
);

const HBOND_ETHANOL_WATER_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    const c1 = g.them('C', null);
    const c2 = g.them('C', c1, D3(60), 1.5);
    const o = g.them('O', c2, rotateAroundAxis3D(g.huong(c2, c1), 109.47, 180), 1.43);
    g.ch3(c1, c2, 0);
    [60, -60].forEach((q) =>
      g.them('H', c2, rotateAroundAxis3D(g.huong(c2, c1), 109.47, 180 + (q > 0 ? 120 : 240)), 1.1),
    );
    const v = rotateAroundAxis3D(g.huong(o, c2), 108.5, 180);
    const h = g.them('H', o, v, 1);
    const w = g.them('O', h, v, 1.8, -1);
    attachWaterReceivers(g, w, scaleVec3D(v, -1));
  }),
  [
    'C2 của nhóm –CH₃ trong ethanol',
    'C1 của nhóm –CH₂– trong ethanol',
    'Oxygen nhóm –OH của ethanol (góc C–O–H = 108,5°)',
  ],
);

const VDW_HCL_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('H', null);
    g.them('Cl', 0, [1, 0, 0], 1.3, 1);
    g.them('H', 1, [1, 0, 0], 2.7, -2);
    g.them('Cl', 2, [1, 0, 0], 1.3, 1);
  }),
  [
    'Đầu H (δ+) của phân tử HCl thứ nhất',
    'Đầu Cl (δ−) hút đầu H (δ+) của phân tử kế bên',
    'Đầu H (δ+) của phân tử HCl thứ hai',
    'Đầu Cl (δ−) của phân tử HCl thứ hai',
  ],
);

const VDW_PENTANE_RAW = buildScene3D((g) => {
  [0, 1].forEach((k) => {
    const c = [g.them('C', null, [0, k * 4.1, 0])];
    for (let i = 1; i < 5; i += 1) {
      c.push(g.them('C', c[i - 1], D3(i % 2 ? 54.74 : 125.26), 1.53));
    }
    g.ch3(c[0], c[1]);
    g.ch3(c[4], c[3]);
    [1, 2, 3].forEach((i) =>
      [1, -1].forEach((s) => g.them('H', c[i], [0, i % 2 ? 0.577 : -0.577, s * 0.816], 1.1)),
    );
  });
});
const VDW_PENTANE_SCENE = {
  ...sceneToAtomsBonds(VDW_PENTANE_RAW),
  sceneClouds: [0, 17].map((o, k) => [
    [0, 4].map((i) => {
      const p = VDW_PENTANE_RAW.a[o + i].slice(1, 4);
      return [p[0] * 0.85, p[1], p[2]];
    }),
    1.95,
    k ? 'm' : 'n',
  ]),
};

const VDW_NEOPENTANE_RAW = buildScene3D((g) => {
  [0, 1].forEach((k) => {
    const o = g.them('C', null, [k * 5.7, 0, 0]);
    T4_DIRS.forEach((v) => {
      const c = g.them('C', o, k ? [-v[0], v[1], v[2]] : v, 1.53);
      g.ch3(c, o);
    });
  });
});
const VDW_NEOPENTANE_SCENE = {
  ...sceneToAtomsBonds(VDW_NEOPENTANE_RAW),
  sceneLobes: [0, 17].map((o, k) => [VDW_NEOPENTANE_RAW.a[o].slice(1, 4), [0, 0, 0], 2.85, k ? 'm' : 'n']),
};

const ORG_PROPANE_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    const a = g.them('C', null);
    const b = g.them('C', a, D3(55), 1.53);
    const c = g.them('C', b, rotateAroundAxis3D(g.huong(b, a), 109.47, 180), 1.53);
    g.ch3(a, b);
    g.ch3(c, b);
    [60, 300].forEach((q) => g.them('H', b, rotateAroundAxis3D(g.huong(b, a), 109.47, q), 1.1));
  }),
  ['C1 bậc I (–CH₃)', 'C2 bậc II (–CH₂– · góc C–C–C = 109,5°)', 'C3 bậc I (–CH₃)'],
);

const ORG_ETHENE_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('C', null);
    g.them('C', 0, [1, 0, 0], 1.35, 2);
    [[0, 1], [1, 0]].forEach(([i, j]) => planarBranches3D(g, i, j, 90).forEach((v) => g.them('H', i, v, 1.1)));
  }),
  ['C1 lai hóa sp² (120°)', 'C2 lai hóa sp² (120°)'],
);

const ORG_ETHYNE_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('H', null);
    g.them('C', 0, [1, 0, 0], 1.1, 1);
    g.them('C', 1, [1, 0, 0], 1.3, 3);
    g.them('H', 2, [1, 0, 0], 1.1, 1);
  }),
  ['H linh động của alk-1-yne', 'C1 lai hóa sp (180°)', 'C2 lai hóa sp (180°)', 'H linh động thứ hai'],
);

const ORG_METHANOL_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    const c = g.them('C', null);
    const o = g.them('O', c, [1, 0, 0], 1.43);
    g.ch3(c, o);
    g.them('H', o, rotateAroundAxis3D(g.huong(o, c), 108.5, 180), 1);
  }),
  ['Carbon nhóm methyl (–CH₃)', 'Oxygen nhóm –OH (góc C–O–H = 108,5°)'],
);

const ORG_ETHANOL_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    const c1 = g.them('C', null);
    const c2 = g.them('C', c1, D3(60), 1.5);
    const o = g.them('O', c2, rotateAroundAxis3D(g.huong(c2, c1), 109.47, 180), 1.43);
    g.ch3(c1, c2);
    [60, 300].forEach((q) => g.them('H', c2, rotateAroundAxis3D(g.huong(c2, c1), 109.47, q), 1.1));
    g.them('H', o, rotateAroundAxis3D(g.huong(o, c2), 108.5, 180), 1);
  }),
  ['C2 nhóm –CH₃', 'C1 nhóm –CH₂– gắn –OH', 'Oxygen nhóm chức Hydroxyl (–OH)'],
);

const ORG_METHANAL_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    g.them('C', null);
    g.them('O', 0, [0, 1, 0], 1.25, 2);
    planarBranches3D(g, 0, 1, 90).forEach((v) => g.them('H', 0, v, 1.1));
  }),
  ['Carbon nhóm carbonyl (sp² · 120°)', 'Oxygen liên kết đôi C=O', 'H thứ nhất gắn trực tiếp C=O', 'H thứ hai gắn trực tiếp C=O'],
);

const ORG_ACETIC_SCENE = sceneToAtomsBonds(
  buildScene3D((g) => {
    const a = g.them('C', null);
    const b = g.them('C', a, [1, 0, 0], 1.5);
    const [u, v] = planarBranches3D(g, b, a, 90);
    g.them('O', b, u, 1.25, 2);
    const o = g.them('O', b, v, 1.36);
    g.them('H', o, rotateAroundAxis3D(g.huong(o, b), 107, 90), 1);
    g.ch3(a, b);
  }),
  ['C2 nhóm methyl (–CH₃)', 'C1 nhóm carboxyl (sp² · ~120°)', 'Oxygen carbonyl (>C=O)', 'Oxygen hydroxyl (–OH)', 'H linh động nhóm –COOH'],
);

// Helper vòng Benzene phẳng chuẩn lục giác đều trong mặt phẳng XY (dùng cho các dẫn xuất lớp 11–12)
function buildBenzeneCore(scale = 1.22) {
  const atoms = [];
  const bonds = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    atoms.push({
      el: 'C',
      pos: [Math.cos(ang) * scale, Math.sin(ang) * scale, 0],
      note: `C${i + 1} lai hóa sp² (120°) trong vòng thơm Benzene`,
    });
  }
  for (let i = 0; i < 6; i += 1) {
    bonds.push({ a: i, b: (i + 1) % 6, order: 'aromatic' });
  }
  return { atoms, bonds };
}

const BENZ_CORE = buildBenzeneCore(1.18);
const BOHR_MODERN_NOTE = 'Mô hình minh họa, không đúng tỉ lệ kích thước. Theo mô hình hiện đại, electron chuyển động trong các orbital.';

const GRADE7_BOHR_EXTRA = [
  [1, 'H', 'Hydrogen', 0, [1]],
  [2, 'He', 'Helium', 2, [2]],
  [3, 'Li', 'Lithium', 4, [2, 1]],
  [4, 'Be', 'Beryllium', 5, [2, 2]],
  [5, 'B', 'Boron', 6, [2, 3]],
  [7, 'N', 'Nitrogen', 7, [2, 5]],
  [8, 'O', 'Oxygen', 8, [2, 6]],
  [9, 'F', 'Fluorine', 10, [2, 7]],
  [10, 'Ne', 'Neon', 10, [2, 8]],
  [12, 'Mg', 'Magnesium', 12, [2, 8, 2]],
  [13, 'Al', 'Aluminium', 14, [2, 8, 3]],
  [14, 'Si', 'Silicon', 14, [2, 8, 4]],
  [15, 'P', 'Phosphorus', 16, [2, 8, 5]],
  [16, 'S', 'Sulfur', 16, [2, 8, 6]],
  [18, 'Ar', 'Argon', 22, [2, 8, 8]],
  [19, 'K', 'Potassium', 20, [2, 8, 8, 1]],
  [20, 'Ca', 'Calcium', 20, [2, 8, 8, 2]],
].map(([z, sym, name, nCount, shells]) => ({
  id: `atom_bohr_${sym.toLowerCase()}`,
  title: `Cấu tạo nguyên tử ${name} (Z = ${z})`,
  formula: `${sym} (${shells.join(', ')})`,
  iupac: `${name} atom`,
  grades: [7, 8, 10],
  category: 'orbital_hyb',
  renderKind: 'bohr_atom',
  atomicZ: z,
  neutrons: nCount,
  shells,
  modernNote: BOHR_MODERN_NOTE,
  desc: `Hạt nhân +${z} (${z} proton, ${nCount} neutron), các lớp vỏ ${shells.join(', ')} (electron lớp ngoài cùng tô cam). ${BOHR_MODERN_NOTE}`,
  bondAngle: `${shells.length} lớp electron (${shells.join(', ')})`,
}));

export const CHEM_3D_CATALOG = [
  // ==================== LỚP 7, 8 & 9: NGUYÊN TỬ, VÔ CƠ, MẠNG TINH THỂ & THÍ NGHIỆM CƠ BẢN ====================
  {
    id: 'atom_bohr_c',
    title: 'Cấu tạo nguyên tử Carbon (Z = 6)',
    formula: 'C (1s² 2s² 2p²)',
    iupac: 'Carbon atom',
    grades: [7, 8, 10],
    category: 'orbital_hyb',
    renderKind: 'bohr_atom',
    atomicZ: 6,
    neutrons: 6,
    shells: [2, 4],
    modernNote: BOHR_MODERN_NOTE,
    desc: `Hạt nhân +6, các lớp 2, 4 (electron lớp ngoài cùng tô cam). ${BOHR_MODERN_NOTE}`,
    bondAngle: '2 lớp electron (2, 4)',
  },
  {
    id: 'atom_bohr_na',
    title: 'Cấu tạo nguyên tử Sodium (Z = 11)',
    formula: 'Na ([Ne] 3s¹)',
    iupac: 'Sodium atom',
    grades: [7, 8, 9, 10, 12],
    category: 'orbital_hyb',
    renderKind: 'bohr_atom',
    atomicZ: 11,
    neutrons: 12,
    shells: [2, 8, 1],
    modernNote: BOHR_MODERN_NOTE,
    desc: `Hạt nhân +11, các lớp 2, 8, 1 (electron lớp ngoài cùng tô cam). ${BOHR_MODERN_NOTE}`,
    bondAngle: '3 lớp electron (2, 8, 1)',
  },
  {
    id: 'atom_bohr_cl',
    title: 'Cấu tạo nguyên tử Chlorine (Z = 17)',
    formula: 'Cl ([Ne] 3s² 3p⁵)',
    iupac: 'Chlorine atom',
    grades: [7, 8, 10],
    category: 'orbital_hyb',
    renderKind: 'bohr_atom',
    atomicZ: 17,
    neutrons: 18,
    shells: [2, 8, 7],
    modernNote: BOHR_MODERN_NOTE,
    desc: `Hạt nhân +17, các lớp 2, 8, 7 (electron lớp ngoài cùng tô cam). ${BOHR_MODERN_NOTE}`,
    bondAngle: '3 lớp electron (2, 8, 7)',
  },
  ...GRADE7_BOHR_EXTRA,
  {
    id: 'mol_h2',
    title: 'Phân tử Hydrogen (H₂)',
    formula: 'H₂',
    iupac: 'Dihydrogen (Hydrogen)',
    grades: [8, 10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Một liên kết đơn σ)',
    desc: 'Hai nguyên tử Hydrogen góp chung 1 cặp electron tạo liên kết cộng hóa trị không phân cực H–H (năng lượng liên kết 436 kJ/mol).',
    ...makeDiatomic('H', 'H', 0.9, 1, [
      'Nguyên tử H (χ = 2,20) góp 1e hóa trị 1s¹',
      'Nguyên tử H (χ = 2,20) góp 1e hóa trị 1s¹',
    ]),
    groups: [{ id: 'hh', label: 'Liên kết đơn H–H (σ)', iupac: 'Dihydrogen', atomIndices: [0, 1], color: '#3B78E7' }],
  },
  {
    id: 'mol_o2',
    title: 'Phân tử Oxygen (O₂)',
    formula: 'O₂',
    iupac: 'Dioxygen (Oxygen)',
    grades: [8, 10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Một liên kết đôi O=O)',
    desc: 'Mỗi nguyên tử Oxygen (2s²2p⁴) góp chung 2 electron tạo liên kết đôi O=O bền vững (E_b = 498 kJ/mol) và còn 2 cặp e riêng trên mỗi O.',
    ...makeDiatomic('O', 'O', 1.25, 2, [
      'Oxygen (χ = 3,44) đạt bát tử 8e',
      'Oxygen (χ = 3,44) đạt bát tử 8e',
    ]),
    groups: [{ id: 'oo', label: 'Liên kết đôi O=O (1σ + 1π)', iupac: 'Dioxygen', atomIndices: [0, 1], color: '#D93A32' }],
  },
  {
    id: 'mol_n2',
    title: 'Phân tử Nitrogen (N₂)',
    formula: 'N₂',
    iupac: 'Dinitrogen (Nitrogen)',
    grades: [8, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Một liên kết ba N≡N)',
    desc: 'Liên kết ba N≡N rất bền (E_b = 945 kJ/mol) khiến khí Nitrogen rất trơ ở nhiệt độ thường, chỉ phản ứng ở nhiệt độ cao hoặc có tia lửa điện.',
    ...makeDiatomic('N', 'N', 1.25, 3, [
      'Nitrogen (χ = 3,04) góp chung 3e tạo N≡N',
      'Nitrogen (χ = 3,04) góp chung 3e tạo N≡N',
    ]),
    groups: [{ id: 'nn', label: 'Liên kết ba N≡N (945 kJ/mol)', iupac: 'Dinitrogen', atomIndices: [0, 1], color: '#3566DB' }],
  },
  {
    id: 'mol_cl2',
    title: 'Phân tử Chlorine (Cl₂)',
    formula: 'Cl₂',
    iupac: 'Dichlorine (Chlorine)',
    grades: [8, 9, 10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Một liên kết đơn Cl–Cl)',
    desc: 'Khí màu vàng lục, độc; hai nguyên tử Cl góp chung 1 cặp electron pₓ–pₓ tạo liên kết đơn không phân cực Cl–Cl (E_b = 243 kJ/mol).',
    ...makeDiatomic('Cl', 'Cl', 1.99, 1, [
      'Chlorine (χ = 3,16 · r = 99 pm)',
      'Chlorine (χ = 3,16 · 3 cặp e riêng)',
    ]),
    groups: [{ id: 'clcl', label: 'Đơn chất Halogen Cl–Cl', iupac: 'Chlorine', atomIndices: [0, 1], color: '#2B9348' }],
  },
  {
    id: 'mol_hcl',
    title: 'Phân tử Hydrogen chloride (HCl)',
    formula: 'HCl',
    iupac: 'Hydrogen chloride',
    grades: [8, 10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Cộng hóa trị phân cực Hδ⁺–Clδ⁻)',
    desc: 'Cặp electron dùng chung lệch hẳn về phía Cl (Δχ = 3,16 − 2,20 = 0,96); tan rất tốt trong nước tạo dung dịch Hydrochloric acid mạnh.',
    ...makeDiatomic('H', 'Cl', 1.4, 1, [
      'H mang một phần điện tích dương δ⁺',
      'Cl độ âm điện lớn (3,16) mang δ⁻',
    ]),
    groups: [{ id: 'hcl_polar', label: 'Cực dương Hδ⁺ → Cực âm Clδ⁻', iupac: 'Hydrogen chloride', atomIndices: [0, 1], color: '#2B9348' }],
  },
  {
    id: 'mol_h2o',
    title: 'Phân tử Nước (H₂O – Góc 104,5°)',
    formula: 'H₂O',
    iupac: 'Water (Oxidane)',
    grades: [8, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '104,5° (hai cặp electron tự do)',
    desc: 'Nguyên tử O lai hóa sp³ gồm 2 liên kết O–H phân cực mạnh và 2 cặp electron tự do màu vàng ép góc H–O–H từ 109,5° xuống 104,5°.',
    atoms: [
      { el: 'O', pos: [0, 0, 0], note: 'Oxygen trung tâm (χ = 3,44, mang δ⁻)' },
      { el: 'H', pos: scaleVec3D(D3(180 - 52.25), 1.15), note: 'Hydrogen linh động δ⁺ (góc H–O–H = 104,5°)' },
      { el: 'H', pos: scaleVec3D(D3(180 + 52.25), 1.15), note: 'Hydrogen linh động δ⁺ (góc H–O–H = 104,5°)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
    ],
    lp: [
      [0, [0, 0.58, 0.82]],
      [0, [0, 0.58, -0.82]],
    ],
    groups: [
      { id: 'oh_bonds', label: '2 liên kết O–H phân cực (104,5°)', iupac: 'Hydroxyl water', atomIndices: [0, 1, 2], color: '#D93A32' },
    ],
  },
  {
    id: 'mol_co2',
    title: 'Phân tử Carbon dioxide (CO₂ – Thẳng 180°)',
    formula: 'CO₂',
    iupac: 'Carbon dioxide',
    grades: [8, 9, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '180° (Phân tử thẳng, hai liên kết đôi)',
    desc: 'Mỗi liên kết C=O đều phân cực nhưng 2 vectơ độ phân cực ngược chiều triệt tiêu nhau hoàn toàn (góc 180°), nên phân tử CO₂ không phân cực.',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'Carbon trung tâm lai hóa sp (góc 180°)' },
      { el: 'O', pos: [-1.5, 0, 0], note: 'Oxygen thứ nhất (C=O gồm 1σ + 1π)' },
      { el: 'O', pos: [1.5, 0, 0], note: 'Oxygen thứ hai đối xứng 180°' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'double' },
    ],
    groups: [{ id: 'co2_lin', label: 'O=C=O thẳng hàng 180° (2σ + 2π)', iupac: 'Carbon dioxide', atomIndices: [0, 1, 2], color: '#E8743B' }],
  },
  {
    id: 'mol_so2',
    title: 'Phân tử Sulfur dioxide (SO₂ – Góc 119,5°)',
    formula: 'SO₂',
    iupac: 'Sulfur dioxide',
    grades: [8, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '119,5° (một cặp electron tự do trên S)',
    desc: 'Nguyên tử S lai hóa sp² còn 1 cặp electron tự do màu vàng nên phân tử có dạng góc (119,5°), phân cực; vừa có tính khử (S⁺⁴ → S⁺⁶) vừa có tính oxi hóa (S⁺⁴ → S⁰).',
    atoms: [
      { el: 'S', pos: [0, 0, 0], note: 'Sulfur S⁺⁴ lai hóa sp²' },
      { el: 'O', pos: scaleVec3D(D3(180 - 59.75), 1.5), note: 'Oxygen liên kết với S (góc O–S–O = 119,5°)' },
      { el: 'O', pos: scaleVec3D(D3(180 + 59.75), 1.5), note: 'Oxygen liên kết với S (góc O–S–O = 119,5°)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'double' },
    ],
    lp: [[0, [0, 1, 0]]],
    groups: [{ id: 'so2_bent', label: 'Phân tử góc SO₂ (119,5°)', iupac: 'Sulfur dioxide', atomIndices: [0, 1, 2], color: '#E3B21C' }],
  },
  {
    id: 'mol_nh3',
    title: 'Phân tử Ammonia (NH₃ – Chóp tam giác 107°)',
    formula: 'NH₃',
    iupac: 'Ammonia (Azane)',
    grades: [8, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: '107° (một cặp electron tự do)',
    desc: 'Cặp electron tự do màu vàng trên nguyên tử N (sp³) tạo tính base yếu theo Brønsted–Lowry (nhận H⁺ tạo NH₄⁺) và ép góc H–N–H xuống 107°.',
    atoms: [
      { el: 'N', pos: [0, 0, 0], note: 'Nitrogen (χ = 3,04) mang cặp e tự do gây tính base' },
      ...chop3D(107).map((v) => ({ el: 'H', pos: scaleVec3D(v, 1.2), note: 'Hydrogen δ⁺ (góc H–N–H = 107°)' })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
    ],
    lp: [[0, [0, 1, 0]]],
    groups: [{ id: 'nh3_base', label: 'Tâm Base N + 3 liên kết N–H (107°)', iupac: 'Ammonia', atomIndices: [0, 1, 2, 3], color: '#3566DB' }],
  },
  {
    id: 'mol_h2so4',
    title: 'Phân tử Sulfuric acid (H₂SO₄)',
    formula: 'H₂SO₄',
    iupac: 'Sulfuric acid',
    grades: [8, 9, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Bốn O nằm quanh S theo hình tứ diện (~109,5°)',
    desc: 'Nguyên tử S trung tâm có số oxi hóa cực đại +6 liên kết với 2 nguyên tử O(=S) và 2 nhóm –OH theo hình tứ diện; H₂SO₄ đặc có tính oxi hóa mạnh & háo nước.',
    atoms: H2SO4_SCENE.atoms,
    bonds: H2SO4_SCENE.bonds,
    groups: [
      { id: 'so2_grp', label: 'Nhân Sulfonyl O=S=O (S⁺⁶)', iupac: 'Sulfonyl core', atomIndices: [0, 1, 2], color: '#E3B21C' },
      { id: 'acid_oh', label: '2 nhóm Acidic –OH', iupac: 'Acidic hydroxyls', atomIndices: [3, 4, 5, 6], color: '#D93A32' },
    ],
  },
  {
    id: 'mol_hno3',
    title: 'Phân tử Nitric acid (HNO₃)',
    formula: 'HNO₃',
    iupac: 'Nitric acid',
    grades: [8, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'N và ba O cùng nằm trên một mặt phẳng (120°)',
    desc: 'Nguyên tử N (hóa trị IV, số oxi hóa +5) đồng phẳng với ba nguyên tử O (~120°); acid mạnh và có tính oxi hóa mạnh.',
    atoms: HNO3_SCENE.atoms,
    bonds: HNO3_SCENE.bonds,
    groups: [{ id: 'no2_core', label: 'Nhóm N cùng ba O đồng phẳng (~120°)', iupac: 'Nitric acid', atomIndices: [0, 1, 2, 3], color: '#3566DB' }],
  },
  {
    id: 'mol_caco3',
    title: 'Muối Calcium carbonate (CaCO₃ – Đá vôi)',
    formula: 'CaCO₃ (Ca²⁺ + CO₃²⁻)',
    iupac: 'Calcium carbonate',
    grades: [8, 9, 10, 11, 12],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Ca²⁺ tách rời và ion CO₃²⁻ phẳng, góc O–C–O 120°',
    desc: 'Hợp chất chứa đồng thời liên kết ion (giữa cation Ca²⁺ tách rời và anion CO₃²⁻) và liên kết cộng hóa trị (trong ion đa nguyên tử CO₃²⁻ phẳng 120°).',
    atoms: CACO3_SCENE.atoms,
    bonds: CACO3_SCENE.bonds,
    groups: [
      { id: 'co3_ion', label: 'Anion Carbonate CO₃²⁻ phẳng (120°)', iupac: 'Carbonate ion', atomIndices: [1, 2, 3, 4], color: '#E8743B' },
      { id: 'ca_cation', label: 'Cation Calcium Ca²⁺', iupac: 'Calcium(2+)', atomIndices: [0], color: '#7A9440' },
    ],
  },
  {
    id: 'mol_naoh',
    title: 'Base kiềm Sodium hydroxide (NaOH)',
    formula: 'NaOH (Na⁺ + OH⁻)',
    iupac: 'Sodium hydroxide',
    grades: [8, 9, 10, 11, 12],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Na⁺ tách rời hút OH⁻ bằng liên kết ion',
    desc: 'Base mạnh (kiềm) tan hoàn toàn và phân li 100% thành Na⁺ và OH⁻ trong nước; Na⁺ hút OH⁻ bằng liên kết ion, còn trong OH⁻ là liên kết cộng hóa trị phân cực.',
    atoms: NAOH_SCENE.atoms,
    bonds: NAOH_SCENE.bonds,
    groups: [{ id: 'oh_anion', label: 'Anion Hydroxide OH⁻', iupac: 'Hydroxide', atomIndices: [1, 2], color: '#D93A32' }],
  },
  {
    id: 'mol_nacl_lattice',
    title: 'Mạng tinh thể Ion Sodium chloride (NaCl)',
    formula: 'NaCl (tinh thể lập phương)',
    iupac: 'Sodium chloride crystal lattice',
    grades: [8, 10, 12],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Cl⁻ lớn hơn Na⁺, mỗi ion tâm có 6 ion trái dấu bao quanh',
    desc: 'Bán kính ion Cl⁻ (181 pm) lớn hơn Na⁺ (102 pm). Mỗi ion ở giữa mạng tinh thể được bao quanh bởi 6 ion trái dấu gần nhất tạo nhiệt độ nóng chảy cao (801 °C), rắn và giòn.',
    atoms: NACL_LATTICE.atoms,
    bonds: NACL_LATTICE.bonds,
    groups: [{ id: 'nacl_unit', label: 'Ion trung tâm và 6 ion trái dấu (t°nc = 801 °C)', iupac: 'Sodium chloride', atomIndices: [13, 12, 14, 10, 16, 4, 22], color: '#7C5CE0' }],
  },
  {
    id: 'lattice_fe',
    title: 'Mạng tinh thể Kim loại Sắt (Fe) – Lập phương tâm khối',
    formula: 'Fe (Lập phương tâm khối)',
    iupac: 'Iron metallic crystal (BCC)',
    grades: [8, 9, 12],
    category: 'molecule',
    renderKind: 'metallic_lattice',
    metalSymbol: 'Fe',
    bondAngle: 'Lập phương tâm khối',
    desc: 'Ô cơ sở lập phương tâm khối (8 nguyên tử Fe ở 8 đỉnh và 1 nguyên tử ở tâm khối) trong biển electron tự do. Đường nét đứt mảnh màu tím là cạnh ô cơ sở (đường dựng hình, không phải liên kết).',
    atoms: FE_LATTICE.atoms,
    bonds: FE_LATTICE.bonds,
  },
  {
    id: 'lattice_cu',
    title: 'Mạng tinh thể Kim loại Đồng (Cu) – Lập phương tâm mặt',
    formula: 'Cu (Lập phương tâm mặt)',
    iupac: 'Copper metallic crystal (FCC)',
    grades: [8, 9, 12],
    category: 'molecule',
    renderKind: 'metallic_lattice',
    metalSymbol: 'Cu',
    bondAngle: 'Lập phương tâm mặt',
    desc: 'Ô cơ sở lập phương tâm mặt (8 nguyên tử Cu ở 8 đỉnh và 6 nguyên tử ở tâm 6 mặt, mật độ khít 74%) trong biển electron tự do. Đường nét đứt mảnh màu tím là cạnh ô cơ sở (đường dựng hình, không phải liên kết).',
    atoms: CU_LATTICE.atoms,
    bonds: CU_LATTICE.bonds,
  },
  {
    id: 'lattice_al',
    title: 'Mạng tinh thể Kim loại Nhôm (Al) – Lập phương tâm mặt',
    formula: 'Al (Lập phương tâm mặt)',
    iupac: 'Aluminium metallic crystal (FCC)',
    grades: [8, 9, 12],
    category: 'molecule',
    renderKind: 'metallic_lattice',
    metalSymbol: 'Al',
    bondAngle: 'Lập phương tâm mặt',
    desc: 'Ô cơ sở lập phương tâm mặt (8 nguyên tử Al ở 8 đỉnh và 6 nguyên tử ở tâm 6 mặt) trong biển electron tự do. Đường nét đứt mảnh màu tím là cạnh ô cơ sở (đường dựng hình, không phải liên kết).',
    atoms: AL_LATTICE.atoms,
    bonds: AL_LATTICE.bonds,
  },
  {
    id: 'sim_acid_metal_base',
    title: 'Thí nghiệm 3D: Acid tác dụng Kim loại / Base / Muối',
    formula: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    iupac: 'Acid–Base & Metal–Acid Lab Simulation',
    grades: [8, 9, 10, 11, 12],
    category: 'sim_lab',
    renderKind: 'sim_lab_tubes',
    simSubtype: 'acid_base_test',
    bondAngle: 'Ống nghiệm tương tác 3D',
    desc: 'Mô phỏng trực quan phản ứng trong ống nghiệm: bọt khí H₂/CO₂ thoát ra, kết tủa trắng BaSO₄/AgCl/CaCO₃ và đổi màu chỉ thị pH.',
  },
  {
    id: 'sim_redox_8_9',
    title: 'Mô phỏng 3D: Phản ứng Oxi hóa – Khử & Nhường – Nhận e',
    formula: 'Chất khử → Chất oxi hóa + ne⁻',
    iupac: 'Electron Transfer (Redox) Simulation',
    grades: [8, 9, 10, 11, 12],
    category: 'sim_lab',
    renderKind: 'sim_redox_transfer',
    bondAngle: 'Bảo toàn electron: ∑n(e nhường) = ∑n(e nhận)',
    desc: 'Theo dõi trực tiếp các hạt electron dịch chuyển từ chất khử (số oxi hóa tăng) sang chất oxi hóa (số oxi hóa giảm) để thăng bằng phương trình.',
  },
  {
    id: 'sim_hc_combustion',
    title: 'Thí nghiệm Đốt cháy Hydrocarbon (CH₄ · C₂H₄ · C₂H₂)',
    formula: 'CₙHₘ + (n + m/4)O₂ → nCO₂ + (m/2)H₂O',
    iupac: 'Hydrocarbon Combustion Simulation',
    grades: [9, 10, 11],
    category: 'sim_lab',
    renderKind: 'sim_enthalpy',
    simSubtype: 'exo_combustion',
    bondAngle: 'Phản ứng tỏa nhiệt mạnh (ΔᵣH°₂₉₈ < 0)',
    desc: 'Đốt cháy Alkane, Alkene, Alkyne giải phóng CO₂ + H₂O và tỏa lượng nhiệt lớn phục vụ đun nấu, hàn cắt kim loại.',
  },
  {
    id: 'sim_fermentation_ester_9',
    title: 'Thí nghiệm Lên men Ethylic alcohol & Ester hóa Acetic acid',
    formula: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O',
    iupac: 'Fermentation & Esterification Lab',
    grades: [9, 11, 12],
    category: 'sim_lab',
    renderKind: 'sim_lab_tubes',
    simSubtype: 'ester_layer',
    bondAngle: 'Xúc tác H₂SO₄ đặc, đun nóng',
    desc: 'Quan sát lớp chất lỏng Ethyl acetate mùi thơm hoa quả chín tách lớp nổi lên trên mặt dung dịch bão hòa NaCl.',
  },

  // ==================== LỚP 10: AO, LAI HÓA, XEN PHỦ σ/π, LK HYDROGEN, VAN DER WAALS, NHIỆT & ĐỘNG HỌC ====================
  {
    id: 'ao_s',
    title: 'Hình dạng Orbital nguyên tử s (AO s – Cầu đối xứng)',
    formula: 'AO 1s / 2s',
    iupac: 'Spherical s Atomic Orbital',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'atomic_orbital',
    aoType: 's',
    aoColor: '#3B78E7',
    truc: 2.05,
    bondAngle: 'Đối xứng cầu mọi hướng 360°',
    desc: 'AO s có dạng hình cầu màu xanh dương, mật độ xác suất có mặt electron như nhau theo mọi hướng quanh hạt nhân.',
  },
  {
    id: 'ao_px',
    title: 'Hình dạng Orbital pₓ (Hình số 8 nổi dọc trục x)',
    formula: 'AO 2pₓ',
    iupac: 'Dumbbell px Atomic Orbital',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'atomic_orbital',
    aoType: 'px',
    aoColor: '#3B78E7',
    truc: 2.05,
    bondAngle: 'Định hướng dọc trục x',
    desc: 'AO pₓ có dạng hình số 8 nổi dọc trục x với hai thùy ngược dấu (xanh dương và cam) đối xứng qua hạt nhân.',
  },
  {
    id: 'ao_py',
    title: 'Hình dạng Orbital p_y (Hình số 8 nổi dọc trục y)',
    formula: 'AO 2p_y',
    iupac: 'Dumbbell py Atomic Orbital',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'atomic_orbital',
    aoType: 'py',
    aoColor: '#3B78E7',
    truc: 2.05,
    bondAngle: 'Định hướng dọc trục y (⊥ x, z)',
    desc: 'AO p_y có dạng hình số 8 nổi dọc trục y với hai thùy ngược dấu (xanh dương và cam), vuông góc 90° với AO pₓ và AO p_z.',
  },
  {
    id: 'ao_pz',
    title: 'Hình dạng Orbital p_z (Hình số 8 nổi dọc trục z)',
    formula: 'AO 2p_z',
    iupac: 'Dumbbell pz Atomic Orbital',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'atomic_orbital',
    aoType: 'pz',
    aoColor: '#3B78E7',
    truc: 2.05,
    bondAngle: 'Định hướng dọc trục z (⊥ x, y)',
    desc: 'AO p_z có dạng hình số 8 nổi dọc trục z với hai thùy ngược dấu (xanh dương và cam). Bộ ba pₓ, p_y, p_z có cùng mức năng lượng và đôi một vuông góc 90°.',
  },
  {
    id: 'ao_d',
    title: 'Hình dạng Orbital d (AO 3d – Bốn thùy nằm giữa hai trục)',
    formula: 'AO 3d',
    iupac: 'Cloverleaf 3d Atomic Orbital',
    grades: [10, 12],
    category: 'orbital_hyb',
    renderKind: 'atomic_orbital',
    aoType: 'd',
    aoColor: '#3B78E7',
    truc: 2.05,
    bondAngle: '4 thùy xen kẽ giữa hai trục',
    desc: 'Một AO d có bốn thùy xen kẽ hai màu xanh dương và cam nằm giữa hai trục tọa độ – đóng vai trò quan trọng ở các kim loại chuyển tiếp.',
  },
  {
    id: 'hyb_sp_becl2',
    title: 'Lai hóa sp & Hình học Thẳng 180° (BeCl₂)',
    formula: 'BeCl₂ (Lai hóa sp · 180°)',
    iupac: 'sp Hybridization — Linear (Beryllium dichloride)',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp',
    truc: 2.9,
    bondAngle: '180° (Đường thẳng)',
    angleArcSpec: { center: [0, 0, 0], vecA: [-2, 0, 0], vecB: [2, 0, 0], label: '180°', planeType: 'linear' },
    sceneLobes: makeHybridLobes([[1, 0, 0], [-1, 0, 0]], 1.5),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Trộn 1 AO s với 1 AO p tạo 2 AO lai hóa sp màu xanh lá hướng ngược nhau 180° tạo 2 liên kết σ với Cl dọc trục x.',
    atoms: [
      { el: 'Be', pos: [0, 0, 0], note: 'Nguyên tử trung tâm Be lai hóa sp (SN = 2)' },
      { el: 'Cl', pos: [-2, 0, 0], note: 'Cl thứ nhất xen phủ trục tạo liên kết σ (180°)' },
      { el: 'Cl', pos: [2, 0, 0], note: 'Cl thứ hai xen phủ trục tạo liên kết σ (180°)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
    ],
  },
  {
    id: 'hyb_sp_c2h2',
    title: 'Lai hóa sp trong Ethyne / Acetylene (C₂H₂ – 1σ + π₁ + π₂ · 180°)',
    formula: 'H–C≡C–H (Lai hóa sp · 3σ + 2π · 180°)',
    iupac: 'sp Hybridization in Ethyne (Acetylene)',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp',
    hasPi1: true,
    hasPi2: true,
    truc: 2.5,
    bondAngle: '180° (4 nguyên tử thẳng hàng dọc trục x)',
    angleArcSpec: {
      center: HYB_C2H2_SCENE.atoms[1].pos,
      vecA: HYB_C2H2_SCENE.atoms[0].pos,
      vecB: HYB_C2H2_SCENE.atoms[2].pos,
      label: '180°',
      planeType: 'linear',
    },
    sceneClouds: [
      [[[-0.75, 0.8, 0], [0.75, 0.8, 0]], 0.2, 'x'],
      [[[-0.75, -0.8, 0], [0.75, -0.8, 0]], 0.2, 'x'],
      [[[-0.75, 0, 0.8], [0.75, 0, 0.8]], 0.2, 'c'],
      [[[-0.75, 0, -0.8], [0.75, 0, -0.8]], 0.2, 'c'],
    ],
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Liên kết σ dọc trục x (180°). Hai cặp AO p thuần vuông góc tạo hai liên kết π: mây π₁ theo trục y (xanh dương) và mây π₂ theo trục z (cam).',
    atoms: HYB_C2H2_SCENE.atoms,
    bonds: HYB_C2H2_SCENE.bonds,
  },
  {
    id: 'hyb_sp_co2',
    title: 'Lai hóa sp trong Carbon dioxide (CO₂ – O=C=O · 2π vuông góc · 180°)',
    formula: 'O=C=O (Lai hóa sp · 2σ + 2π · 180°)',
    iupac: 'sp Hybridization in Carbon dioxide',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp',
    hasPi1: true,
    hasPi2: true,
    truc: 2.4,
    bondAngle: '180° (Thẳng hàng đối xứng)',
    angleArcSpec: { center: [0, 0, 0], vecA: [-1.5, 0, 0], vecB: [1.5, 0, 0], label: '180°', planeType: 'linear' },
    sceneClouds: [
      [[[0, 0.75, 0], [1.5, 0.75, 0]], 0.2, 'x'],
      [[[0, -0.75, 0], [1.5, -0.75, 0]], 0.2, 'x'],
      [[[0, 0, 0.75], [-1.5, 0, 0.75]], 0.2, 'c'],
      [[[0, 0, -0.75], [-1.5, 0, -0.75]], 0.2, 'c'],
    ],
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'C lai hóa sp tạo 2 liên kết σ thẳng góc 180° dọc trục x. Một liên kết π theo trục y (xanh dương) và một liên kết π theo trục z (cam).',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'Carbon trung tâm lai hóa sp (180°)' },
      { el: 'O', pos: [-1.5, 0, 0], note: 'Oxygen trái (liên kết đôi C=O với mây π cam dọc trục z)' },
      { el: 'O', pos: [1.5, 0, 0], note: 'Oxygen phải (liên kết đôi C=O với mây π xanh dương dọc trục y)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'double' },
    ],
  },
  {
    id: 'hyb_sp2_bf3',
    title: 'Lai hóa sp² & Tam giác phẳng 120° (BF₃)',
    formula: 'BF₃ (Lai hóa sp² · 120°)',
    iupac: 'sp² Hybridization — Trigonal planar (Boron trifluoride)',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp2',
    truc: 2.5,
    bondAngle: '120° (Tam giác đều phẳng)',
    angleArcSpec: {
      center: [0, 0, 0],
      vecA: scaleVec3D(T3_DIRS[0], 1.7),
      vecB: scaleVec3D(T3_DIRS[1], 1.7),
      label: '120°',
      planeType: 'xy',
    },
    sceneLobes: makeHybridLobes(T3_DIRS, 1.4),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Trộn 1 AO s với 2 AO p tạo 3 AO lai hóa sp² màu xanh lá đồng phẳng hướng về 3 đỉnh tam giác đều 120°; còn 1 AO p_z thuần trống vuông góc mặt phẳng.',
    atoms: [
      { el: 'B', pos: [0, 0, 0], note: 'Nguyên tử B trung tâm lai hóa sp² (SN = 3)' },
      ...T3_DIRS.map((v, idx) => ({ el: 'F', pos: scaleVec3D(v, 1.7), note: `Fluorine đỉnh ${idx + 1} (120°)` })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
    ],
  },
  {
    id: 'hyb_sp2_c2h4',
    title: 'Lai hóa sp² trong Ethene / Ethylene (C₂H₄ – Khung 5σ + Mây π₁ · 120°)',
    formula: 'CH₂=CH₂ (Lai hóa sp² · 5σ + 1π · 120°)',
    iupac: 'sp² Hybridization in Ethene (Ethylene)',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp2',
    hasPi1: true,
    truc: 2.4,
    bondAngle: '120° (6 nguyên tử đồng phẳng trong mặt phẳng xz)',
    angleArcSpec: {
      center: HYB_C2H4_SCENE.atoms[0].pos,
      vecA: HYB_C2H4_SCENE.atoms[2].pos,
      vecB: HYB_C2H4_SCENE.atoms[1].pos,
      label: '120°',
      planeType: 'xz',
    },
    sceneClouds: [
      [[[-0.75, 0.85, 0], [0.75, 0.85, 0]], 0.27, 'x'],
      [[[-0.75, -0.85, 0], [0.75, -0.85, 0]], 0.27, 'x'],
    ],
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Khung 5 liên kết σ nằm trong mặt phẳng xz (góc 120°). Mây liên kết π màu xanh dương nằm ở hai phía theo trục y khóa cứng nối đôi C=C.',
    atoms: HYB_C2H4_SCENE.atoms,
    bonds: HYB_C2H4_SCENE.bonds,
  },
  {
    id: 'hyb_sp2_c6h6',
    title: 'Lai hóa sp² & Vòng Mây π Giải Tỏa trong Benzene (C₆H₆ · 120°)',
    formula: 'C₆H₆ (6 C lai hóa sp² · 12σ + Hệ 6e π thơm)',
    iupac: 'sp² Hybridization & Delocalized π System in Benzene',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp2',
    hasPi1: true,
    hasAromaticPi: true,
    truc: 3.3,
    bondAngle: '120° (Lục giác đều phẳng trong mặt phẳng xz)',
    angleArcSpec: {
      center: HYB_C6H6_ATOMS[0].pos,
      vecA: HYB_C6H6_ATOMS[1].pos,
      vecB: HYB_C6H6_ATOMS[5].pos,
      label: '120°',
      planeType: 'xz',
    },
    sceneClouds: [0.7, -0.7].map((y) => [
      HYB_C6H6_RING.map((p) => [Number((p[0] * 1.35).toFixed(4)), y, Number((p[1] * 1.35).toFixed(4))]),
      0.2,
      'x',
      true,
    ]),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Vòng 6 nguyên tử C lai hóa sp² nằm trong mặt phẳng xz (góc 120°), mây liên kết π chung màu xanh dương nằm ở hai phía theo trục y.',
    atoms: HYB_C6H6_ATOMS,
    bonds: HYB_C6H6_BONDS,
  },
  {
    id: 'hyb_sp2_so2',
    title: 'Lai hóa sp² có 1 Cặp e Tự Do trong SO₂ (Góc 119,5°)',
    formula: 'SO₂ (Lai hóa sp² · 2 nhánh + 1 cặp e tự do)',
    iupac: 'sp² Bent Geometry in Sulfur dioxide',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp2',
    hasPi1: true,
    hasLonePairs: true,
    truc: 2.3,
    lonePairDirs: [[0, 1, 0]],
    bondAngle: '119,5° (Dạng góc do 1 cặp e tự do ép góc)',
    angleArcSpec: {
      center: [0, 0, 0],
      vecA: scaleVec3D(D3(180 - 59.75), 1.5),
      vecB: scaleVec3D(D3(180 + 59.75), 1.5),
      label: '119,5°',
      planeType: 'xy',
    },
    sceneLobes: makeHybridLobes([D3(180 - 59.75), D3(180 + 59.75)], 1.25),
    sceneClouds: [
      [[[0, 0, 0.72], [scaleVec3D(D3(180 - 59.75), 1.5)[0], scaleVec3D(D3(180 - 59.75), 1.5)[1], 0.72]], 0.18, 'x'],
      [[[0, 0, -0.72], [scaleVec3D(D3(180 - 59.75), 1.5)[0], scaleVec3D(D3(180 - 59.75), 1.5)[1], -0.72]], 0.18, 'x'],
    ],
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Nguyên tử S lai hóa sp² (SN = 3): 2 AO sp² màu xanh lá liên kết với 2 nguyên tử O, còn 1 AO sp² chứa cặp electron tự do màu vàng đẩy ép góc O–S–O xuống 119,5°.',
    atoms: [
      { el: 'S', pos: [0, 0, 0], note: 'Sulfur trung tâm lai hóa sp² (SN = 3)' },
      { el: 'O', pos: scaleVec3D(D3(180 - 59.75), 1.5), note: 'Oxygen thứ nhất (góc O–S–O = 119,5°)' },
      { el: 'O', pos: scaleVec3D(D3(180 + 59.75), 1.5), note: 'Oxygen thứ hai (góc O–S–O = 119,5°)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'double' },
    ],
  },
  {
    id: 'hyb_sp3_ch4',
    title: 'Lai hóa sp³ & Tứ diện đều 109,5° (Methane CH₄)',
    formula: 'CH₄ (Lai hóa sp³ · 4σ · 0 cặp e tự do · 109,5°)',
    iupac: 'sp³ Hybridization — Tetrahedral (Methane)',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp3',
    defaultShowAxes: false,
    bondAngle: '109,5° (Tứ diện đều)',
    angleArcSpec: {
      center: [0, 0, 0],
      vecA: scaleVec3D(T4_DIRS[0], 1.45),
      vecB: scaleVec3D(T4_DIRS[1], 1.45),
      label: '109,5°',
      planeType: 'tetra',
    },
    sceneLobes: makeHybridLobes(T4_DIRS, 1.3),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Trộn 1 AO 2s với cả 3 AO 2p tạo 4 AO lai hóa sp³ màu xanh lá hướng về 4 đỉnh tứ diện đều với góc chuẩn 109,5° (không còn AO p thuần).',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'Carbon lai hóa sp³ tại tâm tứ diện (SN = 4)' },
      ...T4_DIRS.map((v, idx) => ({ el: 'H', pos: scaleVec3D(v, 1.45), note: `Đỉnh tứ diện ${idx + 1} (109,5°)` })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
    ],
  },
  {
    id: 'hyb_sp3_nh3',
    title: 'Lai hóa sp³ trong Ammonia (NH₃ – Chóp tam giác 107° · 1 cặp e tự do)',
    formula: 'NH₃ (Lai hóa sp³ · 3σ + 1 cặp e tự do · 107°)',
    iupac: 'sp³ Trigonal Pyramidal in Ammonia',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp3',
    defaultShowAxes: false,
    hasLonePairs: true,
    lonePairDirs: [[0, 1, 0]],
    bondAngle: '107° (Chóp tam giác)',
    angleArcSpec: {
      center: [0, 0, 0],
      vecA: scaleVec3D(chop3D(107)[0], 1.3),
      vecB: scaleVec3D(chop3D(107)[1], 1.3),
      label: '107°',
      planeType: 'tetra',
    },
    sceneLobes: makeHybridLobes(chop3D(107), 1.15),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Nitrogen lai hóa sp³ (SN = 4): 3 AO sp³ màu xanh lá tạo 3 liên kết σ với H, 1 AO sp³ đỉnh trên chứa cặp electron tự do màu vàng ép góc H–N–H xuống 107°.',
    atoms: [
      { el: 'N', pos: [0, 0, 0], note: 'Nitrogen lai hóa sp³ (3 liên kết σ + 1 cặp e tự do)' },
      ...chop3D(107).map((v) => ({ el: 'H', pos: scaleVec3D(v, 1.3), note: 'H đáy chóp tam giác (góc H–N–H = 107°)' })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
    ],
  },
  {
    id: 'hyb_sp3_h2o',
    title: 'Lai hóa sp³ trong Nước (H₂O – Góc 104,5° · 2 cặp e tự do)',
    formula: 'H₂O (Lai hóa sp³ · 2σ + 2 cặp e tự do · 104,5°)',
    iupac: 'sp³ Bent Geometry in Water',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'hybridization',
    isHybridStage: true,
    hybType: 'sp3',
    defaultShowAxes: false,
    hasLonePairs: true,
    lonePairDirs: [
      [0, 0.58, 0.82],
      [0, 0.58, -0.82],
    ],
    bondAngle: '104,5° (Dạng góc / Chữ V)',
    angleArcSpec: {
      center: [0, 0, 0],
      vecA: scaleVec3D(D3(180 - 52.25), 1.25),
      vecB: scaleVec3D(D3(180 + 52.25), 1.25),
      label: '104,5°',
      planeType: 'tetra',
    },
    sceneLobes: makeHybridLobes([D3(180 - 52.25), D3(180 + 52.25)], 1.12),
    sliderLabel: 'Quá trình lai hóa: 0% AO thuần → 50% Đang tổ hợp → 100% Lai hóa hoàn chỉnh',
    desc: 'Oxygen lai hóa sp³ (SN = 4): 2 AO sp³ màu xanh lá tạo liên kết σ với 2 H, còn 2 AO sp³ chứa 2 cặp electron tự do màu vàng đẩy mạnh nhau ép góc H–O–H xuống 104,5°.',
    atoms: [
      { el: 'O', pos: [0, 0, 0], note: 'Oxygen lai hóa sp³ (2 liên kết σ + 2 cặp e tự do)' },
      { el: 'H', pos: scaleVec3D(D3(180 - 52.25), 1.25), note: 'H thứ nhất (góc H–O–H = 104,5°)' },
      { el: 'H', pos: scaleVec3D(D3(180 + 52.25), 1.25), note: 'H thứ hai (góc H–O–H = 104,5°)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
    ],
  },
  {
    id: 'ovl_ss_h2',
    title: 'Xen phủ trục s – s tạo liên kết σ (H₂)',
    formula: 'H(1s) + H(1s) → H–H (σ)',
    iupac: 'Axial s–s Orbital Overlap',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'orbital_overlap',
    overlapKind: 'ss',
    truc: 1.9,
    bondAngle: 'Đối xứng trục nối 2 hạt nhân dọc trục x',
    sliderLabel: 'Đưa 2 nguyên tử H lại gần nhau tạo xen phủ σ (0% → 100%)',
    desc: 'Hai AO 1s hình cầu xen phủ dọc trục x nối hai hạt nhân, vùng xen phủ cực đại nằm giữa hai tâm tạo liên kết đơn σ bền vững.',
  },
  {
    id: 'ovl_sp_hcl',
    title: 'Xen phủ trục s – p tạo liên kết σ (HF / HCl / HBr)',
    formula: 'H(1s) + Cl(3pₓ) → H–Cl (σ)',
    iupac: 'Axial s–p Orbital Overlap',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'orbital_overlap',
    overlapKind: 'sp',
    truc: 2.2,
    bondAngle: 'Xen phủ trục s – pₓ dọc trục x',
    sliderLabel: 'Đưa AO 1s (H) và AO 3pₓ (Cl) lại gần (0% → 100%)',
    desc: 'AO 1s hình cầu của H xen phủ dọc trục x với AO 3pₓ hình số 8 nổi của Cl tạo 1 liên kết cộng hóa trị σ phân cực.',
  },
  {
    id: 'ovl_pp_cl2',
    title: 'Xen phủ trục p – p tạo liên kết σ (F₂ / Cl₂ / Br₂)',
    formula: 'Cl(3pₓ) + Cl(3pₓ) → Cl–Cl (σ)',
    iupac: 'Axial p–p Orbital Overlap',
    grades: [10],
    category: 'orbital_hyb',
    renderKind: 'orbital_overlap',
    overlapKind: 'pp',
    truc: 2.5,
    bondAngle: 'Xen phủ trục pₓ – pₓ dọc trục x',
    sliderLabel: 'Đưa 2 AO 3pₓ dọc trục x lại gần (0% → 100%)',
    desc: 'Hai AO 3pₓ hướng dọc theo trục x nối hai hạt nhân tiến lại xen phủ đầu-đầu tạo 1 liên kết σ bền hơn xen phủ bên.',
  },
  {
    id: 'ovl_double_c2h4',
    title: 'Xen phủ 1σ + 1π tạo Liên kết Đôi C=C (Ethylene C₂H₄)',
    formula: 'C₂H₄ (1σ trục + 1π bên)',
    iupac: 'Sigma + Pi Overlap in Ethene (C=C)',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'orbital_overlap',
    overlapKind: 'double',
    truc: 2.0,
    bondAngle: 'Phẳng 120° · Hai AO p_y song song xen phủ bên',
    sliderLabel: 'Tiến lại tạo liên kết σ trục và mây π trên – dưới (0% → 100%)',
    desc: 'Hai nguyên tử C xen phủ trục tạo 1 liên kết σ dọc trục x; đồng thời hai AO p_y song song xen phủ bên ở cả hai phía theo trục y tạo 1 liên kết π.',
  },
  {
    id: 'ovl_triple_n2_c2h2',
    title: 'Xen phủ 1σ + 2π tạo Liên kết Ba (N₂ / Acetylene C₂H₂)',
    formula: 'N≡N / H–C≡C–H (1σ + 2π)',
    iupac: 'Triple Bond Overlap (1σ + 2π)',
    grades: [10, 11],
    category: 'orbital_hyb',
    renderKind: 'orbital_overlap',
    overlapKind: 'triple',
    truc: 1.9,
    bondAngle: 'Thẳng hàng 180° (1σ dọc x + π₁ theo y + π₂ theo z)',
    sliderLabel: 'Tiến lại tạo 1 liên kết σ trục và 2 mặt phẳng π vuông góc (0% → 100%)',
    desc: 'Liên kết σ nằm dọc trục x, còn hai cặp AO p vuông góc (p_y–p_y màu xanh dương và p_z–p_z màu cam) xen phủ bên tạo 2 liên kết π.',
  },
  {
    id: 'bond_dative_nh4',
    title: 'Liên kết Cho – Nhận trong Ion Ammonium (NH₄⁺)',
    formula: 'NH₃ + H⁺ → [NH₄]⁺',
    iupac: 'Ammonium ion (Coordinate covalent bond)',
    grades: [10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    chargeLabel: '+',
    bondAngle: '109,5° (4 liên kết N–H tương đương)',
    desc: 'Nguyên tử N dùng cặp electron tự do liên kết với ion H⁺ (có AO 1s trống) bằng liên kết cho – nhận; sau khi hình thành, cả 4 liên kết N–H hoàn toàn tương đương nhau (109,5°).',
    atoms: [
      { el: 'N', pos: [0, 0, 0], note: 'Nitrogen trung tâm tạo 4 liên kết N–H tương đương' },
      ...T4_DIRS.map((v, idx) => ({
        el: 'H',
        pos: scaleVec3D(v, 1.2),
        note: idx === 0 ? 'Liên kết N–H (tạo thành từ liên kết cho–nhận, góc 109,5°)' : 'Liên kết cộng hóa trị N–H (109,5°)',
      })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
    ],
    groups: [{ id: 'dative_nh', label: 'Bốn liên kết N–H tương đương (109,5°)', iupac: 'Ammonium ion', atomIndices: [0, 1, 2, 3, 4], color: '#3566DB' }],
  },
  {
    id: 'bond_dative_h3o',
    title: 'Liên kết Cho – Nhận trong Ion Hydronium (H₃O⁺)',
    formula: 'H₂O + H⁺ → [H₃O]⁺',
    iupac: 'Hydronium ion (Oxonium)',
    grades: [10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    chargeLabel: '+',
    bondAngle: 'Chóp tam giác (~113° + 1 cặp e tự do)',
    desc: 'Nguyên tử O trong H₂O dùng 1 cặp electron tự do tạo liên kết cho – nhận với proton H⁺ trong dung dịch acid, vẫn còn lại 1 cặp electron tự do màu vàng trên O.',
    atoms: [
      { el: 'O', pos: [0, 0, 0], note: 'Oxygen còn 1 cặp electron tự do trên đỉnh chóp' },
      ...chop3D(113).map((v) => ({ el: 'H', pos: scaleVec3D(v, 1.15), note: 'Nguyên tử H trong ion H₃O⁺ (góc H–O–H = 113°)' })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
    ],
    lp: [[0, [0, 1, 0]]],
  },
  {
    id: 'hbond_h2o_network',
    title: 'Mạng lưới Liên kết Hydrogen (···) giữa các phân tử H₂O',
    formula: 'O–Hδ⁺ ··· :Oδ⁻ (H₂O lỏng & nước đá)',
    iupac: 'Intermolecular Hydrogen Bonding in Water',
    grades: [10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Mỗi H₂O nối 4 phân tử xung quanh · góc H–O–H 104,5°',
    desc: 'Phân tử nước ở giữa có 4 liên kết hydrogen (nét đứt đỏ, đánh số 1 đến 4) hướng ra bốn đỉnh tứ diện. Nét tím nét đứt chỉ là đường dựng hình tứ diện, không phải liên kết.',
    defaultCamera: { rotX: 0.4, rotY: 2.75, rotZ: 0, zoom: 1.2 },
    atoms: HBOND_H2O_SCENE.atoms,
    bonds: HBOND_H2O_SCENE.bonds,
    groups: [
      { id: 'hb_bridge', label: 'Phân tử nước trung tâm & 4 liên kết Hydrogen O–H···O', iupac: 'Hydrogen bond', atomIndices: [0, 1, 2, 3, 6], color: '#D61F1F' },
    ],
  },
  {
    id: 'hbond_ethanol_water',
    title: 'Liên kết Hydrogen giữa Ethanol (C₂H₅OH) và Nước (H₂O)',
    formula: 'C₂H₅O–H ··· OH₂ (Tan vô hạn)',
    iupac: 'Ethanol–Water Hydrogen Bonding',
    grades: [9, 10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'O–H···O thẳng hàng · C–O–H ~108,5° · H–O–H 104,5°',
    desc: 'H của nhóm –OH trong ethanol tạo liên kết hydrogen (nét đứt đỏ) với O của phân tử nước giúp ethanol tan vô hạn trong nước và có t°s = 78,3 °C.',
    atoms: HBOND_ETHANOL_WATER_SCENE.atoms,
    bonds: HBOND_ETHANOL_WATER_SCENE.bonds,
    groups: [
      { id: 'etoh_hb', label: 'Cầu nối Hydrogen –O–H···O', iupac: 'Hydrogen bridge', atomIndices: [2, 8, 9], color: '#D61F1F' },
    ],
  },
  {
    id: 'vdw_hcl',
    title: 'Lực van der Waals giữa hai phân tử HCl',
    formula: 'Hδ⁺–Clδ⁻ ··· Hδ⁺–Clδ⁻',
    iupac: 'Dipole–Dipole van der Waals Interaction (HCl)',
    grades: [10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Đầu Cl (δ−) hút đầu H (δ+) của phân tử kia',
    desc: 'Giữa các phân tử HCl phân cực có lực hút tĩnh điện van der Waals (nét đứt xanh dương mảnh) giữa đầu mang điện âm (Cl, δ−) của phân tử này và đầu mang điện dương (H, δ+) của phân tử kế bên.',
    atoms: VDW_HCL_SCENE.atoms,
    bonds: VDW_HCL_SCENE.bonds,
    groups: [
      { id: 'vdw_dip', label: 'Tương tác lưỡng cực Cl(δ−)···H(δ+)', iupac: 'van der Waals interaction', atomIndices: [1, 2], color: '#1D4ED8' },
    ],
  },
  {
    id: 'vdw_pentane',
    title: 'Tương tác van der Waals: Pentane mạch thẳng (C₅H₁₂)',
    formula: 'CH₃–(CH₂)₃–CH₃ (sôi ở 36 °C)',
    iupac: 'Pentane van der Waals Surface Contact',
    grades: [10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Mạch thẳng · diện tích tiếp xúc lớn',
    desc: 'Hai phân tử pentane mạch thẳng xếp song song gần nhau tạo diện tích tiếp xúc lớn, lực van der Waals mạnh hơn nên nhiệt độ sôi cao hơn (36 °C).',
    atoms: VDW_PENTANE_SCENE.atoms,
    bonds: VDW_PENTANE_SCENE.bonds,
    sceneClouds: VDW_PENTANE_SCENE.sceneClouds,
  },
  {
    id: 'vdw_neopentane',
    title: 'Tương tác van der Waals: Neopentane dạng cầu (C₅H₁₂)',
    formula: 'C(CH₃)₄ (sôi ở 9,5 °C)',
    iupac: 'Neopentane (2,2-Dimethylpropane) van der Waals Contact',
    grades: [10, 11],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Dạng gần như cầu · diện tích tiếp xúc nhỏ',
    desc: 'Cùng công thức C₅H₁₂ nhưng neopentane phân nhánh gọn như hình cầu nên diện tích tiếp xúc giữa hai phân tử nhỏ, lực van der Waals yếu hơn và sôi ở 9,5 °C.',
    atoms: VDW_NEOPENTANE_SCENE.atoms,
    bonds: VDW_NEOPENTANE_SCENE.bonds,
    sceneLobes: VDW_NEOPENTANE_SCENE.sceneLobes,
  },
  {
    id: 'sim_enthalpy_exo',
    title: 'Giản đồ năng lượng phản ứng',
    formula: 'ΔᵣH°₂₉₈ = ∑ΔfH°₂₉₈(sp) − ∑ΔfH°₂₉₈(cđ)',
    iupac: 'Standard Reaction Enthalpy Profile',
    grades: [10],
    category: 'sim_lab',
    renderKind: 'sim_enthalpy',
    simSubtype: 'adjustable',
    bondAngle: 'Chuẩn đkc: 25 °C (298 K), 1 bar',
    sliderLabel: 'Chuyển đổi mức năng lượng Sản phẩm (Tỏa nhiệt ↔ Thu nhiệt)',
    desc: 'So sánh trực quan năng lượng chất đầu và sản phẩm, hàng rào năng lượng hoạt hóa E_a và cách tính ΔᵣH°₂₉₈ theo nhiệt tạo thành chuẩn hoặc năng lượng liên kết E_b.',
  },
  {
    id: 'sim_kinetics_collision',
    title: 'Va chạm & Tốc độ phản ứng',
    formula: 'v = k · C_Aᵃ · C_Bᵇ (T, C, P, Diện tích bề mặt, Xúc tác)',
    iupac: 'Effective Collision & Reaction Rate Simulation',
    grades: [10],
    category: 'sim_lab',
    renderKind: 'sim_kinetics',
    bondAngle: 'Hệ số nhiệt độ Van’t Hoff γ = 2 – 4',
    sliderLabel: 'Tăng Nhiệt độ / Nồng độ & Xúc tác (giảm E_a)',
    desc: 'Quan sát các phân tử chuyển động 3D và phát sáng khi va chạm đúng hướng với động năng vượt ngưỡng năng lượng hoạt hóa E_a.',
  },

  // ==================== LỚP 11: CÂN BẰNG LE CHATELIER & PHÂN TỬ HỮU CƠ 3D CHUẨN CPK ====================
  {
    id: 'sim_lechatelier_no2',
    title: 'Mô phỏng Cân bằng Le Chatelier: 2NO₂ (nâu đỏ) ⇌ N₂O₄ (không màu)',
    formula: '2NO₂(g, nâu đỏ) ⇌ N₂O₄(g, không màu) · ΔᵣH°₂₉₈ = −58 kJ',
    iupac: 'Le Chatelier Equilibrium: NO₂ / N₂O₄',
    grades: [11],
    category: 'sim_lab',
    renderKind: 'sim_lechatelier',
    eqSubtype: 'no2_n2o4',
    bondAngle: 'Bình phản ứng đổi màu tức thì theo T và P',
    sliderLabel: 'Nhiệt độ bình phản ứng (Ngâm nước đá 0 °C ↔ Nước sôi 100 °C)',
    secondSliderLabel: 'Áp suất hệ khí (Giãn piston ↔ Nén piston tăng P)',
    desc: 'Chiều thuận tỏa nhiệt và giảm số mol khí (2 mol → 1 mol): hạ nhiệt độ (ngâm đá) hoặc tăng áp suất làm màu nâu đỏ nhạt dần (chuyển dịch chiều thuận tạo N₂O₄).',
  },
  {
    id: 'sim_lechatelier_nh3',
    title: 'Mô phỏng Tổng hợp Ammonia (Haber–Bosch): N₂ + 3H₂ ⇌ 2NH₃',
    formula: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g) · ΔᵣH°₂₉₈ = −91,8 kJ',
    iupac: 'Haber–Bosch Ammonia Equilibrium',
    grades: [11],
    category: 'sim_lab',
    renderKind: 'sim_lechatelier',
    eqSubtype: 'nh3_synthesis',
    bondAngle: 'Áp suất cao ~200 bar, 450 °C, xúc tác Fe',
    sliderLabel: 'Nhiệt độ lò phản ứng',
    secondSliderLabel: 'Áp suất nén khí (Tăng P chuyển dịch chiều giảm số mol khí 4 → 2)',
    desc: 'Tăng áp suất làm cân bằng chuyển dịch mạnh theo chiều thuận (4 mol khí → 2 mol khí); xúc tác bột Fe giúp nhanh đạt cân bằng nhưng không làm dịch chuyển cân bằng.',
  },
  {
    id: 'org_methane',
    title: 'Methane (CH₄ – Alkane C₁ · Tứ diện 109,5°)',
    formula: 'CH₄',
    iupac: 'Methane',
    grades: [9, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '109,5° (Tứ diện đều, C lai hóa sp³)',
    desc: 'Thành phần chính của khí thiên nhiên và khí mỏ dầu; 4 liên kết đơn C–H (σ) bền vững tham gia phản ứng thế halogen (Cl₂/ánh sáng) và đốt cháy tỏa nhiều nhiệt.',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'C1 (sp³) – Mạch chính Methane' },
      ...T4_DIRS.map((v) => ({ el: 'H', pos: scaleVec3D(v, 1.25), note: 'H liên kết đơn σ (109,5°)' })),
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
    ],
    groups: [{ id: 'alkane_ch4', label: 'Khung tứ diện sp³ Methane', iupac: 'Methane', atomIndices: [0, 1, 2, 3, 4], color: '#3B78E7' }],
  },
  {
    id: 'org_ethane',
    title: 'Ethane (CH₃–CH₃ – Alkane C₂ · Cấu dạng xen kẽ)',
    formula: 'C₂H₆',
    iupac: 'Ethane',
    grades: [9, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '109,5° (Quay tự do quanh trục C–C)',
    desc: 'Hai nguyên tử C lai hóa sp³ nối với nhau bằng liên kết đơn σ cho phép hai nhóm –CH₃ quay tương đối tự do quanh trục C–C.',
    atoms: [
      { el: 'C', pos: [-0.76, 0, 0], note: 'C1 (sp³)' },
      { el: 'C', pos: [0.76, 0, 0], note: 'C2 (sp³)' },
      { el: 'H', pos: [-1.18, 1.0, 0], note: 'H trên C1' },
      { el: 'H', pos: [-1.18, -0.5, 0.87], note: 'H trên C1' },
      { el: 'H', pos: [-1.18, -0.5, -0.87], note: 'H trên C1' },
      { el: 'H', pos: [1.18, -1.0, 0], note: 'H trên C2 (cấu dạng xen kẽ bền nhất)' },
      { el: 'H', pos: [1.18, 0.5, 0.87], note: 'H trên C2' },
      { el: 'H', pos: [1.18, 0.5, -0.87], note: 'H trên C2' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' }, { a: 0, b: 3, order: 'single' }, { a: 0, b: 4, order: 'single' },
      { a: 1, b: 5, order: 'single' }, { a: 1, b: 6, order: 'single' }, { a: 1, b: 7, order: 'single' },
    ],
    groups: [{ id: 'cc_chain', label: 'Mạch chính 2C (Ethane)', iupac: 'Ethane', atomIndices: [0, 1], color: '#10B981' }],
  },
  {
    id: 'org_propane',
    title: 'Propane (CH₃–CH₂–CH₃ – Khí LPG)',
    formula: 'C₃H₈',
    iupac: 'Propane',
    grades: [9, 10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Mạch carbon gấp khúc, góc C–C–C khoảng 109,5°',
    desc: 'Mạch carbon không thẳng hàng như viết trên giấy mà gấp khúc zig-zag không gian với góc ~109,5°; hỗn hợp Propane – Butane được nén làm khí gas LPG.',
    atoms: ORG_PROPANE_SCENE.atoms,
    bonds: ORG_PROPANE_SCENE.bonds,
    groups: [{ id: 'prop_chain', label: 'Mạch chính zig-zag 3C (Propane)', iupac: 'Propane', atomIndices: [0, 1, 2], color: '#0B8F63' }],
  },
  {
    id: 'org_isobutane',
    title: '2-Methylpropane (Isobutane – C₄H₁₀ mạch nhánh)',
    formula: 'CH₃–CH(CH₃)–CH₃',
    iupac: '2-Methylpropane (Isobutane)',
    grades: [9, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '109,5° quanh C bậc III trung tâm',
    desc: 'Đồng phân mạch nhánh của C₄H₁₀: mạch chính gồm 3 nguyên tử C (propane) mang 1 nhánh methyl (–CH₃) tại C2 và 1 nguyên tử H bậc III ưu tiên thế Bromine.',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'C2 trung tâm bậc III' },
      { el: 'C', pos: [-1.38, -0.52, 0], note: 'C1 thuộc mạch chính' },
      { el: 'C', pos: [1.38, -0.52, 0], note: 'C3 thuộc mạch chính' },
      { el: 'C', pos: [0, 1.25, 0.78], note: 'Nhánh 2-methyl (–CH₃)' },
      { el: 'H', pos: [0, 0.35, -1.04], note: 'Nguyên tử H bậc III (thế Br₂ tạo sản phẩm chính)' },
      { el: 'H', pos: [-2.05, 0.25, 0], note: 'H' },
      { el: 'H', pos: [2.05, 0.25, 0], note: 'H' },
      { el: 'H', pos: [0, 2.1, 0.15], note: 'H nhánh methyl' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
      { a: 1, b: 5, order: 'single' },
      { a: 2, b: 6, order: 'single' },
      { a: 3, b: 7, order: 'single' },
    ],
    groups: [
      { id: 'main_3c', label: 'Mạch chính 3C (Propane)', iupac: 'Propane chain', atomIndices: [1, 0, 2], color: '#10B981' },
      { id: 'me_branch', label: 'Nhánh 2-methyl (–CH₃)', iupac: '2-Methyl substituent', atomIndices: [3, 7], color: '#F59E0B' },
    ],
  },
  {
    id: 'org_ethene',
    title: 'Ethene / Ethylene (CH₂=CH₂ – Phẳng 120°)',
    formula: 'C₂H₄',
    iupac: 'Ethene (Ethylene)',
    grades: [9, 10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '120° (Sáu nguyên tử cùng một mặt phẳng)',
    desc: 'Liên kết đôi C=C gồm 1σ bền + 1π kém bền dễ đứt trong phản ứng cộng Br₂ (mất màu nước bromine), H₂, HX và trùng hợp tạo nhựa PE.',
    atoms: ORG_ETHENE_SCENE.atoms,
    bonds: ORG_ETHENE_SCENE.bonds,
    groups: [{ id: 'cc_double', label: 'Nhóm chức Alkene C=C (1σ + 1π)', iupac: 'Ethene double bond', atomIndices: [0, 1], color: '#E8743B' }],
  },
  {
    id: 'org_cis_but2ene',
    title: 'Đồng phân Hình học cis-But-2-ene (Cùng phía C=C)',
    formula: 'cis-CH₃–CH=CH–CH₃',
    iupac: '(Z)-But-2-ene (cis-But-2-ene)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Hai nhóm –CH₃ nằm cùng một phía mặt phẳng π',
    desc: 'Do liên kết π cản trở sự quay quanh trục C=C và mỗi C nối đôi đính 2 nhóm khác nhau (–H ≠ –CH₃), tạo đồng phân hình học cis (2 mạch chính cùng phía, t°s = 3,7 °C).',
    atoms: [
      { el: 'C', pos: [-0.67, -0.2, 0], note: 'C2 nối đôi (sp²)' },
      { el: 'C', pos: [0.67, -0.2, 0], note: 'C3 nối đôi (sp²)' },
      { el: 'C', pos: [-1.45, 0.98, 0], note: 'C1 nhóm –CH₃ (cùng phía trên)' },
      { el: 'C', pos: [1.45, 0.98, 0], note: 'C4 nhóm –CH₃ (cùng phía trên → cis)' },
      { el: 'H', pos: [-1.18, -1.12, 0], note: 'H cùng phía dưới' },
      { el: 'H', pos: [1.18, -1.12, 0], note: 'H cùng phía dưới' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'single' },
      { a: 1, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
      { a: 1, b: 5, order: 'single' },
    ],
    groups: [
      { id: 'cis_me', label: '2 nhóm –CH₃ cùng phía (cis-)', iupac: 'cis-But-2-ene', atomIndices: [2, 0, 1, 3], color: '#F59E0B' },
    ],
  },
  {
    id: 'org_trans_but2ene',
    title: 'Đồng phân Hình học trans-But-2-ene (Khác phía C=C)',
    formula: 'trans-CH₃–CH=CH–CH₃',
    iupac: '(E)-But-2-ene (trans-But-2-ene)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Hai nhóm –CH₃ nằm khác phía mặt phẳng π',
    desc: 'Hai nhóm –CH₃ lớn nằm đối diện khác phía qua nối đôi C=C giúp giảm lực đẩy không gian nên bền hơn và đối xứng hơn đồng phân cis (t°nc cao hơn).',
    atoms: [
      { el: 'C', pos: [-0.67, 0, 0], note: 'C2 nối đôi (sp²)' },
      { el: 'C', pos: [0.67, 0, 0], note: 'C3 nối đôi (sp²)' },
      { el: 'C', pos: [-1.42, 1.05, 0], note: 'C1 nhóm –CH₃ (phía trên)' },
      { el: 'C', pos: [1.42, -1.05, 0], note: 'C4 nhóm –CH₃ (phía dưới → trans)' },
      { el: 'H', pos: [-1.2, -0.95, 0], note: 'H phía dưới' },
      { el: 'H', pos: [1.2, 0.95, 0], note: 'H phía trên' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'single' },
      { a: 1, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' },
      { a: 1, b: 5, order: 'single' },
    ],
    groups: [
      { id: 'trans_me', label: '2 nhóm –CH₃ khác phía (trans-)', iupac: 'trans-But-2-ene', atomIndices: [2, 0, 1, 3], color: '#10B981' },
    ],
  },
  {
    id: 'org_ethyne',
    title: 'Ethyne / Acetylene (HC≡CH – Thẳng 180°)',
    formula: 'C₂H₂',
    iupac: 'Ethyne (Acetylene)',
    grades: [9, 10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '180° (C lai hóa sp · 4 nguyên tử thẳng hàng)',
    desc: 'Alk-1-yne đơn giản nhất có liên kết ba C≡C (1σ + 2π) và nguyên tử H linh động đính trực tiếp vào C(sp), tạo kết tủa vàng nhạt Ag–C≡C–Ag với thuốc thử Tollens.',
    atoms: ORG_ETHYNE_SCENE.atoms,
    bonds: ORG_ETHYNE_SCENE.bonds,
    groups: [{ id: 'cc_triple', label: 'Liên kết ba C≡C (1σ + 2π · 180°)', iupac: 'Ethyne triple bond', atomIndices: [1, 2], color: '#3B78E7' }],
  },
  {
    id: 'org_benzene',
    title: 'Benzene (C₆H₆ – Lục giác đều & Vòng mây π giải tỏa)',
    formula: 'C₆H₆',
    iupac: 'Benzene',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    hasAromaticRing: true,
    bondAngle: '120° phẳng đều (6 C lai hóa sp²)',
    desc: '6 AO p của 6 nguyên tử C xen phủ bên đồng nhất tạo hệ liên hợp thơm (vòng π giải tỏa bền vững): dễ thế (Br₂/FeBr₃, HNO₃/H₂SO₄ đặc), khó cộng, bền với KMnO₄.',
    atoms: [
      ...BENZ_CORE.atoms,
      ...Array.from({ length: 6 }, (_, i) => {
        const ang = (i * Math.PI) / 3;
        return { el: 'H', pos: [Math.cos(ang) * 2.12, Math.sin(ang) * 2.12, 0], note: `H${i + 1} đồng phẳng với vòng thơm` };
      }),
    ],
    bonds: [
      ...BENZ_CORE.bonds,
      ...Array.from({ length: 6 }, (_, i) => ({ a: i, b: i + 6, order: 'single' })),
    ],
    groups: [{ id: 'arom_ring', label: 'Vòng thơm Benzene (hệ 6e π giải tỏa)', iupac: 'Benzene ring', atomIndices: [0, 1, 2, 3, 4, 5], color: '#8B5CF6' }],
  },
  {
    id: 'org_toluene',
    title: 'Toluene / Methylbenzene (C₆H₅–CH₃)',
    formula: 'C₆H₅CH₃',
    iupac: 'Methylbenzene (Toluene)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    hasAromaticRing: true,
    bondAngle: 'Vòng 120° + Nhánh –CH₃ tứ diện 109,5°',
    desc: 'Nhóm –CH₃ định hướng thế vào vị trí ortho/para dễ hơn Benzene và bị oxi hóa bởi dung dịch KMnO₄ đun nóng tạo Potassium benzoate (C₆H₅COOK).',
    atoms: [
      ...BENZ_CORE.atoms,
      { el: 'C', pos: [2.42, 0, 0], note: 'Nhánh Methyl (–CH₃) bị oxi hóa bởi KMnO₄ nóng' },
      { el: 'H', pos: [2.85, 0.85, 0.35], note: 'H nhánh methyl' },
      { el: 'H', pos: [2.85, -0.85, 0.35], note: 'H nhánh methyl' },
      { el: 'H', pos: [2.82, 0, -0.92], note: 'H nhánh methyl' },
      ...Array.from({ length: 5 }, (_, idx) => {
        const i = idx + 1;
        const ang = (i * Math.PI) / 3;
        return { el: 'H', pos: [Math.cos(ang) * 2.1, Math.sin(ang) * 2.1, 0], note: 'H vòng thơm (ưu tiên thế o-, p-)' };
      }),
    ],
    bonds: [
      ...BENZ_CORE.bonds,
      { a: 0, b: 6, order: 'single' },
      { a: 6, b: 7, order: 'single' }, { a: 6, b: 8, order: 'single' }, { a: 6, b: 9, order: 'single' },
      { a: 1, b: 10, order: 'single' }, { a: 2, b: 11, order: 'single' },
      { a: 3, b: 12, order: 'single' }, { a: 4, b: 13, order: 'single' }, { a: 5, b: 14, order: 'single' },
    ],
    groups: [
      { id: 'tol_ring', label: 'Nhân thơm Phenyl (C₆H₅–)', iupac: 'Phenyl ring', atomIndices: [0, 1, 2, 3, 4, 5], color: '#8B5CF6' },
      { id: 'tol_me', label: 'Nhánh Methyl (–CH₃)', iupac: 'Methyl group', atomIndices: [6, 7, 8, 9], color: '#F59E0B' },
    ],
  },
  {
    id: 'org_ethanol',
    title: 'Ethanol (CH₃–CH₂–OH – Alcohol bậc I)',
    formula: 'C₂H₅OH',
    iupac: 'Ethanol',
    grades: [9, 10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Mạch C–C–O gấp khúc ~109,5° · C–O–H ~108,5°',
    desc: 'Nhóm chức Hydroxyl (–OH) quyết định tính chất đặc trưng của Alcohol: tác dụng Na giải phóng H₂, oxi hóa bởi CuO t° tạo Ethanal, tách nước ở 170 °C tạo Ethene.',
    atoms: ORG_ETHANOL_SCENE.atoms,
    bonds: ORG_ETHANOL_SCENE.bonds,
    groups: [
      { id: 'etoh_chain', label: 'Mạch chính Ethyl (C₂H₅–)', iupac: 'Ethyl chain', atomIndices: [0, 1], color: '#0B8F63' },
      { id: 'oh_func', label: 'Nhóm chức Hydroxyl (–OH)', iupac: 'Hydroxyl (-ol)', atomIndices: [2, 8], color: '#D93A32' },
    ],
  },
  {
    id: 'org_glycerol',
    title: 'Glycerol / Propane-1,2,3-triol (Polyalcohol hòa tan Cu(OH)₂)',
    formula: 'C₃H₅(OH)₃',
    iupac: 'Propane-1,2,3-triol (Glycerol)',
    grades: [11, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '3 nhóm –OH liền kề kề nhau',
    desc: 'Có các nhóm –OH liền kề nên hòa tan Cu(OH)₂ ở nhiệt độ thường tạo phức chất đồng(II) glycerate màu xanh lam đặc trưng.',
    atoms: [
      { el: 'C', pos: [-1.28, -0.2, 0], note: 'C1 mang nhóm –OH thứ nhất' },
      { el: 'C', pos: [0, 0.48, 0], note: 'C2 mang nhóm –OH liền kề thứ hai' },
      { el: 'C', pos: [1.28, -0.2, 0], note: 'C3 mang nhóm –OH liền kề thứ ba' },
      { el: 'O', pos: [-1.52, -1.45, 0.3], note: '–OH số 1' },
      { el: 'O', pos: [0, 1.75, -0.25], note: '–OH số 2 (tạo phức chelate với Cu²⁺)' },
      { el: 'O', pos: [1.52, -1.45, -0.3], note: '–OH số 3' },
      { el: 'H', pos: [-2.35, -1.65, 0.3], note: 'H (–OH)' },
      { el: 'H', pos: [0.78, 2.15, -0.25], note: 'H (–OH)' },
      { el: 'H', pos: [2.35, -1.65, -0.3], note: 'H (–OH)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' }, { a: 1, b: 4, order: 'single' }, { a: 2, b: 5, order: 'single' },
      { a: 3, b: 6, order: 'single' }, { a: 4, b: 7, order: 'single' }, { a: 5, b: 8, order: 'single' },
    ],
    groups: [
      { id: 'diol_adj', label: '3 nhóm –OH liền kề (hòa tan Cu(OH)₂ xanh lam)', iupac: '-1,2,3-triol', atomIndices: [3, 4, 5, 6, 7, 8], color: '#38BDF8' },
    ],
  },
  {
    id: 'org_phenol',
    title: 'Phenol (C₆H₅–OH – –OH đính trực tiếp vòng thơm)',
    formula: 'C₆H₅OH',
    iupac: 'Phenol (Benzenol)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    hasAromaticRing: true,
    bondAngle: 'Liên hợp p–π làm tăng tính acid của –OH',
    desc: 'Cặp e của O liên hợp vào vòng benzene làm liên kết O–H phân cực mạnh (tác dụng được với NaOH, khác alcohol) và làm giàu mật độ e ở o-, p- (tạo kết tủa trắng 2,4,6-tribromophenol với nước Br₂).',
    atoms: [
      ...BENZ_CORE.atoms,
      { el: 'O', pos: [2.4, 0, 0], note: 'Nhóm –OH đính trực tiếp vòng benzene' },
      { el: 'H', pos: [2.95, 0.78, 0], note: 'H linh động hơn ethanol (phản ứng với NaOH)' },
      ...Array.from({ length: 5 }, (_, idx) => {
        const i = idx + 1;
        const ang = (i * Math.PI) / 3;
        return { el: 'H', pos: [Math.cos(ang) * 2.1, Math.sin(ang) * 2.1, 0], note: 'Vị trí o-, p- thế Br₂ tạo kết tủa trắng' };
      }),
    ],
    bonds: [
      ...BENZ_CORE.bonds,
      { a: 0, b: 6, order: 'single' }, { a: 6, b: 7, order: 'single' },
      { a: 1, b: 8, order: 'single' }, { a: 2, b: 9, order: 'single' },
      { a: 3, b: 10, order: 'single' }, { a: 4, b: 11, order: 'single' }, { a: 5, b: 12, order: 'single' },
    ],
    groups: [
      { id: 'phen_oh', label: 'Nhóm Phenolic –OH (tính acid yếu)', iupac: 'Phenolic hydroxyl', atomIndices: [0, 6, 7], color: '#EF4444' },
    ],
  },
  {
    id: 'org_ethanal',
    title: 'Ethanal / Acetaldehyde (CH₃–CH=O – Tráng bạc & Iodoform)',
    formula: 'CH₃CHO',
    iupac: 'Ethanal (Acetaldehyde)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Nhóm –CHO phẳng ~120° (C lai hóa sp²)',
    desc: 'Chứa nhóm chức Formyl (–CH=O) tham gia phản ứng tráng bạc với thuốc thử Tollens (tạo 2Ag↓), tạo kết tủa đỏ gạch Cu₂O với Cu(OH)₂/OH⁻ t° và tạo CHI₃ vàng với I₂/NaOH.',
    atoms: [
      { el: 'C', pos: [-1.15, -0.25, 0], note: 'C2 nhóm CH₃–CO– (có phản ứng Iodoform)' },
      { el: 'C', pos: [0.22, 0.25, 0], note: 'C1 nhóm Carbonyl –CH=O (sp² · 120°)' },
      { el: 'O', pos: [1.22, -0.45, 0], note: 'Oxygen nhóm C=O phân cực mạnh' },
      { el: 'H', pos: [0.38, 1.32, 0], note: 'H của nhóm –CHO (bị oxi hóa khi tráng bạc)' },
      { el: 'H', pos: [-1.88, 0.55, 0], note: 'H' },
      { el: 'H', pos: [-1.32, -0.88, 0.86], note: 'H' },
      { el: 'H', pos: [-1.32, -0.88, -0.86], note: 'H' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 1, b: 2, order: 'double' },
      { a: 1, b: 3, order: 'single' },
      { a: 0, b: 4, order: 'single' }, { a: 0, b: 5, order: 'single' }, { a: 0, b: 6, order: 'single' },
    ],
    groups: [
      { id: 'cho_func', label: 'Nhóm chức Aldehyde (–CHO · Tráng bạc)', iupac: 'Formyl (-al)', atomIndices: [1, 2, 3], color: '#F97316' },
    ],
  },
  {
    id: 'org_acetone',
    title: 'Propanone / Acetone (CH₃–CO–CH₃ — Ketone)',
    formula: 'CH₃COCH₃',
    iupac: 'Propanone (Acetone)',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Nhóm >C=O phẳng 120°',
    desc: 'Ketone đơn giản nhất: KHÔNG có phản ứng tráng bạc với thuốc thử Tollens, nhưng có nhóm CH₃–CO– nên tạo kết tủa vàng Iodoform (CHI₃) với I₂/NaOH.',
    atoms: [
      { el: 'C', pos: [0, 0.18, 0], note: 'C2 nhóm Ketone >C=O (sp²)' },
      { el: 'O', pos: [0, 1.38, 0], note: 'Oxygen liên kết đôi C=O' },
      { el: 'C', pos: [-1.28, -0.58, 0], note: 'C1 nhóm –CH₃' },
      { el: 'C', pos: [1.28, -0.58, 0], note: 'C3 nhóm –CH₃' },
      { el: 'H', pos: [-2.08, 0.15, 0], note: 'H' },
      { el: 'H', pos: [2.08, 0.15, 0], note: 'H' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' },
      { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' },
      { a: 2, b: 4, order: 'single' },
      { a: 3, b: 5, order: 'single' },
    ],
    groups: [{ id: 'co_ketone', label: 'Nhóm chức Ketone (>C=O)', iupac: 'Carbonyl (-one)', atomIndices: [0, 1], color: '#F59E0B' }],
  },
  {
    id: 'org_propene',
    title: 'Propene (CH₂=CH–CH₃ – Quy tắc cộng Markovnikov)',
    formula: 'C₃H₆',
    iupac: 'Propene',
    grades: [9, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'C1=C2 phẳng 120° + C3 tứ diện 109,5°',
    desc: 'Alkene bất đối xứng: khi cộng HX/H₂O tuân theo quy tắc Markovnikov – H cộng ưu tiên vào C1 (nhiều H hơn), X/–OH cộng vào C2 bậc cao hơn tạo sản phẩm chính.',
    atoms: [
      { el: 'C', pos: [-1.18, -0.15, 0], note: 'C1 (=CH₂) nhiều H hơn → nhận H khi cộng HBr/H₂O' },
      { el: 'C', pos: [0.12, 0.25, 0], note: 'C2 (=CH–) ít H hơn → nhận Br/–OH tạo sản phẩm chính' },
      { el: 'C', pos: [1.32, -0.58, 0], note: 'C3 (–CH₃ · sp³)' },
      { el: 'H', pos: [-1.95, 0.62, 0], note: 'H' },
      { el: 'H', pos: [-1.45, -1.2, 0], note: 'H' },
      { el: 'H', pos: [0.32, 1.32, 0], note: 'H trên C2' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' }, { a: 1, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' }, { a: 0, b: 4, order: 'single' }, { a: 1, b: 5, order: 'single' },
    ],
    groups: [{ id: 'prop_cc', label: 'Nối đôi bất đối xứng CH₂=CH–', iupac: 'Propene', atomIndices: [0, 1], color: '#F97316' }],
  },
  {
    id: 'org_propyne',
    title: 'Propyne (CH≡C–CH₃ — Alk-1-yne 3C)',
    formula: 'C₃H₄',
    iupac: 'Propyne',
    grades: [11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'H–C1≡C2–C3 thẳng hàng 180°',
    desc: 'Bốn nguyên tử H–C1≡C2–C3 nằm trên cùng một đường thẳng (lai hóa sp tại C1, C2); H ở C1 linh động phản ứng với thuốc thử Tollens tạo kết tủa vàng nhạt.',
    atoms: [
      { el: 'H', pos: [-2.18, 0, 0], note: 'H linh động đính vào C(sp)' },
      { el: 'C', pos: [-1.12, 0, 0], note: 'C1 lai hóa sp (180°)' },
      { el: 'C', pos: [0.08, 0, 0], note: 'C2 lai hóa sp (180°)' },
      { el: 'C', pos: [1.52, 0, 0], note: 'C3 nhóm –CH₃ (sp³)' },
      { el: 'H', pos: [1.92, 0.92, 0], note: 'H' },
      { el: 'H', pos: [1.92, -0.46, 0.8], note: 'H' },
      { el: 'H', pos: [1.92, -0.46, -0.8], note: 'H' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'triple' }, { a: 2, b: 3, order: 'single' },
      { a: 3, b: 4, order: 'single' }, { a: 3, b: 5, order: 'single' }, { a: 3, b: 6, order: 'single' },
    ],
    groups: [{ id: 'propyne_c', label: 'Nhóm Ethynyl HC≡C– (180°)', iupac: 'Propyne', atomIndices: [0, 1, 2], color: '#8B5CF6' }],
  },
  {
    id: 'org_styrene',
    title: 'Styrene / Vinylbenzene (C₆H₅–CH=CH₂ – Trùng hợp PS)',
    formula: 'C₈H₈ (C₆H₅–CH=CH₂)',
    iupac: 'Ethenylbenzene (Styrene)',
    grades: [11, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    hasAromaticRing: true,
    bondAngle: 'Hệ liên hợp phẳng π vòng thơm – nối đôi vinyl',
    desc: 'Nhánh Vinyl (–CH=CH₂) làm mất màu nước Br₂ và dung dịch KMnO₄ ngay ở nhiệt độ thường; trùng hợp tạo nhựa Polystyrene (PS).',
    atoms: [
      ...BENZ_CORE.atoms,
      { el: 'C', pos: [2.42, 0.15, 0], note: 'Cα nhánh Vinyl –CH=CH₂' },
      { el: 'C', pos: [3.48, -0.65, 0], note: 'Cβ nhánh Vinyl =CH₂' },
    ],
    bonds: [
      ...BENZ_CORE.bonds,
      { a: 0, b: 6, order: 'single' },
      { a: 6, b: 7, order: 'double' },
    ],
    groups: [
      { id: 'styr_vinyl', label: 'Nhánh Vinyl (–CH=CH₂ · Trùng hợp PS)', iupac: 'Vinyl group', atomIndices: [6, 7], color: '#F97316' },
      { id: 'styr_ring', label: 'Vòng Benzene liên hợp', iupac: 'Phenyl', atomIndices: [0, 1, 2, 3, 4, 5], color: '#8B5CF6' },
    ],
  },
  {
    id: 'org_methanol',
    title: 'Methanol (CH₃–OH — Alcohol C₁)',
    formula: 'CH₃OH',
    iupac: 'Methanol',
    grades: [9, 10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'C(sp³) 109,5° · C–O–H khoảng 108,5°',
    desc: 'Alcohol đơn chức đơn giản nhất, rất độc, tan vô hạn trong nước nhờ liên kết hydrogen và cháy không khói tỏa nhiều nhiệt.',
    atoms: ORG_METHANOL_SCENE.atoms,
    bonds: ORG_METHANOL_SCENE.bonds,
    groups: [{ id: 'meoh_oh', label: 'Nhóm chức Hydroxyl (–OH)', iupac: 'Methanol', atomIndices: [1, 5], color: '#D93A32' }],
  },
  {
    id: 'org_methanal',
    title: 'Methanal / Formaldehyde (H–CH=O – Tráng 4Ag)',
    formula: 'HCHO',
    iupac: 'Methanal (Formaldehyde)',
    grades: [10, 11],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: '120° phẳng (C lai hóa sp²)',
    desc: 'Aldehyde đầu dãy: phân tử phẳng có liên kết đôi C=O; 1 mol HCHO phản ứng tối đa với thuốc thử Tollens dư tạo tới 4 mol Ag kết tủa sáng bóng.',
    atoms: ORG_METHANAL_SCENE.atoms,
    bonds: ORG_METHANAL_SCENE.bonds,
    groups: [{ id: 'hcho_grp', label: 'Phân tử phẳng H₂C=O (1 mol → 4 mol Ag)', iupac: 'Methanal', atomIndices: [0, 1, 2, 3], color: '#E8743B' }],
  },
  {
    id: 'org_formic_acid',
    title: 'Methanoic acid / Formic acid (H–COOH – Acid có tính tráng bạc)',
    formula: 'HCOOH',
    iupac: 'Methanoic acid (Formic acid)',
    grades: [9, 11, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Phẳng ~120° (vừa có –COOH vừa có cấu trúc H–C=O)',
    desc: 'Carboxylic acid duy nhất vừa có tính acid mạnh nhất dãy đồng đẳng no đơn chức, vừa tham gia phản ứng tráng bạc với thuốc thử Tollens.',
    atoms: [
      { el: 'C', pos: [0, 0.1, 0], note: 'Carbon trung tâm (sp²)' },
      { el: 'O', pos: [0.55, 1.18, 0], note: 'Oxygen >C=O' },
      { el: 'O', pos: [0.78, -0.98, 0], note: 'Oxygen –OH' },
      { el: 'H', pos: [1.72, -0.78, 0], note: 'Proton H⁺ của acid' },
      { el: 'H', pos: [-1.08, 0.05, 0], note: 'Nguyên tử H tạo cấu trúc H–C=O (tráng bạc)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'double' }, { a: 0, b: 2, order: 'single' },
      { a: 2, b: 3, order: 'single' }, { a: 0, b: 4, order: 'single' },
    ],
    groups: [{ id: 'hcooh_dual', label: 'Cấu trúc lưỡng năng –COOH & H–C=O', iupac: 'Methanoic acid', atomIndices: [0, 1, 2, 3, 4], color: '#EF4444' }],
  },
  {
    id: 'org_fructose',
    title: 'Fructose (C₆H₁₂O₆ – Vòng Furanose 5 cạnh · Đường mật ong)',
    formula: 'C₆H₁₂O₆',
    iupac: 'D-Fructose (β-D-Fructofuranose)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Vòng 5 cạnh Furanose + Ketone C2 ở mạch hở',
    desc: 'Đồng phân của Glucose: trong môi trường kiềm chuyển hóa qua lại với Glucose nên vẫn tráng bạc với thuốc thử Tollens, nhưng KHÔNG làm mất màu nước Br₂.',
    atoms: [
      { el: 'O', pos: [0, 1.08, 0], note: 'Oxygen khép vòng 5 cạnh Furanose' },
      { el: 'C', pos: [1.05, 0.25, 0.15], note: 'C2 mang –OH hemiketal' },
      { el: 'C', pos: [0.68, -1.05, -0.15], note: 'C3 mang –OH' },
      { el: 'C', pos: [-0.68, -1.05, 0.15], note: 'C4 mang –OH' },
      { el: 'C', pos: [-1.05, 0.25, -0.15], note: 'C5 gắn –CH₂OH' },
      { el: 'C', pos: [2.25, 0.72, -0.2], note: 'C1 nhánh –CH₂OH' },
      { el: 'O', pos: [1.32, 0.35, 1.32], note: '–OH hemiketal tại C2' },
      { el: 'C', pos: [-2.25, 0.72, 0.2], note: 'C6 nhánh –CH₂OH' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' }, { a: 2, b: 3, order: 'single' },
      { a: 3, b: 4, order: 'single' }, { a: 4, b: 0, order: 'single' },
      { a: 1, b: 5, order: 'single' }, { a: 1, b: 6, order: 'single' }, { a: 4, b: 7, order: 'single' },
    ],
    groups: [{ id: 'fruc_c2', label: 'Tâm Hemiketal C2 (không mất màu nước Br₂)', iupac: 'Fructofuranose', atomIndices: [0, 1, 6], color: '#F59E0B' }],
  },
  {
    id: 'org_alanine',
    title: 'Alanine (CH₃–CH(NH₂)–COOH – α-Amino acid C₃)',
    formula: 'C₃H₇NO₂ (M = 89)',
    iupac: '2-Aminopropanoic acid (Alanine)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Tứ diện bất đối xứng quanh Cα',
    desc: 'α-Amino acid thiên nhiên có Cα bất đối xứng gắn 4 nhóm khác nhau (–H, –CH₃, –NH₂, –COOH); dung dịch trung tính không làm đổi màu quỳ tím.',
    atoms: [
      { el: 'C', pos: [0, 0, 0], note: 'Cα trung tâm bất đối xứng' },
      { el: 'N', pos: [-1.25, -0.68, 0.25], note: 'Nhóm α-Amino (–NH₂)' },
      { el: 'C', pos: [1.25, -0.52, -0.15], note: 'Nhóm Carboxyl (–COOH)' },
      { el: 'C', pos: [0, 1.35, 0.55], note: 'Nhánh Methyl (–CH₃)' },
      { el: 'O', pos: [1.45, -1.68, -0.45], note: 'C=O' },
      { el: 'O', pos: [2.25, 0.35, 0.1], note: '–OH' },
      { el: 'H', pos: [0, 0.2, -1.02], note: 'H trên Cα' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 0, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' }, { a: 2, b: 4, order: 'double' },
      { a: 2, b: 5, order: 'single' }, { a: 0, b: 6, order: 'single' },
    ],
    groups: [
      { id: 'ala_chiral', label: 'Tâm α-Amino acid CH₃–CH(NH₂)–COOH', iupac: 'Alanine', atomIndices: [0, 1, 2, 3], color: '#10B981' },
    ],
  },
  {
    id: 'hbond_hf_chain',
    title: 'Chuỗi Liên kết Hydrogen Zig-zag trong Hydrogen fluoride (HF)',
    formula: '··· H–F ··· H–F ··· H–F ···',
    iupac: 'Zig-zag Hydrogen Bonding in HF',
    grades: [10],
    category: 'molecule',
    renderKind: 'molecule',
    bondAngle: 'Chuỗi gấp khúc, góc F–F–F 116° (t°s +19,5 °C)',
    desc: 'Do F có độ âm điện lớn nhất (χ = 3,98) và bán kính rất nhỏ, các phân tử HF liên kết thành chuỗi gấp khúc góc 116° khiến t°s của HF (+19,5 °C) cao vượt hẳn HCl, HBr, HI.',
    atoms: HBOND_HF_SCENE.atoms,
    bonds: HBOND_HF_SCENE.bonds,
    groups: [{ id: 'hf_hb', label: 'Chuỗi liên kết Hydrogen F–H···F', iupac: 'HF hydrogen chain', atomIndices: [0, 1, 2, 3, 4], color: '#1F9E8F' }],
  },
  {
    id: 'org_acetic_acid',
    title: 'Ethanoic acid / Acetic acid (CH₃–COOH – Giấm ăn)',
    formula: 'CH₃COOH',
    iupac: 'Ethanoic acid (Acetic acid)',
    grades: [9, 10, 11, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Nhóm –COOH phẳng, góc quanh C khoảng 120°',
    desc: 'Nhóm Carboxyl (–COOH = >C=O + –OH) phẳng với góc quanh C khoảng 120°, tạo liên kết hydrogen dimer bền (t°s = 118 °C) và thể hiện đầy đủ tính chất của acid yếu.',
    atoms: ORG_ACETIC_SCENE.atoms,
    bonds: ORG_ACETIC_SCENE.bonds,
    groups: [
      { id: 'cooh_func', label: 'Nhóm chức Carboxyl (–COOH)', iupac: 'Carboxyl (-oic acid)', atomIndices: [1, 2, 3, 4], color: '#D93A32' },
    ],
  },

  // ==================== LỚP 12: ESTER, CARBOHYDRATE, AMINE/PEPTIDE, POLYMER, PIN ĐIỆN & PHỨC CHẤT ====================
  {
    id: 'org_ethyl_acetate',
    title: 'Ethyl ethanoate / Ethyl acetate (CH₃–COO–C₂H₅)',
    formula: 'CH₃COOC₂H₅',
    iupac: 'Ethyl ethanoate (Ethyl acetate)',
    grades: [9, 11, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Nhóm chức Ester –COO– phẳng (~120°)',
    desc: 'Không có nguyên tử H linh động gắn vào O nên không tạo liên kết hydrogen liên phân tử (t°s = 77 °C, ít tan trong nước); thủy phân trong NaOH đun nóng (xà phòng hóa 1 chiều).',
    atoms: [
      { el: 'C', pos: [-1.95, 0.35, 0], note: 'Gốc CH₃– của acid' },
      { el: 'C', pos: [-0.62, -0.2, 0], note: 'Carbon nhóm chức Ester –COO–' },
      { el: 'O', pos: [-0.42, -1.38, 0], note: 'Oxygen nối đôi C=O (~1740 cm⁻¹ trên phổ IR)' },
      { el: 'O', pos: [0.38, 0.68, 0], note: 'Cầu nối Oxygen –O– (bị cắt khi thủy phân)' },
      { el: 'C', pos: [1.68, 0.15, 0], note: '–CH₂– của gốc ethyl' },
      { el: 'C', pos: [2.65, 1.22, 0], note: '–CH₃ của gốc ethyl' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' },
      { a: 1, b: 2, order: 'double' },
      { a: 1, b: 3, order: 'single' },
      { a: 3, b: 4, order: 'single' },
      { a: 4, b: 5, order: 'single' },
    ],
    groups: [
      { id: 'coo_ester', label: 'Nhóm chức Ester (–COO–)', iupac: 'Ester (-oate)', atomIndices: [1, 2, 3], color: '#F97316' },
      { id: 'ethyl_part', label: 'Gốc Alcohol (–C₂H₅)', iupac: 'Ethyl group', atomIndices: [4, 5], color: '#10B981' },
    ],
  },
  {
    id: 'org_tristearin',
    title: 'Chất béo Tristearin / Triolein (Triacylglycerol)',
    formula: '(C₁₇H₃₅COO)₃C₃H₅',
    iupac: 'Glyceryl tristearate (Triglyceride)',
    grades: [9, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Khung Glycerol 3 nhánh + 3 nhóm –COO–',
    desc: 'Triester của Glycerol và acid béo: đun với NaOH thu được Glycerol và 3 phân tử muối Sodium stearate (xà phòng). Dầu thực vật không no cộng H₂ (Ni, t°) hóa rắn thành bơ nhân tạo.',
    atoms: [
      { el: 'C', pos: [-1.4, 1.1, 0], note: 'C1 khung Glycerol' },
      { el: 'C', pos: [-1.4, 0, 0], note: 'C2 khung Glycerol' },
      { el: 'C', pos: [-1.4, -1.1, 0], note: 'C3 khung Glycerol' },
      { el: 'O', pos: [-0.2, 1.1, 0], note: 'O–CO nhánh 1' },
      { el: 'O', pos: [-0.2, 0, 0], note: 'O–CO nhánh 2' },
      { el: 'O', pos: [-0.2, -1.1, 0], note: 'O–CO nhánh 3' },
      { el: 'C', pos: [0.95, 1.1, 0], note: 'Carbonyl nhánh 1' },
      { el: 'C', pos: [0.95, 0, 0], note: 'Carbonyl nhánh 2' },
      { el: 'C', pos: [0.95, -1.1, 0], note: 'Carbonyl nhánh 3' },
      { el: 'O', pos: [1.35, 1.92, 0.45], note: 'C=O' },
      { el: 'O', pos: [1.35, 0.55, -0.7], note: 'C=O' },
      { el: 'O', pos: [1.35, -1.92, 0.45], note: 'C=O' },
      { el: 'C', pos: [2.15, 1.05, 0], note: 'Đuôi hydrocarbon dài kị nước –C₁₇H₃₅' },
      { el: 'C', pos: [2.15, 0, 0], note: 'Đuôi hydrocarbon dài kị nước –C₁₇H₃₅' },
      { el: 'C', pos: [2.15, -1.05, 0], note: 'Đuôi hydrocarbon dài kị nước –C₁₇H₃₅' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' },
      { a: 0, b: 3, order: 'single' }, { a: 1, b: 4, order: 'single' }, { a: 2, b: 5, order: 'single' },
      { a: 3, b: 6, order: 'single' }, { a: 4, b: 7, order: 'single' }, { a: 5, b: 8, order: 'single' },
      { a: 6, b: 9, order: 'double' }, { a: 7, b: 10, order: 'double' }, { a: 8, b: 11, order: 'double' },
      { a: 6, b: 12, order: 'single' }, { a: 7, b: 13, order: 'single' }, { a: 8, b: 14, order: 'single' },
    ],
    groups: [
      { id: 'trig_ester', label: '3 nhóm chức Ester (thủy phân tỉ lệ 1:3 NaOH)', iupac: 'Triester', atomIndices: [3, 4, 5, 6, 7, 8, 9, 10, 11], color: '#F97316' },
    ],
  },
  {
    id: 'org_glucose',
    title: 'Glucose (C₆H₁₂O₆ – Vòng Pyranose α/β & Mạch hở)',
    formula: 'C₆H₁₂O₆',
    iupac: 'D-Glucose (α/β-Glucopyranose)',
    grades: [9, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Vòng 6 cạnh ghế bền + Nhóm hemiacetal –OH',
    desc: 'Trong dung dịch tồn tại chủ yếu ở dạng vòng 6 cạnh α/β cân bằng với dạng mạch hở có nhóm –CHO: vừa hòa tan Cu(OH)₂ tạo dung dịch xanh lam, vừa tráng bạc và làm mất màu nước Br₂.',
    atoms: [
      { el: 'O', pos: [0.65, 1.05, 0.2], note: 'Dị tố Oxygen khép vòng 6 cạnh Pyranose' },
      { el: 'C', pos: [1.32, -0.05, -0.22], note: 'C1 mang nhóm –OH hemiacetal (quyết định α / β & mở vòng thành –CHO)' },
      { el: 'C', pos: [0.62, -1.18, 0.22], note: 'C2 mang nhóm –OH liền kề' },
      { el: 'C', pos: [-0.72, -1.12, -0.22], note: 'C3 mang nhóm –OH liền kề' },
      { el: 'C', pos: [-1.32, 0.05, 0.22], note: 'C4 mang nhóm –OH liền kề' },
      { el: 'C', pos: [-0.62, 1.12, -0.22], note: 'C5 gắn nhánh –CH₂OH' },
      { el: 'O', pos: [2.48, -0.05, 0.35], note: 'Nhóm –OH Hemiacetal tại C1' },
      { el: 'O', pos: [1.18, -2.25, -0.15], note: '–OH tại C2' },
      { el: 'O', pos: [-1.35, -2.18, 0.18], note: '–OH tại C3' },
      { el: 'O', pos: [-2.52, 0.12, -0.18], note: '–OH tại C4' },
      { el: 'C', pos: [-1.18, 2.28, 0.32], note: 'C6 nhánh –CH₂OH' },
      { el: 'O', pos: [-0.52, 3.32, 0.1], note: '–OH tại C6' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' }, { a: 2, b: 3, order: 'single' },
      { a: 3, b: 4, order: 'single' }, { a: 4, b: 5, order: 'single' }, { a: 5, b: 0, order: 'single' },
      { a: 1, b: 6, order: 'single' }, { a: 2, b: 7, order: 'single' }, { a: 3, b: 8, order: 'single' },
      { a: 4, b: 9, order: 'single' }, { a: 5, b: 10, order: 'single' }, { a: 10, b: 11, order: 'single' },
    ],
    groups: [
      { id: 'hemi_c1', label: 'Tâm Hemiacetal C1–OH (mở vòng tráng bạc)', iupac: 'Anomeric C1-OH', atomIndices: [1, 6], color: '#F97316' },
      { id: 'poly_oh', label: 'Các nhóm Polyol –OH liền kề', iupac: 'Polyhydroxyl', atomIndices: [7, 8, 9, 11], color: '#38BDF8' },
    ],
  },
  {
    id: 'org_saccharose',
    title: 'Saccharose / Sucrose (C₁₂H₂₂O₁₁ – α-Glucose-1,2-β-Fructose)',
    formula: 'C₁₂H₂₂O₁₁',
    iupac: 'Sucrose (α-D-glucopyranosyl-(1→2)-β-D-fructofuranoside)',
    grades: [9, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Liên kết α-1,2-glycoside (Không còn –OH hemiacetal)',
    desc: 'Gốc α-glucose nối với β-fructose qua cầu C1–O–C2 làm mất cả hai nhóm –OH hemiacetal → KHÔNG có tính khử (không tráng bạc), nhưng hòa tan Cu(OH)₂ tạo dung dịch xanh lam và thủy phân tạo Glucose + Fructose.',
    atoms: [
      { el: 'C', pos: [-1.95, 0.85, 0], note: 'Vòng α-Glucose' },
      { el: 'C', pos: [-1.05, 0, 0.25], note: 'C1 của α-Glucose' },
      { el: 'O', pos: [-1.85, -0.85, -0.15], note: 'O vòng pyranose' },
      { el: 'O', pos: [0, 0.2, 0], note: 'Cầu nối α-1,2-glycoside (bị cắt khi thủy phân acid/enzyme)' },
      { el: 'C', pos: [1.05, 0, -0.2], note: 'C2 của β-Fructose' },
      { el: 'O', pos: [1.85, 0.85, 0.15], note: 'O vòng furanose 5 cạnh' },
      { el: 'C', pos: [2.05, -0.78, 0], note: 'Vòng β-Fructose' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' }, { a: 2, b: 0, order: 'single' },
      { a: 1, b: 3, order: 'single' }, { a: 3, b: 4, order: 'single' },
      { a: 4, b: 5, order: 'single' }, { a: 4, b: 6, order: 'single' }, { a: 5, b: 6, order: 'single' },
    ],
    groups: [
      { id: 'glyco_link', label: 'Liên kết α-1,2-glycoside (C1–O–C2)', iupac: 'Glycosidic bond', atomIndices: [1, 3, 4], color: '#F59E0B' },
    ],
  },
  {
    id: 'org_methylamine',
    title: 'Methylamine (CH₃–NH₂) & Aniline (C₆H₅–NH₂)',
    formula: 'CH₃NH₂',
    iupac: 'Methanamine (Methylamine)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Chóp tam giác quanh N (~107°)',
    desc: 'Nhóm –CH₃ đẩy electron làm tăng mật độ e trên N khiến lực base của CH₃NH₂ mạnh hơn NH₃ (làm xanh quỳ tím ẩm), ngược với C₆H₅NH₂ (Aniline yếu hơn NH₃).',
    atoms: [
      { el: 'C', pos: [-0.78, 0, 0], note: 'Nhóm Methyl (–CH₃) đẩy e tăng lực base' },
      { el: 'N', pos: [0.72, 0.12, 0], note: 'Nhóm chức Amine bậc I (–NH₂)' },
      { el: 'LP', pos: [1.08, 0.98, 0], note: 'Cặp e tự do nhận H⁺ tạo [CH₃NH₃]⁺' },
      { el: 'H', pos: [1.18, -0.38, 0.78], note: 'H của –NH₂' },
      { el: 'H', pos: [1.18, -0.38, -0.78], note: 'H của –NH₂' },
      { el: 'H', pos: [-1.18, -0.95, 0], note: 'H' },
      { el: 'H', pos: [-1.18, 0.48, 0.86], note: 'H' },
      { el: 'H', pos: [-1.18, 0.48, -0.86], note: 'H' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'lp' },
      { a: 1, b: 3, order: 'single' }, { a: 1, b: 4, order: 'single' },
      { a: 0, b: 5, order: 'single' }, { a: 0, b: 6, order: 'single' }, { a: 0, b: 7, order: 'single' },
    ],
    groups: [{ id: 'nh2_func', label: 'Nhóm chức Amine bậc I (–NH₂)', iupac: 'Amino (-amine)', atomIndices: [1, 2, 3, 4], color: '#2563EB' }],
  },
  {
    id: 'org_aniline',
    title: 'Aniline / Benzenamine (C₆H₅–NH₂)',
    formula: 'C₆H₅NH₂',
    iupac: 'Aniline (Benzenamine)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    hasAromaticRing: true,
    bondAngle: 'Liên hợp cặp e của N vào vòng thơm',
    desc: 'Cặp e trên N bị hút vào vòng benzene làm lực base rất yếu (KHÔNG đổi màu quỳ tím), nhưng hoạt hóa vòng thơm tạo kết tủa trắng 2,4,6-tribromoaniline với nước Br₂.',
    atoms: [
      ...BENZ_CORE.atoms,
      { el: 'N', pos: [2.42, 0, 0], note: 'Nhóm –NH₂ gắn trực tiếp vòng thơm' },
      { el: 'H', pos: [2.95, 0.78, 0.22], note: 'H nhóm amino' },
      { el: 'H', pos: [2.95, -0.78, 0.22], note: 'H nhóm amino' },
      ...Array.from({ length: 5 }, (_, idx) => {
        const i = idx + 1;
        const ang = (i * Math.PI) / 3;
        return { el: 'H', pos: [Math.cos(ang) * 2.1, Math.sin(ang) * 2.1, 0], note: 'H vòng thơm' };
      }),
    ],
    bonds: [
      ...BENZ_CORE.bonds,
      { a: 0, b: 6, order: 'single' }, { a: 6, b: 7, order: 'single' }, { a: 6, b: 8, order: 'single' },
      { a: 1, b: 9, order: 'single' }, { a: 2, b: 10, order: 'single' },
      { a: 3, b: 11, order: 'single' }, { a: 4, b: 12, order: 'single' }, { a: 5, b: 13, order: 'single' },
    ],
    groups: [{ id: 'ani_nh2', label: 'Nhóm Arylamine (C₆H₅–NH₂)', iupac: 'Aniline', atomIndices: [0, 6, 7, 8], color: '#2563EB' }],
  },
  {
    id: 'org_glycine',
    title: 'Glycine & Ion lưỡng cực (H₂N–CH₂–COOH ⇌ H₃N⁺–CH₂–COO⁻)',
    formula: 'H₂N–CH₂–COOH (M = 75)',
    iupac: 'Aminoethanoic acid (Glycine)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'α-Amino acid · Lưỡng tính & Điện di theo pH',
    desc: 'Vừa có nhóm base –NH₂ vừa có nhóm acid –COOH nên có tính lưỡng tính (tác dụng cả HCl và NaOH), tồn tại dạng ion lưỡng cực có t°nc cao và di chuyển trong điện trường theo pH.',
    atoms: [
      { el: 'N', pos: [-1.52, -0.25, 0], note: 'Nhóm base –NH₂ (nhận H⁺ ở pH thấp → di chuyển về cực âm)' },
      { el: 'C', pos: [-0.25, 0.42, 0], note: 'Cα trung tâm' },
      { el: 'C', pos: [1.02, -0.25, 0], note: 'C nhóm Carboxyl –COOH (nhường H⁺ ở pH cao → di chuyển về cực dương)' },
      { el: 'O', pos: [1.18, -1.45, 0], note: 'C=O' },
      { el: 'O', pos: [2.05, 0.62, 0], note: '–OH' },
      { el: 'H', pos: [2.88, 0.18, 0], note: 'H linh động' },
      { el: 'H', pos: [-2.22, 0.45, 0.25], note: 'H của –NH₂' },
      { el: 'H', pos: [-1.72, -0.95, -0.65], note: 'H của –NH₂' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' },
      { a: 2, b: 3, order: 'double' }, { a: 2, b: 4, order: 'single' }, { a: 4, b: 5, order: 'single' },
      { a: 0, b: 6, order: 'single' }, { a: 0, b: 7, order: 'single' },
    ],
    groups: [
      { id: 'gly_nh2', label: 'Đầu N (Base –NH₂)', iupac: 'α-Amino group', atomIndices: [0, 6, 7], color: '#2563EB' },
      { id: 'gly_cooh', label: 'Đầu C (Acid –COOH)', iupac: 'Carboxyl group', atomIndices: [2, 3, 4, 5], color: '#EF4444' },
    ],
  },
  {
    id: 'org_dipeptide',
    title: 'Peptide Gly–Ala & Liên kết Peptide (–CO–NH–)',
    formula: 'H₂N–CH₂–CO–NH–CH(CH₃)–COOH',
    iupac: 'Glycylalanine (Peptide bond)',
    grades: [9, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Liên kết –CO–NH– phẳng cộng hưởng',
    desc: 'Liên kết –CO–NH– giữa hai đơn vị α-amino acid gọi là liên kết peptide. Tripeptide trở lên (có từ 2 LK peptide) cho phản ứng màu Biuret màu tím với Cu(OH)₂/OH⁻.',
    atoms: [
      { el: 'N', pos: [-2.45, 0.25, 0], note: 'Đầu N tự do (Gly)' },
      { el: 'C', pos: [-1.32, -0.45, 0], note: '–CH₂– (Gly)' },
      { el: 'C', pos: [-0.12, 0.35, 0], note: 'Carbonyl của liên kết Peptide –CO–NH–' },
      { el: 'O', pos: [-0.15, 1.55, 0], note: 'Oxygen nhóm C=O peptide' },
      { el: 'N', pos: [1.02, -0.32, 0], note: 'Nitrogen của liên kết Peptide –CO–NH–' },
      { el: 'H', pos: [1.02, -1.32, 0], note: 'H gắn với N peptide' },
      { el: 'C', pos: [2.25, 0.38, 0], note: 'Cα của Alanine' },
      { el: 'C', pos: [2.25, 1.55, 0.95], note: 'Nhánh –CH₃ của Alanine' },
      { el: 'C', pos: [3.38, -0.45, 0], note: 'Đầu C tự do (–COOH)' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' },
      { a: 2, b: 3, order: 'double' }, { a: 2, b: 4, order: 'single' },
      { a: 4, b: 5, order: 'single' }, { a: 4, b: 6, order: 'single' },
      { a: 6, b: 7, order: 'single' }, { a: 6, b: 8, order: 'single' },
    ],
    groups: [
      { id: 'pep_bond', label: 'Liên kết Peptide (–CO–NH–)', iupac: 'Peptide linkage', atomIndices: [2, 3, 4, 5], color: '#EC4899' },
    ],
  },
  {
    id: 'poly_pe_pvc_nylon',
    title: 'Mạch Polymer: Polyethylene (PE) · PVC · Nylon-6,6',
    formula: '(–CH₂–CHCl–)ₙ / (–CH₂–CH₂–)ₙ',
    iupac: 'Poly(vinyl chloride) / Polyethylene repeat unit',
    grades: [9, 12],
    category: 'organic_coord',
    renderKind: 'molecule',
    bondAngle: 'Mạch zig-zag sp³ trùng hợp / trùng ngưng',
    desc: 'Phân biệt phản ứng trùng hợp (cộng liên tiếp monomer có liên kết bội như PE, PP, PVC, PS – không tách phân tử nhỏ) và trùng ngưng (như Nylon-6,6, PET – tách H₂O).',
    atoms: [
      { el: 'C', pos: [-2.4, -0.35, 0], note: 'Mắt xích 1 (–CH₂–)' },
      { el: 'C', pos: [-1.2, 0.42, 0], note: 'Mắt xích 1 (–CHCl–)' },
      { el: 'Cl', pos: [-1.2, 1.85, 0.45], note: 'Nguyên tử Cl trong mắt xích PVC (56,8% Cl)' },
      { el: 'C', pos: [0, -0.35, 0], note: 'Mắt xích 2 (–CH₂–)' },
      { el: 'C', pos: [1.2, 0.42, 0], note: 'Mắt xích 2 (–CHCl–)' },
      { el: 'Cl', pos: [1.2, 1.85, -0.45], note: 'Nguyên tử Cl thứ hai' },
      { el: 'C', pos: [2.4, -0.35, 0], note: 'Mạch polymer kéo dài n lần' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'single' }, { a: 1, b: 2, order: 'single' },
      { a: 1, b: 3, order: 'single' }, { a: 3, b: 4, order: 'single' },
      { a: 4, b: 5, order: 'single' }, { a: 4, b: 6, order: 'single' },
    ],
    groups: [{ id: 'pvc_unit', label: 'Mắt xích cơ sở –CH₂–CHCl–', iupac: 'Repeat unit', atomIndices: [0, 1, 2], color: '#22C55E' }],
  },
  {
    id: 'sim_galvanic_zn_cu',
    title: 'Thí nghiệm Pin điện hóa Galvani Zn – Cu (E°pin = 1,10 V)',
    formula: 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s) · E°pin = E°(+) − E°(−)',
    iupac: 'Zn–Cu Galvanic Cell & Salt Bridge Simulation',
    grades: [12],
    category: 'sim_lab',
    renderKind: 'sim_electrochem',
    cellSubtype: 'galvanic',
    bondAngle: 'Anode (−) oxi hóa Zn → Cathode (+) khử Cu²⁺',
    sliderLabel: 'Tốc độ dòng electron qua dây dẫn & di cư ion cầu muối',
    desc: 'Thanh Zn (Anode −) tan dần nhường 2e chạy qua dây dẫn sang thanh Cu (Cathode +) khử Cu²⁺ bám đỏ lên cực dương; cầu muối KCl trung hòa điện tích hai bán pin.',
  },
  {
    id: 'sim_electrolysis_cucl2',
    title: 'Thí nghiệm Điện phân dung dịch CuCl₂ / NaCl & Nóng chảy',
    formula: 'CuCl₂ (đpdd) → Cu (Cathode −) + Cl₂↑ (Anode +)',
    iupac: 'Electrolytic Cell Simulation',
    grades: [8, 9, 12],
    category: 'sim_lab',
    renderKind: 'sim_electrochem',
    cellSubtype: 'electrolysis',
    bondAngle: 'Cathode (−) xảy ra sự khử · Anode (+) xảy ra sự oxi hóa',
    sliderLabel: 'Cường độ dòng điện một chiều I (Định luật Faraday)',
    desc: 'Dùng dòng điện một chiều cưỡng bức phản ứng: cation di chuyển về Cathode (−) bị khử (Cu bám lên cực âm), anion về Anode (+) bị oxi hóa (bọt khí Cl₂/O₂ thoát ra ở cực dương).',
  },

  // ==================== LỚP 12 CH. 8: PHỨC CHẤT KIM LOẠI CHUYỂN TIẾP (TỨ DIỆN · VUÔNG PHẲNG · BÁT DIỆN) ====================
  {
    id: 'coord_zn_oh4',
    title: 'Phức chất Tứ diện [Zn(OH)₄]²⁻ (Tetrahydroxozincate(II))',
    formula: '[Zn(OH)₄]²⁻ (Số phối trí = 4 · Tứ diện)',
    iupac: 'Tetrahydroxozincate(II) — Tetrahedral',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    coordGeometry: 'tetrahedral',
    bondAngle: '109,5° (Tứ diện · CN = 4)',
    desc: 'Nguyên tử trung tâm Zn²⁺ (3d¹⁰) nhận 4 cặp electron chưa liên kết từ 4 phối tử OH⁻ tạo phức chất hình tứ diện tan không màu trong kiềm dư.',
    atoms: [
      { el: 'Zn', pos: [0, 0, 0], note: 'Nguyên tử trung tâm Zn²⁺ (số phối trí = 4)' },
      { el: 'O', pos: [0, 1.48, 0], note: 'Phối tử OH⁻ đỉnh 1' },
      { el: 'O', pos: [1.4, -0.49, 0], note: 'Phối tử OH⁻ đỉnh 2' },
      { el: 'O', pos: [-0.7, -0.49, 1.21], note: 'Phối tử OH⁻ đỉnh 3' },
      { el: 'O', pos: [-0.7, -0.49, -1.21], note: 'Phối tử OH⁻ đỉnh 4' },
      { el: 'H', pos: [0.55, 2.08, 0], note: 'H của phối tử OH⁻' },
      { el: 'H', pos: [2.05, -0.92, 0], note: 'H của phối tử OH⁻' },
      { el: 'H', pos: [-1.15, -0.95, 1.72], note: 'H của phối tử OH⁻' },
      { el: 'H', pos: [-1.15, -0.95, -1.72], note: 'H của phối tử OH⁻' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'coord' }, { a: 0, b: 2, order: 'coord' },
      { a: 0, b: 3, order: 'coord' }, { a: 0, b: 4, order: 'coord' },
      { a: 1, b: 5, order: 'single' }, { a: 2, b: 6, order: 'single' },
      { a: 3, b: 7, order: 'single' }, { a: 4, b: 8, order: 'single' },
    ],
    groups: [
      { id: 'zn_center', label: 'Nguyên tử trung tâm Zn²⁺', iupac: 'Central Zn(II)', atomIndices: [0], color: '#FACC15' },
      { id: 'oh_ligands', label: '4 phối tử Hydroxo (OH⁻ · Tứ diện)', iupac: 'Hydroxo ligands', atomIndices: [1, 2, 3, 4], color: '#EF4444' },
    ],
  },
  {
    id: 'coord_co_cl4',
    title: 'Phức chất Tứ diện [CoCl₄]²⁻ (Màu xanh dương đặc trưng)',
    formula: '[CoCl₄]²⁻ (Số phối trí = 4 · Tứ diện)',
    iupac: 'Tetrachlorocobaltate(II) — Tetrahedral',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    coordGeometry: 'tetrahedral',
    bondAngle: '109,5° (Tứ diện · CN = 4)',
    desc: 'Ion trung tâm Co²⁺ phối trí với 4 phối tử Cl⁻ theo hình học tứ diện tạo dung dịch màu xanh dương đậm (chuyển từ [Co(H₂O)₆]²⁺ màu hồng khi thêm HCl đặc).',
    atoms: [
      { el: 'Co', pos: [0, 0, 0], note: 'Ion trung tâm Co²⁺ (3d⁷)' },
      { el: 'Cl', pos: [0, 1.56, 0], note: 'Phối tử Chloro Cl⁻ số 1' },
      { el: 'Cl', pos: [1.47, -0.52, 0], note: 'Phối tử Chloro Cl⁻ số 2' },
      { el: 'Cl', pos: [-0.74, -0.52, 1.28], note: 'Phối tử Chloro Cl⁻ số 3' },
      { el: 'Cl', pos: [-0.74, -0.52, -1.28], note: 'Phối tử Chloro Cl⁻ số 4' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'coord' }, { a: 0, b: 2, order: 'coord' },
      { a: 0, b: 3, order: 'coord' }, { a: 0, b: 4, order: 'coord' },
    ],
    groups: [
      { id: 'co_center', label: 'Ion trung tâm Co²⁺', iupac: 'Cobalt(II)', atomIndices: [0], color: '#3B82F6' },
      { id: 'cl4_lig', label: '4 phối tử Cl⁻ (Tứ diện)', iupac: 'Chloro ligands', atomIndices: [1, 2, 3, 4], color: '#22C55E' },
    ],
  },
  {
    id: 'coord_cisplatin',
    title: 'Phức chất Vuông phẳng [PtCl₂(NH₃)₂] (Cisplatin – Thuốc kháng ung thư)',
    formula: 'cis-[PtCl₂(NH₃)₂] (Số phối trí = 4 · Vuông phẳng)',
    iupac: 'cis-Diamminedichloroplatinum(II) (Cisplatin)',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    coordGeometry: 'square_planar',
    bondAngle: '90° đồng phẳng (Vuông phẳng · CN = 4)',
    desc: 'Nguyên tử trung tâm Pt²⁺ nằm tại tâm hình vuông, 2 phối tử Cl⁻ nằm kề nhau góc 90° (dạng cis) và 2 phối tử NH₃ nằm kề nhau – có hoạt tính ức chế nhân đôi DNA tế bào ung thư.',
    atoms: [
      { el: 'Pt', pos: [0, 0, 0], note: 'Nguyên tử trung tâm Pt²⁺ (Vuông phẳng)' },
      { el: 'Cl', pos: [-1.18, 1.18, 0], note: 'Phối tử Cl⁻ số 1 (kề 90° → dạng cis)' },
      { el: 'Cl', pos: [1.18, 1.18, 0], note: 'Phối tử Cl⁻ số 2 (kề 90° → dạng cis)' },
      { el: 'N', pos: [-1.18, -1.18, 0], note: 'Phối tử Ammine NH₃ số 1' },
      { el: 'N', pos: [1.18, -1.18, 0], note: 'Phối tử Ammine NH₃ số 2' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'coord' }, { a: 0, b: 2, order: 'coord' },
      { a: 0, b: 3, order: 'coord' }, { a: 0, b: 4, order: 'coord' },
    ],
    groups: [
      { id: 'pt_center', label: 'Tâm Platinum Pt²⁺ (Vuông phẳng)', iupac: 'Platinum(II)', atomIndices: [0], color: '#FACC15' },
      { id: 'cis_cl', label: '2 phối tử Cl⁻ vị trí cis (90°)', iupac: 'cis-Dichloro', atomIndices: [1, 2], color: '#22C55E' },
      { id: 'cis_nh3', label: '2 phối tử NH₃ vị trí cis (90°)', iupac: 'cis-Diammine', atomIndices: [3, 4], color: '#2563EB' },
    ],
  },
  {
    id: 'coord_cu_h2o6',
    title: 'Phức chất Bát diện [Cu(H₂O)₆]²⁺ (Màu xanh lam trong dung dịch Cu²⁺)',
    formula: '[Cu(H₂O)₆]²⁺ (Số phối trí = 6 · Bát diện)',
    iupac: 'Hexaaquacopper(II) — Octahedral',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    coordGeometry: 'octahedral',
    bondAngle: '90° / 180° (Bát diện · CN = 6)',
    desc: 'Ion trung tâm Cu²⁺ (3d⁹) phối trí với 6 phân tử H₂O tại 6 đỉnh hình bát diện tạo màu xanh lam của muối đồng(II); khi thêm NH₃ dư xảy ra thế phối tử tạo [Cu(NH₃)₄(H₂O)₂]²⁺ xanh thẫm.',
    atoms: [
      { el: 'Cu', pos: [0, 0, 0], note: 'Ion trung tâm Cu²⁺ (3d⁹ · Số phối trí = 6)' },
      { el: 'O', pos: [1.55, 0, 0], note: 'Phối tử Aqua H₂O trục +Ox' },
      { el: 'O', pos: [-1.55, 0, 0], note: 'Phối tử Aqua H₂O trục −Ox' },
      { el: 'O', pos: [0, 1.55, 0], note: 'Phối tử Aqua H₂O trục +Oy' },
      { el: 'O', pos: [0, -1.55, 0], note: 'Phối tử Aqua H₂O trục −Oy' },
      { el: 'O', pos: [0, 0, 1.55], note: 'Phối tử Aqua H₂O trục +Oz' },
      { el: 'O', pos: [0, 0, -1.55], note: 'Phối tử Aqua H₂O trục −Oz' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'coord' }, { a: 0, b: 2, order: 'coord' },
      { a: 0, b: 3, order: 'coord' }, { a: 0, b: 4, order: 'coord' },
      { a: 0, b: 5, order: 'coord' }, { a: 0, b: 6, order: 'coord' },
    ],
    groups: [
      { id: 'cu_center', label: 'Ion trung tâm Cu²⁺', iupac: 'Copper(II)', atomIndices: [0], color: '#F97316' },
      { id: 'aqua_6', label: '6 phối tử H₂O ở 6 đỉnh Bát diện', iupac: 'Hexaaqua ligands', atomIndices: [1, 2, 3, 4, 5, 6], color: '#38BDF8' },
    ],
  },
  {
    id: 'coord_fe_cn6',
    title: 'Phức chất Bát diện [Fe(CN)₆]³⁻ (Hexacyanoferrate(III))',
    formula: '[Fe(CN)₆]³⁻ (Số phối trí = 6 · Bát diện)',
    iupac: 'Hexacyanoferrate(III) — Octahedral',
    grades: [12],
    category: 'organic_coord',
    renderKind: 'molecule',
    coordGeometry: 'octahedral',
    bondAngle: '90° / 180° (Bát diện đều · CN = 6)',
    desc: 'Ion trung tâm Fe³⁺ (3d⁵) liên kết phối trí với 6 phối tử CN⁻ hướng về 6 đỉnh bát diện đều (điện tích cầu nội = +3 + 6·(−1) = −3), dùng nhận biết ion Fe²⁺ qua phức xanh phổ.',
    atoms: [
      { el: 'Fe', pos: [0, 0, 0], note: 'Ion trung tâm Fe³⁺ (số phối trí = 6)' },
      { el: 'C', pos: [1.38, 0, 0], note: 'C của phối tử Cyano –CN' },
      { el: 'C', pos: [-1.38, 0, 0], note: 'C của phối tử Cyano –CN' },
      { el: 'C', pos: [0, 1.38, 0], note: 'C của phối tử Cyano –CN' },
      { el: 'C', pos: [0, -1.38, 0], note: 'C của phối tử Cyano –CN' },
      { el: 'C', pos: [0, 0, 1.38], note: 'C của phối tử Cyano –CN' },
      { el: 'C', pos: [0, 0, -1.38], note: 'C của phối tử Cyano –CN' },
      { el: 'N', pos: [2.25, 0, 0], note: 'N của phối tử –CN' },
      { el: 'N', pos: [-2.25, 0, 0], note: 'N của phối tử –CN' },
      { el: 'N', pos: [0, 2.25, 0], note: 'N của phối tử –CN' },
      { el: 'N', pos: [0, -2.25, 0], note: 'N của phối tử –CN' },
      { el: 'N', pos: [0, 0, 2.25], note: 'N của phối tử –CN' },
      { el: 'N', pos: [0, 0, -2.25], note: 'N của phối tử –CN' },
    ],
    bonds: [
      { a: 0, b: 1, order: 'coord' }, { a: 0, b: 2, order: 'coord' },
      { a: 0, b: 3, order: 'coord' }, { a: 0, b: 4, order: 'coord' },
      { a: 0, b: 5, order: 'coord' }, { a: 0, b: 6, order: 'coord' },
      { a: 1, b: 7, order: 'triple' }, { a: 2, b: 8, order: 'triple' },
      { a: 3, b: 9, order: 'triple' }, { a: 4, b: 10, order: 'triple' },
      { a: 5, b: 11, order: 'triple' }, { a: 6, b: 12, order: 'triple' },
    ],
    groups: [
      { id: 'fe_center', label: 'Ion trung tâm Fe³⁺', iupac: 'Iron(III)', atomIndices: [0], color: '#D97706' },
      { id: 'cn6_lig', label: '6 phối tử Cyano (CN⁻ · Bát diện)', iupac: 'Hexacyano', atomIndices: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], color: '#2563EB' },
    ],
  },
];

export const CHEM_3D_BY_ID = Object.fromEntries(CHEM_3D_CATALOG.map((m) => [m.id, m]));

export function getChem3DModelById(modelId) {
  return CHEM_3D_BY_ID[modelId] || null;
}
