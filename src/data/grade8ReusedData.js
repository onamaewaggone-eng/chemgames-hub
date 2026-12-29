// ==================== DỮ LIỆU TRÒ DÙNG LẠI LỚP 8 (TỐC ĐỘ, GHÉP HÓA TRỊ, BINGO) ====================
import { VALENCE_COMPOUNDS } from './valenceData';

// 6.1 Tốc độ phản ứng lớp 8 (thermo_kinetics)
export const DATA_THERMO_GRADE_8 = [
  {
    id: 'tk_8_zn',
    gameId: 'thermo_kinetics',
    grade: 8,
    chapterId: 'k8_c1',
    lesson: 'k8_b7',
    difficulty: 2,
    title: 'Thí nghiệm tốc độ phản ứng: Zn + HCl dư',
    stepByStepHint: [
      'Chỉ thay đổi 1 yếu tố giữa Cốc A và Cốc B (nồng độ, nhiệt độ hoặc diện tích bề mặt).',
      'Cùng 0,65 g Zn nên tổng thể tích H₂ tạo thành cuối cùng luôn là 247,9 mL.',
    ],
    coreExplanation: 'Tăng nồng độ, nhiệt độ hoặc diện tích bề mặt (kẽm bột) làm phản ứng xảy ra nhanh hơn, nhưng không làm tăng tổng thể tích khí H₂ (247,9 mL).',
  },
  {
    id: 'tk_8_h2o2',
    gameId: 'thermo_kinetics',
    grade: 8,
    chapterId: 'k8_c1',
    lesson: 'k8_b7',
    difficulty: 2,
    title: 'Thí nghiệm tốc độ phản ứng: Phân hủy H₂O₂ có và không có MnO₂',
    stepByStepHint: [
      'So sánh Cốc A (không có MnO₂) và Cốc B (có 1,0 g MnO₂).',
      'Khối lượng chất xúc tác MnO₂ không thay đổi trước và sau phản ứng (1,0 g).',
    ],
    coreExplanation: 'MnO₂ là chất xúc tác làm tăng tốc độ phân hủy H₂O₂ rõ rệt và không bị tiêu hao sau phản ứng.',
  },
];

// 6.3 Ghép hóa trị lớp 8 (dùng lại toàn bộ 31 chất lớp 7, mở thẳng mức Vừa)
export const DATA_VALENCE_GRADE_8 = VALENCE_COMPOUNDS.map((c, idx) => ({
  ...c,
  id: `val_8_${String(idx + 1).padStart(2, '0')}`,
  grade: 8,
  chapterId: 'k8_c1',
  lesson: 'k8_b5',
}));

// 6.4 Bingo lớp 8 — 24 chất theo đúng danh sách mục 6.4 (chơi 4×4 ngẫu nhiên 16 ô)
export const DATA_BINGO_GRADE_8 = [
  {
    id: 'bng_8_1',
    gameId: 'bingo',
    grade: 8,
    chapterId: 'k8_c2',
    lesson: 'k8_b11',
    difficulty: 2,
    title: 'Bộ Bingo KHTN 8 – Hợp chất vô cơ (24 chất · 4×4)',
    stepByStepHint: [
      'Đọc tên gọi quốc tế hoặc đặc điểm nhận biết rồi bấm đúng công thức hóa học trên bảng 4×4.',
    ],
    coreExplanation: 'Hệ thống hóa 24 hợp chất vô cơ trọng tâm KHTN 8: Oxide, Acid, Base, Muối và Phân bón hóa học.',
    cards: [
      { c: 'CaO', q: 'Vôi sống (calcium oxide).' },
      { c: 'CO₂', q: 'Khí làm đục nước vôi trong.' },
      { c: 'SO₂', q: 'Sulfur dioxide.' },
      { c: 'SO₃', q: 'Sulfur trioxide.' },
      { c: 'P₂O₅', q: 'Diphosphorus pentoxide.' },
      { c: 'CuO', q: 'Oxide màu đen của đồng.' },
      { c: 'Fe₂O₃', q: 'Iron(III) oxide.' },
      { c: 'Al₂O₃', q: 'Aluminium oxide.' },
      { c: 'HCl', q: 'Acid trong dạ dày.' },
      { c: 'H₂SO₄', q: 'Sulfuric acid.' },
      { c: 'HNO₃', q: 'Nitric acid.' },
      { c: 'CH₃COOH', q: 'Acid trong giấm ăn.' },
      { c: 'NaOH', q: 'Sodium hydroxide.' },
      { c: 'Ca(OH)₂', q: 'Calcium hydroxide.' },
      { c: 'Cu(OH)₂', q: 'Base không tan màu xanh.' },
      { c: 'Fe(OH)₃', q: 'Base không tan màu nâu đỏ.' },
      { c: 'NaCl', q: 'Muối ăn.' },
      { c: 'CaCO₃', q: 'Thành phần chính của đá vôi.' },
      { c: 'CuSO₄', q: 'Copper(II) sulfate.' },
      { c: 'BaSO₄', q: 'Barium sulfate.' },
      { c: 'AgCl', q: 'Silver chloride.' },
      { c: 'KNO₃', q: 'Phân bón có cả K và N.' },
      { c: '(NH₂)₂CO', q: 'Urea.' },
      { c: 'Na₂CO₃', q: 'Sodium carbonate.' },
    ],
  },
];
