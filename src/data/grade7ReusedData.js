// ==================== DỮ LIỆU 5 TRÒ DÙNG LẠI CHO KHTN LỚP 7 (SGK KNTT) ====================
import { ATOM_BUILD_ELEMENTS } from './atomBuildData';
import { VALENCE_COMPOUNDS } from './valenceData';

// ---------------------------------------------------------------------------
// 5.1 BẢNG TUẦN HOÀN LỚP 7 (periodic_trend)
// 20 nguyên tố đầu + 8 nguyên tố phân loại thêm: Fe, Cu, Zn, Ag, Au, Hg, Br, I
// Không dùng Ge, As, Sb, Te trong dạng phân loại.
// ---------------------------------------------------------------------------
const NONMETALS_20 = new Set(['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'B', 'Si']);
const NOBLE_GASES_20 = new Set(['He', 'Ne', 'Ar']);
// Lưu ý theo KHTN 7 (KNTT): B (Boron) và Si (Silicon) có thể xem là á kim/phi kim; để tránh tranh cãi khi phân loại 3 nhóm Kim loại/Phi kim/Khí hiếm, ta chỉ đưa các nguyên tố rõ ràng vào dạng phân loại (hoặc phân loại rõ).
// Cụ thể 18 nguyên tố rõ ràng trong 20 nguyên tố đầu (H, He, Li, Be, C, N, O, F, Ne, Na, Mg, Al, P, S, Cl, Ar, K, Ca) + 8 nguyên tố thêm (Fe, Cu, Zn, Ag, Au, Hg, Br, I) = 26 nguyên tố phân loại rõ ràng.
const CLASSIFY_20_CLEAR = ATOM_BUILD_ELEMENTS.filter((e) => e.symbol !== 'B' && e.symbol !== 'Si').map((e) => {
  const kind = NOBLE_GASES_20.has(e.symbol)
    ? 'noble'
    : NONMETALS_20.has(e.symbol)
      ? 'nonmetal'
      : 'metal';
  return {
    z: e.z,
    symbol: e.symbol,
    name: e.name,
    period: e.period,
    group: e.groupCode,
    kind,
    note:
      e.symbol === 'He'
        ? 'Helium ở chu kì 1, nhóm VIIIA (khí hiếm, 2e lớp ngoài cùng).'
        : kind === 'metal'
          ? `${e.name} (${e.symbol}) là kim loại ở chu kì ${e.period}, nhóm ${e.groupCode}.`
          : kind === 'nonmetal'
            ? `${e.name} (${e.symbol}) là phi kim ở chu kì ${e.period}, nhóm ${e.groupCode}.`
            : `${e.name} (${e.symbol}) là khí hiếm ở chu kì ${e.period}, nhóm ${e.groupCode}.`,
  };
});

const EXTRA_CLASSIFY_ELEMENTS = [
  { z: 26, symbol: 'Fe', name: 'Iron', period: 4, group: 'VIIIB', kind: 'metal', note: 'Iron (Fe) là kim loại chuyển tiếp, có tính nhiễm từ.' },
  { z: 29, symbol: 'Cu', name: 'Copper', period: 4, group: 'IB', kind: 'metal', note: 'Copper (Cu) là kim loại màu đỏ, dẫn điện tốt.' },
  { z: 30, symbol: 'Zn', name: 'Zinc', period: 4, group: 'IIB', kind: 'metal', note: 'Zinc (Zn) là kim loại màu trắng xanh.' },
  { z: 47, symbol: 'Ag', name: 'Silver', period: 5, group: 'IB', kind: 'metal', note: 'Silver (Ag) là kim loại dẫn điện tốt nhất.' },
  { z: 79, symbol: 'Au', name: 'Gold', period: 6, group: 'IB', kind: 'metal', note: 'Gold (Au) là kim loại quý, màu vàng, rất dẻo.' },
  { z: 80, symbol: 'Hg', name: 'Mercury', period: 6, group: 'IIB', kind: 'metal', state: 'liquid', note: 'Mercury (Hg) là kim loại lỏng ở điều kiện thường.' },
  { z: 35, symbol: 'Br', name: 'Bromine', period: 4, group: 'VIIA', kind: 'nonmetal', state: 'liquid', note: 'Bromine (Br) là phi kim lỏng ở điều kiện thường (màu nâu đỏ).' },
  { z: 53, symbol: 'I', name: 'Iodine', period: 5, group: 'VIIA', kind: 'nonmetal', note: 'Iodine (I) là phi kim rắn màu tím đen ở điều kiện thường.' },
];

export const GRADE7_FIRST_20 = ATOM_BUILD_ELEMENTS.map((e) => ({
  z: e.z,
  symbol: e.symbol,
  name: e.name,
  period: e.period,
  group: e.groupCode,
  shells: e.shells,
}));

export const GRADE7_CLASSIFY_ELEMENTS = [...CLASSIFY_20_CLEAR, ...EXTRA_CLASSIFY_ELEMENTS];

export const DATA_PERIODIC_GRADE_7 = [
  // Dạng 1: Cho nguyên tố -> tìm chu kì và nhóm A (20 nguyên tố đầu)
  ...GRADE7_FIRST_20.map((el) => ({
    id: `pt_7_pos_${String(el.z).padStart(2, '0')}`,
    gameId: 'periodic_trend',
    grade: 7,
    chapterId: 'k7_c1',
    lesson: 'k7_b4',
    difficulty: el.z <= 10 ? 1 : 2,
    taskType: 'find_pos',
    element: el,
    title: `Tìm vị trí ${el.name} (${el.symbol}, Z = ${el.z})`,
    coreExplanation: `${el.name} (${el.symbol}, Z = ${el.z}) có ${el.period} lớp electron (${el.shells.join(', ')}) nên ở chu kì ${el.period}, nhóm ${el.group}.`,
  })),
  // Dạng 2: Cho chu kì và nhóm A -> bấm đúng ô (20 nguyên tố đầu)
  ...GRADE7_FIRST_20.map((el) => ({
    id: `pt_7_cell_${String(el.z).padStart(2, '0')}`,
    gameId: 'periodic_trend',
    grade: 7,
    chapterId: 'k7_c1',
    lesson: 'k7_b4',
    difficulty: el.z <= 10 ? 1 : 2,
    taskType: 'click_cell',
    element: el,
    title: `Chọn ô chu kì ${el.period}, nhóm ${el.group}`,
    coreExplanation: `Ô ở chu kì ${el.period}, nhóm ${el.group} là nguyên tố ${el.name} (${el.symbol}, Z = ${el.z}).`,
  })),
  // Dạng 3: Phân loại Kim loại / Phi kim / Khí hiếm (không có Ge, As, Sb, Te)
  ...GRADE7_CLASSIFY_ELEMENTS.map((el, i) => ({
    id: `pt_7_cls_${String(i + 1).padStart(2, '0')}`,
    gameId: 'periodic_trend',
    grade: 7,
    chapterId: 'k7_c1',
    lesson: 'k7_b4',
    difficulty: el.z > 20 ? 2 : 1,
    taskType: 'classify',
    element: el,
    title: `Phân loại ${el.name} (${el.symbol})`,
    coreExplanation: el.note,
  })),
];

// ---------------------------------------------------------------------------
// 5.2 LIÊN KẾT LỚP 7 (lewis -> hiển thị "Liên kết")
// 3 chất ion (NaCl, MgO, MgCl₂) + 7 chất cộng hóa trị (H₂, Cl₂, O₂, N₂, H₂O, NH₃, CO₂)
// ---------------------------------------------------------------------------
export const DATA_LEWIS_GRADE_7 = [
  {
    id: 'lk_7_nacl',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 1,
    formula: 'NaCl',
    name: 'Sodium chloride',
    title: 'Hình thành liên kết ion trong NaCl',
    bondKind: 'ionic',
    transferCount: 1,
    transferQuestion: 'Nguyên tử Na nhường bao nhiêu electron cho nguyên tử Cl?',
    transferOptions: ['1 electron', '2 electron', '3 electron', 'Không nhường, góp chung 1 cặp'],
    transferAnswerIdx: 0,
    model3dId: 'mol_nacl_lattice',
    model3dLabel: 'Mạng tinh thể NaCl 3D',
    nobleGasSummary: 'Ion Na⁺ (2, 8) có vỏ giống khí hiếm Ne; ion Cl⁻ (2, 8, 8) có vỏ giống khí hiếm Ar.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử ban đầu',
        desc: 'Nguyên tử Na (Z = 11: 2, 8, 1) có 1e lớp ngoài cùng; nguyên tử Cl (Z = 17: 2, 8, 7) có 7e lớp ngoài cùng.',
        atoms: [
          { symbol: 'Na', p: 11, shells: [2, 8, 1], label: 'Na (2, 8, 1)' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl (2, 8, 7)' },
        ],
      },
      {
        title: 'Bước 2: Electron chuyển từ Na sang Cl',
        desc: 'Nguyên tử Na nhường 1 electron lớp ngoài cùng cho nguyên tử Cl để cả hai đạt lớp vỏ bền của khí hiếm.',
        transferLabel: 'Nhường 1e →',
        atoms: [
          { symbol: 'Na', p: 11, shells: [2, 8, 1], label: 'Na nhường 1e' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl nhận 1e' },
        ],
      },
      {
        title: 'Bước 3: Tạo thành ion trái dấu hút nhau',
        desc: 'Tạo ion dương Na⁺ (2, 8 — giống vỏ khí hiếm Ne) và ion âm Cl⁻ (2, 8, 8 — giống vỏ khí hiếm Ar). Hai ion trái dấu hút nhau tạo liên kết ion.',
        atoms: [
          { symbol: 'Na⁺', p: 11, shells: [2, 8], label: 'Na⁺ (giống Ne)', charge: '+' },
          { symbol: 'Cl⁻', p: 17, shells: [2, 8, 8], label: 'Cl⁻ (giống Ar)', charge: '−' },
        ],
      },
    ],
    coreExplanation: 'NaCl tạo bởi liên kết ion: Na nhường 1e thành Na⁺ (vỏ giống Ne), Cl nhận 1e thành Cl⁻ (vỏ giống Ar).',
  },
  {
    id: 'lk_7_mgo',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'MgO',
    name: 'Magnesium oxide',
    title: 'Hình thành liên kết ion trong MgO',
    bondKind: 'ionic',
    transferCount: 2,
    transferQuestion: 'Nguyên tử Mg nhường bao nhiêu electron cho nguyên tử O?',
    transferOptions: ['2 electron', '1 electron', '3 electron', 'Góp chung 2 cặp electron'],
    transferAnswerIdx: 0,
    model3dId: null,
    nobleGasSummary: 'Ion Mg²⁺ (2, 8) và ion O²⁻ (2, 8) đều có lớp vỏ giống khí hiếm Ne.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử ban đầu',
        desc: 'Nguyên tử Mg (Z = 12: 2, 8, 2) có 2e lớp ngoài cùng; nguyên tử O (Z = 8: 2, 6) có 6e lớp ngoài cùng.',
        atoms: [
          { symbol: 'Mg', p: 12, shells: [2, 8, 2], label: 'Mg (2, 8, 2)' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
        ],
      },
      {
        title: 'Bước 2: Electron chuyển từ Mg sang O',
        desc: 'Nguyên tử Mg nhường 2 electron lớp ngoài cùng cho nguyên tử O.',
        transferLabel: 'Nhường 2e →',
        atoms: [
          { symbol: 'Mg', p: 12, shells: [2, 8, 2], label: 'Mg nhường 2e' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O nhận 2e' },
        ],
      },
      {
        title: 'Bước 3: Tạo thành ion Mg²⁺ và O²⁻',
        desc: 'Tạo ion Mg²⁺ (2, 8 — giống Ne) và ion O²⁻ (2, 8 — giống Ne). Hai ion trái dấu hút nhau tạo liên kết ion.',
        atoms: [
          { symbol: 'Mg²⁺', p: 12, shells: [2, 8], label: 'Mg²⁺ (giống Ne)', charge: '2+' },
          { symbol: 'O²⁻', p: 8, shells: [2, 8], label: 'O²⁻ (giống Ne)', charge: '2−' },
        ],
      },
    ],
    coreExplanation: 'MgO tạo bởi liên kết ion: Mg nhường 2e thành Mg²⁺ (giống Ne), O nhận 2e thành O²⁻ (giống Ne).',
  },
  {
    id: 'lk_7_mgcl2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'MgCl₂',
    name: 'Magnesium chloride',
    title: 'Hình thành liên kết ion trong MgCl₂',
    bondKind: 'ionic',
    transferCount: 2,
    transferQuestion: 'Trong MgCl₂, 1 nguyên tử Mg nhường electron như thế nào cho 2 nguyên tử Cl?',
    transferOptions: ['Mg nhường 2e, mỗi nguyên tử Cl nhận 1e', 'Mg nhường 1e cho cả 2 nguyên tử Cl', 'Mỗi nguyên tử Cl nhường 1e cho Mg', 'Góp chung 2 cặp electron'],
    transferAnswerIdx: 0,
    model3dId: null,
    nobleGasSummary: 'Ion Mg²⁺ (2, 8) có vỏ giống khí hiếm Ne; mỗi ion Cl⁻ (2, 8, 8) có vỏ giống khí hiếm Ar.',
    steps: [
      {
        title: 'Bước 1: Nguyên tử Mg và hai nguyên tử Cl ban đầu',
        desc: 'Mg (2, 8, 2) có 2e ngoài cùng; mỗi nguyên tử Cl (2, 8, 7) cần nhận thêm 1e.',
        atoms: [
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl (2, 8, 7)' },
          { symbol: 'Mg', p: 12, shells: [2, 8, 2], label: 'Mg (2, 8, 2)' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl (2, 8, 7)' },
        ],
      },
      {
        title: 'Bước 2: Mg nhường 2e cho hai nguyên tử Cl',
        desc: 'Nguyên tử Mg nhường 1e cho nguyên tử Cl bên trái và 1e cho nguyên tử Cl bên phải.',
        transferLabel: '← 1e · Mg nhường 2e · 1e →',
        atoms: [
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl nhận 1e' },
          { symbol: 'Mg', p: 12, shells: [2, 8, 2], label: 'Mg nhường 2e' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl nhận 1e' },
        ],
      },
      {
        title: 'Bước 3: Tạo 1 ion Mg²⁺ và 2 ion Cl⁻',
        desc: 'Ion Mg²⁺ (2, 8 — giống Ne) hút 2 ion Cl⁻ (2, 8, 8 — giống Ar) tạo hợp chất ion MgCl₂.',
        atoms: [
          { symbol: 'Cl⁻', p: 17, shells: [2, 8, 8], label: 'Cl⁻ (giống Ar)', charge: '−' },
          { symbol: 'Mg²⁺', p: 12, shells: [2, 8], label: 'Mg²⁺ (giống Ne)', charge: '2+' },
          { symbol: 'Cl⁻', p: 17, shells: [2, 8, 8], label: 'Cl⁻ (giống Ar)', charge: '−' },
        ],
      },
    ],
    coreExplanation: 'MgCl₂ tạo bởi liên kết ion: 1 Mg nhường 2e (tạo Mg²⁺ giống Ne), mỗi Cl nhận 1e (tạo Cl⁻ giống Ar).',
  },
  // 7 chất cộng hóa trị
  {
    id: 'lk_7_h2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 1,
    formula: 'H₂',
    name: 'Hydrogen',
    title: 'Liên kết cộng hóa trị trong H₂',
    bondKind: 'covalent',
    sharedPairsText: '1 cặp electron dùng chung',
    transferQuestion: 'Hai nguyên tử H dùng chung bao nhiêu cặp electron để tạo phân tử H₂?',
    transferOptions: ['1 cặp electron dùng chung', '2 cặp electron dùng chung', '3 cặp electron dùng chung', 'H nhường 1e cho H kia'],
    transferAnswerIdx: 0,
    model3dId: 'mol_h2',
    model3dLabel: 'Mô hình 3D H₂',
    nobleGasSummary: 'Mỗi nguyên tử H đều đạt lớp vỏ bền 2 electron giống khí hiếm He.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử H riêng rẽ',
        desc: 'Mỗi nguyên tử H (Z = 1) có 1 electron ở lớp vỏ thứ nhất.',
        atoms: [
          { symbol: 'H', p: 1, shells: [1], label: 'H (1)' },
          { symbol: 'H', p: 1, shells: [1], label: 'H (1)' },
        ],
      },
      {
        title: 'Bước 2: Hai nguyên tử H góp chung 1 cặp electron',
        desc: 'Mỗi nguyên tử H góp 1 electron để tạo 1 cặp electron dùng chung.',
        transferLabel: 'Góp chung 1 cặp e',
        atoms: [
          { symbol: 'H', p: 1, shells: [1], label: 'H góp 1e' },
          { symbol: 'H', p: 1, shells: [1], label: 'H góp 1e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử H₂ bền vững',
        desc: 'Hai nguyên tử H chia sẻ 1 cặp electron dùng chung, mỗi nguyên tử đều có 2e giống vỏ khí hiếm He.',
        sharedPairs: 1,
        atoms: [
          { symbol: 'H', p: 1, shells: [2], label: 'H (giống He)' },
          { symbol: 'H', p: 1, shells: [2], label: 'H (giống He)' },
        ],
      },
    ],
    coreExplanation: 'Trong phân tử H₂, hai nguyên tử H góp chung 1 cặp electron (liên kết cộng hóa trị), mỗi H đạt vỏ bền giống He.',
  },
  {
    id: 'lk_7_cl2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 1,
    formula: 'Cl₂',
    name: 'Chlorine',
    title: 'Liên kết cộng hóa trị trong Cl₂',
    bondKind: 'covalent',
    sharedPairsText: '1 cặp electron dùng chung',
    transferQuestion: 'Hai nguyên tử Cl dùng chung bao nhiêu cặp electron trong phân tử Cl₂?',
    transferOptions: ['1 cặp electron dùng chung', '2 cặp electron dùng chung', '3 cặp electron dùng chung', 'Cl nhường 1e cho Cl kia'],
    transferAnswerIdx: 0,
    model3dId: 'mol_cl2',
    model3dLabel: 'Mô hình 3D Cl₂',
    nobleGasSummary: 'Mỗi nguyên tử Cl đều có 8e ở lớp ngoài cùng giống khí hiếm Ar.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử Cl riêng rẽ',
        desc: 'Mỗi nguyên tử Cl (2, 8, 7) có 7 electron ở lớp ngoài cùng, còn thiếu 1e.',
        atoms: [
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl (2, 8, 7)' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl (2, 8, 7)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 1 cặp electron',
        desc: 'Mỗi nguyên tử Cl đưa ra 1 electron để dùng chung.',
        transferLabel: 'Góp chung 1 cặp e',
        atoms: [
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl góp 1e' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 7], label: 'Cl góp 1e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử Cl₂ bền vững',
        desc: 'Hai nguyên tử Cl liên kết bằng 1 cặp electron dùng chung, mỗi Cl đạt vỏ 2, 8, 8 giống khí hiếm Ar.',
        sharedPairs: 1,
        atoms: [
          { symbol: 'Cl', p: 17, shells: [2, 8, 8], label: 'Cl (8e ngoài, giống Ar)' },
          { symbol: 'Cl', p: 17, shells: [2, 8, 8], label: 'Cl (8e ngoài, giống Ar)' },
        ],
      },
    ],
    coreExplanation: 'Trong Cl₂, hai nguyên tử Cl góp chung 1 cặp electron, mỗi nguyên tử có 8e lớp ngoài cùng giống Ar.',
  },
  {
    id: 'lk_7_o2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'O₂',
    name: 'Oxygen',
    title: 'Liên kết cộng hóa trị trong O₂',
    bondKind: 'covalent',
    sharedPairsText: '2 cặp electron dùng chung',
    transferQuestion: 'Hai nguyên tử O dùng chung bao nhiêu cặp electron trong phân tử O₂?',
    transferOptions: ['2 cặp electron dùng chung', '1 cặp electron dùng chung', '3 cặp electron dùng chung', 'O nhường 2e cho O kia'],
    transferAnswerIdx: 0,
    model3dId: 'mol_o2',
    model3dLabel: 'Mô hình 3D O₂',
    nobleGasSummary: 'Mỗi nguyên tử O đều có 8e lớp ngoài cùng giống khí hiếm Ne.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử O riêng rẽ',
        desc: 'Mỗi nguyên tử O (Z = 8: 2, 6) có 6e lớp ngoài cùng, thiếu 2e để đạt 8e.',
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 2 cặp electron',
        desc: 'Mỗi nguyên tử O góp 2 electron, tạo thành 2 cặp electron dùng chung.',
        transferLabel: 'Góp chung 2 cặp e',
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O góp 2e' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O góp 2e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử O₂ bền vững',
        desc: 'Hai nguyên tử O chia sẻ 2 cặp electron dùng chung, mỗi O đạt vỏ 2, 8 giống khí hiếm Ne.',
        sharedPairs: 2,
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 8], label: 'O (giống Ne)' },
          { symbol: 'O', p: 8, shells: [2, 8], label: 'O (giống Ne)' },
        ],
      },
    ],
    coreExplanation: 'Trong phân tử O₂, hai nguyên tử O góp chung 2 cặp electron để mỗi nguyên tử có 8e lớp ngoài cùng giống Ne.',
  },
  {
    id: 'lk_7_n2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'N₂',
    name: 'Nitrogen',
    title: 'Liên kết cộng hóa trị trong N₂',
    bondKind: 'covalent',
    sharedPairsText: '3 cặp electron dùng chung',
    transferQuestion: 'Hai nguyên tử N dùng chung bao nhiêu cặp electron trong phân tử N₂?',
    transferOptions: ['3 cặp electron dùng chung', '1 cặp electron dùng chung', '2 cặp electron dùng chung', 'N nhường 3e cho N kia'],
    transferAnswerIdx: 0,
    model3dId: 'mol_n2',
    model3dLabel: 'Mô hình 3D N₂',
    nobleGasSummary: 'Mỗi nguyên tử N đều có 8e lớp ngoài cùng giống khí hiếm Ne.',
    steps: [
      {
        title: 'Bước 1: Hai nguyên tử N riêng rẽ',
        desc: 'Mỗi nguyên tử N (Z = 7: 2, 5) có 5e lớp ngoài cùng, cần thêm 3e.',
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N (2, 5)' },
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N (2, 5)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 3 cặp electron',
        desc: 'Mỗi nguyên tử N góp 3 electron, tạo thành 3 cặp electron dùng chung rất bền.',
        transferLabel: 'Góp chung 3 cặp e',
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N góp 3e' },
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N góp 3e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử N₂ bền vững',
        desc: 'Hai nguyên tử N dùng chung 3 cặp electron, mỗi N đạt lớp vỏ 2, 8 giống khí hiếm Ne.',
        sharedPairs: 3,
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 8], label: 'N (giống Ne)' },
          { symbol: 'N', p: 7, shells: [2, 8], label: 'N (giống Ne)' },
        ],
      },
    ],
    coreExplanation: 'Trong phân tử N₂, hai nguyên tử N góp chung 3 cặp electron để mỗi nguyên tử đạt vỏ bền 2, 8 giống Ne.',
  },
  {
    id: 'lk_7_h2o',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'H₂O',
    name: 'Nước (Water)',
    title: 'Liên kết cộng hóa trị trong H₂O',
    bondKind: 'covalent',
    sharedPairsText: '1 cặp electron dùng chung với mỗi nguyên tử H',
    transferQuestion: 'Trong phân tử H₂O, nguyên tử O dùng chung bao nhiêu cặp electron với mỗi nguyên tử H?',
    transferOptions: ['1 cặp với mỗi H (tổng 2 cặp)', '2 cặp với mỗi H', '3 cặp với mỗi H', 'O nhận hẳn 2e từ 2 nguyên tử H'],
    transferAnswerIdx: 0,
    model3dId: 'mol_h2o',
    model3dLabel: 'Mô hình 3D H₂O',
    nobleGasSummary: 'Nguyên tử O có 8e ngoài cùng giống Ne; mỗi nguyên tử H có 2e giống He.',
    steps: [
      {
        title: 'Bước 1: Nguyên tử O và hai nguyên tử H',
        desc: 'O (2, 6) thiếu 2e; mỗi H (1) thiếu 1e.',
        atoms: [
          { symbol: 'H', p: 1, shells: [1], label: 'H (1)' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
          { symbol: 'H', p: 1, shells: [1], label: 'H (1)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 1 cặp với mỗi H',
        desc: 'Nguyên tử O góp chung 1 cặp electron với nguyên tử H bên trái và 1 cặp với nguyên tử H bên phải.',
        transferLabel: '1 cặp e · O · 1 cặp e',
        atoms: [
          { symbol: 'H', p: 1, shells: [1], label: 'H góp 1e' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O góp 2e' },
          { symbol: 'H', p: 1, shells: [1], label: 'H góp 1e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử H₂O bền vững',
        desc: 'O có 8e ngoài cùng giống Ne; mỗi H có 2e giống He (1 cặp dùng chung với mỗi H).',
        sharedPairs: 1,
        atoms: [
          { symbol: 'H', p: 1, shells: [2], label: 'H (giống He)' },
          { symbol: 'O', p: 8, shells: [2, 8], label: 'O (giống Ne)' },
          { symbol: 'H', p: 1, shells: [2], label: 'H (giống He)' },
        ],
      },
    ],
    coreExplanation: 'Trong H₂O, nguyên tử O góp chung 1 cặp electron với mỗi nguyên tử H (liên kết cộng hóa trị).',
  },
  {
    id: 'lk_7_nh3',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 2,
    formula: 'NH₃',
    name: 'Ammonia',
    title: 'Liên kết cộng hóa trị trong NH₃',
    bondKind: 'covalent',
    sharedPairsText: '1 cặp electron dùng chung với mỗi nguyên tử H',
    transferQuestion: 'Trong phân tử NH₃, nguyên tử N dùng chung bao nhiêu cặp electron với mỗi nguyên tử H?',
    transferOptions: ['1 cặp với mỗi H (tổng 3 cặp)', '2 cặp với mỗi H', '3 cặp với mỗi H', 'N nhận hẳn 3e tạo liên kết ion'],
    transferAnswerIdx: 0,
    model3dId: 'mol_nh3',
    model3dLabel: 'Mô hình 3D NH₃',
    nobleGasSummary: 'Nguyên tử N có 8e ngoài cùng giống Ne; mỗi nguyên tử H có 2e giống He.',
    steps: [
      {
        title: 'Bước 1: Nguyên tử N và ba nguyên tử H',
        desc: 'N (2, 5) thiếu 3e; mỗi nguyên tử H (1) thiếu 1e.',
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N (2, 5)' },
          { symbol: '3 H', p: 1, shells: [1], label: '3 nguyên tử H (1)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 1 cặp với mỗi H',
        desc: 'Nguyên tử N góp chung 1 cặp electron với từng nguyên tử trong 3 nguyên tử H.',
        transferLabel: '1 cặp e với mỗi H (3 cặp)',
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 5], label: 'N góp 3e' },
          { symbol: '3 H', p: 1, shells: [1], label: 'Mỗi H góp 1e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử NH₃ bền vững',
        desc: 'N đạt 8e ngoài cùng giống Ne; mỗi H đạt 2e giống He (1 cặp dùng chung với mỗi H).',
        sharedPairs: 1,
        atoms: [
          { symbol: 'N', p: 7, shells: [2, 8], label: 'N (giống Ne)' },
          { symbol: '3 H', p: 1, shells: [2], label: '3 H (giống He)' },
        ],
      },
    ],
    coreExplanation: 'Trong NH₃, nguyên tử N góp chung 1 cặp electron với mỗi nguyên tử H (tổng 3 cặp dùng chung).',
  },
  {
    id: 'lk_7_co2',
    gameId: 'lewis',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b6',
    difficulty: 3,
    formula: 'CO₂',
    name: 'Carbon dioxide',
    title: 'Liên kết cộng hóa trị trong CO₂',
    bondKind: 'covalent',
    sharedPairsText: '2 cặp electron dùng chung với mỗi nguyên tử O',
    transferQuestion: 'Trong phân tử CO₂, nguyên tử C dùng chung bao nhiêu cặp electron với mỗi nguyên tử O?',
    transferOptions: ['2 cặp với mỗi O (tổng 4 cặp)', '1 cặp với mỗi O', '3 cặp với mỗi O', 'C nhường hẳn 4e cho 2 nguyên tử O'],
    transferAnswerIdx: 0,
    model3dId: 'mol_co2',
    model3dLabel: 'Mô hình 3D CO₂',
    nobleGasSummary: 'Nguyên tử C và hai nguyên tử O đều có 8e ngoài cùng giống khí hiếm Ne.',
    steps: [
      {
        title: 'Bước 1: Nguyên tử C và hai nguyên tử O',
        desc: 'C (2, 4) thiếu 4e; mỗi O (2, 6) thiếu 2e.',
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
          { symbol: 'C', p: 6, shells: [2, 4], label: 'C (2, 4)' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O (2, 6)' },
        ],
      },
      {
        title: 'Bước 2: Góp chung 2 cặp với mỗi O',
        desc: 'Nguyên tử C góp chung 2 cặp electron với nguyên tử O bên trái và 2 cặp với nguyên tử O bên phải.',
        transferLabel: '2 cặp e · C · 2 cặp e',
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O góp 2e' },
          { symbol: 'C', p: 6, shells: [2, 4], label: 'C góp 4e' },
          { symbol: 'O', p: 8, shells: [2, 6], label: 'O góp 2e' },
        ],
      },
      {
        title: 'Bước 3: Phân tử CO₂ bền vững',
        desc: 'C liên kết bằng 2 cặp electron dùng chung với mỗi O; cả C và hai O đều đạt vỏ 2, 8 giống khí hiếm Ne.',
        sharedPairs: 2,
        atoms: [
          { symbol: 'O', p: 8, shells: [2, 8], label: 'O (giống Ne)' },
          { symbol: 'C', p: 6, shells: [2, 8], label: 'C (giống Ne)' },
          { symbol: 'O', p: 8, shells: [2, 8], label: 'O (giống Ne)' },
        ],
      },
    ],
    coreExplanation: 'Trong CO₂, nguyên tử C góp chung 2 cặp electron với mỗi nguyên tử O để cả 3 nguyên tử đều có 8e ngoài cùng giống Ne.',
  },
];

// ---------------------------------------------------------------------------
// 5.3 KHỐI LƯỢNG LỚP 7 (mole -> hiển thị "Khối lượng")
// 16 khối lượng phân tử (amu) + 11 phần trăm khối lượng (%), sai số 0.1
// KHÔNG có mol, KHÔNG có thể tích khí.
// ---------------------------------------------------------------------------
const MMASS_LIST = [
  ['H₂O', 18, '2×1 + 16 = 18 amu', ['18 amu', '17 amu', '20 amu', '34 amu']],
  ['CO₂', 44, '12 + 2×16 = 44 amu', ['44 amu', '28 amu', '32 amu', '46 amu']],
  ['NH₃', 17, '14 + 3×1 = 17 amu', ['17 amu', '16 amu', '18 amu', '15 amu']],
  ['CH₄', 16, '12 + 4×1 = 16 amu', ['16 amu', '14 amu', '18 amu', '28 amu']],
  ['SO₂', 64, '32 + 2×16 = 64 amu', ['64 amu', '48 amu', '80 amu', '56 amu']],
  ['HCl', 36.5, '1 + 35,5 = 36,5 amu', ['36,5 amu', '35,5 amu', '37,5 amu', '72 amu']],
  ['NaCl', 58.5, '23 + 35,5 = 58,5 amu', ['58,5 amu', '57,5 amu', '48,5 amu', '60 amu']],
  ['MgO', 40, '24 + 16 = 40 amu', ['40 amu', '36 amu', '44 amu', '56 amu']],
  ['CuO', 80, '64 + 16 = 80 amu', ['80 amu', '72 amu', '88 amu', '96 amu']],
  ['CaCO₃', 100, '40 + 12 + 3×16 = 100 amu', ['100 amu', '84 amu', '98 amu', '106 amu']],
  ['Al₂O₃', 102, '2×27 + 3×16 = 102 amu', ['102 amu', '75 amu', '108 amu', '96 amu']],
  ['Fe₂O₃', 160, '2×56 + 3×16 = 160 amu', ['160 amu', '152 amu', '112 amu', '144 amu']],
  ['H₂SO₄', 98, '2×1 + 32 + 4×16 = 98 amu', ['98 amu', '82 amu', '96 amu', '100 amu']],
  ['NaHCO₃', 84, '23 + 1 + 12 + 3×16 = 84 amu', ['84 amu', '106 amu', '83 amu', '68 amu']],
  ['(NH₂)₂CO', 60, '2×(14 + 2×1) + 12 + 16 = 60 amu', ['60 amu', '46 amu', '58 amu', '76 amu']],
  ['C₆H₁₂O₆', 180, '6×12 + 12×1 + 6×16 = 180 amu', ['180 amu', '168 amu', '192 amu', '156 amu']],
];

const PERCENT_LIST = [
  ['O', 'H₂O', 88.89, '(16 / 18) × 100% ≈ 88,89%', ['88,89%', '11,11%', '80,00%', '75,00%']],
  ['C', 'CO₂', 27.27, '(12 / 44) × 100% ≈ 27,27%', ['27,27%', '72,73%', '33,33%', '42,86%']],
  ['N', 'NH₃', 82.35, '(14 / 17) × 100% ≈ 82,35%', ['82,35%', '17,65%', '77,78%', '87,50%']],
  ['Mg', 'MgO', 60, '(24 / 40) × 100% = 60%', ['60%', '40%', '55%', '65%']],
  ['Cu', 'CuO', 80, '(64 / 80) × 100% = 80%', ['80%', '20%', '75%', '85%']],
  ['Ca', 'CaCO₃', 40, '(40 / 100) × 100% = 40%', ['40%', '12%', '48%', '50%']],
  ['Fe', 'Fe₂O₃', 70, '(2×56 / 160) × 100% = 70%', ['70%', '30%', '65%', '75%']],
  ['Al', 'Al₂O₃', 52.94, '(2×27 / 102) × 100% ≈ 52,94%', ['52,94%', '47,06%', '50,00%', '26,47%']],
  ['O', 'H₂SO₄', 65.31, '(4×16 / 98) × 100% ≈ 65,31%', ['65,31%', '32,65%', '50,00%', '60,00%']],
  ['C', 'NaHCO₃', 14.29, '(12 / 84) × 100% ≈ 14,29%', ['14,29%', '27,38%', '57,14%', '12,00%']],
  ['N', '(NH₂)₂CO', 46.67, '(2×14 / 60) × 100% ≈ 46,67%', ['46,67%', '23,33%', '26,67%', '20,00%']],
];

export const GRADE7_MOLE_TOPICS = [
  { id: 'all', grade: 7, label: 'Tất cả chủ đề lớp 7' },
  { id: 'g7_mmass', grade: 7, label: 'Khối lượng phân tử (amu)' },
  { id: 'g7_percent', grade: 7, label: 'Phần trăm khối lượng (%)' },
];

export const DATA_MOLE_GRADE_7 = [
  ...MMASS_LIST.map(([formula, ans, expr, opts], i) => ({
    id: `mass_7_${String(i + 1).padStart(2, '0')}`,
    gameId: 'mole',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b5',
    topicId: 'g7_mmass',
    topicName: 'Khối lượng phân tử (amu)',
    difficulty: i < 8 ? 1 : 2,
    mode: 'input',
    title: `Tính khối lượng phân tử ${formula}`,
    question: `Tính khối lượng phân tử (amu) của ${formula}. (Cho H = 1; C = 12; N = 14; O = 16; Na = 23; Mg = 24; Al = 27; S = 32; Cl = 35,5; Ca = 40; Fe = 56; Cu = 64)`,
    answer: ans,
    unit: 'amu',
    tolerance: 0.1,
    options: opts,
    correctIndex: 0,
    stepByStepHint: [
      `Xác định số nguyên tử của từng nguyên tố trong công thức ${formula}.`,
      `Cộng tổng khối lượng các nguyên tử: ${expr}.`,
    ],
    coreExplanation: `Khối lượng phân tử của ${formula} bằng tổng khối lượng các nguyên tử tạo nên phân tử: ${expr}.`,
  })),
  ...PERCENT_LIST.map(([el, formula, ans, expr, opts], i) => ({
    id: `pct_7_${String(i + 1).padStart(2, '0')}`,
    gameId: 'mole',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b7',
    topicId: 'g7_percent',
    topicName: 'Phần trăm khối lượng (%)',
    difficulty: i < 6 ? 2 : 3,
    mode: 'input',
    title: `Tính % khối lượng ${el} trong ${formula}`,
    question: `Tính phần trăm khối lượng của nguyên tố ${el} trong ${formula} (làm tròn 2 chữ số thập phân). (Cho H = 1; C = 12; N = 14; O = 16; Na = 23; Mg = 24; Al = 27; S = 32; Cl = 35,5; Ca = 40; Fe = 56; Cu = 64)`,
    answer: ans,
    unit: '%',
    tolerance: 0.1,
    options: opts,
    correctIndex: 0,
    stepByStepHint: [
      `Tính khối lượng phân tử của ${formula}, sau đó lấy tổng khối lượng ${el} chia cho khối lượng phân tử rồi nhân 100%.`,
      `Phép tính: ${expr}.`,
    ],
    coreExplanation: `Phần trăm khối lượng nguyên tố ${el} trong ${formula}: ${expr}.`,
  })),
];

// ---------------------------------------------------------------------------
// 5.4 DANH PHÁP LỚP 7 (nomenclature)
// 32 nguyên tố (20 đầu + 12 thêm) + 31 hợp chất từ 4.2 = 63 mục
// ---------------------------------------------------------------------------
const EXTRA_12_ELEMENTS = [
  ['Cr', 'Chromium', 24],
  ['Mn', 'Manganese', 25],
  ['Fe', 'Iron', 26],
  ['Cu', 'Copper', 29],
  ['Zn', 'Zinc', 30],
  ['Br', 'Bromine', 35],
  ['Ag', 'Silver', 47],
  ['I', 'Iodine', 53],
  ['Ba', 'Barium', 56],
  ['Au', 'Gold', 79],
  ['Hg', 'Mercury', 80],
  ['Pb', 'Lead', 82],
];

export const GRADE7_NOMENCLATURE_ELEMENTS = [
  ...ATOM_BUILD_ELEMENTS.map((e) => ({ symbol: e.symbol, name: e.name, z: e.z })),
  ...EXTRA_12_ELEMENTS.map(([symbol, name, z]) => ({ symbol, name, z })),
];

export const DATA_NOMENCLATURE_GRADE_7 = [
  ...GRADE7_NOMENCLATURE_ELEMENTS.map((el, i) => ({
    id: `nom_7_el_${String(i + 1).padStart(2, '0')}`,
    gameId: 'nomenclature',
    grade: 7,
    chapterId: 'k7_c1',
    lesson: 'k7_b3',
    topicId: 'g7_elements',
    difficulty: i < 20 ? 1 : 2,
    category: 'element',
    title: `${el.symbol} — ${el.name}`,
    formula: el.symbol,
    answer: el.name,
    altAnswers: [],
    coreExplanation: `Kí hiệu hóa học ${el.symbol} ứng với nguyên tố ${el.name} (Z = ${el.z}).`,
  })),
  ...VALENCE_COMPOUNDS.map((c, i) => ({
    id: `nom_7_cmp_${String(i + 1).padStart(2, '0')}`,
    gameId: 'nomenclature',
    grade: 7,
    chapterId: 'k7_c2',
    lesson: 'k7_b7',
    topicId: 'g7_compounds',
    difficulty: c.difficulty,
    category: 'compound',
    title: `${c.formula} — ${c.name}`,
    formula: c.formula,
    answer: c.name,
    altAnswers: [],
    coreExplanation: `Công thức ${c.formula} có tên gọi quốc tế là ${c.name}.`,
  })),
];

// ---------------------------------------------------------------------------
// 5.5 BINGO LỚP 7 (1 bộ 4x4 từ các nguyên tố mục 5.4, mỗi gợi ý chỉ đúng 1 ô)
// ---------------------------------------------------------------------------
export const DATA_BINGO_GRADE_7 = [
  {
    id: 'bng_7_1',
    gameId: 'bingo',
    grade: 7,
    chapterId: 'k7_c1',
    lesson: 'k7_b4',
    difficulty: 2,
    title: 'Bộ Bingo KHTN 7 — Nguyên tố hóa học (16 ô)',
    stepByStepHint: [
      'Đọc kĩ chu kì, nhóm A hoặc đặc điểm riêng của nguyên tố rồi bấm đúng kí hiệu hóa học.',
    ],
    coreExplanation: 'Ôn nhanh kí hiệu, tên quốc tế và vị trí trong bảng tuần hoàn của các nguyên tố trọng tâm KHTN 7.',
    cards: [
      { c: 'H', q: 'Nguyên tố nhẹ nhất (Z = 1), chu kì 1, nhóm IA — Hydrogen.' },
      { c: 'He', q: 'Khí hiếm chu kì 1, nhóm VIIIA (2e lớp ngoài cùng) — Helium.' },
      { c: 'C', q: 'Phi kim chu kì 2, nhóm IVA (Z = 6) — Carbon.' },
      { c: 'N', q: 'Phi kim chu kì 2, nhóm VA, chiếm ~78% không khí — Nitrogen.' },
      { c: 'O', q: 'Phi kim chu kì 2, nhóm VIA, duy trì sự cháy và hô hấp — Oxygen.' },
      { c: 'Ne', q: 'Khí hiếm chu kì 2, nhóm VIIIA (Z = 10) — Neon.' },
      { c: 'Na', q: 'Kim loại kiềm chu kì 3, nhóm IA (Z = 11) — Sodium.' },
      { c: 'Mg', q: 'Kim loại chu kì 3, nhóm IIA (Z = 12) — Magnesium.' },
      { c: 'Al', q: 'Kim loại chu kì 3, nhóm IIIA (Z = 13) — Aluminium.' },
      { c: 'S', q: 'Phi kim rắn màu vàng, chu kì 3, nhóm VIA (Z = 16) — Sulfur.' },
      { c: 'Cl', q: 'Phi kim chu kì 3, nhóm VIIA (Z = 17) — Chlorine.' },
      { c: 'K', q: 'Kim loại kiềm chu kì 4, nhóm IA (Z = 19) — Potassium.' },
      { c: 'Ca', q: 'Kim loại chu kì 4, nhóm IIA (Z = 20) — Calcium.' },
      { c: 'Fe', q: 'Kim loại có tính nhiễm từ, kí hiệu từ tiếng Latin Ferrum — Iron.' },
      { c: 'Br', q: 'Phi kim duy nhất ở thể lỏng ở điều kiện thường — Bromine.' },
      { c: 'Hg', q: 'Kim loại duy nhất ở thể lỏng ở điều kiện thường — Mercury.' },
    ],
  },
];
