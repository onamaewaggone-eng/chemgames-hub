// ==================== 140 CÂU TRẮC NGHIỆM KHTN 8 (BÀI 1 – BÀI 12) ====================
import bai1 from './lop8/bai1.json';
import bai2 from './lop8/bai2.json';
import bai3 from './lop8/bai3.json';
import bai4 from './lop8/bai4.json';
import bai5 from './lop8/bai5.json';
import bai6 from './lop8/bai6.json';
import bai7 from './lop8/bai7.json';
import bai8 from './lop8/bai8.json';
import bai9 from './lop8/bai9.json';
import bai10 from './lop8/bai10.json';
import bai11 from './lop8/bai11.json';
import bai12 from './lop8/bai12.json';
import { convertCompactDrillRows } from '../utils/grade789Converters';

const LOP8_LESSON_TITLES = {
  1: 'Bài 1. Sử dụng một số hóa chất, thiết bị cơ bản trong phòng thí nghiệm',
  2: 'Bài 2. Phản ứng hóa học',
  3: 'Bài 3. Mol và tỉ khối chất khí',
  4: 'Bài 4. Dung dịch và nồng độ',
  5: 'Bài 5. Định luật bảo toàn khối lượng và phương trình hóa học',
  6: 'Bài 6. Tính theo phương trình hóa học',
  7: 'Bài 7. Tốc độ phản ứng và chất xúc tác',
  8: 'Bài 8. Acid',
  9: 'Bài 9. Base. Thang pH',
  10: 'Bài 10. Oxide',
  11: 'Bài 11. Muối',
  12: 'Bài 12. Phân bón hóa học',
};

const LOP8_CHAPTER_BY_LESSON = {
  1: 'k8_c1',
  2: 'k8_c1',
  3: 'k8_c1',
  4: 'k8_c1',
  5: 'k8_c1',
  6: 'k8_c1',
  7: 'k8_c1',
  8: 'k8_c2',
  9: 'k8_c2',
  10: 'k8_c2',
  11: 'k8_c2',
  12: 'k8_c2',
};

export const DATA_DRILL_GRADE_8_NEW = convertCompactDrillRows(
  [
    ...bai1, ...bai2, ...bai3, ...bai4, ...bai5, ...bai6,
    ...bai7, ...bai8, ...bai9, ...bai10, ...bai11, ...bai12,
  ],
  {
    grade: 8,
    chapterByLesson: LOP8_CHAPTER_BY_LESSON,
    lessonTitles: LOP8_LESSON_TITLES,
  },
);
