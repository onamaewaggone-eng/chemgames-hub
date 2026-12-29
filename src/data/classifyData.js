// ==================== DỮ LIỆU TRÒ "PHÂN LOẠI CHẤT & THANG pH" (KHTN 8 & 9) ====================
import lop8PhanLoai from './lop8/phanloai.json';
import lop9PhanLoai from './lop9/phanloai.json';

export const GRADE8_NHOM = lop8PhanLoai.nhom;
export const GRADE8_PH_SAMPLES = lop8PhanLoai.ph.map(([name, min, max], i) => ({
  id: `ph_8_${String(i + 1).padStart(2, '0')}`,
  name,
  min: Number(min),
  max: Number(max),
}));

/**
 * Lí do 1 dòng khi xếp sai thẻ ở lớp 8 (mục 5.1).
 */
export function getGrade8ClassifyReason(formula, rawGroup) {
  const map = {
    oxide_base: `${formula} là oxide kim loại tác dụng với acid tạo muối và nước (oxide base).`,
    oxide_acid: `${formula} là oxide phi kim tác dụng với base tạo muối và nước (oxide acid).`,
    oxide_trung_tinh: `${formula} không tác dụng với acid, base nên là oxide trung tính.`,
    oxide_luong_tinh: `${formula} tác dụng được với cả acid và base nên là oxide lưỡng tính.`,
    acid: `${formula} phân tử có nguyên tử H liên kết với gốc acid nên là acid.`,
    base_tan: `${formula} là hydroxide của kim loại kiềm/Ba/Ca nên là base tan.`,
    base_khong_tan: `${formula} là hydroxide không tan trong nước (base không tan).`,
    muoi_tan: `${formula} là muối tan tốt trong nước theo bảng tính tan.`,
    muoi_khong_tan: `${formula} là muối không tan (kết tủa) trong nước.`,
  };
  return map[rawGroup] || `${formula} thuộc nhóm ${rawGroup}.`;
}

export const GRADE8_CLASSIFY_LEVELS = {
  easy: {
    id: 'cls_8_easy',
    level: 'easy',
    label: 'Dễ: Oxide · Acid · Base · Muối',
    lesson: 'k8_b10',
    difficulty: 1,
    baskets: [
      { id: 'oxide', title: 'Oxide', rawGroups: ['oxide_base', 'oxide_acid', 'oxide_trung_tinh', 'oxide_luong_tinh'] },
      { id: 'acid', title: 'Acid', rawGroups: ['acid'] },
      { id: 'base', title: 'Base', rawGroups: ['base_tan', 'base_khong_tan'] },
      { id: 'muoi', title: 'Muối', rawGroups: ['muoi_tan', 'muoi_khong_tan'] },
    ],
  },
  medium: {
    id: 'cls_8_medium',
    level: 'medium',
    label: 'Vừa: 4 loại Oxide',
    lesson: 'k8_b10',
    difficulty: 2,
    baskets: [
      { id: 'oxide_base', title: 'Oxide base', rawGroups: ['oxide_base'] },
      { id: 'oxide_acid', title: 'Oxide acid', rawGroups: ['oxide_acid'] },
      { id: 'oxide_luong_tinh', title: 'Oxide lưỡng tính', rawGroups: ['oxide_luong_tinh'] },
      { id: 'oxide_trung_tinh', title: 'Oxide trung tính', rawGroups: ['oxide_trung_tinh'] },
    ],
  },
  hard: {
    id: 'cls_8_hard',
    level: 'hard',
    label: 'Khó: Tính tan Base & Muối',
    lesson: 'k8_b11',
    difficulty: 3,
    baskets: [
      { id: 'base_tan', title: 'Base tan', rawGroups: ['base_tan'] },
      { id: 'base_khong_tan', title: 'Base không tan', rawGroups: ['base_khong_tan'] },
      { id: 'muoi_tan', title: 'Muối tan', rawGroups: ['muoi_tan'] },
      { id: 'muoi_khong_tan', title: 'Muối không tan', rawGroups: ['muoi_khong_tan'] },
    ],
  },
};

function seededShuffle(arr, seed) {
  const out = [...arr];
  let x = (seed * 9301 + 49297) % 233280;
  for (let i = out.length - 1; i > 0; i -= 1) {
    x = (x * 9301 + 49297) % 233280;
    const j = x % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Sinh đúng 8 thẻ cho một lượt chơi ở mức Dễ / Vừa / Khó lớp 8 (ưu tiên phủ đều 4 giỏ).
 */
export function buildGrade8ClassifyRound(levelKey = 'easy', roundIdx = 0) {
  const cfg = GRADE8_CLASSIFY_LEVELS[levelKey] || GRADE8_CLASSIFY_LEVELS.easy;
  const perBasket = cfg.baskets.map((b) => {
    const list = [];
    for (const rg of b.rawGroups) {
      for (const formula of GRADE8_NHOM[rg] || []) {
        list.push({
          id: `${levelKey}_${formula}`,
          label: formula,
          basketId: b.id,
          rawGroup: rg,
          reason: getGrade8ClassifyReason(formula, rg),
        });
      }
    }
    return seededShuffle(list, roundIdx * 19 + b.id.length * 7 + 3);
  });

  // Lấy đều từ mỗi giỏ (tối đa 2 thẻ/giỏ) rồi bổ sung cho đủ 8 thẻ
  const picked = [];
  for (let pass = 0; pass < 2; pass += 1) {
    for (const bucket of perBasket) {
      if (bucket[pass] && picked.length < 8) {
        picked.push(bucket[pass]);
      }
    }
  }
  if (picked.length < 8) {
    const rest = perBasket.flat().filter((c) => !picked.some((p) => p.id === c.id));
    for (const c of rest) {
      if (picked.length >= 8) break;
      picked.push(c);
    }
  }

  return {
    baskets: cfg.baskets.map((b) => ({ id: b.id, title: b.title })),
    cards: seededShuffle(picked, roundIdx * 31 + 11),
  };
}

/**
 * Kiểm tra vị trí pH học sinh đặt theo đúng mục 5.2:
 * - Mở rộng ±1 đơn vị từ [min, max], nhưng mẫu nằm hẳn một phía của 7 phải giữ đúng phía đó.
 * - Nước tinh khiết (7..7): nhận từ 6,5 đến 7,5.
 */
export function validatePhPlacement(sample, placedPh) {
  const val = Number(placedPh);
  if (!sample || !Number.isFinite(val)) return { ok: false, minOk: 0, maxOk: 0 };

  if (sample.min === 7 && sample.max === 7) {
    return { ok: val >= 6.5 && val <= 7.5, minOk: 6.5, maxOk: 7.5 };
  }
  if (sample.max < 7) {
    const minOk = Math.max(0, Number((sample.min - 1).toFixed(2)));
    const maxOk = Math.min(6.99, Number((sample.max + 1).toFixed(2)));
    return { ok: val >= minOk && val < 7 && val <= maxOk, minOk, maxOk };
  }
  if (sample.min > 7) {
    const minOk = Math.max(7.01, Number((sample.min - 1).toFixed(2)));
    const maxOk = Math.min(14, Number((sample.max + 1).toFixed(2)));
    return { ok: val > 7 && val >= minOk && val <= maxOk, minOk, maxOk };
  }
  const minOk = Math.max(0, Number((sample.min - 1).toFixed(2)));
  const maxOk = Math.min(14, Number((sample.max + 1).toFixed(2)));
  return { ok: val >= minOk && val <= maxOk, minOk, maxOk };
}

/**
 * Màu quỳ tím và phenolphthalein theo đúng mục 5.3.
 */
export function getIndicatorColorsForPh(ph) {
  const v = Number(ph);
  const litmus =
    v < 5
      ? { label: 'Quỳ tím hóa đỏ', bg: '#FEE2E2', border: '#DC2626', text: '#991B1B', swatch: '#DC2626' }
      : v <= 8
        ? { label: 'Quỳ tím giữ màu tím', bg: '#EDE9FE', border: '#7C3AED', text: '#5B21B6', swatch: '#7C3AED' }
        : { label: 'Quỳ tím hóa xanh', bg: '#DBEAFE', border: '#2563EB', text: '#1E40AF', swatch: '#2563EB' };

  const pheno =
    v < 8.2
      ? { label: 'Phenolphthalein không màu', bg: '#F8FAFC', border: '#CBD5E1', text: '#334155', swatch: '#FFFFFF' }
      : { label: 'Phenolphthalein hóa hồng', bg: '#FCE7F3', border: '#EC4899', text: '#9D174D', swatch: '#EC4899' };

  return { litmus, pheno };
}

export const DATA_CLASSIFY_GRADE_8 = [
  ...Object.values(GRADE8_CLASSIFY_LEVELS).map((cfg) => ({
    id: cfg.id,
    gameId: 'classify',
    grade: 8,
    chapterId: 'k8_c2',
    lesson: cfg.lesson,
    difficulty: cfg.difficulty,
    kind: 'sort_g8',
    levelKey: cfg.level,
    title: `Phân loại chất – ${cfg.label}`,
    stepByStepHint: ['Dựa vào thành phần hóa học và bảng tính tan để xếp từng chất vào đúng giỏ.'],
    coreExplanation: `Phân loại chuẩn 39 chất vô cơ trọng tâm KHTN 8 (${cfg.label}).`,
  })),
  {
    id: 'cls_8_ph_scale',
    gameId: 'classify',
    grade: 8,
    chapterId: 'k8_c2',
    lesson: 'k8_b9',
    difficulty: 2,
    kind: 'ph_scale',
    title: 'Thang pH (0–14) & Chất chỉ thị màu',
    stepByStepHint: [
      'pH < 7 là môi trường acid, pH = 7 là trung tính, pH > 7 là môi trường base.',
      'Quỳ đỏ khi pH < 5, tím từ 5 đến 8, xanh khi pH > 8; phenolphthalein hóa hồng từ pH ≥ 8,2.',
    ],
    coreExplanation: '12 mẫu thực tế trên thang pH 0–14 kèm màu quỳ tím và phenolphthalein.',
  },
];

// ==================== LỚP 9: 4 BỘ PHÂN LOẠI CHẤT (MỤC 5.4 & 5.5) ====================
const INORGANIC_CARBON_EXCEPTIONS = new Set(['CO', 'CO₂', 'H₂CO₃', 'CaCO₃', 'Na₂CO₃', 'NaHCO₃']);

export function getGrade9ClassifyReason(setKey, basketTitle, formula) {
  if (setKey === 'huu_co_vo_co') {
    if (basketTitle === 'Vô cơ') {
      if (INORGANIC_CARBON_EXCEPTIONS.has(formula) || /C(?![a-z])/.test(formula)) {
        return 'Có carbon nhưng thuộc nhóm ngoại lệ: CO, CO₂, H₂CO₃, muối carbonate';
      }
      return 'Không chứa carbon, thuộc nhóm chất vô cơ';
    }
    return 'Hợp chất của carbon thuộc nhóm Hữu cơ';
  }
  if (setKey === 'loai_chat_huu_co') {
    if (basketTitle === 'Alkane') return 'Chỉ có liên kết đơn';
    if (basketTitle === 'Alkene') return 'Có một liên kết đôi C=C';
    return 'Ngoài C và H còn có nguyên tố khác';
  }
  if (setKey === 'tach_kim_loai') {
    if (/điện phân nóng chảy/i.test(basketTitle)) {
      return 'Kim loại hoạt động mạnh, C và CO không khử được oxide';
    }
    return 'Kim loại hoạt động trung bình hoặc yếu';
  }
  // thuc_pham_vat_lieu: chỉ cần ghi tên giỏ đúng
  return `Thuộc nhóm: ${basketTitle}`;
}

const G9_CLASSIFY_META = [
  { key: 'huu_co_vo_co', title: 'Hữu cơ hay vô cơ', shortTitle: 'Hữu cơ / Vô cơ', chapterId: 'k9_c7', lesson: 'k9_b22', difficulty: 1 },
  { key: 'loai_chat_huu_co', title: 'Alkane, alkene, dẫn xuất', shortTitle: 'Alkane · Alkene · Dẫn xuất', chapterId: 'k9_c7', lesson: 'k9_b24', difficulty: 2 },
  { key: 'thuc_pham_vat_lieu', title: 'Thực phẩm và vật liệu', shortTitle: 'Thực phẩm & Vật liệu', chapterId: 'k9_c9', lesson: 'k9_b32', difficulty: 2 },
  { key: 'tach_kim_loai', title: 'Cách tách kim loại', shortTitle: 'Cách tách kim loại', chapterId: 'k9_c6', lesson: 'k9_b20', difficulty: 2 },
];

export const DATA_CLASSIFY_GRADE_9 = G9_CLASSIFY_META.map((meta, idx) => {
  const rawGroups = lop9PhanLoai.nhom[meta.key] || {};
  const entries = Object.entries(rawGroups);
  const baskets = entries.map(([title], bIdx) => ({
    id: `${meta.key}_b${bIdx}`,
    title,
  }));

  // Rút tối đa 8 thẻ, đảm bảo giỏ nào cũng có ít nhất 1 thẻ (ưu tiên phân bố đều)
  const perBasket = entries.map(([title, formulas], bIdx) => {
    const bId = `${meta.key}_b${bIdx}`;
    const list = formulas.map((f) => ({
      id: `${meta.key}_${f}`,
      label: f,
      basketId: bId,
      reason: getGrade9ClassifyReason(meta.key, title, f),
    }));
    return seededShuffle(list, idx * 23 + bIdx * 11 + 5);
  });

  const picked = [];
  for (let pass = 0; pass < 4 && picked.length < 8; pass += 1) {
    for (const bucket of perBasket) {
      if (bucket[pass] && picked.length < 8) {
        picked.push(bucket[pass]);
      }
    }
  }

  return {
    id: `cls_9_${meta.key}`,
    gameId: 'classify',
    grade: 9,
    chapterId: meta.chapterId,
    lesson: meta.lesson,
    difficulty: meta.difficulty,
    kind: 'sort_g9',
    setKey: meta.key,
    title: meta.title,
    shortTitle: meta.shortTitle,
    baskets,
    cards: seededShuffle(picked, idx * 37 + 19),
    stepByStepHint: [`Phân loại đúng các chất trong bộ "${meta.title}" vào ${baskets.length} giỏ.`],
    coreExplanation: `Phân loại chuẩn theo SGK KHTN 9 (${meta.title}).`,
  };
});
