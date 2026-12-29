// ==================== 166 CÂU TRẮC NGHIỆM KHTN 9 MỚI (BÀI 18 – BÀI 35) ====================
import bai18 from './lop9/bai18.json';
import bai19 from './lop9/bai19.json';
import bai20 from './lop9/bai20.json';
import bai21 from './lop9/bai21.json';
import bai22 from './lop9/bai22.json';
import bai23 from './lop9/bai23.json';
import bai24 from './lop9/bai24.json';
import bai25 from './lop9/bai25.json';
import bai26 from './lop9/bai26.json';
import bai27 from './lop9/bai27.json';
import bai28 from './lop9/bai28.json';
import bai29 from './lop9/bai29.json';
import bai30 from './lop9/bai30.json';
import bai31 from './lop9/bai31.json';
import bai32 from './lop9/bai32.json';
import bai33 from './lop9/bai33.json';
import bai34 from './lop9/bai34.json';
import bai35 from './lop9/bai35.json';
import { convertCompactDrillRows } from '../utils/grade789Converters';

const LOP9_LESSON_TITLES = {
  18: 'Bài 18. Tính chất chung của kim loại',
  19: 'Bài 19. Dãy hoạt động hóa học',
  20: 'Bài 20. Tách kim loại và việc sử dụng hợp kim',
  21: 'Bài 21. Sự khác nhau cơ bản giữa phi kim và kim loại',
  22: 'Bài 22. Giới thiệu về hợp chất hữu cơ',
  23: 'Bài 23. Alkane',
  24: 'Bài 24. Alkene',
  25: 'Bài 25. Nguồn nhiên liệu',
  26: 'Bài 26. Ethylic alcohol',
  27: 'Bài 27. Acetic acid',
  28: 'Bài 28. Lipid',
  29: 'Bài 29. Carbohydrate. Glucose và saccharose',
  30: 'Bài 30. Tinh bột và cellulose',
  31: 'Bài 31. Protein',
  32: 'Bài 32. Polymer',
  33: 'Bài 33. Sơ lược về hóa học vỏ Trái Đất và khai thác tài nguyên',
  34: 'Bài 34. Khai thác đá vôi. Công nghiệp silicate',
  35: 'Bài 35. Khai thác nhiên liệu hóa thạch. Nguồn carbon. Chu trình carbon và sự ấm lên toàn cầu',
};

export function getGrade9ChapterByLessonNum(bai) {
  const n = Number(bai);
  if (n <= 21) return 'k9_c6';
  if (n <= 25) return 'k9_c7';
  if (n <= 27) return 'k9_c8';
  if (n <= 32) return 'k9_c9';
  return 'k9_c10';
}

export const DATA_DRILL_GRADE_9_NEW = convertCompactDrillRows(
  [
    ...bai18, ...bai19, ...bai20, ...bai21, ...bai22, ...bai23,
    ...bai24, ...bai25, ...bai26, ...bai27, ...bai28, ...bai29,
    ...bai30, ...bai31, ...bai32, ...bai33, ...bai34, ...bai35,
  ],
  {
    grade: 9,
    chapterByLesson: getGrade9ChapterByLessonNum,
    lessonTitles: LOP9_LESSON_TITLES,
  },
);
