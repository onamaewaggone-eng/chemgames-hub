// ==================== DỮ LIỆU KHTN LỚP 7 (SGK KẾT NỐI TRI THỨC) ====================
import bai2 from './lop7/bai2.json';
import bai3 from './lop7/bai3.json';
import bai4 from './lop7/bai4.json';
import bai5 from './lop7/bai5.json';
import bai6 from './lop7/bai6.json';
import bai7 from './lop7/bai7.json';
import { convertCompactDrillRows } from '../utils/grade789Converters';
import { DATA_ATOM_BUILD } from './atomBuildData';
import { DATA_VALENCE_GRADE_7 } from './valenceData';
import {
  DATA_PERIODIC_GRADE_7,
  DATA_LEWIS_GRADE_7,
  DATA_MOLE_GRADE_7,
  DATA_NOMENCLATURE_GRADE_7,
  DATA_BINGO_GRADE_7,
} from './grade7ReusedData';

const LOP7_LESSON_TITLES = {
  2: 'Bài 2. Nguyên tử',
  3: 'Bài 3. Nguyên tố hóa học',
  4: 'Bài 4. Sơ lược về bảng tuần hoàn các nguyên tố hóa học',
  5: 'Bài 5. Phân tử. Đơn chất. Hợp chất',
  6: 'Bài 6. Giới thiệu về liên kết hóa học',
  7: 'Bài 7. Hóa trị và công thức hóa học',
};

const LOP7_CHAPTER_BY_LESSON = {
  2: 'k7_c1',
  3: 'k7_c1',
  4: 'k7_c1',
  5: 'k7_c2',
  6: 'k7_c2',
  7: 'k7_c2',
};

export const DATA_DRILL_GRADE_7 = convertCompactDrillRows(
  [...bai2, ...bai3, ...bai4, ...bai5, ...bai6, ...bai7],
  {
    grade: 7,
    chapterByLesson: LOP7_CHAPTER_BY_LESSON,
    lessonTitles: LOP7_LESSON_TITLES,
  },
);

export const DATA_GRADE_7 = [
  ...DATA_DRILL_GRADE_7,
  ...DATA_ATOM_BUILD,
  ...DATA_VALENCE_GRADE_7,
  ...DATA_PERIODIC_GRADE_7,
  ...DATA_LEWIS_GRADE_7,
  ...DATA_MOLE_GRADE_7,
  ...DATA_NOMENCLATURE_GRADE_7,
  ...DATA_BINGO_GRADE_7,
];
