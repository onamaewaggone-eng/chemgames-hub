import { CURRICULUM_TREE } from './curriculumKNTT';

// ==================== MODULE 1: TYPES ====================
/**
 * @typedef {8 | 9 | 10 | 11 | 12} GradeLevel
 * @typedef {'lewis' | 'balance' | 'ir' | 'isomer' | 'nomenclature' | 'hybridization' | 'bingo' | 'drill' | 'orbital' | 'lab' | 'electro_eq' | 'mole' | 'metal' | 'periodic_trend' | 'intermolecular' | 'thermo_kinetics'} GameId
 *
 * @typedef {Object} BaseGameItem
 * @property {string} id - Mã định danh duy nhất
 * @property {GameId} gameId - Mã trò chơi
 * @property {GradeLevel} grade - Khối lớp (8 | 9 | 10 | 11 | 12)
 * @property {string} chapterId - Mã chương theo CURRICULUM_KNTT
 * @property {string} [lesson] - Mã bài học theo curriculumKNTT.js (ví dụ 'k9_b26', 'k11_b20', 'k12_b1')
 * @property {string} title - Tiêu đề ngắn hiển thị trong Dropdown Teacher Mode
 * @property {boolean} [isElectiveTopic] - Đánh dấu [Chuyên đề]
 * @property {string[]} stepByStepHint - Mảng các bước gợi ý suy luận
 * @property {string} coreExplanation - Giải thích bản chất ngắn gọn 2-3 dòng
 */
export const TYPES = {
  GRADES: [7, 8, 9, 10, 11, 12],
  REQUIRED_FIELDS: ['id', 'gameId', 'grade', 'chapterId', 'title', 'stepByStepHint', 'coreExplanation'],
};

// ==================== MODULE 2: CURRICULUM_KNTT (Dẫn xuất từ curriculumKNTT.js) ====================
export const CURRICULUM_KNTT = Object.fromEntries(
  Object.entries(CURRICULUM_TREE).map(([grade, info]) => [
    grade,
    info.chapters.map(ch => ({ id: ch.id, label: ch.label })),
  ])
);

// ==================== MODULE 3: THỨ TỰ BÀI HỌC CHUẨN SGK KNTT 8–12 ====================
const TOPIC_CURRICULUM_META = {
  // KHTN 8
  g8_convert:    { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b3', order: 80101, label: 'Ch. I: Chuyển đổi Mol ↔ m ↔ V (đkc) ↔ hạt' },
  g8_density:    { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b3', order: 80102, label: 'Ch. I: Tỉ khối chất khí d(A/B)' },
  g8_solubility: { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b4', order: 80103, label: 'Ch. I: Độ tan S & Dung dịch bão hòa' },
  g8_conc:       { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b4', order: 80104, label: 'Ch. I–II: Nồng độ C%, C_M & Phân bón' },
  g8_pha:        { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b4', order: 80104.5, label: 'Bài 4: Pha dung dịch' },
  g8_btkl:       { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b5', order: 80105, label: 'Bài 5: Bảo toàn khối lượng' },
  g8_pt:         { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b6', order: 80106, label: 'Bài 6: Tính theo phương trình hóa học' },
  g8_chat_du:    { grade: 8, chapterId: 'k8_c1', lesson: 'k8_b6', order: 80106.5, label: 'Bài 6: Chất hết, chất dư' },
  g8_acid:       { grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8',  order: 80201, label: 'Bài 8: Acid' },
  g8_base:       { grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9',  order: 80202, label: 'Bài 9: Base. Thang pH' },
  g8_oxide:      { grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', order: 80203, label: 'Bài 10: Oxide' },
  g8_salt:       { grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', order: 80204, label: 'Bài 11: Muối' },

  // KHTN 9
  g9_metal_prop:     { grade: 9, chapterId: 'k9_c6', lesson: 'k9_b18', order: 90101, label: 'Bài 18: Tính chất chung của kim loại' },
  g9_activity:       { grade: 9, chapterId: 'k9_c6', lesson: 'k9_b19', order: 90102, label: 'Bài 19: Dãy hoạt động hóa học' },
  g9_nonmetal_alloy: { grade: 9, chapterId: 'k9_c6', lesson: 'k9_b20', order: 90103, label: 'Bài 20–21: Tách kim loại, Hợp kim & Phi kim' },
  g9_stoich:         { grade: 9, chapterId: 'k9_c6', order: 90110, label: 'Ch. VI–VIII: Tính theo PTHH & Lượng dư – hết' },
  g9_yield:          { grade: 9, chapterId: 'k9_c6', order: 90120, label: 'Ch. VI–VIII: Hiệu suất phản ứng H%' },
  g9_hydrocarbon:    { grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23', order: 90202, label: 'Bài 23–24: Alkane & Alkene' },
  g9_alc_acid:       { grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26', order: 90301, label: 'Bài 26–27: Ethylic alcohol & Acetic acid' },

  // Hóa 10 (chuẩn theo 7 chương SGK KNTT: k10_c1 .. k10_c7)
  k10_ao:            { grade: 10, chapterId: 'k10_c1', order: 100101,   label: 'Ch. 1: Cấu tạo nguyên tử & Ô lượng tử (AO)' },
  g10_atom:          { grade: 10, chapterId: 'k10_c1', order: 100101.2, label: 'Ch. 1: Hạt cơ bản, Ion & Đồng vị (MS)' },
  k10_ion_ao:        { grade: 10, chapterId: 'k10_c1', order: 100101.5, label: 'Ch. 1: Cấu hình & Ô lượng tử Ion' },
  k10_trend:         { grade: 10, chapterId: 'k10_c2', order: 100201,   label: 'Ch. 2: Bảng tuần hoàn & Quy luật biến thiên' },
  g10_periodic:      { grade: 10, chapterId: 'k10_c2', order: 100202,   label: 'Ch. 2: Vị trí BTH, Oxide & Hydride' },
  electronegativity: { grade: 10, chapterId: 'k10_c2', order: 100211, label: 'Ch. 2: Độ âm điện (χ)' },
  atomic_radius:     { grade: 10, chapterId: 'k10_c2', order: 100212, label: 'Ch. 2: Bán kính nguyên tử (R)' },
  metal_nonmetal:    { grade: 10, chapterId: 'k10_c2', order: 100213, label: 'Ch. 2: Tính kim loại / Phi kim' },
  acid_strength:     { grade: 10, chapterId: 'k10_c2', order: 100214, label: 'Ch. 2: Tính Acid của oxide & hydroxide' },
  base_strength:     { grade: 10, chapterId: 'k10_c2', order: 100215, label: 'Ch. 2: Tính Base của oxide & hydroxide' },
  g10_inorg:         { grade: 10, chapterId: 'k10_c3', order: 100305, label: 'Ch. 3–4: Hợp chất vô cơ trọng tâm' },
  g10_cons:          { grade: 10, chapterId: 'k10_c4', order: 100401, label: 'Ch. 4: Bảo toàn khối lượng & electron' },
  g10_enthalpy:      { grade: 10, chapterId: 'k10_c5', order: 100501, label: 'Ch. 5: Biến thiên enthalpy ΔᵣH°₂₉₈' },
  g10_kinetics:      { grade: 10, chapterId: 'k10_c6', order: 100601, label: 'Ch. 6: Tốc độ phản ứng & Hệ số Van\'t Hoff γ' },
  g10_halogen:       { grade: 10, chapterId: 'k10_c7', order: 100701, label: 'Ch. 7: Nhóm Halogen & Ion X⁻' },

  // Hóa 11
  g11_kc:        { grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', order: 110101, label: 'Bài 1: Hằng số cân bằng Kc & Chuyển dịch' },
  g11_dilute_ph: { grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', order: 110102, label: 'Bài 2: Pha loãng C₁V₁ = C₂V₂ & Tính pH' },
  g11_yield:     { grade: 11, chapterId: 'k11_c2', lesson: 'k11_b5', order: 110202, label: 'Bài 5: Tổng hợp NH₃ & Ester hóa' },
  g10_n_s:       { grade: 11, chapterId: 'k11_c2', order: 110205, label: 'Ch. 2: Nitrogen, HNO₃ & Sulfur, H₂SO₄' },
  g11_alkane:      { grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15', order: 110401, label: 'Bài 15: Alkane (gồm iso-, neo-)' },
  g11_cycloalkane: { grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15', order: 110401.5, label: 'Bài 15: Cycloalkane' },
  g11_alkene:      { grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16', order: 110402, label: 'Bài 16: Alkene (gồm cis-/trans-)' },
  g11_alkyne:      { grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16', order: 110402.5, label: 'Bài 16: Alkyne' },
  g11_arene:       { grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17', order: 110403, label: 'Bài 17: Arene (Hydrocarbon thơm)' },
  g11_halogen:     { grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19', order: 110501, label: 'Bài 19: Dẫn xuất halogen' },
  g11_alcohol:     { grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20', order: 110502, label: 'Bài 20: Alcohol' },
  g11_phenol:      { grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21', order: 110503, label: 'Bài 21: Phenol' },
  g11_aldehyde:    { grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23', order: 110601, label: 'Bài 23: Aldehyde' },
  g11_ketone:      { grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23', order: 110601.5, label: 'Bài 23: Ketone' },
  g11_acid:        { grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24', order: 110602, label: 'Bài 24: Carboxylic acid' },

  // Hóa 12
  g12_ester:        { grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1', order: 120101, label: 'Bài 1: Ester' },
  g12_lipid:        { grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1', order: 120102, label: 'Bài 1: Lipid & Chất béo' },
  g12_ester_ferm:   { grade: 12, chapterId: 'k12_c1', order: 120103, label: 'Ch. 1–2: Xà phòng hóa & Lên men' },
  g12_carb:         { grade: 12, chapterId: 'k12_c2', lesson: 'k12_b4', order: 120201, label: 'Bài 4–6: Carbohydrate' },
  g12_amine:        { grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8', order: 120301, label: 'Bài 8: Amine' },
  g12_amino:        { grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9', order: 120302, label: 'Bài 9: Amino acid & Peptide' },
  g12_polymer:      { grade: 12, chapterId: 'k12_c4', lesson: 'k12_b12', order: 120401, label: 'Bài 12–13: Polymer' },
  g12_elec_metal:   { grade: 12, chapterId: 'k12_c5', order: 120501, label: 'Ch. 5–6: Điện phân & Luyện kim có H%' },
  g12_general_prep: { grade: 12, chapterId: 'k12_c6', order: 120601, label: 'Ch. 5–6: Đại cương, Thế E°, Điều chế & Ăn mòn' },
  g12_ia_iia:       { grade: 12, chapterId: 'k12_c7', order: 120701, label: 'Ch. 7: Nhóm IA (Kiềm) & Nhóm IIA (Kiềm thổ)' },
  k12_ion_ao:       { grade: 12, chapterId: 'k12_c8', order: 120800.5, label: 'Ch. 8: Cấu hình & Ô lượng tử Ion' },
  g12_al_fe:        { grade: 12, chapterId: 'k12_c8', order: 120801, label: 'Ch. 6 & 8: Nhôm (Al), Sắt (Fe) & Chuyển tiếp' },
};

const CHAPTER_ORDER_MAP = {};
const LESSON_ORDER_MAP = {};

Object.entries(CURRICULUM_TREE).forEach(([gradeKey, info]) => {
  const g = Number(gradeKey);
  let regularIdx = 0;
  info.chapters.forEach((ch) => {
    // Chương Mở đầu (k10_c0) dùng slot 0 (100000) để không dịch chuyển thứ tự 100100..100800 của Chương 1..7 & CĐ1
    let chapterSlot;
    if (ch.id === 'k10_c0') {
      chapterSlot = 0;
    } else {
      regularIdx += 1;
      chapterSlot = regularIdx;
    }
    const baseChapterOrder = g * 10000 + chapterSlot * 100;
    CHAPTER_ORDER_MAP[ch.id] = {
      key: ch.id,
      order: baseChapterOrder,
      label: ch.label,
      grade: g,
      chapterId: ch.id,
      lessonId: null,
    };
    (ch.lessons || []).forEach((les, lesIdx) => {
      LESSON_ORDER_MAP[les.id] = {
        key: les.id,
        order: baseChapterOrder + (lesIdx + 1),
        label: `${les.code}: ${les.title}`,
        shortLabel: `${les.code}: ${les.title}`,
        grade: g,
        chapterId: ch.id,
        lessonId: les.id,
      };
    });
  });
});

export const CURRICULUM_ORDER = {
  chapters: CHAPTER_ORDER_MAP,
  lessons: LESSON_ORDER_MAP,
  topics: TOPIC_CURRICULUM_META,
};

/**
 * Trả về metadata chuẩn hóa (key nhóm, thứ tự SGK KNTT, nhãn hiển thị) cho một item bất kỳ.
 */
export function getLessonMeta(item) {
  if (!item) {
    return { key: 'unknown', order: 999999, label: 'Khác', grade: 99, chapterId: '', chapterLabel: '', chapterOrder: 999999, lessonId: null };
  }
  const g = Number(item.grade) || 99;
  const resolveChapterInfo = (chId, fallbackGrade) => {
    const chMeta = chId && CHAPTER_ORDER_MAP[chId] ? CHAPTER_ORDER_MAP[chId] : null;
    return {
      chapterLabel: chMeta?.label || '',
      chapterOrder: chMeta?.order || fallbackGrade * 10000 + 999,
    };
  };

  // 1. Ưu tiên bài học cụ thể nếu tồn tại hợp lệ trong CURRICULUM_TREE
  if (item.lesson && LESSON_ORDER_MAP[item.lesson]) {
    const lMeta = LESSON_ORDER_MAP[item.lesson];
    return { ...lMeta, ...resolveChapterInfo(lMeta.chapterId, lMeta.grade) };
  }

  // 2. Tiếp theo ưu tiên topicId chuyên biệt (Nomenclature, Mole, Metal, PeriodicTrend, Orbital)
  if (item.topicId && TOPIC_CURRICULUM_META[item.topicId]) {
    const tMeta = TOPIC_CURRICULUM_META[item.topicId];
    const effChId = item.chapterId || tMeta.chapterId || '';
    return {
      key: item.topicId,
      order: tMeta.order,
      label: item.topicName || tMeta.label,
      grade: tMeta.grade || g,
      chapterId: effChId,
      ...resolveChapterInfo(effChId, tMeta.grade || g),
      lessonId: item.lesson || tMeta.lesson || null,
    };
  }

  // 3. Tiếp theo xét chapterId trong CURRICULUM_TREE
  const chKey = item.chapterId || (item.lesson && CHAPTER_ORDER_MAP[item.lesson] ? item.lesson : '');
  if (chKey && CHAPTER_ORDER_MAP[chKey]) {
    const cMeta = CHAPTER_ORDER_MAP[chKey];
    return { ...cMeta, chapterLabel: cMeta.label, chapterOrder: cMeta.order };
  }

  // 4. Fallback an toàn
  return {
    key: `g${g}_other`,
    order: g * 10000 + 999,
    label: item.topicName || item.topic || `Lớp ${g}`,
    grade: g,
    chapterId: item.chapterId || '',
    chapterLabel: '',
    chapterOrder: g * 10000 + 999,
    lessonId: null,
  };
}

export function getLessonOrder(itemOrKey) {
  if (typeof itemOrKey === 'string') {
    if (LESSON_ORDER_MAP[itemOrKey]) return LESSON_ORDER_MAP[itemOrKey].order;
    if (TOPIC_CURRICULUM_META[itemOrKey]) return TOPIC_CURRICULUM_META[itemOrKey].order;
    if (CHAPTER_ORDER_MAP[itemOrKey]) return CHAPTER_ORDER_MAP[itemOrKey].order;
    return 999999;
  }
  return getLessonMeta(itemOrKey).order;
}

export function getLessonLabel(itemOrKey) {
  if (typeof itemOrKey === 'string') {
    if (LESSON_ORDER_MAP[itemOrKey]) return LESSON_ORDER_MAP[itemOrKey].label;
    if (TOPIC_CURRICULUM_META[itemOrKey]) return TOPIC_CURRICULUM_META[itemOrKey].label;
    if (CHAPTER_ORDER_MAP[itemOrKey]) return CHAPTER_ORDER_MAP[itemOrKey].label;
    return itemOrKey;
  }
  return getLessonMeta(itemOrKey).label;
}

/**
 * Sắp xếp mảng câu hỏi/bài tập đúng theo tiến trình Khối lớp (8→12) → Chương → Bài học SGK KNTT,
 * trong cùng bài học ưu tiên theo độ khó tăng dần (1 → 5).
 */
export function sortItemsByCurriculum(items) {
  if (!Array.isArray(items)) return [];
  return [...items].sort((a, b) => {
    const ea = a?.sortAtEnd ? 1 : 0;
    const eb = b?.sortAtEnd ? 1 : 0;
    if (ea !== eb) return ea - eb;
    const oa = getLessonOrder(a);
    const ob = getLessonOrder(b);
    if (oa !== ob) return oa - ob;
    const da = Number(a?.difficulty) || 2;
    const db = Number(b?.difficulty) || 2;
    if (da !== db) return da - db;
    return 0;
  });
}

/**
 * Xác định thông số tiến độ chương/bài học sớm nhất & trọng tâm của một trò chơi trong khối lớp cụ thể (hoặc toàn khóa).
 */
export function getGameCurriculumProgress(gameId, items = [], gradeFilter = 'all') {
  const hasGrade = gradeFilter !== 'all' && gradeFilter !== null && gradeFilter !== undefined && gradeFilter !== '';
  const targetGrade = hasGrade ? Number(gradeFilter) : null;
  const matched = (items || []).filter(
    (it) => it && it.gameId === gameId && (targetGrade === null || Number(it.grade) === targetGrade),
  );

  if (matched.length === 0) {
    return {
      gameId,
      count: 0,
      earliestChapterId: '',
      earliestChapterLabel: '',
      earliestChapterOrder: 999999,
      avgChapterOrder: 999999,
      earliestLessonOrder: 999999,
    };
  }

  let earliestChapterOrder = 999999;
  let earliestChapterId = '';
  let earliestChapterLabel = '';
  let earliestLessonOrder = 999999;
  let chapterSum = 0;

  for (const it of matched) {
    const meta = getLessonMeta(it);
    const chOrd = meta.chapterOrder || CHAPTER_ORDER_MAP[it.chapterId]?.order || meta.order || 999999;
    const lesOrd = meta.order || 999999;
    chapterSum += chOrd;

    if (chOrd < earliestChapterOrder) {
      earliestChapterOrder = chOrd;
      earliestChapterId = meta.chapterId || it.chapterId || '';
      earliestChapterLabel = meta.chapterLabel || CHAPTER_ORDER_MAP[it.chapterId]?.label || '';
    }
    if (lesOrd < earliestLessonOrder) {
      earliestLessonOrder = lesOrd;
    }
  }

  return {
    gameId,
    count: matched.length,
    earliestChapterId,
    earliestChapterLabel,
    earliestChapterOrder,
    avgChapterOrder: Math.round(chapterSum / matched.length),
    earliestLessonOrder,
  };
}

/**
 * Sắp xếp danh sách trò chơi theo đúng trình tự tiến độ chương học SGK Kết nối tri thức:
 * - Khi lọc theo 1 khối lớp cụ thể (8..12): ưu tiên chương xuất hiện sớm nhất -> chương trọng tâm -> bài sớm nhất -> tổng ôn (Bingo) -> num mặc định.
 * - Khi xem toàn khóa ('all'): giữ trình tự mạch kiến thức chuẩn 1 → 16.
 */
export const GRADE_EXPLICIT_GAME_ORDER = Object.freeze({
  7: Object.freeze(['drill', 'atom_build', 'periodic_trend', 'lewis', 'valence', 'mole', 'nomenclature', 'bingo']),
  8: Object.freeze(['drill', 'balance', 'mole', 'thermo_kinetics', 'react_check', 'classify', 'lab', 'nomenclature', 'valence', 'bingo']),
  9: Object.freeze(['drill', 'reaction_chain', 'react_check', 'classify', 'balance', 'mole', 'metal', 'isomer', 'nomenclature', 'lab', 'bingo']),
  11: Object.freeze([
    'drill',
    'can_bang',
    'ph_chuan_do',
    'nito_luu_huynh',
    'ctpt_tach',
    'danh_phap_hc',
    'nomenclature',
    'isomer',
    'hydrocarbon',
    'alcohol_phenol',
    'carbonyl_acid',
    'mole',
    'electro_eq',
    'ir',
    'metal',
    'balance',
    'lab',
    'bingo',
  ]),
  12: Object.freeze([
    'drill',
    'ester_lipid',
    'carbohydrate',
    'amine_protein',
    'polymer',
    'nomenclature',
    'isomer',
    'pin_dien',
    'dien_phan',
    'electro_eq',
    'kim_loai',
    'nhom_ia_iia',
    'metal',
    'phuc_chat',
    'orbital',
    'mole',
    'balance',
    'lab',
    'ir',
    'bingo',
  ]),
});

export function sortGamesByCurriculum(games = [], items = [], gradeFilter = 'all') {
  if (!Array.isArray(games)) return [];
  const hasGrade = gradeFilter !== 'all' && gradeFilter !== null && gradeFilter !== undefined && gradeFilter !== '';
  if (!hasGrade) {
    return [...games].sort((a, b) => (a.num ?? 999) - (b.num ?? 999));
  }

  const explicitOrder = GRADE_EXPLICIT_GAME_ORDER[Number(gradeFilter)];
  if (explicitOrder) {
    const orderIdx = (id) => {
      const i = explicitOrder.indexOf(id);
      return i >= 0 ? i : 999;
    };
    return [...games].sort((a, b) => {
      const ia = orderIdx(a.id);
      const ib = orderIdx(b.id);
      if (ia !== ib) return ia - ib;
      return (a.num ?? 999) - (b.num ?? 999);
    });
  }

  const cache = new Map();
  const getProg = (gId) => {
    if (!cache.has(gId)) cache.set(gId, getGameCurriculumProgress(gId, items, gradeFilter));
    return cache.get(gId);
  };

  return [...games].sort((a, b) => {
    const pa = getProg(a.id);
    const pb = getProg(b.id);
    if (pa.earliestChapterOrder !== pb.earliestChapterOrder) {
      return pa.earliestChapterOrder - pb.earliestChapterOrder;
    }
    if (pa.avgChapterOrder !== pb.avgChapterOrder) {
      return pa.avgChapterOrder - pb.avgChapterOrder;
    }
    if (pa.earliestLessonOrder !== pb.earliestLessonOrder) {
      return pa.earliestLessonOrder - pb.earliestLessonOrder;
    }
    const bingoDiff = (a.id === 'bingo' ? 1 : 0) - (b.id === 'bingo' ? 1 : 0);
    if (bingoDiff !== 0) return bingoDiff;
    return (a.num ?? 999) - (b.num ?? 999);
  });
}

/**
 * Tách bỏ tiền tố số thứ tự viết cứng ở đầu nhãn game (ví dụ: '8. Ô lượng tử & BTH' -> 'Ô lượng tử & BTH').
 */
export function stripGameNumberPrefix(label = '') {
  return String(label || '').replace(/^\d+\.\s*/, '').trim();
}

/**
 * Tạo nhãn ngắn gắn số thứ tự hiển thị động (1 → N) theo vị trí trong danh sách visibleGames.
 */
export function getGameDisplayShort(game, displayNum, gradeFilter = 'all') {
  if (!game) return '';
  let baseShort = stripGameNumberPrefix(game.short || game.title || '');
  if (gradeFilter && String(gradeFilter) !== 'all') {
    if (game.id === 'drill') baseShort = 'Trọng tâm';
    else if (game.id === 'nomenclature') baseShort = 'Danh pháp';
  }
  if (String(gradeFilter) === '7') {
    if (game.id === 'lewis') baseShort = 'Liên kết';
    else if (game.id === 'mole') baseShort = 'Khối lượng';
    else if (game.id === 'bingo') baseShort = 'Bingo';
  } else if (String(gradeFilter) === '8') {
    if (game.id === 'balance') baseShort = 'Cân bằng';
    else if (game.id === 'mole') baseShort = 'Tính toán';
    else if (game.id === 'thermo_kinetics') baseShort = 'Tốc độ phản ứng';
    else if (game.id === 'react_check') baseShort = 'Có phản ứng không?';
    else if (game.id === 'classify') baseShort = 'Phân loại chất';
    else if (game.id === 'lab') baseShort = 'Nhận biết';
    else if (game.id === 'valence') baseShort = 'Ghép hóa trị';
    else if (game.id === 'bingo') baseShort = 'Bingo';
  }
  if (game.id === 'electro_eq') {
    if (String(gradeFilter) === '11') baseShort = 'Luyện nhanh cân bằng';
    else if (String(gradeFilter) === '12') baseShort = 'Luyện nhanh pin, điện phân, phức chất';
    else baseShort = 'Cân bằng & Pin';
  }
  const num = Number(displayNum);
  return Number.isFinite(num) && num > 0 ? `${num}. ${baseShort}` : baseShort;
}
