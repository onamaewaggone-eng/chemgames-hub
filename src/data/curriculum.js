import { CURRICULUM_TREE } from './curriculumKNTT';

// ==================== MODULE 1: TYPES ====================
/**
 * @typedef {8 | 9 | 10 | 11 | 12} GradeLevel
 * @typedef {'lewis' | 'balance' | 'ir' | 'isomer' | 'nomenclature' | 'hybridization' | 'bingo' | 'drill' | 'orbital' | 'lab' | 'electro_eq' | 'mole' | 'metal' | 'periodic_trend'} GameId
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
  GRADES: [8, 9, 10, 11, 12],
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
  g8_convert:    { grade: 8, chapterId: 'k8_c1', order: 80101, label: 'Ch. I: Chuyển đổi Mol ↔ m ↔ V (đkc) ↔ hạt' },
  g8_density:    { grade: 8, chapterId: 'k8_c1', order: 80102, label: 'Ch. I: Tỉ khối chất khí d(A/B)' },
  g8_solubility: { grade: 8, chapterId: 'k8_c1', order: 80103, label: 'Ch. I: Độ tan S & Dung dịch bão hòa' },
  g8_conc:       { grade: 8, chapterId: 'k8_c1', order: 80104, label: 'Ch. I–II: Nồng độ C%, C_M & Phân bón' },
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

  // Hóa 10
  k10_ao:            { grade: 10, chapterId: 'k10_c1', order: 100101,   label: 'Ch. 1: Cấu tạo nguyên tử & Ô lượng tử (AO)' },
  k10_ion_ao:        { grade: 10, chapterId: 'k10_c1', order: 100101.5, label: 'Ch. 1: Cấu hình & Ô lượng tử Ion' },
  k10_trend:         { grade: 10, chapterId: 'k10_c1', order: 100102,   label: 'Ch. 2: Bảng tuần hoàn & Quy luật biến thiên' },
  electronegativity: { grade: 10, chapterId: 'k10_c1', order: 100111, label: 'Ch. 2: Độ âm điện (χ)' },
  atomic_radius:     { grade: 10, chapterId: 'k10_c1', order: 100112, label: 'Ch. 2: Bán kính nguyên tử (R)' },
  metal_nonmetal:    { grade: 10, chapterId: 'k10_c1', order: 100113, label: 'Ch. 2: Tính kim loại / Phi kim' },
  acid_strength:     { grade: 10, chapterId: 'k10_c1', order: 100114, label: 'Ch. 2: Tính Acid của oxide & hydroxide' },
  base_strength:     { grade: 10, chapterId: 'k10_c1', order: 100115, label: 'Ch. 2: Tính Base của oxide & hydroxide' },
  g10_inorg:         { grade: 10, chapterId: 'k10_c3', order: 100305, label: 'Ch. 3–4: Hợp chất vô cơ trọng tâm' },
  g10_cons:          { grade: 10, chapterId: 'k10_c4', order: 100401, label: 'Ch. 4: Bảo toàn khối lượng & electron' },
  g10_n_s:           { grade: 10, chapterId: 'k10_c4', order: 100801, label: 'Nitrogen, HNO₃ & Sulfur, H₂SO₄' },
  g10_enthalpy:      { grade: 10, chapterId: 'k10_c5', order: 100501, label: 'Ch. 5: Biến thiên enthalpy ΔᵣH°₂₉₈' },
  g10_kinetics:      { grade: 10, chapterId: 'k10_c6', order: 100601, label: 'Ch. 6: Tốc độ phản ứng & Hệ số Van\'t Hoff γ' },
  g10_halogen:       { grade: 10, chapterId: 'k10_c7', order: 100701, label: 'Ch. 7: Nhóm Halogen & Ion X⁻' },

  // Hóa 11
  g11_kc:        { grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', order: 110101, label: 'Bài 1: Hằng số cân bằng Kc & Chuyển dịch' },
  g11_dilute_ph: { grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', order: 110102, label: 'Bài 2: Pha loãng C₁V₁ = C₂V₂ & Tính pH' },
  g11_yield:     { grade: 11, chapterId: 'k11_c2', lesson: 'k11_b5', order: 110202, label: 'Bài 5: Tổng hợp NH₃ & Ester hóa' },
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
  info.chapters.forEach((ch, chIdx) => {
    const baseChapterOrder = g * 10000 + (chIdx + 1) * 100;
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
    return { key: 'unknown', order: 999999, label: 'Khác', grade: 99, chapterId: '', lessonId: null };
  }
  const g = Number(item.grade) || 99;

  // 1. Ưu tiên bài học cụ thể nếu tồn tại hợp lệ trong CURRICULUM_TREE
  if (item.lesson && LESSON_ORDER_MAP[item.lesson]) {
    const lMeta = LESSON_ORDER_MAP[item.lesson];
    return { ...lMeta };
  }

  // 2. Tiếp theo ưu tiên topicId chuyên biệt (Nomenclature, Mole, Metal, PeriodicTrend, Orbital)
  if (item.topicId && TOPIC_CURRICULUM_META[item.topicId]) {
    const tMeta = TOPIC_CURRICULUM_META[item.topicId];
    return {
      key: item.topicId,
      order: tMeta.order,
      label: item.topicName || tMeta.label,
      grade: tMeta.grade || g,
      chapterId: item.chapterId || tMeta.chapterId || '',
      lessonId: item.lesson || tMeta.lesson || null,
    };
  }

  // 3. Tiếp theo xét chapterId trong CURRICULUM_TREE
  const chKey = item.chapterId || (item.lesson && CHAPTER_ORDER_MAP[item.lesson] ? item.lesson : '');
  if (chKey && CHAPTER_ORDER_MAP[chKey]) {
    const cMeta = CHAPTER_ORDER_MAP[chKey];
    return { ...cMeta };
  }

  // 4. Fallback an toàn
  return {
    key: `g${g}_other`,
    order: g * 10000 + 999,
    label: item.topicName || item.topic || `Lớp ${g}`,
    grade: g,
    chapterId: item.chapterId || '',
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
    const oa = getLessonOrder(a);
    const ob = getLessonOrder(b);
    if (oa !== ob) return oa - ob;
    const da = Number(a?.difficulty) || 2;
    const db = Number(b?.difficulty) || 2;
    if (da !== db) return da - db;
    return 0;
  });
}
