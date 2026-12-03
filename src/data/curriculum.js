import { CURRICULUM_TREE } from './curriculumKNTT';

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
