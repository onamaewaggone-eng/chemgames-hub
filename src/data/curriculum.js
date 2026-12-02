// ==================== MODULE 1: TYPES ====================
/**
 * @typedef {8 | 9 | 10 | 11 | 12} GradeLevel
 * @typedef {'lewis' | 'balance' | 'ir' | 'isomer' | 'nomenclature' | 'hybridization' | 'bingo' | 'drill' | 'orbital' | 'lab' | 'electro_eq'} GameId
 *
 * @typedef {Object} BaseGameItem
 * @property {string} id - Mã định danh duy nhất
 * @property {GameId} gameId - Mã trò chơi
 * @property {GradeLevel} grade - Khối lớp (8 | 9 | 10 | 11 | 12)
 * @property {string} chapterId - Mã chương theo CURRICULUM_KNTT
 * @property {string} title - Tiêu đề ngắn hiển thị trong Dropdown Teacher Mode
 * @property {boolean} [isElectiveTopic] - Đánh dấu [Chuyên đề]
 * @property {string[]} stepByStepHint - Mảng các bước gợi ý suy luận
 * @property {string} coreExplanation - Giải thích bản chất ngắn gọn 2-3 dòng
 */
export const TYPES = {
  GRADES: [8, 9, 10, 11, 12],
  REQUIRED_FIELDS: ['id', 'gameId', 'grade', 'chapterId', 'title', 'stepByStepHint', 'coreExplanation'],
};

// ==================== MODULE 2: CURRICULUM_KNTT ====================
export const CURRICULUM_KNTT = {
  8: [
    { id: 'k8_c2', label: 'Ch. II: Acid – Base – pH – Oxide – Muối' },
  ],
  9: [
    { id: 'k9_c6', label: 'Ch. VI: Kim loại & Phi kim' },
    { id: 'k9_c7', label: 'Ch. VII: Hydrocarbon & Nhiên liệu' },
    { id: 'k9_c8', label: 'Ch. VIII: Ethylic alcohol & Acetic acid' },
    { id: 'k9_c9', label: 'Ch. IX: Lipid – Carbohydrate – Protein – Polymer' },
  ],
  10: [
    { id: 'k10_c1', label: 'Ch. 1–2: Nguyên tử & Bảng tuần hoàn' },
    { id: 'k10_c3', label: 'Ch. 3: Liên kết hóa học' },
    { id: 'k10_c4', label: 'Ch. 4: Phản ứng oxi hóa – khử' },
    { id: 'k10_c5', label: 'Ch. 5: Năng lượng hóa học' },
    { id: 'k10_c6', label: 'Ch. 6: Tốc độ phản ứng' },
    { id: 'k10_c7', label: 'Ch. 7: Nguyên tố nhóm VIIA (Halogen)' },
    { id: 'k10_cd1', label: '[Chuyên đề] Lai hóa & Hình học phân tử' },
  ],
  11: [
    { id: 'k11_c1', label: 'Ch. 1: Cân bằng hóa học' },
    { id: 'k11_c2', label: 'Ch. 2: Nitrogen – Sulfur' },
    { id: 'k11_c3', label: 'Ch. 3: Đại cương hóa học hữu cơ' },
    { id: 'k11_c4', label: 'Ch. 4: Hydrocarbon' },
    { id: 'k11_c5', label: 'Ch. 5: Dẫn xuất halogen – Alcohol – Phenol' },
    { id: 'k11_c6', label: 'Ch. 6: Hợp chất carbonyl – Carboxylic acid' },
  ],
  12: [
    { id: 'k12_c1', label: 'Ch. 1: Ester – Lipid' },
    { id: 'k12_c2', label: 'Ch. 2: Carbohydrate' },
    { id: 'k12_c3', label: 'Ch. 3: Hợp chất chứa nitrogen' },
    { id: 'k12_c4', label: 'Ch. 4: Polymer' },
    { id: 'k12_c5', label: 'Ch. 5: Pin điện và điện phân' },
    { id: 'k12_c6', label: 'Ch. 6: Đại cương về kim loại' },
    { id: 'k12_c7', label: 'Ch. 7: Nguyên tố nhóm IA và nhóm IIA' },
    { id: 'k12_c8', label: 'Ch. 8: Kim loại chuyển tiếp dãy 1 & Phức chất' },
  ],
};